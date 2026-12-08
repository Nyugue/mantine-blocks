import {
	ActionIcon,
	Box,
	Drawer,
	type DrawerRootProps,
	type Factory,
	factory,
	Group,
	Text,
	Tooltip,
	useProps,
} from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import {
	type CSSProperties,
	createContext,
	type KeyboardEvent,
	type PointerEvent,
	type ReactNode,
	use,
	useState,
} from "react";
import { useShortcut } from "../../hooks/useShortcut";
import { defaultPositionLabel, formatPosition, type PositionLabel } from "../../shared/positionLabel";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { ShortcutHint } from "../ShortcutHint/ShortcutHint";
import classes from "./RecordDrawer.module.css";

export interface RecordDrawerProps extends Omit<DrawerRootProps, "title" | "children" | "position"> {
	/** The record's name, which also names the drawer for screen readers */
	title: ReactNode;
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
	positionLabel?: PositionLabel;
	/** Groups `j` and `k` in the shortcuts dialog @default "Record" */
	shortcutsGroup?: string;
	/** Keeps the width the user drags it to in local storage under this key. Double-click the edge to go back to `size`. Without a key, drawers of one `size` share their width. */
	storageKey?: string;
	/** `false` leaves the page behind it in view and in reach, with `trapFocus`, `lockScroll` and `closeOnClickOutside` off @default true */
	withOverlay?: boolean;
	/** Accessible name of the edge that resizes it @default "Resize" */
	resizeLabel?: string;
}

export type RecordDrawerFactory = Factory<{
	props: RecordDrawerProps;
}>;

const defaultProps = {
	size: "md",
	previousLabel: "Previous",
	nextLabel: "Next",
	closeLabel: "Close",
	positionLabel: defaultPositionLabel,
	shortcutsGroup: "Record",
	withOverlay: true,
	resizeLabel: "Resize",
} satisfies Partial<RecordDrawerProps>;

const minWidth = 320;

const clampWidth = (width: number) => Math.round(Math.min(Math.max(width, minWidth), window.innerWidth - 80));

interface ResizeHandleProps {
	width: number | undefined;
	label: string;
	onResize: (width: number) => void;
	onReset: () => void;
}

const ResizeContext = createContext<ResizeHandleProps | null>(null);

const drawerWidth = (handle: HTMLElement) => handle.parentElement?.getBoundingClientRect().width ?? minWidth;

function ResizeHandle({ width, label, onResize, onReset }: ResizeHandleProps) {
	const [active, setActive] = useState(false);

	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		if (event.button !== 0) return;

		event.preventDefault();

		const handle = event.currentTarget;
		const start = drawerWidth(handle);
		const startX = event.clientX;

		const move = (moved: globalThis.PointerEvent) => onResize(clampWidth(start + startX - moved.clientX));
		const stop = () => {
			handle.removeEventListener("pointermove", move);
			handle.removeEventListener("pointerup", stop);
			handle.removeEventListener("pointercancel", stop);
			setActive(false);
		};

		handle.setPointerCapture(event.pointerId);
		handle.addEventListener("pointermove", move);
		handle.addEventListener("pointerup", stop);
		handle.addEventListener("pointercancel", stop);
		setActive(true);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const step = event.shiftKey ? 50 : 10;
		const current = drawerWidth(event.currentTarget);
		const sizes: Record<string, number> = {
			ArrowLeft: current + step,
			ArrowRight: current - step,
			Home: minWidth,
			End: window.innerWidth,
		};
		const next = sizes[event.key];

		if (next === undefined) return;

		event.preventDefault();
		onResize(clampWidth(next));
	};

	return (
		<Box
			role="separator"
			tabIndex={0}
			aria-label={label}
			aria-orientation="vertical"
			aria-valuemin={minWidth}
			aria-valuenow={width}
			data-active={active || undefined}
			className={classes.handle}
			onPointerDown={onPointerDown}
			onKeyDown={onKeyDown}
			onDoubleClick={onReset}
		/>
	);
}

function DrawerScroll({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
	const handle = use(ResizeContext);

	return (
		<>
			<div style={{ ...style, overflowY: "auto" }}>{children}</div>
			{handle && <ResizeHandle {...handle} />}
		</>
	);
}

export const RecordDrawer = factory<RecordDrawerFactory>((_props) => {
	"use memo";

	const {
		title,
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
		storageKey,
		withOverlay,
		resizeLabel,
		opened,
		size,
		...others
	} = useProps("RecordDrawer", defaultProps, _props);

	const [width, setWidth, resetWidth] = useLocalStorage<number | undefined>({
		key: storageKey ?? `mantine-blocks:record-drawer:${size}`,
		defaultValue: undefined,
	});

	const [{ locale }] = useFormatSettings();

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
		<ResizeContext value={{ width, label: resizeLabel, onResize: setWidth, onReset: resetWidth }}>
			<Drawer.Root
				position="right"
				opened={opened}
				size={width ?? size}
				scrollAreaComponent={DrawerScroll}
				{...(!withOverlay && { trapFocus: false, lockScroll: false, closeOnClickOutside: false })}
				{...others}
			>
				{withOverlay && <Drawer.Overlay />}
				<Drawer.Content pos="relative">
					<Drawer.Header>
						<Drawer.Title fz="lg" fw={600} miw={0}>
							{title}
						</Drawer.Title>

						<Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
							{actions}
							{record && (
								<Text size="xs" c="dimmed" style={{ whiteSpace: "nowrap" }}>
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
		</ResizeContext>
	);
});

RecordDrawer.displayName = "mantine-blocks/RecordDrawer";
