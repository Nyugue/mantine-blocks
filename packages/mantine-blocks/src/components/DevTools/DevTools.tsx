import {
	ActionIcon,
	Badge,
	type BoxProps,
	Drawer,
	type Factory,
	factory,
	Indicator,
	type StylesApiProps,
	Tabs,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconTool } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import { useRegisterActions } from "../../hooks/useActions";
import type { Shortcut } from "../ShortcutHint/ShortcutHint";

export interface DevToolsPanel {
	/** Names its tab */
	label: string;
	icon?: ReactNode;
	/** A count on its tab and on the button, such as tasks still running */
	badge?: number;
	content: ReactNode;
}

export type DevToolsStylesNames = "root" | "button" | "list" | "tab" | "panel";

export interface DevToolsProps extends BoxProps, StylesApiProps<DevToolsFactory> {
	/** The app's tools, each a tab of the drawer */
	panels: DevToolsPanel[];
	/** Opens and closes the drawer. `null` leaves it to the button and `CommandPalette`. @default "mod+." */
	shortcut?: Shortcut | null;
	/** The drawer's title, the button's accessible name and the command's label @default "Developer tools" */
	label?: string;
}

export type DevToolsFactory = Factory<{
	props: DevToolsProps;
	ref: HTMLDivElement;
	stylesNames: DevToolsStylesNames;
}>;

const snapPoints = ["25%", "50%", "90%"];

const defaultProps = {
	shortcut: "mod+.",
	label: "Developer tools",
} satisfies Partial<DevToolsProps>;

export const DevTools = factory<DevToolsFactory>((_props) => {
	"use memo";

	const props = useProps("DevTools", defaultProps, _props);
	const { panels, shortcut, label, classNames, className, style, styles, unstyled, vars, attributes, ...others } =
		props;

	const getStyles = useStyles<DevToolsFactory>({
		name: "DevTools",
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

	const [opened, { toggle, close }] = useDisclosure(false);
	const [tab, setTab] = useState<string | null>(null);

	useRegisterActions([
		{
			id: "mantine-blocks/dev-tools",
			label,
			icon: <IconTool size="1em" aria-hidden />,
			shortcut: shortcut ?? undefined,
			run: toggle,
		},
	]);

	const total = panels.reduce((sum, { badge = 0 }) => sum + badge, 0);

	return (
		<>
			<Tooltip label={label}>
				<Indicator
					inline
					label={total}
					size={16}
					color="info"
					disabled={total === 0}
					{...getStyles("root")}
					{...others}
				>
					<ActionIcon
						variant="subtle"
						color="neutral"
						c="dimmed"
						size="input-xs"
						aria-label={label}
						onClick={toggle}
						{...getStyles("button")}
					>
						<IconTool size="1rem" aria-hidden />
					</ActionIcon>
				</Indicator>
			</Tooltip>

			<Drawer
				opened={opened}
				onClose={close}
				position="bottom"
				title={label}
				withHandle
				snapPoints={snapPoints}
				defaultActiveSnapPoint="50%"
			>
				<Tabs value={tab ?? panels[0]?.label ?? null} onChange={setTab} keepMounted={false}>
					<Tabs.List mb="sm" {...getStyles("list")}>
						{panels.map((panel) => (
							<Tabs.Tab
								key={panel.label}
								value={panel.label}
								leftSection={panel.icon}
								rightSection={
									Boolean(panel.badge) && (
										<Badge size="xs" variant="light" color="info" circle>
											{panel.badge}
										</Badge>
									)
								}
								{...getStyles("tab")}
							>
								{panel.label}
							</Tabs.Tab>
						))}
					</Tabs.List>

					{panels.map((panel) => (
						<Tabs.Panel key={panel.label} value={panel.label} {...getStyles("panel")}>
							{panel.content}
						</Tabs.Panel>
					))}
				</Tabs>
			</Drawer>
		</>
	);
});

DevTools.displayName = "mantine-blocks/DevTools";
