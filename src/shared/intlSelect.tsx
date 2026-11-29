import { type ComboboxData, Group, type SelectProps, Text } from "@mantine/core";
import type { ReactNode } from "react";

export interface IntlSelectProps extends Omit<SelectProps, "data"> {
	/** Codes listed first, under their own heading */
	pinned?: string[];
	/** Heading of the pinned codes @default "Pinned" */
	pinnedLabel?: string;
	/** Names and sorts the options in this language. Replaces the provider's locale. */
	locale?: string;
}

const pairs = (letters: string) => [...letters].flatMap((first) => [...letters].map((second) => first + second));

let regions: string[] | undefined;

let languages: string[] | undefined;

/** ISO 3166-1 alpha-2 codes the browser can name, plus Kosovo's XK, without reserved and grouping codes */
export function regionCodes() {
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

/** ISO 639-1 codes the browser can name */
export function languageCodes() {
	if (!languages) {
		const names = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });

		languages = pairs("abcdefghijklmnopqrstuvwxyz").filter(
			(code) => names.of(code) !== undefined && new Intl.Locale(code).language === code,
		);
	}

	return languages;
}

export function intlData(
	codes: readonly string[],
	name: (code: string) => string,
	{
		pinned,
		pinnedLabel,
		allLabel,
		locale,
	}: { pinned?: string[]; pinnedLabel: string; allLabel: string; locale?: string },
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

/** An option with its name, an optional flag before it and a detail such as the code after it */
export function optionRenderer(
	detail: (code: string) => ReactNode,
	before?: (code: string) => ReactNode,
): SelectProps["renderOption"] {
	return ({ option }) => (
		<Group justify="space-between" wrap="nowrap" gap="sm" w="100%">
			<Group gap="xs" wrap="nowrap" miw={0}>
				{before?.(option.value)}
				<Text inherit truncate>
					{option.label}
				</Text>
			</Group>
			<Text inherit c="dimmed" ff="monospace" style={{ flexShrink: 0 }}>
				{detail(option.value)}
			</Text>
		</Group>
	);
}
