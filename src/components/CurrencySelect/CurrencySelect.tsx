import { type Factory, factory, Select, useProps } from "@mantine/core";
import { useMemo } from "react";
import { type IntlSelectProps, intlData, optionRenderer } from "../../shared/intlSelect";
import { useFormatSettings } from "../../theme/BlocksProvider";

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

	const [settings] = useFormatSettings();
	const resolved = locale ?? settings.locale;

	const data = useMemo(() => {
		const names = new Intl.DisplayNames(resolved, { type: "currency" });

		return intlData(Intl.supportedValuesOf("currency"), (code) => names.of(code) ?? code, {
			pinned,
			pinnedLabel,
			allLabel,
			locale: resolved,
		});
	}, [pinned, pinnedLabel, allLabel, resolved]);

	return <Select data={data} renderOption={optionRenderer((code) => code)} {...others} />;
});

CurrencySelect.displayName = "mantine-blocks/CurrencySelect";
