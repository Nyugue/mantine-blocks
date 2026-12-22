import { Badge, Text } from "@mantine/core";
import { formatNumber } from "../core/format";
import { useFormatSettings } from "../theme/BlocksProvider";

export function Count({ value, variant = "badge" }: { value: number; variant?: "badge" | "text" }) {
	const [{ locale }] = useFormatSettings();

	if (variant === "text") {
		return (
			<Text span size="detail" c="dimmed">
				{formatNumber(value, { locale, compact: true })}
			</Text>
		);
	}

	return (
		<Badge variant="light" color="neutral">
			{formatNumber(value, { locale, compact: true })}
		</Badge>
	);
}
