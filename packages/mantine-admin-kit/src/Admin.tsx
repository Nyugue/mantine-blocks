import { Center, Loader } from "@mantine/core";
import { BlocksProvider, type BlocksProviderProps, notificationsStore, useFormatSettings } from "mantine-blocks";
import {
	CoreAdminContext,
	type CoreAdminContextProps,
	type CoreAdminProps,
	CoreAdminUI,
	type CoreLayoutProps,
	type LayoutComponent,
	LinkBase,
	type LinkBaseProps,
	localStorageStore,
	Resource,
} from "ra-core";
import polyglotI18nProvider from "ra-i18n-polyglot";
import englishMessages from "ra-language-english";
import { cloneElement, createContext, isValidElement, type ReactElement, type ReactNode, use, useMemo } from "react";
import { AdminNotifications } from "./AdminNotifications";
import { DefinitionsContext, type ResourceDefinition } from "./defineResource";
import { CreatePage, EditPage } from "./FormPages";
import { fieldTypes, withoutEmpty } from "./fieldTypes";
import { resolvingDateRanges } from "./filterValues";
import { Layout, type LayoutProps } from "./Layout";
import { List } from "./List";
import { Login } from "./Login";
import { ResourceDetailPage } from "./ResourceDetailPage";
import { ResourceFilterBar } from "./ResourceFilterBar";
import { ResourceTable } from "./ResourceTable";
import { titleOf } from "./record";

const defaultI18nProvider = polyglotI18nProvider(() => englishMessages, "en", [{ locale: "en", name: "English" }], {
	allowMissing: true,
});

const defaultStore = localStorageStore();

export type AdminProps = Omit<CoreAdminProps, "layout"> &
	Omit<BlocksProviderProps, "children" | "linkComponent"> & {
		/** Your resources, from `defineResource`: each gets its routes, its sidebar entry, its list, its record page and its forms */
		resources?: ResourceDefinition[];
		/** The frame around the pages: a component, as ra-core takes it, or an element such as `<Layout banner={…} />` @default Layout */
		layout?: LayoutComponent | ReactElement<LayoutProps>;
	};

const defaultLayout = <Layout />;
const LayoutElementContext = createContext<ReactElement<LayoutProps>>(defaultLayout);

function ElementLayout({ children }: CoreLayoutProps) {
	return cloneElement(use(LayoutElementContext), { children });
}

/** A whole admin panel, from your resources and ra-core's providers */
export function Admin({
	resources = [],
	children,
	accessDenied,
	authCallbackPage,
	authenticationError,
	authProvider,
	basename,
	catchAll,
	dashboard,
	dataProvider,
	disableTelemetry = true,
	error,
	i18nProvider = defaultI18nProvider,
	layout = Layout,
	loading = AdminLoading,
	loginPage = Login,
	queryClient,
	ready,
	requireAuth,
	routerProvider,
	store = defaultStore,
	title = "Admin",
	fieldTypes: ownFieldTypes,
	stores,
	...blocksProps
}: AdminProps) {
	const notifications = stores?.notifications ?? notificationsStore;
	const ownTypes =
		ownFieldTypes &&
		Object.fromEntries(Object.entries(ownFieldTypes).map(([name, type]) => [name, withoutEmpty(type)]));

	return (
		<BlocksProvider
			linkComponent={AdminLink}
			fieldTypes={ownTypes ? { ...fieldTypes, ...ownTypes } : fieldTypes}
			stores={{ ...stores, notifications }}
			{...blocksProps}
		>
			<AdminContext
				authProvider={authProvider}
				basename={basename}
				dashboard={dashboard}
				dataProvider={dataProvider}
				i18nProvider={i18nProvider}
				queryClient={queryClient}
				routerProvider={routerProvider}
				store={store}
			>
				<AdminNotifications store={notifications} />
				<DefinitionsContext value={resources}>
					<LayoutElementContext value={isValidElement(layout) ? layout : defaultLayout}>
						<CoreAdminUI
							accessDenied={accessDenied}
							authCallbackPage={authCallbackPage}
							authenticationError={authenticationError}
							catchAll={catchAll}
							dashboard={dashboard}
							disableTelemetry={disableTelemetry}
							error={error}
							layout={isValidElement(layout) ? ElementLayout : layout}
							loading={loading}
							loginPage={loginPage}
							ready={ready}
							requireAuth={requireAuth}
							title={title}
						>
							{resources.map((definition) => (
								<Resource
									key={definition.name}
									name={definition.name}
									list={definition.list === false ? undefined : (definition.list ?? ListPage)}
									show={definition.show === false ? undefined : (definition.show ?? ResourceDetailPage)}
									edit={definition.edit === false ? undefined : (definition.edit ?? EditPage)}
									create={definition.create === false ? undefined : (definition.create ?? CreatePage)}
									recordRepresentation={titleOf(definition)}
									options={{ label: definition.label }}
								/>
							))}
							{children as ReactNode}
						</CoreAdminUI>
					</LayoutElementContext>
				</DefinitionsContext>
			</AdminContext>
		</BlocksProvider>
	);
}

function AdminContext({ dataProvider, ...props }: CoreAdminContextProps) {
	const [{ timeZone }] = useFormatSettings();

	const resolvingProvider = useMemo(
		() => dataProvider && resolvingDateRanges(dataProvider, timeZone),
		[dataProvider, timeZone],
	);

	return <CoreAdminContext {...props} dataProvider={resolvingProvider} />;
}

function AdminLink({ href, ...props }: Omit<LinkBaseProps, "to"> & { href: string }) {
	return <LinkBase to={href} {...props} />;
}

function AdminLoading() {
	return (
		<Center mih="100dvh">
			<Loader />
		</Center>
	);
}

function ListPage() {
	return (
		<List>
			<ResourceFilterBar />
			<ResourceTable />
		</List>
	);
}
