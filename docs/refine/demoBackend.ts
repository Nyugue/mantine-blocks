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

export const { dataProvider } = createLocalStorageBackend({
	namespace: "mantine-blocks-docs",
	version: 1,
	seed: () => ({ staff }),
	latency: 300,
});

export const resources = [{ name: "staff", meta: { title: "name", search: ["name", "email"] } }];

export const teamOptions = teams.map((team) => ({ value: team, label: team }));
