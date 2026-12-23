#!/usr/bin/env node
// Screenshots the docs demos and example app pages whose sources changed since they were accepted, compares them and writes a report: pnpm visual [--all] [--base URL] [paths...], then pnpm visual --accept
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	cpSync,
	createReadStream,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { appOf, pagePaths, visitPages } from "./pages.mjs";
import { hashSources } from "./sources.mjs";

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		base: { type: "string" },
		accept: { type: "boolean", default: false },
		all: { type: "boolean", default: false },
	},
});

const root = ".cache/visual";
const accepted = join(root, "accepted");
const current = join(root, "current");
const changes = join(root, "changes");
// What pages fetch from other hosts, such as an example's product photos, kept after the first run
const assets = join(root, "assets");
const report = join(root, "report.html");
// The hash of each page's sources when its screenshots were last accepted or last matched
const sources = join(root, "sources.json");
// A docs demo, inside the page's content column, so an app's own code tabs aren't taken for one
const demo = '[class*="component-module__main"] :has(> [class*=CodeHighlightTabs-root]) > :first-child';
// Phones run the example apps alone, which show the blocks on whole pages
const viewports = { desktop: { width: 1280, height: 900 }, mobile: { width: 390, height: 844 } };
// Tabs per viewport: a page spends most of its time waiting for the network and its loaders to settle
const tabs = 4;
// The time every page reads, so relative dates and generated data hold still
const now = new Date("2026-12-22T14:00:00Z");
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slugOf = (path) => path.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
const pageOf = (name) => name.replace(/-\d+\.\w+\.png$/, "");
const readSources = () => (existsSync(sources) ? JSON.parse(readFileSync(sources, "utf8")) : {});
const share = (ratio) => (ratio < 0.0001 ? "<0.01%" : `${(ratio * 100).toFixed(2)}%`);

function accept() {
	if (!existsSync(current)) {
		console.error("Nothing to accept: run pnpm visual first");
		process.exit(1);
	}

	const { hashes, gone } = JSON.parse(readFileSync(join(current, "run.json"), "utf8"));

	mkdirSync(accepted, { recursive: true });

	for (const name of gone) {
		rmSync(join(accepted, name), { force: true });
	}

	for (const name of readdirSync(current).filter((file) => file.endsWith(".png"))) {
		cpSync(join(current, name), join(accepted, name));
	}

	writeFileSync(sources, JSON.stringify({ ...readSources(), ...hashes }));
	console.log("Accepted the last run's screenshots");
}

const types = {
	".html": "text/html",
	".js": "text/javascript",
	".css": "text/css",
	".json": "application/json",
	".data": "text/x-script",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".webp": "image/webp",
	".woff2": "font/woff2",
	".txt": "text/plain",
};

