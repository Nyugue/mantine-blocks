import {
	em,
	getBreakpointValue,
	type MantineBreakpoint,
	useAppShellResize,
	useMantineTheme,
	useProps,
} from "@mantine/core";
import { useDisclosure, useLocalStorage, useMediaQuery } from "@mantine/hooks";
import { useShortcut } from "./useShortcut";

export interface AppFrameOptions {
	/** Width of the full sidebar @default 240 */
	width?: number | string;
	/** Width of the collapsed rail @default 64 */
	railWidth?: number | string;
	/** Below it, the burger opens the navbar over the page instead of collapsing it to a rail @default "sm" */
	breakpoint?: MantineBreakpoint;
	/** Keeps the collapsed choice in local storage under this key, and the dragged width under it with `-width` @default "mantine-blocks:sidebar" */
	storageKey?: string;
	/** Narrowest width the sidebar's edge drags to @default 180 */
	minWidth?: number;
	/** Widest width the sidebar's edge drags to @default 480 */
	maxWidth?: number;
	/** Accessible name of the sidebar's edge, which resizes it @default "Resize sidebar" */
	resizeLabel?: string;
	/** @default "Open navigation" */
	openLabel?: string;
	/** @default "Close navigation" */
	closeLabel?: string;
	/** @default "Collapse sidebar" */
	collapseLabel?: string;
	/** @default "Expand sidebar" */
	expandLabel?: string;
	/** Describes `mod+B` in the shortcuts dialog @default "Collapse or expand the sidebar" */
	shortcutLabel?: string;
}

const defaultOptions = {
	width: 240,
	railWidth: 64,
	breakpoint: "sm",
	storageKey: "mantine-blocks:sidebar",
	minWidth: 180,
	maxWidth: 480,
	resizeLabel: "Resize sidebar",
	openLabel: "Open navigation",
	closeLabel: "Close navigation",
	collapseLabel: "Collapse sidebar",
	expandLabel: "Expand sidebar",
	shortcutLabel: "Collapse or expand the sidebar",
} satisfies AppFrameOptions;

export function useAppFrame(options: AppFrameOptions = {}) {
	const {
		width,
		railWidth,
		breakpoint,
		storageKey,
		minWidth,
		maxWidth,
		resizeLabel,
		openLabel,
		closeLabel,
		collapseLabel,
		expandLabel,
		shortcutLabel,
	} = useProps("AppFrame", defaultOptions, options);

	const theme = useMantineTheme();
	const phone = useMediaQuery(`(max-width: ${em(getBreakpointValue(breakpoint, theme.breakpoints) - 0.1)})`) ?? false;

	const [opened, { toggle, close }] = useDisclosure();
	const [collapsed, setCollapsed] = useLocalStorage({ key: storageKey, defaultValue: false });

	const toggleCollapsed = () => setCollapsed((current) => !current);

	useShortcut("mod+B", toggleCollapsed, { description: shortcutLabel });

	const railed = collapsed && !phone;

	const [draggedWidth, setDraggedWidth] = useLocalStorage<number | undefined>({
		key: `${storageKey}-width`,
		defaultValue: undefined,
	});

	const resize = useAppShellResize({
		navbar: railed ? undefined : { min: minWidth, max: maxWidth, label: resizeLabel },
		initialSizes: draggedWidth === undefined ? undefined : { navbar: draggedWidth },
		onResizeEnd: (sizes) => setDraggedWidth(sizes.navbar),
	});

	return {
		phone,
		navbar: { width: railed ? railWidth : width, breakpoint, collapsed: { mobile: !opened } },
		burger: {
			size: "sm",
			opened: phone && opened,
			onClick: phone ? toggle : toggleCollapsed,
			"aria-label": phone ? (opened ? closeLabel : openLabel) : railed ? expandLabel : collapseLabel,
			"aria-expanded": phone ? opened : !railed,
		},
		nav: { collapsed: railed, onNavigate: close },
		resize: railed ? undefined : resize,
	};
}
