import { TextInput } from "@mantine/core";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAsyncAction } from "mantine-blocks";
import { expect, it, vi } from "vitest";
import { render } from "../../../mantine-blocks/src/test/render";
import { useAddInput } from "./addInput";

function Harness({ onAdd }: { onAdd: (value: string) => unknown }) {
	const adding = useAsyncAction("That didn't work");
	const { inputProps, onSubmit, inputContainer } = useAddInput(
		adding,
		(value) => value.includes("."),
		"Enter a domain",
	);

	return (
		<form noValidate onSubmit={onSubmit(onAdd)}>
			<TextInput label="Domain" inputContainer={inputContainer("Add")} {...inputProps} />
		</form>
	);
}

const input = () => screen.getByRole("textbox", { name: "Domain" });
const add = () => userEvent.click(screen.getByRole("button", { name: "Add" }));

it("refuses an invalid value: says why, takes the focus and adds nothing", async () => {
	const onAdd = vi.fn();

	render(<Harness onAdd={onAdd} />);
	await add();

	expect(screen.getByText("Enter a domain")).toBeInTheDocument();
	expect(input()).toHaveFocus();
	expect(input()).toBeInvalid();
	expect(onAdd).not.toHaveBeenCalled();
});

it("drops the message as soon as the value is valid", async () => {
	render(<Harness onAdd={vi.fn()} />);
	await add();
	await userEvent.type(input(), "acme.com");

	expect(screen.queryByText("Enter a domain")).not.toBeInTheDocument();
	expect(input()).toBeValid();
});

it("adds the trimmed, lower-cased value and clears the input", async () => {
	const onAdd = vi.fn();

	render(<Harness onAdd={onAdd} />);
	await userEvent.type(input(), "  Acme.COM ");
	await add();

	await waitFor(() => expect(input()).toHaveValue(""));
	expect(onAdd).toHaveBeenCalledWith("acme.com");
	expect(screen.queryByText("Enter a domain")).not.toBeInTheDocument();
});

it("keeps the value and shows the failure when adding throws, until the next edit", async () => {
	render(
		<Harness
			onAdd={async () => {
				throw new Error("Domain already claimed");
			}}
		/>,
	);
	await userEvent.type(input(), "acme.com");
	await add();

	expect(await screen.findByText("Domain already claimed")).toBeInTheDocument();
	expect(input()).toHaveValue("acme.com");

	await userEvent.type(input(), "x");

	expect(screen.queryByText("Domain already claimed")).not.toBeInTheDocument();
});

it("is read-only while adding", async () => {
	let finish = () => {};
	const onAdd = () =>
		new Promise<void>((resolve) => {
			finish = resolve;
		});

	render(<Harness onAdd={onAdd} />);
	await userEvent.type(input(), "acme.com");
	await add();

	expect(input()).toHaveAttribute("readonly");

	finish();
	await waitFor(() => expect(input()).not.toHaveAttribute("readonly"));
});
