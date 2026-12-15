import {
	ActionIcon,
	Drawer,
	type DrawerRootProps,
	type DrawerStylesNames,
	type Factory,
	factory,
	Group,
	type StylesApiProps,
	Text,
	Tooltip,
	useProps,
	useResolvedStylesApi,
	useStyles,
} from "@mantine/core";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { useShortcut } from "../../hooks/useShortcut";
import { defaultPositionLabel, formatPosition, type PositionLabel } from "../../shared/positionLabel";
import type { RecordId } from "../../shared/record";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { ShortcutHint } from "../ShortcutHint/ShortcutHint";

export type RecordDrawerStylesNames = DrawerStylesNames | "controls" | "position" | "step";

export interface RecordDrawerProps
	extends Omit<
			DrawerRootProps,
			"title" | "children" | "position" | "classNames" | "styles" | "vars" | "unstyled" | "attributes"
		>,
		StylesApiProps<RecordDrawerFactory> {
	/** The record's name, which also names the drawer for screen readers */
	title: ReactNode;
	/** Buttons or a menu, before the record arrows */
	actions?: ReactNode;
	/** The record, from 0, among the ones the arrows move through */
	recordPosition?: { index: number; total: number };
	/** Adds an arrow and the `k` key */
	onPrevious?: () => void;
	/** Adds an arrow and the `j` key */
	onNext?: () => void;
	/** The records the arrows move through, by id, such as a table's page: with `recordId` and `onRecordChange`, in place of `position`, `onPrevious` and `onNext` */
	recordIds?: RecordId[];
	/** The open record's id, among `recordIds` */
	recordId?: RecordId | null;
	/** Opens the record before or after it in `recordIds`, from an arrow or the `j` and `k` keys */
	onRecordChange?: (id: RecordId) => void;
	/** The record's details */
	children?: ReactNode;
	/** @default "Previous" */
	previousLabel?: string;
	/** @default "Next" */
	nextLabel?: string;
	/** @default "Close" */
	closeLabel?: string;
	/** @default (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` */
	positionLabel?: PositionLabel;
	/** Groups `j` and `k` in the shortcuts dialog @default "Record" */
	shortcutsGroup?: string;
	/** Shows a handle on its edge that drags it between `snapPoints` @default true */
	withHandle?: boolean;
	/** The widths the handle drags it between, in pixels or as a share of the window. It opens at the first. @default [440, "60%", "90%"] */
	snapPoints?: (number | string)[];
	/** `false` leaves the page behind it in view and in reach, with `trapFocus`, `lockScroll` and `closeOnClickOutside` off @default true */
	withOverlay?: boolean;
}

export type RecordDrawerFactory = Factory<{
	props: RecordDrawerProps;
	stylesNames: RecordDrawerStylesNames;
}>;

const defaultProps = {
	previousLabel: "Previous",
	nextLabel: "Next",
	closeLabel: "Close",
	positionLabel: defaultPositionLabel,
	shortcutsGroup: "Record",
	withOverlay: true,
	withHandle: true,
	snapPoints: [440, "60%", "90%"],
} satisfies Partial<RecordDrawerProps>;

export const RecordDrawer = factory<RecordDrawerFactory>((_props) => {
	"use memo";

	const props = useProps("RecordDrawer", defaultProps, _props);
	const {
		title,
		actions,
		recordPosition,
		onPrevious: ownPrevious,
		onNext: ownNext,
		recordIds,
		recordId,
		onRecordChange,
		children,
		previousLabel,
		nextLabel,
		closeLabel,
		positionLabel,
		shortcutsGroup,
		withOverlay,
		withHandle,
		snapPoints,
		defaultActiveSnapPoint,
		opened,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<RecordDrawerFactory>({
		name: "RecordDrawer",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});
	const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<RecordDrawerFactory>({
		classNames,
		styles,
		props,
	});

	const [{ locale }] = useFormatSettings();

	const index = recordIds?.findIndex((id) => String(id) === String(recordId)) ?? -1;
	const listed = onRecordChange !== undefined && index >= 0;
	const step = (offset: number) => {
		const id = recordIds?.[index + offset];

		if (id !== undefined) {
			onRecordChange?.(id);
		}
	};
	const record = recordPosition ?? (listed && recordIds ? { index, total: recordIds.length } : undefined);
	const onPrevious = ownPrevious ?? (listed ? () => step(-1) : undefined);
	const onNext = ownNext ?? (listed ? () => step(1) : undefined);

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
					{...getStyles("step")}
				>
					{icon}
				</ActionIcon>
			</Tooltip>
		);

	return (
		<Drawer.Root
			position="right"
			opened={opened}
			withHandle={withHandle}
			snapPoints={withHandle ? snapPoints : undefined}
			defaultActiveSnapPoint={defaultActiveSnapPoint ?? (withHandle ? snapPoints?.[0] : undefined)}
			{...(!withOverlay && { trapFocus: false, lockScroll: false, closeOnClickOutside: false })}
			classNames={resolvedClassNames}
			styles={resolvedStyles}
			unstyled={unstyled}
			attributes={attributes}
			{...others}
		>
			{withOverlay && <Drawer.Overlay />}
			<Drawer.Content>
				<Drawer.Header>
					<Drawer.Title miw={0}>{title}</Drawer.Title>

					<Group gap="xs" wrap="nowrap" {...getStyles("controls", { style: { flexShrink: 0 } })}>
						{actions}
						{record && (
							<Text size="xs" c="dimmed" {...getStyles("position", { style: { whiteSpace: "nowrap" } })}>
								{formatPosition(record, positionLabel, locale)}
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
