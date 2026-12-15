import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Progress,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import { formatNumber, tabularStyle, useFormatSettings } from "mantine-blocks";
import { type ReactNode, useId } from "react";

export type UsageMeterStylesNames = "root" | "header" | "label" | "value" | "bar" | "description";

export interface UsageMeterProps extends BoxProps, StylesApiProps<UsageMeterFactory>, ElementProps<"div"> {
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
	stylesNames: UsageMeterStylesNames;
}>;

const defaultProps = {
	warnAt: 0.8,
	usedLabel: (_: number, __: number, formattedUsed: string, formattedLimit: string) =>
		`${formattedUsed} / ${formattedLimit}`,
	unlimitedLabel: (_: number, formatted: string) => `${formatted} · Unlimited`,
} satisfies Partial<UsageMeterProps>;

function toneOf(ratio: number, warnAt: number) {
	if (ratio > 1) {
		return "danger";
	}

	return ratio >= warnAt ? "warning" : undefined;
}

export const UsageMeter = factory<UsageMeterFactory>((_props) => {
	"use memo";

	const props = useProps("UsageMeter", defaultProps, _props);
	const {
		label,
		used,
		limit,
		warnAt,
		compact,
		description,
		usedLabel,
		unlimitedLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<UsageMeterFactory>({
		name: "UsageMeter",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const id = useId();

	const [{ locale }] = useFormatSettings();
	const format = (value: number) => formatNumber(value, { locale, compact });

	const limited = limit !== undefined && limit !== null;
	const ratio = limited && used > 0 ? used / limit : 0;
	const tone = limited ? toneOf(ratio, warnAt) : undefined;
	const amount = limited ? usedLabel(used, limit, format(used), format(limit)) : unlimitedLabel(used, format(used));

	return (
		<Box {...getStyles("root")} {...others}>
			<Group justify="space-between" gap="sm" wrap="nowrap" mb={6} {...getStyles("header")}>
				<Text id={id} size="sm" fw={500} {...getStyles("label")}>
					{label}
				</Text>
				<Group gap="0.3em" wrap="nowrap" c={tone ?? "dimmed"} {...getStyles("value", { style: tabularStyle })}>
					{tone && <IconAlertTriangle size="1em" aria-hidden />}
					<Text size="sm" fw={tone ? 500 : undefined}>
						{amount}
					</Text>
				</Group>
			</Group>

			{limited && (
				<Progress.Root size="sm" {...getStyles("bar")}>
					<Progress.Section
						value={Math.min(ratio, 1) * 100}
						color={tone}
						aria-labelledby={id}
						aria-valuetext={amount}
					/>
				</Progress.Root>
			)}

			{description && (
				<Text size="xs" c="dimmed" mt={6} {...getStyles("description")}>
					{description}
				</Text>
			)}
		</Box>
	);
});

UsageMeter.displayName = "mantine-saas-kit/UsageMeter";
