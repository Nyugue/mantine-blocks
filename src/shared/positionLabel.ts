import { formatNumber } from "../core/format";

export type PositionLabel = (
	position: number,
	total: number,
	formattedPosition: string,
	formattedTotal: string,
) => string;

export const defaultPositionLabel: PositionLabel = (_, __, formattedPosition, formattedTotal) =>
	`${formattedPosition} of ${formattedTotal}`;

export function formatPosition(
	{ index, total }: { index: number; total: number },
	label: PositionLabel,
	locale?: string,
) {
	return label(index + 1, total, formatNumber(index + 1, { locale }), formatNumber(total, { locale }));
}
