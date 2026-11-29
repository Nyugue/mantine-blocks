import { type Factory, factory, Select, useProps } from "@mantine/core";
import { type IntlSelectProps, optionRenderer, useIntlData } from "../../shared/intlSelect";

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

	const data = useIntlData("language", { pinned, pinnedLabel, allLabel, locale });

	return <Select data={data} renderOption={optionRenderer((code) => code)} {...others} />;
});

LanguageSelect.displayName = "mantine-blocks/LanguageSelect";