// Builds the docs and serves them as they ship: a page loads as a few bundles, not the dev server's thousands of modules
async function serveBuild() {
	const build = spawnSync("node_modules/.bin/react-router", ["build"], { encoding: "utf8" });

	if (build.status !== 0) {
		throw new Error(`The docs didn't build:\n${build.stderr}`);
	}

	const site = resolve("build/client");
	const server = createServer((request, response) => {
		const path = join(site, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
		const file =
			[path, join(path, "index.html")].find(
				(candidate) => candidate.startsWith(site) && existsSync(candidate) && statSync(candidate).isFile(),
			) ?? join(site, "__spa-fallback.html");

		response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
		createReadStream(file).pipe(response);
	});

	await new Promise((ready) => server.listen(0, "localhost", ready));

	return { base: `http://localhost:${server.address().port}`, stop: () => server.close() };
}

// Shoots until two screenshots in a row match, so a page still loading isn't taken for a change
// The docs' sticky header would cover the top of a demo scrolled under it, and @mantinex/demo's prop controls aren't the block's
const demoStyles = ".Shell-module__header { visibility: hidden !important; } .m_de00ac9 { display: none !important; }";

const shotOf = (target) => target.screenshot({ animations: "disabled", caret: "hide" });

// Every image in view, lazy ones too, loads and decodes before the shot
function imagesInView(root) {
	const inView = (image) => {
		const box = image.getBoundingClientRect();

		return box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
	};
	const images = [...root.querySelectorAll("img")].filter((image) => image.loading !== "lazy" || inView(image));

	return Promise.race([
		Promise.all(images.map((image) => image.decode().catch(() => {}))),
		new Promise((resolve) => setTimeout(resolve, 3_000)),
	]);
}

async function steadyShot(page, target) {
	if (target !== page) {
		await target.scrollIntoViewIfNeeded().catch(() => {});
	}

	await (target === page ? page.locator("body") : target).evaluate(imagesInView).catch(() => {});
	// A demo scrolled into view may start loading, such as a feed's next page
	await target
		.locator("[class*=Loader-root]")
		.first()
		.waitFor({ state: "detached", timeout: 3_000 })
		.catch(() => {});

	let previous = await shotOf(target);

	for (let attempt = 0; attempt < 4; attempt += 1) {
		await pause(250);

		const next = await shotOf(target);

		if (next.equals(previous)) {
			return next;
		}

		previous = next;
	}

	return previous;
}

async function shootTab(browser, base, paths, viewport) {
	const context = await browser.newContext({
		viewport: viewports[viewport],
		colorScheme: "light",
		reducedMotion: "reduce",
		locale: "en-US",
		timezoneId: "Europe/Paris",
	});

	await context.clock.setFixedTime(now);
	await context.addInitScript(() => {
		let seed = 1;

		Math.random = () => {
			seed = (seed * 16807) % 2147483647;

			return (seed - 1) / 2147483646;
		};
	});

	await context.route(
		(url) => url.hostname !== "localhost",
		async (route) => {
			const file = join(assets, createHash("sha1").update(route.request().url()).digest("hex"));

			if (existsSync(file)) {
				const { status, contentType } = JSON.parse(readFileSync(`${file}.json`, "utf8"));

				return route.fulfill({ status, contentType, body: readFileSync(file) });
			}

			const response = await route.fetch();

			mkdirSync(assets, { recursive: true });
			writeFileSync(file, await response.body());
			writeFileSync(
				`${file}.json`,
				JSON.stringify({ status: response.status(), contentType: response.headers()["content-type"] }),
			);

			return route.fulfill({ response });
		},
	);

	const page = await context.newPage();

	await visitPages(page, base, paths, async (path) => {
		const name = slugOf(path);
		const demos = await page.locator(demo).all();
		const targets = demos.length > 0 ? demos : [page];

		if (demos.length > 0) {
			await page.addStyleTag({ content: demoStyles });
		}

		for (const [index, target] of targets.entries()) {
			const shot = await steadyShot(page, target).catch(() => null);

			if (shot) {
				writeFileSync(join(current, `${name}-${index + 1}.${viewport}.png`), shot);
			}
		}
	});

	await context.close();
}

function shoot(browser, base, paths, viewport) {
	const shares = Array.from({ length: tabs }, (_, tab) => paths.filter((_, index) => index % tabs === tab));

	return Promise.all(shares.filter((own) => own.length > 0).map((own) => shootTab(browser, base, own, viewport)));
}

// Draws the accepted shot, the new one and their changed pixels side by side, and measures how much changed
function difference([before, after]) {
	const load = (data) =>
		new Promise((resolve) => {
			const image = new Image();

			image.onload = () => resolve(image);
			image.src = `data:image/png;base64,${data}`;
		});

	return Promise.all([load(before), load(after)]).then(([a, b]) => {
		const width = Math.max(a.width, b.width);
		const height = Math.max(a.height, b.height);
		const pixels = (image) => {
			const canvas = document.createElement("canvas");

			canvas.width = width;
			canvas.height = height;
			canvas.getContext("2d").drawImage(image, 0, 0);

			return canvas.getContext("2d").getImageData(0, 0, width, height);
		};
		const pa = pixels(a);
		const pb = pixels(b);
		const marks = new ImageData(width, height);
		let changed = 0;

		for (let i = 0; i < pa.data.length; i += 4) {
			const x = (i / 4) % width;
			const y = Math.floor(i / 4 / width);
			// A demo's edges fall on fractions of a pixel, which round one way or the other
			const edge = x === 0 || y === 0 || x === width - 1 || y === height - 1;

			const delta =
				Math.abs(pa.data[i] - pb.data[i]) +
				Math.abs(pa.data[i + 1] - pb.data[i + 1]) +
				Math.abs(pa.data[i + 2] - pb.data[i + 2]) +
				Math.abs(pa.data[i + 3] - pb.data[i + 3]);

			// Rendering is deterministic, so this tolerates rounding only and still catches a surface a shade lighter
			if (delta > 8 && !edge) {
				changed += 1;
				marks.data.set([230, 30, 30, 255], i);
			} else {
				const grey = 255 - (255 - (pb.data[i] + pb.data[i + 1] + pb.data[i + 2]) / 3) * 0.25;

				marks.data.set([grey, grey, grey, 255], i);
			}
		}

		const gap = 12;
		const sheet = document.createElement("canvas");
		const context = sheet.getContext("2d");

		sheet.width = width * 3 + gap * 2;
		sheet.height = height;
		context.fillStyle = "#c8c8d0";
		context.fillRect(0, 0, sheet.width, sheet.height);
		context.drawImage(a, 0, 0);
		context.drawImage(b, width + gap, 0);
		context.putImageData(marks, (width + gap) * 2, 0);

		return {
			ratio: changed / (width * height),
			resized: a.width !== b.width || a.height !== b.height,
			sheet: sheet.toDataURL("image/png").split(",")[1],
		};
	});
}

async function compare(browser, names) {
	const page = await browser.newPage();
	const changed = [];

	rmSync(changes, { recursive: true, force: true });
	mkdirSync(changes, { recursive: true });

	for (const name of names) {
		const before = readFileSync(join(accepted, name));
		const after = readFileSync(join(current, name));

		if (before.equals(after)) {
			continue;
		}

		const { ratio, resized, sheet } = await page.evaluate(difference, [
			before.toString("base64"),
			after.toString("base64"),
		]);

		if (ratio === 0 && !resized) {
			continue;
		}

		writeFileSync(join(changes, name), Buffer.from(sheet, "base64"));
		changed.push({ name, ratio, resized });
	}

	await page.close();

	return changed.sort((first, second) => second.ratio - first.ratio);
}

function writeReport({ changed, added, gone }) {
	const item = ({ name, ratio, resized }) =>
		`<h2>${name} <small>${resized ? "resized, " : ""}${share(ratio)} of pixels</small></h2><img src="changes/${name}" alt="">`;
	const list = (title, names) =>
		names.length > 0 ? `<h2>${title}</h2><ul>${names.map((name) => `<li>${name}</li>`).join("")}</ul>` : "";

	writeFileSync(
		report,
		`<!doctype html><meta charset="utf-8"><title>Visual changes</title>
<style>body{font:14px system-ui;margin:24px;color:#222}h2{font-size:14px;margin:32px 0 8px}small{color:#777;font-weight:400}img{max-width:100%;border:1px solid #ddd}</style>
<h1>${changed.length} changed, ${added.length} new, ${gone.length} gone</h1>
<p>Each row: accepted, now, and the changed pixels in red.</p>
${changed.map(item).join("\n")}${list("New", added)}${list("Gone", gone)}`,
	);
}

async function run(browser, base) {
	const everyPath = await pagePaths(await browser.newPage(), base);
	const hashes = await hashSources([...new Set([...everyPath, ...positionals])]);
	const known = readSources();
	// A page whose sources can't be traced always runs
	const stale = (path) => hashes[path] === undefined || hashes[path] !== known[path];
	const paths = positionals.length > 0 ? positionals : everyPath.filter((path) => values.all || stale(path));

	rmSync(current, { recursive: true, force: true });
	mkdirSync(current, { recursive: true });

	await Promise.all([shoot(browser, base, paths, "desktop"), shoot(browser, base, paths.filter(appOf), "mobile")]);

	const taken = readdirSync(current).filter((file) => file.endsWith(".png"));
	const before = new Set(existsSync(accepted) ? readdirSync(accepted) : []);
	const shot = new Set(paths.map(slugOf));
	const listed = new Set(everyPath.map(slugOf));
	const added = taken.filter((name) => !before.has(name));
	const gone = [...before].filter((name) => {
		const page = pageOf(name);

		return shot.has(page) ? !taken.includes(name) : positionals.length === 0 && !listed.has(page);
	});
	const shotHashes = Object.fromEntries(paths.map((path) => [path, hashes[path]]));

	writeFileSync(join(current, "run.json"), JSON.stringify({ hashes: shotHashes, gone }));

	const changed = await compare(
		browser,
		taken.filter((name) => before.has(name)),
	);

	writeReport({ changed, added, gone });

	// A page that still looks as accepted needn't run again until its sources change
	const differing = new Set([...changed.map(({ name }) => name), ...added, ...gone].map(pageOf));
	const matching = Object.entries(shotHashes).filter(([path]) => !differing.has(slugOf(path)));

	mkdirSync(root, { recursive: true });
	writeFileSync(sources, JSON.stringify({ ...known, ...Object.fromEntries(matching) }));

	for (const { name, ratio, resized } of changed) {
		console.log(`${(resized ? "resized" : share(ratio)).padStart(7)}  ${name}`);
	}

	const skipped = positionals.length > 0 || values.all ? "" : ", the rest unchanged since they were accepted";

	console.log(
		`\n${paths.length} of ${everyPath.length} pages ran${skipped}. ${taken.length} screenshots: ${changed.length} changed, ${added.length} new, ${gone.length} gone. Each change side by side in ${changes}, all in ${report}`,
	);

	return changed.length + gone.length > 0 ? 1 : 0;
}

if (values.accept) {
	accept();
} else {
	const server = values.base ? { base: values.base, stop: () => {} } : await serveBuild();
	// Chrome decodes and rasters images while drawing, so a scaled photo comes out either of two ways: these draw it once, in step
	const browser = await chromium.launch({
		args: [
			"--disable-checker-imaging",
			"--disable-partial-raster",
			"--force-color-profile=srgb",
			"--disable-gpu-rasterization",
		],
	});

	try {
		process.exitCode = await run(browser, server.base);
	} finally {
		await browser.close();
		server.stop();
	}
}
