import type { MantineDemo } from "@mantinex/demo";
import { DiffView } from "../DiffView";

const code = `
import { DiffView } from "mantine-blocks";

const changes = [
  { field: "plan", label: "Plan", before: "Starter", after: "Business" },
  { field: "seats", label: "Seats", before: 5, after: 12 },
  { field: "address", label: "Address", before: { city: "Lyon", zip: "69002" }, after: { city: "Paris", zip: "75011" } },
  { field: "note", label: "Note", before: null, after: "Moved to annual billing after the sales call" },
];

function Demo() {
  return <DiffView changes={changes} />;
}
`;

const changes = [
	{ field: "plan", label: "Plan", before: "Starter", after: "Business" },
	{ field: "seats", label: "Seats", before: 5, after: 12 },
	{
		field: "address",
		label: "Address",
		before: { city: "Lyon", zip: "69002" },
		after: { city: "Paris", zip: "75011" },
	},
	{ field: "note", label: "Note", before: null, after: "Moved to annual billing after the sales call" },
];

function Demo() {
	return <DiffView changes={changes} />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
