import { Badge } from "@mantine/core";
import { formatNumber } from "../core/format";
import { useFormatSettings } from "../theme/BlocksProvider";

/** A count after a label, such as a nav item's or a tab's */
export function Count({ value }: { value: number }) {
	const [{ locale }] = useFormatSettings();

	return (
		<Badge size="sm" variant="light" color="neutral">
			{formatNumber(value, { locale, compact: true })}
		</Badge>
	);
}
