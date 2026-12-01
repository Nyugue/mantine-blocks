import {
	ActionIcon,
	Drawer,
	type DrawerRootProps,
	type Factory,
	factory,
	Group,
	Stack,
	Text,
	Tooltip,
	useProps,
} from "@mantine/core";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { formatNumber } from "../../core/format";
import { useShortcut } from "../../hooks/useShortcut";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { ShortcutHint } from "../ShortcutHint/ShortcutHint";

export interface RecordDrawerProps extends Omit<DrawerRootProps, "title" | "children" | "position"> {
	/** The record's name, which also names the drawer for screen readers */
	title: ReactNode;
	/** Shown under the title, such as a status badge */
	status?: ReactNode;
	/** Buttons or a menu, before the record arrows */
	actions?: ReactNode;
	/** The record, from 0, among the ones the arrows move through */
	position?: { index: number; total: number };
	/** Adds an arrow and the `k` key */
	onPrevious?: () => void;
	/** Adds an arrow and the `j` key */
	onNext?: () => void;
	/** The record's details */
	children?: ReactNode;
	/** @default "Previous" */
	previousLabel?: string;
	/** @default "Next" */
	nextLabel?: string;
	/** @default "Close" */
	closeLabel?: string;
	/** @default (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` */
	positionLabel?: (position: number, total: number, formattedPosition: string, formattedTotal: string) => ReactNode;
	/** Groups `j` and `k` in the shortcuts dialog @default "Record" */
	shortcutsGroup?: string;
}

export type RecordDrawerFactory = Factory<{
	props: RecordDrawerProps;
}>;

const defaultProps = {
	size: "md",
	previousLabel: "Previous",
	nextLabel: "Next",
	closeLabel: "Close",
	positionLabel: (_: number, __: number, formattedPosition: string, formattedTotal: string) =>
		`${formattedPosition} of ${formattedTotal}`,
	shortcutsGroup: "Record",
} satisfies Partial<RecordDrawerProps>;

export const RecordDrawer = factory<RecordDrawerFactory>((_props) => {
	"use memo";

	const {
		title,
		status,
		actions,
		position: record,
		onPrevious,
		onNext,
		children,
		previousLabel,
		nextLabel,
		closeLabel,
		positionLabel,
		shortcutsGroup,
		opened,
		...others
	} = useProps("RecordDrawer", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const format = (value: number) => formatNumber(value, { locale });

	const hasPrevious = onPrevious !== undefined && (!record || record.index > 0);
	const hasNext = onNext !== undefined && (!record || record.index < record.total - 1);

	const previous = () => hasPrevious && onPrevious?.();
	const next = () => hasNext && onNext?.();

	useShortcut(opened && onPrevious ? "k" : null, previous, { description: previousLabel, group: shortcutsGroup });
	useShortcut(opened && onNext ? "j" : null, next, { description: nextLabel, group: shortcutsGroup });

	const arrow = (
		label: string,
		keys: "j" | "k",
		enabled: boolean,
		onClick: (() => void) | undefined,
		icon: ReactNode,
	) =>
		onClick && (
			<Tooltip
				label={
					<Group gap="xs" wrap="nowrap">
						{label}
						<ShortcutHint keys={keys} />
					</Group>
				}
				withArrow
			>
				<ActionIcon
					variant="subtle"
					color="neutral"
					aria-label={label}
					aria-disabled={!enabled}
					data-disabled={!enabled || undefined}
					onClick={onClick}
				>
					{icon}
				</ActionIcon>
			</Tooltip>
		);

	return (
		<Drawer.Root position="right" opened={opened} {...others}>
			<Drawer.Overlay />
			<Drawer.Content>
				<Drawer.Header>
					<Stack gap={0} miw={0}>
						<Drawer.Title fz="lg" fw={600}>
							{title}
						</Drawer.Title>
						{status}
					</Stack>

					<Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
						{actions}
						{record && (
							<Text size="xs" c="dimmed" style={{ whiteSpace: "nowrap" }}>
								{positionLabel(record.index + 1, record.total, format(record.index + 1), format(record.total))}
							</Text>
						)}
						{arrow(previousLabel, "k", hasPrevious, onPrevious && previous, <IconChevronUp size="1em" aria-hidden />)}
						{arrow(nextLabel, "j", hasNext, onNext && next, <IconChevronDown size="1em" aria-hidden />)}
						<Drawer.CloseButton aria-label={closeLabel} />
					</Group>
				</Drawer.Header>

				<Drawer.Body>{children}</Drawer.Body>
			</Drawer.Content>
		</Drawer.Root>
	);
});

RecordDrawer.displayName = "mantine-blocks/RecordDrawer";
