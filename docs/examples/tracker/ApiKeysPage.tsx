import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { useCreate, useDelete, useList } from "@refinedev/core";
import { IconPlus } from "@tabler/icons-react";
import { CreateApiKey } from "mantine-blocks";
import { ApiKeysTable } from "mantine-blocks/datatable";
import { PermissionGate, useAccess } from "mantine-blocks/refine";
import type { ApiKey, ApiScope } from "./data";

export function meta() {
	return [{ title: "API keys | Tracker example | Mantine blocks" }];
}

export default function ApiKeysPage() {
	const { result: keys, query } = useList<ApiKey>({
		resource: "apiKeys",
		pagination: { mode: "off" },
		sorters: [{ field: "createdAt", order: "desc" }],
	});
	const { result: apiScopes } = useList<ApiScope>({ resource: "apiScopes", pagination: { mode: "off" } });
	const { mutateAsync: create } = useCreate<ApiKey & { secret: string }>();
	const { mutateAsync: remove } = useDelete();
	const manage = useAccess({ resource: "apiKeys", action: "manage" });

	const scopes = apiScopes.data.map(({ id, label, readOnly }) => ({ key: id, label, readOnly }));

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
					existingNames={keys.data.map((key) => key.name)}
					onCreate={async (draft) => {
						const { data } = await create({ resource: "apiKeys", values: draft });
						await query.refetch();

						return { secret: data.secret };
					}}
				>
					<PermissionGate resource="apiKeys" action="manage">
						<Button size="xs" leftSection={<IconPlus size="1em" />}>
							Create key
						</Button>
					</PermissionGate>
				</CreateApiKey>
			</Group>

			<ApiKeysTable
				withTableBorder
				borderRadius="md"
				keys={keys.data}
				scopes={scopes}
				noRecordsText="No API keys yet"
				onRevoke={
					manage.can
						? async (key) => {
								await remove({ resource: "apiKeys", id: key.id });
								await query.refetch();
							}
						: undefined
				}
			/>
		</Stack>
	);
}
