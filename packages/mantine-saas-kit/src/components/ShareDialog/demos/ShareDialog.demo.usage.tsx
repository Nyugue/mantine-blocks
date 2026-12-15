import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import {
	type GeneralAccess,
	type ShareCandidate,
	ShareDialog,
	type ShareLevel,
	type SharePerson,
} from "../ShareDialog";

const levels: ShareLevel[] = [
	{ value: "owner", label: "Owner", disabledReason: "The owner always has access" },
	{ value: "view", label: "Can view" },
	{ value: "edit", label: "Can edit" },
];

const members: ShareCandidate[] = [
	{ id: "usr_1", user: { name: "Ada Moreau", email: "ada@example.com" } },
	{ id: "usr_2", user: { name: "Bilal Haddad", email: "bilal@example.com" } },
	{ id: "usr_3", user: { name: "Chen Wei", email: "chen@example.com" } },
	{ id: "usr_4", user: { name: "Dana Okafor", email: "dana@example.com" } },
	{ id: "usr_5", user: { name: "Emil Larsen", email: "emil@example.com" } },
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
	const [people, setPeople] = useState<SharePerson[]>([
		{ id: "usr_1", user: { name: "Ada Moreau", email: "ada@example.com" }, level: "owner" },
		{ id: "usr_2", user: { name: "Bilal Haddad", email: "bilal@example.com" }, level: "edit" },
	]);
	const [generalAccess, setGeneralAccess] = useState<GeneralAccess>("workspace");

	return (
		<ShareDialog
			title="Share “Weekly signups”"
			people={people}
			levels={levels}
			candidates={members}
			onInvite={async ({ users, level }) => {
				await wait();
				setPeople((current) => [...current, ...users.map((candidate) => ({ ...candidate, level }))]);
			}}
			onLevelChange={async (person, level) => {
				await wait();
				setPeople((current) =>
					level === null
						? current.filter((other) => other.id !== person.id)
						: current.map((other) => (other.id === person.id ? { ...other, level } : other)),
				);
			}}
			generalAccess={generalAccess}
			onGeneralAccessChange={async (value) => {
				await wait();

				if (value === "link") {
					throw new Error("Your admin turned off public links.");
				}

				setGeneralAccess(value);
			}}
			link="https://app.example.com/r/weekly-signups"
		>
			<Button variant="default">Share</Button>
		</ShareDialog>
	);
}

const code = `
import { Button } from "@mantine/core";
import { useState } from "react";
import {
  type GeneralAccess,
  type ShareCandidate,
  ShareDialog,
  type ShareLevel,
  type SharePerson,
} from "mantine-saas-kit";

const levels: ShareLevel[] = [
  { value: "owner", label: "Owner", disabledReason: "The owner always has access" },
  { value: "view", label: "Can view" },
  { value: "edit", label: "Can edit" },
];

const members: ShareCandidate[] = [
  { id: "usr_1", user: { name: "Ada Moreau", email: "ada@example.com" } },
  { id: "usr_2", user: { name: "Bilal Haddad", email: "bilal@example.com" } },
  { id: "usr_3", user: { name: "Chen Wei", email: "chen@example.com" } },
  { id: "usr_4", user: { name: "Dana Okafor", email: "dana@example.com" } },
  { id: "usr_5", user: { name: "Emil Larsen", email: "emil@example.com" } },
];

// Stands in for your API
const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
  const [people, setPeople] = useState<SharePerson[]>([
    { id: "usr_1", user: { name: "Ada Moreau", email: "ada@example.com" }, level: "owner" },
    { id: "usr_2", user: { name: "Bilal Haddad", email: "bilal@example.com" }, level: "edit" },
  ]);
  const [generalAccess, setGeneralAccess] = useState<GeneralAccess>("workspace");

  return (
    <ShareDialog
      title="Share “Weekly signups”"
      people={people}
      levels={levels}
      candidates={members}
      onInvite={async ({ users, level }) => {
        await wait();
        setPeople((current) => [...current, ...users.map((candidate) => ({ ...candidate, level }))]);
      }}
      onLevelChange={async (person, level) => {
        await wait();
        setPeople((current) =>
          level === null
            ? current.filter((other) => other.id !== person.id)
            : current.map((other) => (other.id === person.id ? { ...other, level } : other)),
        );
      }}
      generalAccess={generalAccess}
      onGeneralAccessChange={async (value) => {
        await wait();
        // Fails, to show the error

        if (value === "link") {
          throw new Error("Your admin turned off public links.");
        }

        setGeneralAccess(value);
      }}
      link="https://app.example.com/r/weekly-signups"
    >
      <Button variant="default">Share</Button>
    </ShareDialog>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
