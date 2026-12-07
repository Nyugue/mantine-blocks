import { Stack, Text, Title } from "@mantine/core";
import { PermissionMatrix, type PermissionMatrixValue, SaveBar, useAccess, useResourceList } from "mantine-blocks";
import { useState, useTransition } from "react";
import { backend } from "./backend";
import type { Permission, Role } from "./data";

const same = (first: string[], second: string[]) =>
	first.length === second.length && first.every((key) => second.includes(key));

const messageOf = (failure: unknown) => (failure instanceof Error ? failure.message : "Couldn't save the roles");

export function meta() {
	return [{ title: "Roles | Tracker example | Mantine blocks" }];
}

export default function RolesPage() {
	const { records: roles, query } = useResourceList<Role>({ resource: "roles" });
	const { records: permissions } = useResourceList<Permission>({ resource: "permissions" });
	const access = useAccess({ resource: "roles", action: "edit" });
	const [draft, setDraft] = useState<PermissionMatrixValue | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [saving, startSaving] = useTransition();

	const saved = Object.fromEntries(roles.map((role) => [role.id, role.permissions]));
	const changed = roles.filter((role) => draft?.[role.id] && !same(draft[role.id] ?? [], role.permissions));

	const save = () =>
		startSaving(async () => {
			const updates = changed.map((role) => ({ id: role.id, permissions: draft?.[role.id] ?? [] }));

			setError(null);

			try {
				await Promise.all(updates.map(({ id, permissions }) => backend.roles.update(id, { permissions })));
				await query.refetch();
				setDraft(null);
			} catch (failure) {
				setError(messageOf(failure));
			}
		});

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				save();
			}}
		>
			<Stack gap="md">
				<div>
					<Title order={3}>Roles</Title>
					<Text size="sm" c="dimmed">
						{access.disabledReason ?? "What each role can do in the workspace"}
					</Text>
				</div>

				<PermissionMatrix
					roles={roles.map((role) => ({
						id: role.id,
						name: role.name,
						disabledReason: role.locked,
					}))}
					permissions={permissions.map(({ id, group, label }) => ({ key: id, group, label }))}
					value={draft ?? saved}
					onChange={setDraft}
					readOnly={!access.can}
				/>

				<SaveBar
					dirty={changed.length > 0}
					saving={saving}
					error={error}
					onDiscard={() => {
						setDraft(null);
						setError(null);
					}}
				/>
			</Stack>
		</form>
	);
}
