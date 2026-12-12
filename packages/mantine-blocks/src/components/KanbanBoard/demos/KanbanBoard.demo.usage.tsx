import { Avatar, Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { KanbanBoard, type KanbanColumn } from "../KanbanBoard";

type Stage = "new" | "configuring" | "training" | "live";

const columns: KanbanColumn<Stage>[] = [
	{ value: "new", label: "New" },
	{ value: "configuring", label: "Configuring", wipLimit: 3 },
	{ value: "training", label: "Training", wipLimit: 2 },
	{ value: "live", label: "Live", count: 18 },
];

// Live accounts stay live, and only training leads there
const moves = {
	new: ["configuring"],
	configuring: ["new", "training"],
	training: ["configuring", "live"],
} satisfies Partial<Record<Stage, Stage[]>>;

const initialOnboardings: { id: string; customer: string; owner: string; stage: Stage }[] = [
	{ id: "ONB-41", customer: "Nova SAS", owner: "Ada Moreau", stage: "new" },
	{ id: "ONB-44", customer: "Dune Studio", owner: "Bilal Haddad", stage: "new" },
	{ id: "ONB-38", customer: "Brightline", owner: "Ada Moreau", stage: "configuring" },
	{ id: "ONB-39", customer: "Acme Logistics", owner: "Chen Wei", stage: "configuring" },
	{ id: "ONB-36", customer: "Kestrel Labs", owner: "Bilal Haddad", stage: "configuring" },
	{ id: "ONB-35", customer: "Cobalt", owner: "Chen Wei", stage: "training" },
	{ id: "ONB-30", customer: "Evergreen Foods", owner: "Bilal Haddad", stage: "live" },
];

function Demo() {
	const [onboardings, setOnboardings] = useState(initialOnboardings);

	return (
		<KanbanBoard
			columns={columns}
			items={onboardings}
			columnOf={(onboarding) => onboarding.stage}
			moves={moves}
			onMove={async (onboarding, stage) => {
				await new Promise((resolve) => setTimeout(resolve, 600));
				setOnboardings((current) => current.map((item) => (item.id === onboarding.id ? { ...item, stage } : item)));
			}}
			renderCard={(onboarding) => (
				<Stack gap={4}>
					<Text size="xs" c="dimmed">
						{onboarding.id}
					</Text>
					<Group justify="space-between" gap="xs" wrap="nowrap">
						<Text size="sm" fw={500} truncate>
							{onboarding.customer}
						</Text>
						<Avatar name={onboarding.owner} color="initials" size="sm" />
					</Group>
				</Stack>
			)}
		/>
	);
}

const code = `
import { Avatar, Group, Stack, Text } from "@mantine/core";
import { KanbanBoard, type KanbanColumn } from "mantine-blocks";
import { useState } from "react";

type Stage = "new" | "configuring" | "training" | "live";

const columns: KanbanColumn<Stage>[] = [
  { value: "new", label: "New" },
  { value: "configuring", label: "Configuring", wipLimit: 3 },
  { value: "training", label: "Training", wipLimit: 2 },
  { value: "live", label: "Live", count: 18 },
];

// Live accounts stay live, and only training leads there
const moves = {
  new: ["configuring"],
  configuring: ["new", "training"],
  training: ["configuring", "live"],
} satisfies Partial<Record<Stage, Stage[]>>;

const initialOnboardings: { id: string; customer: string; owner: string; stage: Stage }[] = [
  { id: "ONB-41", customer: "Nova SAS", owner: "Ada Moreau", stage: "new" },
  { id: "ONB-44", customer: "Dune Studio", owner: "Bilal Haddad", stage: "new" },
  { id: "ONB-38", customer: "Brightline", owner: "Ada Moreau", stage: "configuring" },
  { id: "ONB-39", customer: "Acme Logistics", owner: "Chen Wei", stage: "configuring" },
  { id: "ONB-36", customer: "Kestrel Labs", owner: "Bilal Haddad", stage: "configuring" },
  { id: "ONB-35", customer: "Cobalt", owner: "Chen Wei", stage: "training" },
  { id: "ONB-30", customer: "Evergreen Foods", owner: "Bilal Haddad", stage: "live" },
];

function Demo() {
  const [onboardings, setOnboardings] = useState(initialOnboardings);

  return (
    <KanbanBoard
      columns={columns}
      items={onboardings}
      columnOf={(onboarding) => onboarding.stage}
      moves={moves}
      onMove={async (onboarding, stage) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setOnboardings((current) => current.map((item) => (item.id === onboarding.id ? { ...item, stage } : item)));
      }}
      renderCard={(onboarding) => (
        <Stack gap={4}>
          <Text size="xs" c="dimmed">
            {onboarding.id}
          </Text>
          <Group justify="space-between" gap="xs" wrap="nowrap">
            <Text size="sm" fw={500} truncate>
              {onboarding.customer}
            </Text>
            <Avatar name={onboarding.owner} color="initials" size="sm" />
          </Group>
        </Stack>
      )}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
