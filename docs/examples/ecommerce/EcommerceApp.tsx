import { Anchor, Center, Loader } from "@mantine/core";
import generateData from "data-generator-retail";
import { Admin, Layout, type LayoutProps, Login } from "mantine-admin-kit";
import { BlocksProvider, SystemBanner } from "mantine-blocks";
import fakeRestDataProvider from "ra-data-fakerest";
import { authProvider } from "./authProvider";
import { Dashboard } from "./Dashboard";
import { categories, customers, orders, products, reviews } from "./resources";

export function meta() {
	return [{ title: "E-commerce example | Mantine blocks" }];
}

export async function clientLoader() {
	return null;
}

clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<BlocksProvider defaultColorScheme="auto">
			<Center h="100dvh">
				<Loader />
			</Center>
		</BlocksProvider>
	);
}

const dataProvider = fakeRestDataProvider(generateData());

const resources = [orders, products, categories, customers, reviews];

const statuses = {
	order: { ordered: "info", delivered: "success", cancelled: "neutral" },
	review: { pending: "warning", accepted: "success", rejected: "neutral" },
} as const;

const defaultFormats = { locale: "en-US", currency: "USD" };

function EcommerceLayout(props: LayoutProps) {
	return (
		<Layout
			{...props}
			banner={
				<SystemBanner kind="environment">
					A port of{" "}
					<Anchor inherit href="https://github.com/marmelab/react-admin/tree/master/examples/demo">
						react-admin's e-commerce demo
					</Anchor>
					, on data made up for each visit.
				</SystemBanner>
			}
		/>
	);
}

export default function EcommerceApp() {
	return (
		<Admin
			basename="/examples/ecommerce"
			title="Posters Galore"
			dataProvider={dataProvider}
			authProvider={authProvider}
			requireAuth
			loginPage={<Login description="Any email and password sign you in." defaultEmail="jane@example.com" />}
			resources={resources}
			dashboard={Dashboard}
			layout={EcommerceLayout}
			defaultColorScheme="auto"
			statuses={statuses}
			defaultFormats={defaultFormats}
		/>
	);
}
