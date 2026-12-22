import { Center, Loader } from "@mantine/core";
import { BlocksProvider, type BlocksProviderProps, notificationsStore, useFormatSettings } from "mantine-blocks";
import {
	CoreAdminContext,
	type CoreAdminContextProps,
	type CoreAdminProps,
	CoreAdminUI,
	type CoreAdminUIProps,
	type CoreLayoutProps,
	CustomRoutes,
	type LayoutComponent,
	LinkBase,
	localStorageStore,
	useRouterProvider,
} from "ra-core";
import polyglotI18nProvider from "ra-i18n-polyglot";
import englishMessages from "ra-language-english";
import { cloneElement, createContext, isValidElement, type ReactElement, type ReactNode, use, useMemo } from "react";
import { AdminNotifications } from "./AdminNotifications";
import { DefinitionsContext, type ResourceDefinition } from "./defineResource";
import { CreatePage, EditPage } from "./FormPages";
import { fieldTypes, withoutEmpty } from "./fieldTypes";
import { resolvingDateRanges } from "./filterValues";
import { Home } from "./Home";
import { InboxPage, type InboxProvider } from "./inbox";
import { Layout, type LayoutProps } from "./Layout";
import { List } from "./List";
import { Login } from "./Login";
import {
	AdminPagesContext,
	type AdminPagination,
	type DashboardDefinition,
	DashboardPage,
	type PageDefinition,
} from "./pages";
import { ResourceDetailPage } from "./ResourceDetailPage";
import { ResourceFilterBar } from "./ResourceFilterBar";
import { ResourceTable } from "./ResourceTable";
import { titleOf } from "./record";
import { AdminResource } from "./routes";
import { UrlStateAdapter } from "./UrlStateAdapter";

const defaultI18nProvider = polyglotI18nProvider(() => englishMessages, "en", [{ locale: "en", name: "English" }], {
	allowMissing: true,
});

const defaultStore = localStorageStore();

export type AdminProps = Omit<CoreAdminProps, "layout"> &
	Omit<BlocksProviderProps, "children" | "linkComponent" | "blockerComponent"> & {
		/** Your resources, from `defineResource`: each gets its routes, its sidebar entry, its list, its record page and its forms */
		resources?: ResourceDefinition[];
		/** The frame around the pages: a component, as ra-core takes it, or an element such as `<Layout banner={…} />` @default Layout */
		layout?: LayoutComponent | ReactElement<LayoutProps>;
		/** Puts the kit's Home at the root, first in the sidebar: the records opened last and a card per resource. A `dashboard` takes the root instead. */
		withHome?: boolean;
		/** Gives the app an Inbox page, second in the sidebar with the unread count, which reads and changes the notifications through it */
		inboxProvider?: InboxProvider;
		/** Dashboards at `/dashboards/<name>`, in the sidebar's Dashboards section or their `group`'s: each `{ name, label, icon, group }` with `ResourceDashboard`'s props, such as `metrics`, or a `component` of your own */
		dashboards?: DashboardDefinition[];
		/** Pages of your own, each `{ path, label, icon, group, component }`, with their route and their entry in the sidebar's Tools section or their `group`'s */
		pages?: PageDefinition[];
		/** How every list goes past its first records: `pages`, or `infinite`, which loads the next ones as the end of the list scrolls into view @default "infinite" */
		pagination?: AdminPagination;
	};

const defaultLayout = <Layout />;
const LayoutElementContext = createContext<ReactElement<LayoutProps>>(defaultLayout);

function ElementLayout({ children }: CoreLayoutProps) {
	return cloneElement(use(LayoutElementContext), { children });
}

/** A whole admin panel, from your resources and ra-core's providers */
export function Admin({
	resources = [],
	withHome = false,
	inboxProvider,
	pagination = "infinite",
	dashboards = noDashboards,
	pages = noPages,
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
	const adminPages = useMemo(
		() => ({ home: withHome && !dashboard, pagination, inboxProvider, dashboards, pages }),
		[withHome, dashboard, pagination, inboxProvider, dashboards, pages],
	);
	const ownTypes =
		ownFieldTypes &&
		Object.fromEntries(Object.entries(ownFieldTypes).map(([name, type]) => [name, withoutEmpty(type)]));

	return (
		<BlocksProvider
			linkComponent={LinkBase}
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
				<UrlStateAdapter>
					<AdminNotifications store={notifications} />
					<DefinitionsContext value={resources}>
						<AdminPagesContext value={adminPages}>
							<LayoutElementContext value={isValidElement(layout) ? layout : defaultLayout}>
								<AdminUI
									accessDenied={accessDenied}
									authCallbackPage={authCallbackPage}
									authenticationError={authenticationError}
									catchAll={catchAll}
									dashboard={dashboard ?? (withHome ? Home : undefined)}
									disableTelemetry={disableTelemetry}
									error={error}
									layout={isValidElement(layout) ? ElementLayout : layout}
									loading={loading}
									loginPage={loginPage}
									ready={ready}
									requireAuth={requireAuth}
									title={title}
									inboxProvider={inboxProvider}
									dashboards={dashboards}
									pages={pages}
								>
									{resources.map((definition) => (
										<AdminResource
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
								</AdminUI>
							</LayoutElementContext>
						</AdminPagesContext>
					</DefinitionsContext>
				</UrlStateAdapter>
			</AdminContext>
		</BlocksProvider>
	);
}

const noDashboards: DashboardDefinition[] = [];
const noPages: PageDefinition[] = [];

function AdminUI({
	inboxProvider,
	dashboards,
	pages,
	children,
	...props
}: CoreAdminUIProps & Pick<AdminProps, "inboxProvider" | "dashboards" | "pages">) {
	const { Route } = useRouterProvider();

	return (
		<CoreAdminUI {...props}>
			{children as ReactNode}
			<CustomRoutes>
				{inboxProvider && <Route path="/inbox/*" element={<InboxPage provider={inboxProvider} />} />}
				{dashboards?.map((definition) => (
					<Route
						key={definition.name}
						path={`/dashboards/${definition.name}`}
						element={<DashboardPage definition={definition} />}
					/>
				))}
				{pages?.map(({ path, component: Page }) => (
					<Route key={path} path={`/${path}/*`} element={<Page />} />
				))}
			</CustomRoutes>
		</CoreAdminUI>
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

function AdminLoading() {
	return (
		<Center pos="fixed" inset={0}>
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
