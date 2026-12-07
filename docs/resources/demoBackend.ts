import { defineResource } from "mantine-blocks";
import { createLocalStorageBackend } from "../examples/shared/localStorageBackend";

const teams = ["Sales", "Support", "Finance", "Engineering"];

const names = [
	"Ada Moreau",
	"Bruno Silva",
	"Chloé Martin",
	"Dmitri Volkov",
	"Elena García",
	"Farid Haddad",
	"Grace Okafor",
	"Hiro Tanaka",
	"Ines Laurent",
	"Jonas Berg",
	"Kemi Adeyemi",
	"Liam O'Brien",
];

const staff = names.map((name, index) => ({
	id: `stf_${index + 1}`,
	name,
	email: `${name.split(" ")[0]?.toLowerCase()}@acme.example`,
	team: teams[index % teams.length],
}));

const backend = createLocalStorageBackend({
	namespace: "mantine-blocks-docs",
	version: 1,
	seed: () => ({ staff }),
	latency: 300,
});

export const teamOptions = teams.map((team) => ({ value: team, label: team }));

const collection = backend.collection<(typeof staff)[number]>("staff");

export const staffResource = defineResource<(typeof staff)[number]>({
	name: "staff",
	title: "name",
	search: ["name", "email"],
	data: collection,
	fields: [
		{ name: "name", label: "Name", type: "text", sortable: true, filterable: true },
		{ name: "email", label: "Email", type: "text" },
		{
			name: "team",
			label: "Team",
			type: "enum",
			options: teamOptions,
			sortable: true,
			required: true,
			filterable: true,
		},
	],
	actions: {
		changeTeam: {
			label: "Change team",
			fields: ["team"],
			successMessage: ({ name }, { team }) => `${name} moved to ${team}`,
			run: ({ id }, { team }) => collection.update(id, { team }),
		},
	},
});
