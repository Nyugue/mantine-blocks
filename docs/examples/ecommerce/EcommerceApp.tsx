import { Anchor, Center, Loader } from "@mantine/core";
import generateData from "data-generator-retail";
import { Admin, Layout, type LayoutProps } from "mantine-admin-kit";
import { BlocksProvider, SystemBanner } from "mantine-blocks";
import fakeRestDataProvider from "ra-data-fakerest";
import { categories, customers, orders, products } from "./resources";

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

const resources = [orders, products, categories, customers];

const statuses = { order: { ordered: "info", delivered: "success", cancelled: "neutral" } } as const;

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
			resources={resources}
			layout={EcommerceLayout}
			defaultColorScheme="auto"
			statuses={statuses}
			defaultFormats={defaultFormats}
		/>
	);
}
