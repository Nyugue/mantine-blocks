import { type Factory, factory, useProps } from "@mantine/core";
import { TenantSwitcher, type TenantSwitcherProps, type TenantSwitcherStylesNames } from "mantine-blocks";
import type { ReactNode } from "react";

export interface Workspace {
	id: string;
	name: string;
	logoUrl?: string;
	/** Under the name in the list, such as the plan or the user's role */
	description?: ReactNode;
}

export type WorkspaceSwitcherStylesNames = TenantSwitcherStylesNames;

export interface WorkspaceSwitcherProps
	extends Omit<TenantSwitcherProps, "tenants" | "value" | "onChange" | "withAll" | "allLabel"> {
	/** The workspaces the user belongs to */
	workspaces: Workspace[];
	/** The current workspace's id */
	value?: string | null;
	/** Switches to the picked workspace. It may be async: the list stays open and pending until it resolves, and shows the error if it throws. */
	onChange?: (value: string) => unknown;
	/** Adds a "Create a workspace" entry at the end of the list, which runs it */
	onCreate?: () => void;
	/** Adds a search box over the list @default true from 8 workspaces */
	searchable?: boolean;
	/** Names the list of workspaces for screen readers @default "Workspaces" */
	label?: string;
	/** Shown while no workspace is picked @default "Pick a workspace" */
	placeholder?: string;
	/** @default "Search workspaces" */
	searchPlaceholder?: string;
	/** @default "No workspace matches" */
	nothingFoundLabel?: string;
	/** @default "Create a workspace" */
	createLabel?: string;
}

export type WorkspaceSwitcherFactory = Factory<{
	props: WorkspaceSwitcherProps;
	ref: HTMLButtonElement;
	stylesNames: WorkspaceSwitcherStylesNames;
}>;

const defaultProps = {
	label: "Workspaces",
	placeholder: "Pick a workspace",
	searchPlaceholder: "Search workspaces",
	nothingFoundLabel: "No workspace matches",
	createLabel: "Create a workspace",
} satisfies Partial<WorkspaceSwitcherProps>;

export const WorkspaceSwitcher = factory<WorkspaceSwitcherFactory>((_props) => {
	"use memo";

	const { workspaces, onChange, searchable, ...others } = useProps("WorkspaceSwitcher", defaultProps, _props);

	return (
		<TenantSwitcher
			tenants={workspaces.map(({ id, name, logoUrl, description }) => ({ id, name, image: logoUrl, description }))}
			searchable={searchable ?? workspaces.length > 7}
			onChange={(value) => (value === null ? undefined : onChange?.(value))}
			{...others}
		/>
	);
});

WorkspaceSwitcher.displayName = "mantine-saas-kit/WorkspaceSwitcher";
