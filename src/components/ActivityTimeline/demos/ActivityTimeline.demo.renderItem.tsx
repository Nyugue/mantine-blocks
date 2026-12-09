import { Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DateText } from "../../DateText/DateText";
import { type ActivityItem, ActivityTimeline } from "../ActivityTimeline";

const code = `
import { Group, Text } from "@mantine/core";
import { type ActivityItem, ActivityTimeline, DateText } from "mantine-blocks";

const items: ActivityItem[] = [
  { id: 3, at: "2026-12-01T10:15:00Z", actor: { name: "Ada Moreau" }, title: "Refund issued" },
  { id: 2, at: "2026-11-28T16:40:00Z", actor: { name: "Mateo Rossi" }, title: "Invoice sent" },
  { id: 1, at: "2026-11-27T09:05:00Z", title: "Order created" },
];

function Demo() {
  return (
    <ActivityTimeline
      items={items}
      renderItem={(item) => (
        <Group justify="space-between" wrap="nowrap">
          <Text size="sm">
            {item.title}
            {item.actor && <Text span c="dimmed" inherit>{" "}by {item.actor.name}</Text>}
          </Text>
          <DateText value={item.at} format="datetime" size="xs" c="dimmed" />
        </Group>
      )}
    />
  );
}
`;

const items: ActivityItem[] = [
	{ id: 3, at: "2026-12-01T10:15:00Z", actor: { name: "Ada Moreau" }, title: "Refund issued" },
	{ id: 2, at: "2026-11-28T16:40:00Z", actor: { name: "Mateo Rossi" }, title: "Invoice sent" },
	{ id: 1, at: "2026-11-27T09:05:00Z", title: "Order created" },
];

function Demo() {
	return (
		<ActivityTimeline
			items={items}
			renderItem={(item) => (
				<Group justify="space-between" wrap="nowrap">
					<Text size="sm">
						{item.title}
						{item.actor && (
							<Text span c="dimmed" inherit>
								{" "}
								by {item.actor.name}
							</Text>
						)}
					</Text>
					<DateText value={item.at} format="datetime" size="xs" c="dimmed" />
				</Group>
			)}
		/>
	);
}

export const renderItem: MantineDemo = { type: "code", component: Demo, code };
