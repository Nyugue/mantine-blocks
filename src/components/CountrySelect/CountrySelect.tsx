import { type Factory, factory, Select, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { type IntlSelectProps, intlSelectDefaults, optionRenderer, useIntlData } from "../../shared/intlSelect";
import classes from "./CountrySelect.module.css";

export interface CountrySelectProps extends IntlSelectProps {
	/** Draws flags: `true` for emoji, which Windows shows as two letters, or a function returning each flag's image URL. `iso2` is lowercase. */
	withFlags?: boolean | ((country: { iso2: string }) => string);
	/** Heading of the other countries when some are pinned @default "All countries" */
	allLabel?: string;
}

export type CountrySelectFactory = Factory<{
	props: CountrySelectProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	...intlSelectDefaults,
	allLabel: "All countries",
} satisfies Partial<CountrySelectProps>;

const emojiFlag = (code: string) => String.fromCodePoint(...[...code].map((letter) => 0x1f1a5 + letter.charCodeAt(0)));

export const CountrySelect = factory<CountrySelectFactory>((_props) => {
	"use memo";

	const { pinned, pinnedLabel, allLabel, locale, withFlags, value, defaultValue, onChange, ...others } = useProps(
		"CountrySelect",
		defaultProps,
		_props,
	);

	const data = useIntlData("region", { pinned, pinnedLabel, allLabel, locale });

	const [selected, setSelected] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });

	const flag = (code: string) =>
		typeof withFlags === "function" ? (
			<img className={classes.flag} src={withFlags({ iso2: code.toLowerCase() })} alt="" />
		) : (
			emojiFlag(code)
		);

	return (
		<Select
			data={data}
			value={selected}
			onChange={setSelected}
			leftSection={withFlags && selected && flag(selected)}
			renderOption={optionRenderer((code) => code, withFlags ? flag : undefined)}
			{...others}
		/>
	);
});

CountrySelect.displayName = "mantine-blocks/CountrySelect";
