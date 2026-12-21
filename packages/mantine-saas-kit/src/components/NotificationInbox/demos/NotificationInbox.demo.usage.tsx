import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type InboxNotification, NotificationInbox } from "../NotificationInbox";

const code = `
import { type InboxNotification, NotificationInbox } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));
const minute = 60_000;
const now = Date.now();

const firstNotifications: InboxNotification[] = [
  {
    id: 1,
    actor: { name: "Bruno Silva" },
    title: "Bruno Silva shared Weekly signups",
    body: "Can you check the numbers before Monday?",
    createdAt: new Date(now - 12 * minute),
    href: "#weekly-signups",
  },
  {
    id: 2,
    actor: { name: "Nightly export", type: "system" },
    tone: "danger",
    title: "The nightly export failed",
    body: "The storage bucket refused the upload",
    createdAt: new Date(now - 6 * 60 * minute),
    href: "#nightly-export",
  },
  {
    id: 3,
    actor: { name: "Chloé Martin" },
    title: "Chloé Martin commented on Churn by plan",
    body: "The drop in March is the pricing change.",
    createdAt: new Date(now - 26 * 60 * minute),
    read: true,
    href: "#churn-by-plan",
  },
  {
    id: 4,
    actor: { name: "Emma Laurent" },
    title: "Emma Laurent joined the workspace",
    createdAt: new Date(now - 3 * 24 * 60 * minute),
    read: true,
    href: "#members",
  },
  {
    id: 5,
    actor: { name: "Finance export", type: "api_key" },
    title: "The Finance export key wasn't used for 30 days",
    createdAt: new Date(now - 5 * 24 * 60 * minute),
    read: true,
    href: "#api-keys",
  },
];

function Demo() {
  const [notifications, setNotifications] = useState(firstNotifications);

  return (
    <NotificationInbox
      maw={620}
      notifications={notifications}
      onReadChange={async (notification, read) => {
        await wait();
        setNotifications((current) =>
          current.map((other) => (other.id === notification.id ? { ...other, read } : other)),
        );
      }}
      onArchive={async (notification) => {
        await wait();

        if (notification.id === 2) {
          throw new Error("A failed job stays in the inbox until it's retried.");
        }

        setNotifications((current) => current.filter((other) => other.id !== notification.id));
      }}
      onMarkAllRead={async () => {
        await wait();
        setNotifications((current) => current.map((notification) => ({ ...notification, read: true })));
      }}
    />
  );
}
`;

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));
const minute = 60_000;
const now = Date.now();

const firstNotifications: InboxNotification[] = [
	{
		id: 1,
		actor: { name: "Bruno Silva" },
		title: "Bruno Silva shared Weekly signups",
		body: "Can you check the numbers before Monday?",
		createdAt: new Date(now - 12 * minute),
		href: "#weekly-signups",
	},
	{
		id: 2,
		actor: { name: "Nightly export", type: "system" },
		tone: "danger",
		title: "The nightly export failed",
		body: "The storage bucket refused the upload",
		createdAt: new Date(now - 6 * 60 * minute),
		href: "#nightly-export",
	},
	{
		id: 3,
		actor: { name: "Chloé Martin" },
		title: "Chloé Martin commented on Churn by plan",
		body: "The drop in March is the pricing change.",
		createdAt: new Date(now - 26 * 60 * minute),
		read: true,
		href: "#churn-by-plan",
	},
	{
		id: 4,
		actor: { name: "Emma Laurent" },
		title: "Emma Laurent joined the workspace",
		createdAt: new Date(now - 3 * 24 * 60 * minute),
		read: true,
		href: "#members",
	},
	{
		id: 5,
		actor: { name: "Finance export", type: "api_key" },
		title: "The Finance export key wasn't used for 30 days",
		createdAt: new Date(now - 5 * 24 * 60 * minute),
		read: true,
		href: "#api-keys",
	},
];

function Demo() {
	const [notifications, setNotifications] = useState(firstNotifications);

	return (
		<NotificationInbox
			maw={620}
			notifications={notifications}
			onReadChange={async (notification, read) => {
				await wait();
				setNotifications((current) =>
					current.map((other) => (other.id === notification.id ? { ...other, read } : other)),
				);
			}}
			onArchive={async (notification) => {
				await wait();

				if (notification.id === 2) {
					throw new Error("A failed job stays in the inbox until it's retried.");
				}

				setNotifications((current) => current.filter((other) => other.id !== notification.id));
			}}
			onMarkAllRead={async () => {
				await wait();
				setNotifications((current) => current.map((notification) => ({ ...notification, read: true })));
			}}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
