import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { render } from "../test/render";
import { useAsyncAction } from "./asyncAction";

function Harness({ actions }: { actions: Record<string, () => unknown> }) {
	const { pending, failure, key, run, clearFailure } = useAsyncAction<string>("Fallback message");

	return (
		<>
			{Object.entries(actions).map(([name, action]) => (
				<button key={name} type="button" onClick={() => run(action, name)}>
					{name}
				</button>
			))}
			<button type="button" onClick={clearFailure}>
				clear
			</button>
			<output>{JSON.stringify({ pending, key, failure })}</output>
		</>
	);
}

const state = () => JSON.parse(screen.getByRole("status").textContent ?? "{}");

function deferred() {
	let settle = { resolve: () => {}, reject: (_error: unknown) => {} };
	const promise = new Promise<void>((resolve, reject) => {
		settle = { resolve, reject };
	});

	return { promise, ...settle };
}

it("is pending while the action runs, under the key it was given", async () => {
	const save = deferred();

	render(<Harness actions={{ save: () => save.promise }} />);
	await userEvent.click(screen.getByText("save"));

	expect(state()).toEqual({ pending: true, key: "save", failure: null });

	save.resolve();
	await waitFor(() => expect(state().pending).toBe(false));
	expect(state().failure).toBeNull();
});

it("holds an Error's message, and the fallback for anything else thrown", async () => {
	render(
		<Harness
			actions={{
				error: async () => {
					throw new Error("Name taken");
				},
				other: async () => {
					throw "nope";
				},
			}}
		/>,
	);

	await userEvent.click(screen.getByText("error"));
	await waitFor(() => expect(state()).toEqual({ pending: false, key: "error", failure: "Name taken" }));

	await userEvent.click(screen.getByText("other"));
	await waitFor(() => expect(state()).toEqual({ pending: false, key: "other", failure: "Fallback message" }));
});

it("drops the failure on the next run and on clearFailure", async () => {
	const retry = deferred();

	render(
		<Harness
			actions={{
				fail: async () => {
					throw new Error("Failed");
				},
				retry: () => retry.promise,
			}}
		/>,
	);

	await userEvent.click(screen.getByText("fail"));
	await waitFor(() => expect(state().failure).toBe("Failed"));

	await userEvent.click(screen.getByText("retry"));
	expect(state().failure).toBeNull();

	retry.resolve();
	await waitFor(() => expect(state().pending).toBe(false));

	await userEvent.click(screen.getByText("fail"));
	await waitFor(() => expect(state().failure).toBe("Failed"));
	await userEvent.click(screen.getByText("clear"));
	expect(state().failure).toBeNull();
});
