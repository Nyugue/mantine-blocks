import { ActionIcon, Badge, Drawer, type Factory, factory, Indicator, Tabs, Tooltip, useProps } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconTool } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import { useActions } from "../../hooks/useActions";
import type { Shortcut } from "../ShortcutHint/ShortcutHint";

export interface DevToolsPanel {
	/** Names its tab */
	label: string;
	icon?: ReactNode;
	/** A count on its tab and on the button, such as tasks still running */
	badge?: number;
	content: ReactNode;
}

export interface DevToolsProps {
	/** The app's tools, each a tab of the drawer */
	panels: DevToolsPanel[];
	/** Opens and closes the drawer. `null` leaves it to the button and `CommandPalette`. @default "mod+." */
	shortcut?: Shortcut | null;
	/** The drawer's title, the button's accessible name and the command's label @default "Developer tools" */
	label?: string;
}

export type DevToolsFactory = Factory<{
	props: DevToolsProps;
}>;

const defaultProps = {
	shortcut: "mod+.",
	label: "Developer tools",
} satisfies Partial<DevToolsProps>;

export const DevTools = factory<DevToolsFactory>((_props) => {
	"use memo";

	const { panels, shortcut, label } = useProps("DevTools", defaultProps, _props);
	const [opened, { toggle, close }] = useDisclosure(false);
	const [tab, setTab] = useState<string | null>(null);

	const total = panels.reduce((sum, { badge = 0 }) => sum + badge, 0);

	useActions([
		{
			id: "mantine-blocks/dev-tools",
			label,
			icon: <IconTool size="1em" aria-hidden />,
			shortcut: shortcut ?? undefined,
			run: toggle,
		},
	]);

	return (
		<>
			<Tooltip label={label}>
				<Indicator inline label={total} size={16} color="info" disabled={total === 0}>
					<ActionIcon variant="subtle" color="neutral" aria-label={label} onClick={toggle}>
						<IconTool size="1.1em" aria-hidden />
					</ActionIcon>
				</Indicator>
			</Tooltip>

			<Drawer opened={opened} onClose={close} position="bottom" size="50%" title={label}>
				<Tabs value={tab ?? panels[0]?.label ?? null} onChange={setTab} keepMounted={false}>
					<Tabs.List mb="sm">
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
							>
								{panel.label}
							</Tabs.Tab>
						))}
					</Tabs.List>

					{panels.map((panel) => (
						<Tabs.Panel key={panel.label} value={panel.label}>
							{panel.content}
						</Tabs.Panel>
					))}
				</Tabs>
			</Drawer>
		</>
	);
});

DevTools.displayName = "mantine-blocks/DevTools";
