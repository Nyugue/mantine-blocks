import { faker } from "@faker-js/faker";
import { Anchor } from "@mantine/core";
import generateData from "data-generator-retail";
import { Admin, Layout, Login } from "mantine-admin-kit";
import { SystemBanner } from "mantine-blocks";
import fakeRestDataProvider from "ra-data-fakerest";
import { authProvider } from "./authProvider";
import { dashboards, SalesDashboard } from "./dashboards";
import { readable } from "./data";
import { fieldTypes } from "./fieldTypes";
import { inboxOf } from "./inbox";
import { categories, customers, orders, products, reviews } from "./resources";

export function meta() {
	return [{ title: "E-commerce example | Mantine blocks" }];
}

export { clientLoader, HydrateFallback } from "../clientOnly";

faker.seed(1);

const data = readable(generateData());
const dataProvider = fakeRestDataProvider(data);
const inboxProvider = inboxOf(data);

const resources = [orders, products, categories, customers, reviews];

const statuses = {
	order: { ordered: "info", delivered: "success", cancelled: "neutral" },
	review: { pending: "warning", accepted: "success", rejected: "neutral" },
} as const;

const defaultFormats = { locale: "en-US", currency: "USD" };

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
			dashboard={SalesDashboard}
			inboxProvider={inboxProvider}
			dashboards={dashboards}
			layout={
				<Layout
					banner={
						<SystemBanner kind="environment">
							A port of{" "}
							<Anchor inherit href="https://github.com/marmelab/react-admin/tree/master/examples/demo">
								react-admin's e-commerce demo
							</Anchor>
							, on made-up data that resets when you reload.
						</SystemBanner>
					}
				/>
			}
			defaultColorScheme="auto"
			statuses={statuses}
			fieldTypes={fieldTypes}
			defaultFormats={defaultFormats}
		/>
	);
}
