import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CommentsThread, type ThreadComment, type ThreadUser } from "../CommentsThread";

const ada: ThreadUser = { id: "usr_1", name: "Ada Moreau", email: "ada@example.com" };
const bilal: ThreadUser = { id: "usr_2", name: "Bilal Haddad", email: "bilal@example.com" };
const chen: ThreadUser = { id: "usr_3", name: "Chen Wei", email: "chen@example.com" };
const dana: ThreadUser = { id: "usr_4", name: "Dana Okafor", email: "dana@example.com" };

const people = [ada, bilal, chen, dana];
const hour = 3_600_000;
const now = Date.now();

const initialComments: ThreadComment[] = [
	{
		id: 1,
		author: bilal,
		body: "The export times out on accounts with more than 10,000 invoices. @[Ada Moreau](usr_1) can you take a look?",
		createdAt: new Date(now - 26 * hour),
	},
	{
		id: 2,
		author: ada,
		body: "On it. I'll move the export to a background job and email the file when it's ready.",
		createdAt: new Date(now - 3 * hour),
		editedAt: new Date(now - 2 * hour),
	},
	{
		id: 3,
		author: chen,
		body: "Sounds good. Keep the download link valid for a week, finance often opens it late.",
		createdAt: new Date(now - hour),
	},
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 500));

function Demo() {
	const [comments, setComments] = useState(initialComments);

	return (
		<CommentsThread
			comments={comments}
			currentUser={ada}
			mentionSearch={(query) => people.filter((person) => person.name.toLowerCase().includes(query.toLowerCase()))}
			onSubmit={async ({ body }) => {
				await wait();
				setComments((current) => [...current, { id: Date.now(), author: ada, body, createdAt: new Date() }]);
			}}
			onEdit={async (id, { body }) => {
				await wait();
				setComments((current) =>
					current.map((comment) => (comment.id === id ? { ...comment, body, editedAt: new Date() } : comment)),
				);
			}}
			onDelete={async (id) => {
				await wait();
				setComments((current) => current.filter((comment) => comment.id !== id));
			}}
		/>
	);
}

const code = `
import { CommentsThread, type ThreadComment, type ThreadUser } from "mantine-blocks";
import { useState } from "react";

const ada: ThreadUser = { id: "usr_1", name: "Ada Moreau", email: "ada@example.com" };
const bilal: ThreadUser = { id: "usr_2", name: "Bilal Haddad", email: "bilal@example.com" };
const chen: ThreadUser = { id: "usr_3", name: "Chen Wei", email: "chen@example.com" };
const dana: ThreadUser = { id: "usr_4", name: "Dana Okafor", email: "dana@example.com" };

const people = [ada, bilal, chen, dana];
const hour = 3_600_000;
const now = Date.now();

const initialComments: ThreadComment[] = [
  {
    id: 1,
    author: bilal,
    body: "The export times out on accounts with more than 10,000 invoices. @[Ada Moreau](usr_1) can you take a look?",
    createdAt: new Date(now - 26 * hour),
  },
  {
    id: 2,
    author: ada,
    body: "On it. I'll move the export to a background job and email the file when it's ready.",
    createdAt: new Date(now - 3 * hour),
    editedAt: new Date(now - 2 * hour),
  },
  {
    id: 3,
    author: chen,
    body: "Sounds good. Keep the download link valid for a week, finance often opens it late.",
    createdAt: new Date(now - hour),
  },
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 500));

function Demo() {
  const [comments, setComments] = useState(initialComments);

  return (
    <CommentsThread
      comments={comments}
      currentUser={ada}
      mentionSearch={(query) => people.filter((person) => person.name.toLowerCase().includes(query.toLowerCase()))}
      onSubmit={async ({ body }) => {
        await wait();
        setComments((current) => [...current, { id: Date.now(), author: ada, body, createdAt: new Date() }]);
      }}
      onEdit={async (id, { body }) => {
        await wait();
        setComments((current) =>
          current.map((comment) => (comment.id === id ? { ...comment, body, editedAt: new Date() } : comment)),
        );
      }}
      onDelete={async (id) => {
        await wait();
        setComments((current) => current.filter((comment) => comment.id !== id));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
