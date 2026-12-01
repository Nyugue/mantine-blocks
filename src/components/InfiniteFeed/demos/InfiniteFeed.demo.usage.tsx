import { Group, Paper, ScrollArea, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { RelativeTime } from "../../RelativeTime/RelativeTime";
import { InfiniteFeed } from "../InfiniteFeed";

const code = `
import { Group, Paper, ScrollArea, Text } from "@mantine/core";
import { InfiniteFeed, RelativeTime } from "mantine-blocks";
import { useState } from "react";

const hour = 3_600_000;
const now = Date.now();

const subjects = ["Invoice INV-0441 was paid", "Northwind Traders signed up", "A payout was sent", "Kestrel Analytics upgraded"];

const events = Array.from({ length: 24 }, (_, index) => ({
  id: index + 1,
  at: new Date(now - index * 7 * hour),
  text: subjects[index % subjects.length],
}));

function Demo() {
  const [count, setCount] = useState(6);

  return (
    <Paper withBorder>
      <ScrollArea h={320} p="md">
        <InfiniteFeed
          items={events.slice(0, count)}
          dayOf={(event) => event.at}
          renderItem={(event) => (
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm">{event.text}</Text>
              <Text size="xs" c="dimmed">
                <RelativeTime value={event.at} />
              </Text>
            </Group>
          )}
          hasMore={count < events.length}
          onLoadMore={async () => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            setCount((current) => current + 6);
          }}
          endLabel="That's everything"
        />
      </ScrollArea>
    </Paper>
  );
}
`;

const hour = 3_600_000;
const now = Date.now();

const subjects = [
	"Invoice INV-0441 was paid",
	"Northwind Traders signed up",
	"A payout was sent",
	"Kestrel Analytics upgraded",
];

const events = Array.from({ length: 24 }, (_, index) => ({
	id: index + 1,
	at: new Date(now - index * 7 * hour),
	text: subjects[index % subjects.length],
}));

function Demo() {
	const [count, setCount] = useState(6);

	return (
		<Paper withBorder>
			<ScrollArea h={320} p="md">
				<InfiniteFeed
					items={events.slice(0, count)}
					dayOf={(event) => event.at}
					renderItem={(event) => (
						<Group justify="space-between" wrap="nowrap">
							<Text size="sm">{event.text}</Text>
							<Text size="xs" c="dimmed">
								<RelativeTime value={event.at} />
							</Text>
						</Group>
					)}
					hasMore={count < events.length}
					onLoadMore={async () => {
						await new Promise((resolve) => setTimeout(resolve, 600));
						setCount((current) => current + 6);
					}}
					endLabel="That's everything"
				/>
			</ScrollArea>
		</Paper>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
