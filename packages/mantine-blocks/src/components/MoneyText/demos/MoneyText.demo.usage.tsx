import type { MantineDemo } from "@mantinex/demo";
import { attributes, localeControl } from "../../../../../../docs/demoCode";
import { MoneyText, type MoneyTextProps } from "../MoneyText";

const code = (props: Record<string, unknown>) => `
import { MoneyText } from "mantine-blocks";

function Demo() {
  return <MoneyText${attributes(props, ["value"])} />;
}
`;

function Demo({ value, currency, locale, ...props }: Partial<Omit<MoneyTextProps, "value">> & { value?: string }) {
	return (
		<MoneyText
			value={Number(value ?? 123456)}
			{...props}
			currency={currency || undefined}
			locale={locale || undefined}
		/>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "123456", libraryValue: null },
		{
			prop: "currency",
			type: "select",
			initialValue: "",
			libraryValue: "",
			data: [{ value: "", label: "Provider" }, "EUR", "USD", "GBP", "JPY"],
		},
		{ prop: "compact", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "wholeUnits", type: "boolean", initialValue: false, libraryValue: false },
		localeControl,
	],
};
