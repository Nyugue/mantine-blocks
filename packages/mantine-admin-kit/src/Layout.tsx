import { AppFrame, type AppFrameProps } from "mantine-blocks";
import {
	type CoreLayoutProps,
	useCreatePath,
	useDefaultTitle,
	useGetResourceLabel,
	useLocation,
	useResourceDefinitions,
} from "ra-core";

export type LayoutProps = CoreLayoutProps & Partial<Omit<AppFrameProps, "children">>;

/** The admin's frame: a sidebar entry for each resource with a list page */
export function Layout({ children, ...props }: LayoutProps) {
	const title = useDefaultTitle();
	const resources = useResourceDefinitions();
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { pathname } = useLocation();

	const items = Object.values(resources)
		.filter(({ hasList }) => hasList)
		.map(({ name, icon: Icon }) => ({
			label: getResourceLabel(name, 2),
			href: createPath({ resource: name, type: "list" }),
			icon: Icon && <Icon size={18} />,
		}));

	return (
		<AppFrame title={title} sections={[{ items }]} currentPath={pathname} {...props}>
			{children}
		</AppFrame>
	);
}
