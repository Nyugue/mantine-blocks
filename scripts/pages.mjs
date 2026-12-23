// The pages the visual and design checks open: every docs page with demos, and the example apps, signed in
const catalogues = ["/components", "/saas-kit"];

const exampleApps = [
	{
		base: "/examples/ecommerce",
		source: "docs/examples/ecommerce/EcommerceApp.tsx",
		// The app's auth provider keeps the signed-in email in local storage
		storage: { "posters-galore.email": "demo@example.test" },
		paths: [
			"",
			"/inbox",
			"/customers",
			"/customers/1",
			"/orders",
			"/orders/1",
			"/products",
			"/products/1",
			"/products/1/edit",
			"/categories",
			"/reviews",
		],
		signedInPaths: [],
	},
	{
		base: "/examples/saas",
		source: "docs/examples/saas/SaasApp.tsx",
		storage: {},
		paths: ["/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/two-factor", "/invite", "/new-workspace"],
		// The app keeps its session in memory, so these open through its own navigation once signed in
		signedInPaths: [
			"",
			"/inbox",
			"/jobs",
			"/settings/general",
			"/settings/members",
			"/settings/roles",
			"/settings/sso",
			"/settings/network",
			"/settings/billing",
			"/settings/profile",
			"/settings/security",
			"/settings/notifications",
			"/settings/api-keys",
			"/settings/webhooks",
		],
		signIn: async (page, url) => {
			await page.goto(`${url}/sign-in`);
			await page.getByRole("button", { name: "Continue with Google" }).click();
			await page.getByRole("button", { name: /^Northwind/ }).click();
			await page.waitForURL(url);
			// The click leaves the pointer where the next pages put a row, which would show hovered
			await page.mouse.move(0, 0);
		},
	},
];

const storage = Object.assign({}, ...exampleApps.map((app) => app.storage));

/** The example app a path belongs to, if any */
export const appOf = (path) => exampleApps.find(({ base }) => path === base || path.startsWith(`${base}/`));

const signedInApp = (path) => exampleApps.find((app) => app.signedInPaths.some((own) => app.base + own === path));

/** Every page's path: the catalogues' docs pages, then the example apps' */
export async function pagePaths(page, base) {
	const docs = [];

	for (const catalogue of catalogues) {
		await page.goto(base + catalogue, { waitUntil: "networkidle" });
		docs.push(
			...(await page.evaluate(() =>
				[...document.querySelectorAll("[class*='Catalogue'] a[href^='/']")].map((link) => link.getAttribute("href")),
			)),
		);
	}

	const apps = exampleApps.flatMap((app) => [...app.paths, ...app.signedInPaths].map((path) => app.base + path));

	// A catalogue links its own sections and the other catalogues too
	const pages = docs
		.map((path) => path.replace(/(.)\/$/, "$1"))
		.filter((path) => !path.includes("#") && !catalogues.includes(path));

	return [...new Set(pages)].concat(apps);
}

async function settle(page) {
	await page
		.waitForFunction(() => !document.querySelector("[class*=Loader-root], [class*=Skeleton-root]"), null, {
			timeout: 5_000,
		})
		.catch(() => {});
	// An image still decoding would show half drawn
	await page
		.evaluate(() =>
			Promise.race([
				Promise.all(
					[...document.images]
						.filter((image) => image.loading !== "lazy")
						.map((image) => image.decode().catch(() => {})),
				),
				new Promise((resolve) => setTimeout(resolve, 5_000)),
			]),
		)
		.catch(() => {});
	await page.waitForTimeout(300);
}

/** Opens each path in `page`, signing in to an example app first where it needs it, and awaits `visit(path)` once it settles */
export async function visitPages(page, base, paths, visit) {
	await page.addInitScript((entries) => {
		try {
			for (const [key, value] of Object.entries(entries)) {
				localStorage.setItem(key, value);
			}
		} catch {
			// A sandboxed frame has no storage
		}
	}, storage);

	for (const path of paths.filter((candidate) => !signedInApp(candidate))) {
		await page.goto(base + path, { waitUntil: "networkidle", timeout: 15_000 }).catch(() => {});
		await settle(page);
		await visit(path);
	}

	for (const app of exampleApps.filter((candidate) => candidate.signIn)) {
		const own = paths.filter((path) => signedInApp(path) === app);

		if (own.length === 0) {
			continue;
		}

		await app.signIn(page, base + app.base);

		for (const path of own) {
			await page.evaluate((to) => {
				window.history.pushState(null, "", to);
				window.dispatchEvent(new PopStateEvent("popstate"));
			}, path);
			await page.waitForLoadState("networkidle");
			await settle(page);
			await visit(path);
		}
	}
}
