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
import { use } from "react";
import { useResourceIcon } from "./defineResource";
import { useFavoriteAction } from "./favorites";
import { useUnreadCount } from "./inbox";
import { AdminPagesContext } from "./pages";
import { ResourcePalette } from "./ResourcePalette";

export type LayoutProps = Partial<CoreLayoutProps & Omit<AppFrameProps, "children">>;

export type LayoutFactory = Factory<{ props: LayoutProps; stylesNames: AppFrameStylesNames }>;

export const Layout = factory<LayoutFactory>((_props) => {
	"use memo";

	const { children, sections = [], ...props } = useProps("Layout", {}, _props);

	const title = useDefaultTitle();
	const resources = useResourceDefinitions();
	const { home, inboxProvider, dashboards, pages } = use(AdminPagesContext);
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
		...pages.map(({ path, label, icon }) => ({ label: named(label), href: `${basename}/${path}`, icon })),
	].map(starrable);
	const dashboardItems = dashboards.map(({ name, label, icon }) =>
		starrable({ label: named(label), href: `${basename}/dashboards/${name}`, icon }),
	);
	const items = Object.values(resources)
		.filter(({ name, hasList }) => hasList && canAccess?.[name])
		.map(({ name }) =>
			starrable({
				label: getResourceLabel(name, 2),
				href: createPath({ resource: name, type: "list" }),
				icon: iconOf(name),
			}),
		);
	const iconAt = (href: string) =>
		[...dashboardItems, ...items].find((item) => href === item.href || href.startsWith(`${item.href}/`))?.icon;
	const grouped = favorites.length > 0 || dashboardItems.length > 0 || top.length > (hasDashboard ? 1 : 0);

	const sectionsOf = (): SidebarNavSection[] => {
		if (!grouped) {
			return [{ items: [...top, ...items] }];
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
			...(dashboardItems.length > 0
				? [
						{
							label: translate("mantine-admin-kit.navigation.dashboards", { _: "Dashboards" }),
							collapsible: true,
							items: dashboardItems,
						},
					]
				: []),
			{ label: translate("mantine-admin-kit.navigation.resources", { _: "Resources" }), collapsible: true, items },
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
