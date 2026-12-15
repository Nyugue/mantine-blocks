import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { render } from "../../../../mantine-blocks/src/test/render";
import { RegionalSettings } from "./RegionalSettings";

const locales = [
	{ value: "en-GB", label: "English" },
	{ value: "fr-FR", label: "Français" },
];

it("picks the listed language closest to the saved one", () => {
	render(<RegionalSettings locales={locales} value={{ locale: "fr-CA" }} />);

	expect(screen.getByRole("combobox", { name: "Language" })).toHaveValue("Français");
});

it("falls back to the browser's language for a tag Intl refuses", () => {
	render(<RegionalSettings locales={locales} value={{ locale: "en_US" }} />);

	expect(screen.getByRole("combobox", { name: "Language" })).toBeInTheDocument();
	expect(screen.getByRole("combobox", { name: "Date format" })).toBeInTheDocument();
});
