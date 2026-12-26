import type { MantineDemo } from "@mantinex/demo";
import { IconCreditCard, IconNote, IconPencil } from "@tabler/icons-react";
import { useState } from "react";
import { MoneyText } from "../../MoneyText/MoneyText";
import { type ActivityItem, ActivityTimeline } from "../ActivityTimeline";

const code = `
import { IconCreditCard, IconNote, IconPencil } from "@tabler/icons-react";
import { type ActivityItem, ActivityTimeline, MoneyText } from "mantine-blocks";
import { useState } from "react";

const hour = 3_600_000;
const now = Date.now();
const ago = (hours: number) => new Date(now - hours * hour);

const items: ActivityItem[] = [
  {
    id: 1,
    at: ago(1),
    actor: { type: "user", name: "Ada Moreau" },
    icon: <IconPencil size="1em" />,
    title: "changed the plan",
    changes: [{ field: "plan", label: "Plan", before: "Growth", after: "Enterprise" }],
  },
  {
    id: 2,
    at: ago(27),
    actor: { type: "system", name: "billing-webhook" },
    icon: <IconCreditCard size="1em" />,
    tone: "danger",
    title: (
      <>
        Payment of <MoneyText value={312050} currency="EUR" /> failed
      </>
    ),
  },
  {
    id: 3,
    at: ago(30),
    actor: { type: "user", name: "Bilal Haddad" },
    icon: <IconNote size="1em" />,
    title: "added a note",
    body: "The customer asked to send invoices to the finance mailbox.",
  },
  {
    id: 4,
    at: ago(150),
    actor: { type: "user", name: "Chen Wei" },
    icon: <IconPencil size="1em" />,
    title: "updated the billing contacts",
    changes: [
      { field: "billingEmail", label: "Billing email", before: "billing@northwind.test", after: "finance@northwind.test" },
      { field: "ccEmail", label: "Copy to", before: null, after: "cfo@northwind.test" },
    ],
  },
  {
    id: 5,
    at: ago(400),
    actor: { type: "api_key", name: "Zapier" },
    title: "created the customer",
  },
];

function Demo() {
  const [count, setCount] = useState(3);

  return (
    <ActivityTimeline
      items={items.slice(0, count)}
      hasMore={count < items.length}
      onLoadMore={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setCount((current) => current + 2);
      }}
    />
  );
}
`;

const hour = 3_600_000;
const now = Date.now();
const ago = (hours: number) => new Date(now - hours * hour);

const items: ActivityItem[] = [
	{
		id: 1,
		at: ago(1),
		actor: { type: "user", name: "Ada Moreau" },
		icon: <IconPencil size="1em" />,
		title: "changed the plan",
		changes: [{ field: "plan", label: "Plan", before: "Growth", after: "Enterprise" }],
	},
	{
		id: 2,
		at: ago(27),
		actor: { type: "system", name: "billing-webhook" },
		icon: <IconCreditCard size="1em" />,
		tone: "danger",
		title: (
			<>
				Payment of <MoneyText value={312050} currency="EUR" /> failed
			</>
		),
	},
	{
		id: 3,
		at: ago(30),
		actor: { type: "user", name: "Bilal Haddad" },
		icon: <IconNote size="1em" />,
		title: "added a note",
		body: "The customer asked to send invoices to the finance mailbox.",
	},
	{
		id: 4,
		at: ago(150),
		actor: { type: "user", name: "Chen Wei" },
		icon: <IconPencil size="1em" />,
		title: "updated the billing contacts",
		changes: [
			{
				field: "billingEmail",
				label: "Billing email",
				before: "billing@northwind.test",
				after: "finance@northwind.test",
			},
			{ field: "ccEmail", label: "Copy to", before: null, after: "cfo@northwind.test" },
		],
	},
	{
		id: 5,
		at: ago(400),
		actor: { type: "api_key", name: "Zapier" },
		title: "created the customer",
	},
];

function Demo() {
	const [count, setCount] = useState(3);

	return (
		<ActivityTimeline
			items={items.slice(0, count)}
			hasMore={count < items.length}
			onLoadMore={async () => {
				await new Promise((resolve) => setTimeout(resolve, 600));
				setCount((current) => current + 2);
			}}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
