import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Progress,
	Text,
	useProps,
} from "@mantine/core";
import { type ReactNode, useId } from "react";
import { formatNumber, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface UsageMeterProps extends BoxProps, ElementProps<"div"> {
	/** What's counted, such as "Seats" */
	label: ReactNode;
	used: number;
	/** Without it, the use is unlimited and shows no bar */
	limit?: number | null;
	/** The share of the limit from which the meter warns @default 0.8 */
	warnAt?: number;
	/** Writes large numbers short, such as 12K */
	compact?: boolean;
	/** Under the bar, such as when the count resets */
	description?: ReactNode;
	/** @default (used, limit, formattedUsed, formattedLimit) => `${formattedUsed} / ${formattedLimit}` */
	usedLabel?: (used: number, limit: number, formattedUsed: string, formattedLimit: string) => string;
	/** @default (used, formatted) => `${formatted} · Unlimited` */
	unlimitedLabel?: (used: number, formatted: string) => string;
}

export type UsageMeterFactory = Factory<{
	props: UsageMeterProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	warnAt: 0.8,
	usedLabel: (_: number, __: number, formattedUsed: string, formattedLimit: string) =>
		`${formattedUsed} / ${formattedLimit}`,
	unlimitedLabel: (_: number, formatted: string) => `${formatted} · Unlimited`,
} satisfies Partial<UsageMeterProps>;

export const UsageMeter = factory<UsageMeterFactory>((_props) => {
	"use memo";

	const { label, used, limit, warnAt, compact, description, usedLabel, unlimitedLabel, ...others } = useProps(
		"UsageMeter",
		defaultProps,
		_props,
	);

	const id = useId();
	const [{ locale }] = useFormatSettings();
	const format = (value: number) => formatNumber(value, { locale, compact });

	const limited = limit !== undefined && limit !== null;
	const ratio = limited && limit > 0 ? used / limit : 0;
	const tone = !limited ? undefined : ratio > 1 ? "danger" : ratio >= warnAt ? "warning" : undefined;
	const amount = limited ? usedLabel(used, limit, format(used), format(limit)) : unlimitedLabel(used, format(used));

	return (
		<Box {...others}>
			<Group justify="space-between" gap="sm" wrap="nowrap" mb={6}>
				<Text id={id} size="sm" fw={500}>
					{label}
				</Text>
				<Text size="sm" c={tone ?? "dimmed"} fw={tone ? 500 : undefined} style={tabularStyle}>
					{amount}
				</Text>
			</Group>

			{limited && (
				<Progress.Root size="sm">
					<Progress.Section value={Math.min(ratio, 1) * 100} color={tone} aria-labelledby={id} />
				</Progress.Root>
			)}

			{description && (
				<Text size="xs" c="dimmed" mt={6}>
					{description}
				</Text>
			)}
		</Box>
	);
});

UsageMeter.displayName = "mantine-blocks/UsageMeter";
