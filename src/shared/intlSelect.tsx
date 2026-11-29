import type { ComboboxData, SelectProps } from "@mantine/core";
import { type CSSProperties, type ReactNode, useMemo } from "react";
import { useFormatSettings } from "../theme/BlocksProvider";

export interface IntlSelectProps extends Omit<SelectProps, "data"> {
	/** Codes listed first, under their own heading */
	pinned?: string[];
	/** Heading of the pinned codes @default "Pinned" */
	pinnedLabel?: string;
	/** Names and sorts the options in this language. Replaces the provider's locale. */
	locale?: string;
}

interface IntlDataOptions {
	pinned?: string[];
	pinnedLabel: string;
	allLabel: string;
	locale?: string;
}

const pairs = (letters: string) => [...letters].flatMap((first) => [...letters].map((second) => first + second));

let regions: string[] | undefined;

let languages: string[] | undefined;

/** ISO 3166-1 alpha-2 codes the browser can name, plus Kosovo's XK, without reserved and grouping codes */
function regionCodes() {
	if (!regions) {
		const names = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });

		regions = pairs("ABCDEFGHIJKLMNOPQRSTUVWXYZ").filter(
			(code) =>
				!/^(AA|AC|CP|CQ|DG|EA|EU|EZ|IC|Q[M-Z]|TA|UN|X[A-JL-Z]|ZZ)$/.test(code) &&
				names.of(code) !== undefined &&
				new Intl.Locale(`und-${code}`).region === code,
		);
	}

	return regions;
}

function languageCodes() {
	if (!languages) {
		const names = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });

		languages = pairs("abcdefghijklmnopqrstuvwxyz").filter(
			(code) => names.of(code) !== undefined && new Intl.Locale(code).language === code,
		);
	}

	return languages;
}

const codesOf = {
	region: regionCodes,
	currency: () => Intl.supportedValuesOf("currency"),
	language: languageCodes,
	timeZone: () => Intl.supportedValuesOf("timeZone"),
};

export const intlSelectDefaults = {
	searchable: true,
	pinnedLabel: "Pinned",
} satisfies Partial<IntlSelectProps>;

function intlData(
	codes: readonly string[],
	name: (code: string) => string,
	{ pinned, pinnedLabel, allLabel, locale }: IntlDataOptions,
): ComboboxData {
	const items = codes
		.map((code) => ({ value: code, label: name(code) }))
		.sort((first, second) => first.label.localeCompare(second.label, locale));

	if (!pinned?.length) return items;

	return [
		{ group: pinnedLabel, items: pinned.flatMap((code) => items.filter((item) => item.value === code)) },
		{ group: allLabel, items: items.filter((item) => !pinned.includes(item.value)) },
	];
}

export function useIntlData(type: keyof typeof codesOf, { pinned, pinnedLabel, allLabel, locale }: IntlDataOptions) {
	const [settings] = useFormatSettings();
	const resolved = locale ?? settings.locale;

	return useMemo(() => {
		const name =
			type === "timeZone"
				? (zone: string) => zone.replaceAll("_", " ")
				: (code: string) => new Intl.DisplayNames(resolved, { type }).of(code) ?? code;

		return intlData(codesOf[type](), name, {
			pinned,
			pinnedLabel,
			allLabel,
			locale: resolved,
		});
	}, [type, pinned, pinnedLabel, allLabel, resolved]);
}

const optionStyle: CSSProperties = {
	display: "flex",
	justifyContent: "space-between",
	gap: "var(--mantine-spacing-sm)",
	width: "100%",
};

const nameStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	gap: "var(--mantine-spacing-xs)",
	minWidth: 0,
};

const labelStyle: CSSProperties = {
	overflow: "hidden",
	textOverflow: "ellipsis",
	whiteSpace: "nowrap",
};

const detailStyle: CSSProperties = {
	flexShrink: 0,
	color: "var(--mantine-color-dimmed)",
	fontFamily: "var(--mantine-font-family-monospace)",
};

export function optionRenderer(
	detail: (code: string) => ReactNode,
	flag?: (code: string) => ReactNode,
): SelectProps["renderOption"] {
	return ({ option }) => (
		<span style={optionStyle}>
			<span style={nameStyle}>
				{flag?.(option.value)}
				<span style={labelStyle}>{option.label}</span>
			</span>
			<span style={detailStyle}>{detail(option.value)}</span>
		</span>
	);
}
