import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { Panel } from "../../Panel/Panel";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { ListRow } from "../ListRow";

const code = `
import { Stack } from "@mantine/core";
import { ListRow, Panel, StatusBadge } from "mantine-blocks";

const reviews = [
  { customer: "Nova Studio", check: "Document mismatch", status: "in_review" },
  { customer: "Brightline Health", check: "Proof of address", status: "in_review" },
  { customer: "Cobalt Partners", check: "Owner missing", status: "todo" },
  { customer: "Dune Studio", check: "New account", status: "done" },
];

function Demo() {
  return (
    <Panel title="Identity checks" maw={420}>
      <Stack gap="sm">
        {reviews.map((review) => (
          <ListRow
            key={review.customer}
            label={review.customer}
            description={review.check}
            rightSection={<StatusBadge namespace="issue" value={review.status} />}
          />
        ))}
      </Stack>
    </Panel>
  );
}
`;

const reviews = [
	{ customer: "Nova Studio", check: "Document mismatch", status: "in_review" },
	{ customer: "Brightline Health", check: "Proof of address", status: "in_review" },
	{ customer: "Cobalt Partners", check: "Owner missing", status: "todo" },
	{ customer: "Dune Studio", check: "New account", status: "done" },
];

function Demo() {
	return (
		<Panel title="Identity checks" maw={420}>
			<Stack gap="sm">
				{reviews.map((review) => (
					<ListRow
						key={review.customer}
						label={review.customer}
						description={review.check}
						rightSection={<StatusBadge namespace="issue" value={review.status} />}
					/>
				))}
			</Stack>
		</Panel>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
