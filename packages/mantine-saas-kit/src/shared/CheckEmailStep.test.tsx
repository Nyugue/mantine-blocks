import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { render } from "../../../mantine-blocks/src/test/render";
import { SignInCard } from "../components/SignInCard/SignInCard";
import { CheckEmailStep, checkEmailDefaults } from "./CheckEmailStep";

const card = {
	...checkEmailDefaults,
	resendCooldown: 0,
	sentDescription: (email: string) => `We sent a link to ${email}.`,
	resentMessage: "Envoyé de nouveau.",
	errorMessage: "Échec de l'envoi.",
	className: "from-the-card",
};

it("takes the focus and names the address the email went to", () => {
	const { container } = render(<CheckEmailStep selector="SignInCard" card={card} email="jane@acme.com" />);
	const section = container.querySelector("section");

	expect(section).toHaveFocus();
	expect(section).toHaveClass("from-the-card");
	expect(screen.getByRole("heading", { name: "Check your email" })).toBeInTheDocument();
	expect(screen.getByText("We sent a link to jane@acme.com.")).toBeInTheDocument();
	expect(screen.queryByRole("button")).toBeNull();
});

it("waits for the cooldown before it offers to resend", () => {
	render(
		<CheckEmailStep
			selector="SignInCard"
			card={{ ...card, resendCooldown: 30 }}
			email="jane@acme.com"
			onResend={vi.fn()}
		/>,
	);

	expect(screen.getByRole("button", { name: "Resend in 30s" })).toBeDisabled();
});

it("resends, then says so in the card's own words", async () => {
	const onResend = vi.fn();

	render(<CheckEmailStep selector="SignInCard" card={card} email="jane@acme.com" onResend={onResend} />);
	await userEvent.click(screen.getByRole("button", { name: "Resend the email" }));

	expect(await screen.findByText("Envoyé de nouveau.")).toBeInTheDocument();
	expect(onResend).toHaveBeenCalledOnce();
});

it("shows why a resend failed and stays ready to try again", async () => {
	const onResend = vi.fn().mockRejectedValue("not an Error");

	render(<CheckEmailStep selector="SignInCard" card={card} email="jane@acme.com" onResend={onResend} />);
	await userEvent.click(screen.getByRole("button", { name: "Resend the email" }));

	expect(await screen.findByText("Échec de l'envoi.")).toBeInTheDocument();
	expect(screen.queryByText("Envoyé de nouveau.")).toBeNull();
	await waitFor(() => expect(screen.getByRole("button", { name: "Resend the email" })).toBeEnabled());
});

it("goes back to the form on its email field, keeping the address to fix", async () => {
	render(<SignInCard methods={["link"]} onSubmit={vi.fn()} />);
	await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "jnae@acme.com");
	await userEvent.click(screen.getByRole("button", { name: "Email me a sign-in link" }));
	await userEvent.click(await screen.findByRole("button", { name: "Use a different email" }));

	expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
	expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("jnae@acme.com");
});
