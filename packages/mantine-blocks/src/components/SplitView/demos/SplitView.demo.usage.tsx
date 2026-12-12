import { Button, Group, Stack, Text, Title } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { ListRow } from "../../ListRow/ListRow";
import { RecordDetails } from "../../RecordDetails/RecordDetails";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { SplitView } from "../SplitView";

const code = `
import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { ListRow, RecordDetails, SplitView, StatusBadge } from "mantine-blocks";

const reviews = [
  { id: "rev_1", customer: "Nova Studio", check: "Document mismatch", status: "in_review", country: "France", owner: "Hana Kobayashi" },
  { id: "rev_2", customer: "Brightline Health", check: "Proof of address", status: "in_review", country: "Spain", owner: "Mateo Rossi" },
  { id: "rev_3", customer: "Cobalt Partners", check: "Owner missing", status: "todo", country: "Netherlands", owner: "Priya Nair" },
  { id: "rev_4", customer: "Dune Studio", check: "New account", status: "done", country: "France", owner: "Hana Kobayashi" },
];

function Demo() {
  return (
    <SplitView
      h={360}
      title="Identity checks"
      items={reviews}
      defaultValue="rev_1"
      emptyDetail={<Text c="dimmed" size="sm" m="auto">Pick a check to review it.</Text>}
      renderItem={(review) => (
        <ListRow
          label={review.customer}
          description={review.check}
          rightSection={<StatusBadge namespace="issue" value={review.status} />}
        />
      )}
    >
      {(review) => (
        <Stack p="lg">
          <Group justify="space-between">
            <Title order={3} size="h4">{review.customer}</Title>
            <Group gap="xs">
              <Button variant="default" size="xs">Ask for a document</Button>
              <Button size="xs">Approve</Button>
            </Group>
          </Group>
          <RecordDetails>
            <RecordDetails.Item label="Check">{review.check}</RecordDetails.Item>
            <RecordDetails.Item label="Country">{review.country}</RecordDetails.Item>
            <RecordDetails.Item label="Owner">{review.owner}</RecordDetails.Item>
          </RecordDetails>
        </Stack>
      )}
    </SplitView>
  );
}
`;

const reviews = [
	{
		id: "rev_1",
		customer: "Nova Studio",
		check: "Document mismatch",
		status: "in_review",
		country: "France",
		owner: "Hana Kobayashi",
	},
	{
		id: "rev_2",
		customer: "Brightline Health",
		check: "Proof of address",
		status: "in_review",
		country: "Spain",
		owner: "Mateo Rossi",
	},
	{
		id: "rev_3",
		customer: "Cobalt Partners",
		check: "Owner missing",
		status: "todo",
		country: "Netherlands",
		owner: "Priya Nair",
	},
	{
		id: "rev_4",
		customer: "Dune Studio",
		check: "New account",
		status: "done",
		country: "France",
		owner: "Hana Kobayashi",
	},
];

function Demo() {
	return (
		<SplitView
			h={360}
			title="Identity checks"
			items={reviews}
			defaultValue="rev_1"
			emptyDetail={
				<Text c="dimmed" size="sm" m="auto">
					Pick a check to review it.
				</Text>
			}
			renderItem={(review) => (
				<ListRow
					label={review.customer}
					description={review.check}
					rightSection={<StatusBadge namespace="issue" value={review.status} />}
				/>
			)}
		>
			{(review) => (
				<Stack p="lg">
					<Group justify="space-between">
						<Title order={3} size="h4">
							{review.customer}
						</Title>
						<Group gap="xs">
							<Button variant="default" size="xs">
								Ask for a document
							</Button>
							<Button size="xs">Approve</Button>
						</Group>
					</Group>
					<RecordDetails>
						<RecordDetails.Item label="Check">{review.check}</RecordDetails.Item>
						<RecordDetails.Item label="Country">{review.country}</RecordDetails.Item>
						<RecordDetails.Item label="Owner">{review.owner}</RecordDetails.Item>
					</RecordDetails>
				</Stack>
			)}
		</SplitView>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
