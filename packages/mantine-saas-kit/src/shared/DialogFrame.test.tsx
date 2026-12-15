import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { expect, it, vi } from "vitest";
import { render } from "../../../mantine-blocks/src/test/render";
import { DialogFrame } from "./DialogFrame";

const getStyles = () => ({ className: "", style: {} });

function frame(props: Partial<ComponentProps<typeof DialogFrame>> = {}) {
	const onChange = vi.fn();
	const onTriggerClick = vi.fn();

	const view = (
		<DialogFrame
			trigger={
				<button type="button" onClick={onTriggerClick}>
					Create key
				</button>
			}
			opened={false}
			onChange={onChange}
			pending={false}
			title="New key"
			closeLabel="Close"
			cancelLabel="Cancel"
			doneLabel="Done"
			getStyles={getStyles}
			{...props}
		>
			The secret
		</DialogFrame>
	);

	return { onChange, onTriggerClick, ...render(view) };
}

it("opens from its trigger and keeps the trigger's own onClick", async () => {
	const { onChange, onTriggerClick } = frame();

	await userEvent.click(screen.getByRole("button", { name: "Create key" }));

	expect(onTriggerClick).toHaveBeenCalledOnce();
	expect(onChange).toHaveBeenCalledWith(true);
});

it("closes from Cancel, Done, the close button and Escape", async () => {
	const { onChange } = frame({ opened: true });

	await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
	await userEvent.click(screen.getByRole("button", { name: "Done" }));
	await userEvent.click(screen.getByRole("button", { name: "Close" }));
	await userEvent.keyboard("{Escape}");

	expect(onChange.mock.calls).toEqual([[false], [false], [false], [false]]);
});

it("stays open while its action is pending", async () => {
	const { onChange } = frame({ opened: true, pending: true });

	expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
	expect(screen.getByRole("button", { name: "Done" })).toBeDisabled();

	await userEvent.click(screen.getByRole("button", { name: "Close" }));
	await userEvent.keyboard("{Escape}");

	expect(onChange).not.toHaveBeenCalled();
});

it("gates only the trigger: an open dialog keeps its content when a reason appears", async () => {
	const { onChange, onTriggerClick } = frame({ opened: true, disabledReason: "Limit reached" });

	expect(screen.getByRole("dialog")).toHaveTextContent("The secret");

	await userEvent.click(screen.getByRole("button", { name: /Create key/, hidden: true }));

	expect(onTriggerClick).not.toHaveBeenCalled();
	expect(onChange).not.toHaveBeenCalled();
});
