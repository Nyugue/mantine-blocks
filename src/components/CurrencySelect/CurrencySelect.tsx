import { type Factory, factory, Select, useProps } from "@mantine/core";
import { type IntlSelectProps, optionRenderer, useIntlData } from "../../shared/intlSelect";

export interface CurrencySelectProps extends IntlSelectProps {
	/** Heading of the other currencies when some are pinned @default "All currencies" */
	allLabel?: string;
}

export type CurrencySelectFactory = Factory<{
	props: CurrencySelectProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	searchable: true,
	pinnedLabel: "Pinned",
	allLabel: "All currencies",
} satisfies Partial<CurrencySelectProps>;

export const CurrencySelect = factory<CurrencySelectFactory>((_props) => {
	const { pinned, pinnedLabel, allLabel, locale, ...others } = useProps("CurrencySelect", defaultProps, _props);

	const data = useIntlData("currency", { pinned, pinnedLabel, allLabel, locale });

	return <Select data={data} renderOption={optionRenderer((code) => code)} {...others} />;
});

CurrencySelect.displayName = "mantine-blocks/CurrencySelect";
