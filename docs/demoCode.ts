function attribute(name: string, value: unknown, numeric: string[]) {
	if (value === true) {
		return ` ${name}`;
	}

	return numeric.includes(name) || typeof value !== "string" ? ` ${name}={${value}}` : ` ${name}="${value}"`;
}

export function attributes(props: Record<string, unknown>, numeric: string[] = []) {
	return Object.entries(props)
		.map(([name, value]) => attribute(name, value, numeric))
		.join("");
}

export const locales = [
	{ value: "en-US", label: "English (US)" },
	{ value: "en-GB", label: "English (UK)" },
	{ value: "fr-FR", label: "Français" },
	{ value: "de-DE", label: "Deutsch" },
	{ value: "ja-JP", label: "日本語" },
	{ value: "ar-EG", label: "العربية" },
	{ value: "hi-IN", label: "हिन्दी" },
];

export const localeControl = {
	prop: "locale",
	type: "select" as const,
	initialValue: "",
	libraryValue: "",
	data: [{ value: "", label: "Provider" }, ...locales],
};
