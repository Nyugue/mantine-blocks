import {
	em,
	getBreakpointValue,
	type MantineBreakpoint,
	rem,
	useAppShellResize,
	useMantineTheme,
	useProps,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { usePreference } from "../shared/stores";
import { usePeek } from "./usePeek";
import { useShortcut } from "./useShortcut";

export interface AppFrameOptions {
	/** Width of the full sidebar @default 240 */
	sidebarWidth?: number | string;
	/** Width of the collapsed rail, which opens over the page on hover or focus @default 48 */
	railWidth?: number | string;
	/** Below it, the burger opens the navbar over the page instead of collapsing it to a rail @default "sm" */
	breakpoint?: MantineBreakpoint;
	/** Keeps the collapsed choice in the preferences under this key, and the dragged width under it with `-width` @default "mantine-blocks:sidebar" */
	storageKey?: string;
	/** Narrowest width the sidebar's edge drags to @default 180 */
	sidebarMinWidth?: number;
	/** Widest width the sidebar's edge drags to @default 480 */
	sidebarMaxWidth?: number;
	/** Accessible name of the sidebar's edge, which resizes it @default "Resize sidebar" */
	resizeLabel?: string;
	/** @default "Open navigation" */
	openNavigationLabel?: string;
	/** @default "Close navigation" */
	closeNavigationLabel?: string;
	/** @default "Collapse sidebar" */
	collapseLabel?: string;
	/** @default "Expand sidebar" */
	expandLabel?: string;
	/** Describes `mod+B` in the shortcuts dialog @default "Collapse or expand the sidebar" */
	shortcutDescription?: string;
}

const defaultOptions = {
	sidebarWidth: 240,
	railWidth: 48,
	breakpoint: "sm",
	storageKey: "mantine-blocks:sidebar",
	sidebarMinWidth: 180,
	sidebarMaxWidth: 480,
	resizeLabel: "Resize sidebar",
	openNavigationLabel: "Open navigation",
	closeNavigationLabel: "Close navigation",
	collapseLabel: "Collapse sidebar",
	expandLabel: "Expand sidebar",
	shortcutDescription: "Collapse or expand the sidebar",
} satisfies AppFrameOptions;

export function useAppFrame(options: AppFrameOptions = {}) {
	const {
		sidebarWidth,
		railWidth,
		breakpoint,
		storageKey,
		sidebarMinWidth,
		sidebarMaxWidth,
		resizeLabel,
		openNavigationLabel,
		closeNavigationLabel,
		collapseLabel,
		expandLabel,
		shortcutDescription,
	} = useProps("AppFrame", defaultOptions, options);

	const [opened, { toggle, close }] = useDisclosure();

	const theme = useMantineTheme();
	const phone = useMediaQuery(`(max-width: ${em(getBreakpointValue(breakpoint, theme.breakpoints) - 0.1)})`) ?? false;

	const [collapsed, setCollapsed] = usePreference(storageKey, false);
	const [draggedWidth, setDraggedWidth] = usePreference<number | undefined>(`${storageKey}-width`, undefined);

	const railed = collapsed && !phone;

	const { peeking, close: closePeek, targetProps } = usePeek(railed);

	const toggleCollapsed = () => {
		closePeek();
		setCollapsed((current) => !current);
	};

	useShortcut("mod+B", toggleCollapsed, { description: shortcutDescription });

	const resize = useAppShellResize({
		navbar: railed ? undefined : { min: sidebarMinWidth, max: sidebarMaxWidth, label: resizeLabel },
		initialSizes: draggedWidth === undefined ? undefined : { navbar: draggedWidth },
		onResizeEnd: (sizes) => setDraggedWidth(sizes.navbar),
	});

	const resetWidth = () => {
		resize.navbar.reset();
		setDraggedWidth(undefined);
	};

	const burgerLabel = () => {
		if (phone) {
			return opened ? closeNavigationLabel : openNavigationLabel;
		}

		return railed ? expandLabel : collapseLabel;
	};

	return {
		phone,
		navbar: { width: railed ? railWidth : sidebarWidth, breakpoint, collapsed: { mobile: !opened } },
		burger: {
			size: "sm",
			opened: phone && opened,
			onClick: phone ? toggle : toggleCollapsed,
			"aria-label": burgerLabel(),
			"aria-expanded": phone ? opened : !railed,
		},
		nav: { collapsed: railed && !peeking, onNavigate: close },
		navbarProps: {
			...targetProps,
			mod: { railed, peeking },
			p: "sm",
			style: { "--app-frame-sidebar-width": rem(draggedWidth ?? sidebarWidth) },
		},
		resize: railed ? undefined : { ...resize, navbar: { ...resize.navbar, reset: resetWidth } },
	};
}
