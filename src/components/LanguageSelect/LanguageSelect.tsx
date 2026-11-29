import { type Factory, factory, Select, useProps } from "@mantine/core";
import { useMemo } from "react";
import { type IntlSelectProps, intlData, languageCodes, optionRenderer } from "../../shared/intlSelect";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface LanguageSelectProps extends IntlSelectProps {
	/** Heading of the other languages when some are pinned @default "All languages" */
	allLabel?: string;
}

export type LanguageSelectFactory = Factory<{
	props: LanguageSelectProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	searchable: true,
	pinnedLabel: "Pinned",
	allLabel: "All languages",
} satisfies Partial<LanguageSelectProps>;

export const LanguageSelect = factory<LanguageSelectFactory>((_props) => {
	const { pinned, pinnedLabel, allLabel, locale, ...others } = useProps("LanguageSelect", defaultProps, _props);

	const [settings] = useFormatSettings();
	const resolved = locale ?? settings.locale;

	const data = useMemo(() => {
		const names = new Intl.DisplayNames(resolved, { type: "language" });

		return intlData(languageCodes(), (code) => names.of(code) ?? code, {
			pinned,
			pinnedLabel,
			allLabel,
			locale: resolved,
		});
	}, [pinned, pinnedLabel, allLabel, resolved]);

	return <Select data={data} renderOption={optionRenderer((code) => code)} {...others} />;
});

LanguageSelect.displayName = "mantine-blocks/LanguageSelect";
