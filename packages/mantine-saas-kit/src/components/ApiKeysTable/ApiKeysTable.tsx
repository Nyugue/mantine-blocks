import { type Factory, factory, Text, useProps } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import type { ActionAccess } from "mantine-blocks";
import {
	accessTo,
	RecordTable,
	type RecordTableProps,
	RelativeTime,
	TruncatedText,
	useFormatSettings,
} from "mantine-blocks";
import type { ReactNode } from "react";
import type { ApiKey, ApiScope } from "../../shared/apiKeys";

export type ApiKeysTableProps = Omit<
	RecordTableProps<ApiKey>,
	"columns" | "records" | "rowActions" | "errorMessage" | "idAccessor"
> & {
	keys: ApiKey[];
	/** Names each scope a key has */
	scopes: ApiScope[];
	/** Adds a button to revoke a key, which asks first and may be async */
	onRevoke?: (key: ApiKey) => unknown;
	/** Whether the user may revoke keys, for all of them or each key */
	access?: ActionAccess | ((action: "revoke", key: ApiKey) => ActionAccess);
	/** @default "Name" */
	nameLabel?: string;
	/** @default "Access" */
	accessLabel?: string;
	/** @default "Created" */
	createdLabel?: string;
	/** @default "Last used" */
	lastUsedLabel?: string;
	/** For a key never used @default "Never" */
	neverLabel?: string;
	/** @default "Read" */
	readLabel?: string;
	/** @default "Read and write" */
	writeLabel?: string;
	/** Names the button and its confirmation @default (name) => `Revoke ${name}` */
	revokeLabel?: (name: string) => string;
	/** @default "Requests that use this key start failing straight away." */
	revokeConsequence?: ReactNode;
	/** Shown when `onRevoke` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
};

export type ApiKeysTableFactory = Factory<{
	props: ApiKeysTableProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	nameLabel: "Name",
	accessLabel: "Access",
	createdLabel: "Created",
	lastUsedLabel: "Last used",
	neverLabel: "Never",
	readLabel: "Read",
	writeLabel: "Read and write",
	revokeLabel: (name: string) => `Revoke ${name}`,
	revokeConsequence: "Requests that use this key start failing straight away.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ApiKeysTableProps>;

export const ApiKeysTable = factory<ApiKeysTableFactory>((_props) => {
	"use memo";

	const {
		keys,
		scopes,
		onRevoke,
		access,
		nameLabel,
		accessLabel,
		createdLabel,
		lastUsedLabel,
		neverLabel,
		readLabel,
		writeLabel,
		revokeLabel,
		revokeConsequence,
		errorMessage,
		...others
	} = useProps("ApiKeysTable", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const list = new Intl.ListFormat(locale, { style: "narrow", type: "conjunction" });

	const accessOf = (key: ApiKey) =>
		list.format(
			scopes
				.filter((scope) => key.scopes[scope.value] === "read" || key.scopes[scope.value] === "write")
				.map((scope) => `${scope.label}: ${key.scopes[scope.value] === "write" ? writeLabel : readLabel}`),
		);

	return (
		<RecordTable<ApiKey>
			records={keys}
			errorMessage={errorMessage}
			{...(others as object)}
			columns={[
				{
					accessor: "name",
					title: nameLabel,
					render: (key) => (
						<div>
							<Text size="sm" fw={500}>
								{key.name}
							</Text>
							<Text size="xs" c="dimmed" ff="monospace">
								{key.hint}
							</Text>
						</div>
					),
				},
				{
					accessor: "scopes",
					title: accessLabel,
					noWrap: false,
					render: (key) => <TruncatedText value={accessOf(key)} size="sm" />,
				},
				{
					accessor: "createdAt",
					title: createdLabel,
					hidden: !keys.some((key) => key.createdAt !== undefined),
					render: (key) => <RelativeTime value={key.createdAt} size="sm" />,
				},
				{
					accessor: "lastUsedAt",
					title: lastUsedLabel,
					hidden: !keys.some((key) => key.lastUsedAt !== undefined),
					render: (key) =>
						key.lastUsedAt ? (
							<RelativeTime value={key.lastUsedAt} size="sm" />
						) : (
							<Text size="sm" c="dimmed">
								{neverLabel}
							</Text>
						),
				},
			]}
			rowActions={(key) => {
				const { allowed, disabledReason } = accessTo(access, "revoke", key);

				return [
					onRevoke &&
						allowed && {
							label: revokeLabel(key.name),
							icon: <IconTrash size="1em" aria-hidden />,
							tone: "danger",
							confirm: revokeConsequence,
							disabledReason,
							run: () => onRevoke(key),
						},
				];
			}}
		/>
	);
});

ApiKeysTable.displayName = "mantine-saas-kit/ApiKeysTable";
