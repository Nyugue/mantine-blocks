import type { ComponentType, ReactNode } from "react";
import { createContext } from "react";
import type { InboxProvider } from "./inbox";
import { ResourceDashboard, type ResourceDashboardProps } from "./ResourceDashboard";

export type DashboardDefinition = ResourceDashboardProps & {
	name: string;
	/** In the sidebar, and the page's title unless `title` says otherwise */
	label: string;
	icon?: ReactNode;
	/** The sidebar section it shares with the resources and pages of the same group @default the Dashboards section */
	group?: string;
	component?: ComponentType;
};

export interface PageDefinition {
	path: string;
	label: string;
	icon?: ReactNode;
	/** The sidebar section it shares with the dashboards and resources of the same group @default the Tools section */
	group?: string;
	component: ComponentType;
}

export type AdminPagination = "pages" | "infinite";

export interface AdminPages {
	home: boolean;
	pagination: AdminPagination;
	inboxProvider?: InboxProvider;
	dashboards: DashboardDefinition[];
	pages: PageDefinition[];
}

export const AdminPagesContext = createContext<AdminPages>({
	home: false,
	pagination: "infinite",
	dashboards: [],
	pages: [],
});

export function DashboardPage({ definition }: { definition: DashboardDefinition }) {
	const { name, label, icon: _icon, group: _group, component: Component, ...props } = definition;

	if (Component) {
		return <Component />;
	}

	return <ResourceDashboard title={label} storageKey={`mantine-admin-kit.dashboard.${name}`} {...props} />;
}
