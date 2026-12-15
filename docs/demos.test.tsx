import type { MantineDemo } from "@mantinex/demo";
import { act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render } from "../packages/mantine-blocks/src/test/render";

const modules = import.meta.glob<Record<string, MantineDemo>>(
	[
		"../packages/mantine-blocks/src/components/*/demos/index.ts",
		"../packages/mantine-saas-kit/src/components/*/demos/index.ts",
		"./hooks/*/demos/index.ts",
		"./fields/*/demos/index.ts",
	],
	{ eager: true },
);

const demos = Object.entries(modules).flatMap(([path, demosOf]) => {
	const page = path.split("/").at(-3);

	return Object.entries(demosOf).map(([name, demo]) => [`${page} ${name}`, demo] as const);
});

const errors: string[] = [];

beforeEach(() => {
	errors.length = 0;
	vi.spyOn(console, "error").mockImplementation((...args) => {
		const message = args.map(String).join(" ");

		if (!message.includes("not wrapped in act(")) {
			errors.push(message.slice(0, 300));
		}
	});
});

afterEach(() => vi.restoreAllMocks());

const user = userEvent.setup({ pointerEventsCheck: 0 });

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)));

const enabled = (button: Element) =>
	!(button as HTMLButtonElement).disabled && !button.matches("[aria-disabled=true], [data-disabled], [data-loading]");

const submitOf = (form: HTMLFormElement) =>
	form.querySelector("button[type=submit]") ??
	(form.id ? document.querySelector(`button[type=submit][form="${CSS.escape(form.id)}"]`) : null);

/** Submits a form as it stands: an enabled submit button has to do something a person can see, and a field it refuses takes the focus */
async function submitAsIs(form: HTMLFormElement, name: string) {
	const submit = submitOf(form);

	if (!submit || !enabled(submit)) {
		return;
	}

	let changed = false;
	const observer = new MutationObserver(() => {
		changed = true;
	});

	observer.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });

	await user.click(submit);
	await settle();
	observer.disconnect();

	const focused = document.activeElement;
	const invalid = form.querySelector("[aria-invalid=true]");

	expect(changed || focused !== submit, `${name}: its submit button did nothing`).toBe(true);

	// A `withForm` demo is plain `@mantine/form`, which leaves the focus to the app
	if (invalid && form.isConnected && !name.endsWith(" withForm")) {
		expect(form.contains(focused) && focused !== submit, `${name}: a field is invalid and none took the focus`).toBe(
			true,
		);
	}
}

const forms = () => [...document.querySelectorAll("form")];

it.each(demos)("%s", async (name, demo) => {
	const Component = demo.component as React.ComponentType<Record<string, unknown>>;
	const props =
		demo.type === "configurator"
			? Object.fromEntries(demo.controls.map((control) => [control.prop, control.initialValue]))
			: {};

	const { container } = render(
		<MemoryRouter>
			<NuqsTestingAdapter>
				<Component {...props} />
			</NuqsTestingAdapter>
		</MemoryRouter>,
	);

	await settle();

	for (const form of forms()) {
		await submitAsIs(form, name);
	}

	const main = [...container.querySelectorAll("button:not([type=submit])")].find(enabled);

	if (main) {
		const before = new Set(forms());

		await user.dblClick(main);
		await settle();

		for (const form of forms()) {
			if (!before.has(form)) {
				await submitAsIs(form, name);
			}
		}
	}

	expect(errors, `${name}: console errors`).toEqual([]);
});
