import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

const contract = new File([], "contract.pdf");

function Demo() {
  return <FieldValue type="file" value={contract} />;
}
`;

const contract = new File([], "contract.pdf");

function Demo() {
	return <FieldValue type="file" value={contract} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
