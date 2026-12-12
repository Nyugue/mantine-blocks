import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

const address = { line1: "12 rue des Acacias", line2: "", postalCode: "69003", city: "Lyon", country: "FR" };

function Demo() {
  return <FieldValue type="address" value={address} />;
}
`;

const address = { line1: "12 rue des Acacias", line2: "", postalCode: "69003", city: "Lyon", country: "FR" };

function Demo() {
	return <FieldValue type="address" value={address} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
