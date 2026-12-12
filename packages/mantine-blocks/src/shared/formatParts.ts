export function formatParts(currency: string, locale: string | undefined) {
	const parts = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(1234567.5);
	const part = (type: Intl.NumberFormatPartTypes) => parts.find((item) => item.type === type)?.value;
	const position = (type: Intl.NumberFormatPartTypes) => parts.findIndex((item) => item.type === type);

	return {
		symbol: part("currency") ?? currency,
		symbolAfter: position("currency") > position("integer"),
		group: part("group") ?? ",",
		decimal: part("decimal") ?? ".",
	};
}
