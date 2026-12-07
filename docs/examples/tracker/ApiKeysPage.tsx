import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { ApiKeysTable, CreateApiKey, ResourceGate, useAccess, useResourceList } from "mantine-blocks";
import { backend } from "./backend";
import type { ApiKey, ApiScope } from "./data";

export function meta() {
	return [{ title: "API keys | Tracker example | Mantine blocks" }];
}

export default function ApiKeysPage() {
	const { records: keys, query } = useResourceList<ApiKey>({
		resource: "apiKeys",
		sort: { field: "createdAt", direction: "desc" },
	});
	const { records: apiScopes } = useResourceList<ApiScope>({ resource: "apiScopes" });
	const manage = useAccess({ resource: "apiKeys", action: "manage" });

	const scopes = apiScopes.map(({ id, label, readOnly }) => ({ key: id, label, readOnly }));

	return (
		<Stack gap="md">
			<Group justify="space-between" wrap="nowrap">
				<div>
					<Title order={3}>API keys</Title>
					<Text size="sm" c="dimmed">
						Keys act as the workspace, not as a person
					</Text>
				</div>
				<CreateApiKey
					scopes={scopes}
					existingNames={keys.map((key) => key.name)}
					onCreate={async (draft) => {
						const { secret } = await backend.apiKeys.create(draft);
						await query.refetch();

						return { secret };
					}}
				>
					<ResourceGate resource="apiKeys" action="manage">
						<Button size="xs" leftSection={<IconPlus size="1em" />}>
							Create key
						</Button>
					</ResourceGate>
				</CreateApiKey>
			</Group>

			<ApiKeysTable
				withTableBorder
				borderRadius="md"
				keys={keys}
				scopes={scopes}
				noRecordsText="No API keys yet"
				onRevoke={
					manage.can
						? async (key) => {
								await backend.apiKeys.remove(key.id);
								await query.refetch();
							}
						: undefined
				}
			/>
		</Stack>
	);
}
