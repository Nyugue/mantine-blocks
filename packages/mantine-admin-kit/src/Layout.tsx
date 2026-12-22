import { type Factory, factory, useProps } from "@mantine/core";
import { IconHome, IconInbox, IconLayoutDashboard } from "@tabler/icons-react";
import {
	AppFrame,
	type AppFrameProps,
	type AppFrameStylesNames,
	type SidebarNavItem,
	type SidebarNavSection,
	UserMenu,
	type UserMenuProps,
	useFavorites,
} from "mantine-blocks";
import {
	type CoreLayoutProps,
	useAuthProvider,
	useBasename,
	useCanAccessResources,
	useDefaultTitle,
	useGetIdentity,
	useGetResourceLabel,
	useHasDashboard,
	useLocation,
	useLogout,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { use } from "react";
import { DefinitionsContext, useResourceIcon } from "./defineResource";
import { useFavoriteAction } from "./favorites";
import { useUnreadCount } from "./inbox";
import { AdminPagesContext } from "./pages";
import { ResourcePalette } from "./ResourcePalette";
import { useCreatePath } from "./routes";

export type LayoutProps = Partial<CoreLayoutProps & Omit<AppFrameProps, "children">>;

export type LayoutFactory = Factory<{ props: LayoutProps; stylesNames: AppFrameStylesNames }>;

export const Layout = factory<LayoutFactory>((_props) => {
	"use memo";

	const { children, sections = [], ...props } = useProps("Layout", {}, _props);

	const title = useDefaultTitle();
	const resources = useResourceDefinitions();
	const { home, inboxProvider, dashboards, pages } = use(AdminPagesContext);
	const definitions = use(DefinitionsContext);
	const { canAccess } = useCanAccessResources({ action: "list", resources: Object.keys(resources) });
	const getResourceLabel = useGetResourceLabel();
	const iconOf = useResourceIcon();
	const createPath = useCreatePath();
	const authProvider = useAuthProvider();
	const hasDashboard = useHasDashboard();
	const basename = useBasename();
	const translate = useTranslate();
	const { pathname } = useLocation();
	const unread = useUnreadCount(inboxProvider);
	const [favorites] = useFavorites();
	const favoriteAction = useFavoriteAction();

	const named = (label: string) => translate(label, { _: label });
	const starrable = <Item extends { label: string; href: string }>(item: Item) => ({
		...item,
		actions: [favoriteAction({ label: item.label, href: item.href })],
	});

	const root = home
		? { label: translate("mantine-admin-kit.page.home", { _: "Home" }), icon: <IconHome size={18} /> }
		: { label: translate("ra.page.dashboard"), icon: <IconLayoutDashboard size={18} /> };
	const inbox = {
		label: translate("mantine-admin-kit.page.inbox", { _: "Inbox" }),
		href: `${basename}/inbox`,
		icon: <IconInbox size={18} />,
		badge: unread || undefined,
	};
	const top: SidebarNavItem[] = [
		...(hasDashboard ? [{ ...root, href: basename || "/" }] : []),
		...(inboxProvider ? [inbox] : []),
	];
	const dashboardEntries = dashboards.map(({ name, label, icon, group }) => ({
		group,
		item: starrable({ label: named(label), href: `${basename}/dashboards/${name}`, icon }),
	}));
	const resourceEntries = Object.values(resources)
		.filter(({ name, hasList }) => hasList && canAccess?.[name])
		.map(({ name }) => ({
			group: definitions.find((definition) => definition.name === name)?.group,
			item: starrable({
				label: getResourceLabel(name, 2),
				href: createPath({ resource: name, type: "list" }),
				icon: iconOf(name),
			}),
		}));
	const pageEntries = pages.map(({ path, label, icon, group }) => ({
		group,
		item: starrable({ label: named(label), href: `${basename}/${path}`, icon }),
	}));
	const entries = [...dashboardEntries, ...resourceEntries, ...pageEntries];
	const groups = [...new Set(entries.flatMap(({ group }) => (group ? [group] : [])))];
	const ungrouped = (from: typeof entries) => from.filter(({ group }) => !group).map(({ item }) => item);
	const iconAt = (href: string) => {
		const [path = href] = href.split("?");

		return entries.find(({ item }) => path === item.href || path.startsWith(`${item.href}/`))?.item.icon;
	};
	const grouped =
		favorites.length > 0 ||
		dashboards.length > 0 ||
		pages.length > 0 ||
		groups.length > 0 ||
		inboxProvider !== undefined;
	const section = (label: string, items: SidebarNavItem[]): SidebarNavSection[] =>
		items.length > 0 ? [{ label, collapsible: true, items }] : [];

	const sectionsOf = (): SidebarNavSection[] => {
		if (!grouped) {
			return [{ items: [...top, ...ungrouped(resourceEntries)] }];
		}

		return [
			...(top.length > 0 ? [{ items: top }] : []),
			...(favorites.length > 0
				? [
						{
							label: translate("mantine-admin-kit.navigation.favorites", { _: "Favorites" }),
							collapsible: true,
							items: favorites.map((favorite) => starrable({ ...favorite, icon: iconAt(favorite.href) })),
						},
					]
				: []),
			...section(
				translate("mantine-admin-kit.navigation.dashboards", { _: "Dashboards" }),
				ungrouped(dashboardEntries),
			),
			...section(translate("mantine-admin-kit.navigation.resources", { _: "Resources" }), ungrouped(resourceEntries)),
			...section(translate("mantine-admin-kit.navigation.tools", { _: "Tools" }), ungrouped(pageEntries)),
			...groups.flatMap((group) =>
				section(
					named(group),
					entries.filter((entry) => entry.group === group).map(({ item }) => item),
				),
			),
		];
	};

	return (
		<AppFrame
			__staticSelector="Layout"
			title={title}
			sections={[...sectionsOf(), ...sections]}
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
