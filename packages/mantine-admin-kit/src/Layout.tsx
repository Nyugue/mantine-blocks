import { type Factory, factory, useProps } from "@mantine/core";
import { IconLayoutDashboard } from "@tabler/icons-react";
import { AppFrame, type AppFrameProps, type AppFrameStylesNames, UserMenu, type UserMenuProps } from "mantine-blocks";
import {
	type CoreLayoutProps,
	useAuthProvider,
	useBasename,
	useCanAccessResources,
	useCreatePath,
	useDefaultTitle,
	useGetIdentity,
	useGetResourceLabel,
	useHasDashboard,
	useLocation,
	useLogout,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { createElement, use } from "react";
import { DefinitionsContext } from "./defineResource";
import { ResourcePalette } from "./ResourcePalette";

export type LayoutProps = Partial<CoreLayoutProps & Omit<AppFrameProps, "children">>;

export type LayoutFactory = Factory<{ props: LayoutProps; stylesNames: AppFrameStylesNames }>;

export const Layout = factory<LayoutFactory>((_props) => {
	"use memo";

	const { children, sections = [], ...props } = useProps("Layout", {}, _props);

	const title = useDefaultTitle();
	const resources = useResourceDefinitions();
	const definitions = use(DefinitionsContext);
	const { canAccess } = useCanAccessResources({ action: "list", resources: Object.keys(resources) });
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const authProvider = useAuthProvider();
	const hasDashboard = useHasDashboard();
	const basename = useBasename();
	const translate = useTranslate();
	const { pathname } = useLocation();

	const dashboard = {
		label: translate("ra.page.dashboard"),
		href: basename || "/",
		icon: <IconLayoutDashboard size={18} />,
	};
	const items = Object.values(resources)
		.filter(({ name, hasList }) => hasList && canAccess?.[name])
		.map(({ name, icon }) => ({
			label: getResourceLabel(name, 2),
			href: createPath({ resource: name, type: "list" }),
			icon: definitions.find((definition) => definition.name === name)?.icon ?? (icon && createElement(icon)),
		}));

	return (
		<AppFrame
			__staticSelector="Layout"
			title={title}
			sections={[{ items: hasDashboard ? [dashboard, ...items] : items }, ...sections]}
			currentPath={pathname}
			search={<ResourcePalette />}
			userMenu={authProvider ? <AdminUserMenu /> : undefined}
			{...props}
		>
			{children}
		</AppFrame>
	);
});

Layout.displayName = "mantine-admin-kit/Layout";

export type AdminUserMenuProps = Omit<UserMenuProps, "user" | "onSignOut">;

/** A `UserMenu` for the authProvider's `getIdentity`, with your `Menu.Item`s as children and a way to sign out */
export function AdminUserMenu(props: AdminUserMenuProps) {
	const { identity } = useGetIdentity();
	const logout = useLogout();
	const translate = useTranslate();

	if (!identity) {
		return null;
	}

	return (
		<UserMenu
			user={{
				name: identity.fullName || translate("ra.auth.user_menu"),
				email: identity.email,
				avatarUrl: identity.avatar,
			}}
			onSignOut={() => logout()}
			signOutLabel={translate("ra.auth.logout")}
			{...props}
		/>
	);
}
