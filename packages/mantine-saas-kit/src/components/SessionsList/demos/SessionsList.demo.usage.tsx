import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type Session, SessionsList } from "../SessionsList";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstSessions: Session[] = [
	{
		id: 1,
		device: "MacBook Pro",
		browser: "Chrome 131",
		location: "Paris, France",
		ip: "82.64.12.7",
		lastActiveAt: "2026-12-14T09:40:00Z",
		current: true,
	},
	{
		id: 2,
		device: "iPhone 16",
		kind: "mobile",
		browser: "Safari",
		location: "Paris, France",
		ip: "92.184.3.211",
		lastActiveAt: "2026-12-13T18:05:00Z",
	},
	{
		id: 3,
		device: "iPad Air",
		kind: "tablet",
		browser: "Safari",
		location: "Lyon, France",
		ip: "176.150.8.42",
		lastActiveAt: "2026-12-02T07:12:00Z",
	},
	{
		id: 4,
		device: "Windows PC",
		browser: "Edge 130",
		location: "Berlin, Germany",
		ip: "85.214.66.3",
		lastActiveAt: "2026-11-20T15:30:00Z",
	},
];

function Demo() {
	const [sessions, setSessions] = useState(firstSessions);

	return (
		<SessionsList
			maw={620}
			sessions={sessions}
			onRevoke={async (session) => {
				await wait();

				if (session.id === 4) {
					throw new Error("This device is already signed out. Refresh the page.");
				}

				setSessions((current) => current.filter((other) => other.id !== session.id));
			}}
			onRevokeOthers={async () => {
				await wait();
				setSessions((current) => current.filter((session) => session.current));
			}}
		/>
	);
}

const code = `
import { type Session, SessionsList } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstSessions: Session[] = [
  { id: 1, device: "MacBook Pro", browser: "Chrome 131", location: "Paris, France", ip: "82.64.12.7", lastActiveAt: "2026-12-14T09:40:00Z", current: true },
  { id: 2, device: "iPhone 16", kind: "mobile", browser: "Safari", location: "Paris, France", ip: "92.184.3.211", lastActiveAt: "2026-12-13T18:05:00Z" },
  { id: 3, device: "iPad Air", kind: "tablet", browser: "Safari", location: "Lyon, France", ip: "176.150.8.42", lastActiveAt: "2026-12-02T07:12:00Z" },
  { id: 4, device: "Windows PC", browser: "Edge 130", location: "Berlin, Germany", ip: "85.214.66.3", lastActiveAt: "2026-11-20T15:30:00Z" },
];

function Demo() {
  const [sessions, setSessions] = useState(firstSessions);

  return (
    <SessionsList
      maw={620}
      sessions={sessions}
      onRevoke={async (session) => {
        await wait();

        if (session.id === 4) {
          throw new Error("This device is already signed out. Refresh the page.");
        }

        setSessions((current) => current.filter((other) => other.id !== session.id));
      }}
      onRevokeOthers={async () => {
        await wait();
        setSessions((current) => current.filter((session) => session.current));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
