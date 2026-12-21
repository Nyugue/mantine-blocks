import { Button, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Panel } from "../../Panel/Panel";
import { AsyncState } from "../AsyncState";

const code = `
import { Button, Text } from "@mantine/core";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState, Panel } from "mantine-blocks";

let usageCalls = 0;

const wait = <Data,>(ms: number, data: Data) => new Promise<Data>((resolve) => setTimeout(() => resolve(data), ms));

const fetchPlan = () => wait(600, { name: "Team", seats: 10 });

// Fails every other time, so the error and its retry show
async function fetchUsage() {
	usageCalls += 1;
	await wait(900, null);

	if (usageCalls % 2 === 1) {
		throw new Error("The usage service didn't answer.");
	}

	return { seats: 7 };
}

function Demo() {
	const queryClient = useQueryClient();
	const plan = useQuery({ queryKey: ["demo", "plan"], queryFn: fetchPlan });
	const usage = useQuery({ queryKey: ["demo", "usage"], queryFn: fetchUsage, retry: false });

	return (
		<Panel
			title="Seats"
			actions={
				<Button size="xs" variant="default" onClick={() => queryClient.resetQueries({ queryKey: ["demo"] })}>
					Reload
				</Button>
			}
		>
			<AsyncState query={[plan, usage]}>
				{([current, used]) => (
					<Text size="sm">
						{used.seats} of {current.seats} seats used on the {current.name} plan
					</Text>
				)}
			</AsyncState>
		</Panel>
	);
}
`;

let usageCalls = 0;

const wait = <Data,>(ms: number, data: Data) => new Promise<Data>((resolve) => setTimeout(() => resolve(data), ms));

const fetchPlan = () => wait(600, { name: "Team", seats: 10 });

// Fails every other time, so the error and its retry show
async function fetchUsage() {
	usageCalls += 1;
	await wait(900, null);

	if (usageCalls % 2 === 1) {
		throw new Error("The usage service didn't answer.");
	}

	return { seats: 7 };
}

function Demo() {
	const queryClient = useQueryClient();
	const plan = useQuery({ queryKey: ["demo", "plan"], queryFn: fetchPlan });
	const usage = useQuery({ queryKey: ["demo", "usage"], queryFn: fetchUsage, retry: false });

	return (
		<Panel
			title="Seats"
			actions={
				<Button size="xs" variant="default" onClick={() => queryClient.resetQueries({ queryKey: ["demo"] })}>
					Reload
				</Button>
			}
		>
			<AsyncState query={[plan, usage]}>
				{([current, used]) => (
					<Text size="sm">
						{used.seats} of {current.seats} seats used on the {current.name} plan
					</Text>
				)}
			</AsyncState>
		</Panel>
	);
}

export const queries: MantineDemo = { type: "code", component: Demo, code, maxWidth: 480 };
