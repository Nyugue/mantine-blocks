import { fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { render } from "../../../mantine-blocks/src/test/render";
import { AuthCard } from "./AuthCard";

const getStyles = () => ({ className: "", style: {} });

it("is a form that hands itself to onSubmit, without the browser's own submit or validation", () => {
	const onSubmit = vi.fn();
	const { container } = render(
		<AuthCard getStyles={getStyles} title="Sign in" onSubmit={onSubmit}>
			<input aria-label="Email" required />
			<button type="submit">Continue</button>
		</AuthCard>,
	);
	const form = container.querySelector("form");

	expect(form).toHaveAttribute("novalidate");
	expect(fireEvent.submit(form as HTMLFormElement)).toBe(false);
	expect(onSubmit).toHaveBeenCalledWith(form);
});

it("announces a failure, and only when there is one", () => {
	const { rerender } = render(
		<AuthCard getStyles={getStyles} title="Sign in">
			Fields
		</AuthCard>,
	);

	expect(screen.queryByRole("alert")).toBeNull();

	rerender(
		<AuthCard getStyles={getStyles} title="Sign in" failure="Wrong password">
			Fields
		</AuthCard>,
	);

	expect(screen.getByRole("alert")).toHaveTextContent("Wrong password");
});
