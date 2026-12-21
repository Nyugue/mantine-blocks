import type { ComboboxData, SelectProps } from "@mantine/core";
import { type CSSProperties, type ReactNode, useMemo } from "react";
import { useFormatSettings, useHydrated } from "../theme/BlocksProvider";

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
	timeZone: () => ["UTC", ...Intl.supportedValuesOf("timeZone").filter((zone) => zone !== "UTC")],
};

export const intlSelectDefaults = {
	searchable: true,
	pinnedLabel: "Pinned",
} satisfies Partial<IntlSelectProps>;

const displayNames = new Map<string, Intl.DisplayNames>();

/** The code's name in the locale, or the code itself when the runtime can't name it */
export function intlName(type: keyof typeof codesOf, code: string, locale?: string) {
	if (type === "timeZone") {
		return code.replaceAll("_", " ");
	}

	const key = `${type}|${locale}`;
	let names = displayNames.get(key);

	if (!names) {
		names = new Intl.DisplayNames(locale, { type });
		displayNames.set(key, names);
	}

	try {
		return names.of(code) ?? code;
	} catch {
		return code;
	}
}

/** Every code of the type, named and sorted in the locale, or the provider's. With neither, none until the page has hydrated, since the names are in the browser's language. */
export function useIntlOptions(type: keyof typeof codesOf, locale?: string) {
	const [settings] = useFormatSettings();
	const resolved = locale ?? settings.locale;
	const hydrated = useHydrated();

	return useMemo(() => {
		if (resolved === undefined && !hydrated) {
			return [];
		}

		return codesOf[type]()
			.map((code) => ({ value: code, label: intlName(type, code, resolved) }))
			.sort((first, second) => first.label.localeCompare(second.label, resolved));
	}, [type, resolved, hydrated]);
}

export function useIntlData(type: keyof typeof codesOf, { pinned, pinnedLabel, allLabel, locale }: IntlDataOptions) {
	const items = useIntlOptions(type, locale);

	return useMemo((): ComboboxData => {
		if (!pinned?.length) {
			return items;
		}

		return [
			{ group: pinnedLabel, items: pinned.flatMap((code) => items.filter((item) => item.value === code)) },
			{ group: allLabel, items: items.filter((item) => !pinned.includes(item.value)) },
		];
	}, [items, pinned, pinnedLabel, allLabel]);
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
