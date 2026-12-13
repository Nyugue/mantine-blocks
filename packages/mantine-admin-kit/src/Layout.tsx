import { AppFrame, type AppFrameProps, UserMenu, type UserMenuProps } from "mantine-blocks";
import {
	type CoreLayoutProps,
	useAuthProvider,
	useCreatePath,
	useDefaultTitle,
	useGetIdentity,
	useGetResourceLabel,
	useLocation,
	useLogout,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { ResourcePalette } from "./ResourcePalette";

export type LayoutProps = CoreLayoutProps & Partial<Omit<AppFrameProps, "children">>;

export function Layout({ children, ...props }: LayoutProps) {
	const title = useDefaultTitle();
	const resources = useResourceDefinitions();
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const authProvider = useAuthProvider();
	const { pathname } = useLocation();

	const items = Object.values(resources)
		.filter(({ hasList }) => hasList)
		.map(({ name, icon: Icon }) => ({
			label: getResourceLabel(name, 2),
			href: createPath({ resource: name, type: "list" }),
			icon: Icon && <Icon size={18} />,
		}));

	return (
		<AppFrame
			title={title}
			sections={[{ items }]}
			currentPath={pathname}
			search={<ResourcePalette />}
			userMenu={authProvider ? <AdminUserMenu /> : undefined}
			{...props}
		>
			{children}
		</AppFrame>
	);
}

function AdminUserMenu(props: Pick<UserMenuProps, "position" | "withName">) {
	const { identity } = useGetIdentity();
	const logout = useLogout();
	const translate = useTranslate();

	if (!identity) return null;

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
