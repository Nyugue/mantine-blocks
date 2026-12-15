import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { render } from "../../../mantine-blocks/src/test/render";
import { MfaChallengeCard } from "../components/MfaChallengeCard/MfaChallengeCard";

// Through a card that uses it, since the bugs were in how the code, its pending state and the focus meet
const digits = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const firstDigit = () => digits()[0] as HTMLInputElement;
const verify = () => userEvent.click(screen.getByRole("button", { name: "Verify" }));

it("refuses an incomplete code: marks it, takes the focus and submits nothing", async () => {
	const onSubmit = vi.fn();

	render(<MfaChallengeCard onSubmit={onSubmit} />);
	await userEvent.click(firstDigit());
	await userEvent.keyboard("123");
	await verify();

	expect(onSubmit).not.toHaveBeenCalled();
	expect(firstDigit()).toBeInvalid();
	expect(firstDigit()).toHaveFocus();
});

it("submits a complete code once, as soon as its last digit is typed", async () => {
	const onSubmit = vi.fn();

	render(<MfaChallengeCard onSubmit={onSubmit} />);
	await userEvent.click(firstDigit());
	await userEvent.keyboard("123456");

	await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ method: "totp", code: "123456" }));
	expect(onSubmit).toHaveBeenCalledOnce();
});

it("clears a wrong code, says why and puts the focus back on its first digit", async () => {
	render(
		<MfaChallengeCard
			onSubmit={async () => {
				throw new Error("That code is wrong");
			}}
		/>,
	);
	await userEvent.click(firstDigit());
	await userEvent.keyboard("000000");

	expect(await screen.findByRole("alert")).toHaveTextContent("That code is wrong");
	await waitFor(() => expect(digits().map((digit) => digit.value)).toEqual(["", "", "", "", "", ""]));
	await waitFor(() => expect(firstDigit()).toHaveFocus());
});

it("names each digit in the app's words when it gives them", () => {
	render(
		<MfaChallengeCard onSubmit={vi.fn()} digitLabel={(position, length) => `Chiffre ${position} sur ${length}`} />,
	);

	expect(digits().map((digit) => digit.getAttribute("aria-label"))).toEqual([
		"Chiffre 1 sur 6",
		"Chiffre 2 sur 6",
		"Chiffre 3 sur 6",
		"Chiffre 4 sur 6",
		"Chiffre 5 sur 6",
		"Chiffre 6 sur 6",
	]);
});
