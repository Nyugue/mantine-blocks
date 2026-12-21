import { Accordion, EmptyState, Tabs } from "@mantine/core";
import { keepPreviousData } from "@tanstack/react-query";
import { type FieldDefinition, useFieldTypes } from "mantine-blocks";
import {
	type RaRecord,
	ReferenceManyFieldBase,
	ShowBase,
	useCanAccess,
	useCanAccessResources,
	useGetResourceLabel,
	useRecordContext,
	useResourceDefinition,
	useTranslate,
	useUpdate,
} from "ra-core";
import { use, useCallback } from "react";
import { DefinitionsContext, sectionsOf, useDefinition, useResourceIcon, useResourceName } from "./defineResource";
import classes from "./ResourceDetailPage.module.css";
import { ResourceDetails } from "./ResourceDetails";
import { ResourceTable } from "./ResourceTable";
import { changeAt, titleOf, valueAt } from "./record";
import { type ShowProps, ShowView } from "./Show";

export type ResourceDetailPageProps = ShowProps;

/** The record page `Admin` builds: your `children`, then the records of other resources that point to it in tabs, beside the definition's sections, whose values edit in place */
export function ResourceDetailPage({ title, status, actions, children, ...props }: ResourceDetailPageProps) {
	return (
		<ShowBase {...props}>
			<RecordPage title={title} status={status} actions={actions}>
				{children}
			</RecordPage>
		</ShowBase>
	);
}

function RecordPage({ children, ...props }: Pick<ShowProps, "title" | "status" | "actions" | "children">) {
	const definition = useDefinition("ResourceDetailPage");
	const record = useRecordContext();
	const fieldType = useFieldTypes();
	const { hasEdit } = useResourceDefinition({ resource: definition.name });
	const { canAccess } = useCanAccess({ action: "edit", resource: definition.name, enabled: hasEdit });
	const save = useSaveField(definition.name, record);
	const translate = useTranslate();

	const editable = hasEdit === true && canAccess === true;
	const inHeader = [titleOf(definition), definition.status];
	const shows = (field: FieldDefinition) =>
		!inHeader.includes(field.name) &&
		(!empty(valueAt(record, field.name)) || (editable && !field.disabled && Boolean(fieldType(field.type)?.input)));
	const sections = sectionsOf(definition, shows, "ResourceDetailPage");
	const details = (fields: FieldDefinition[]) => (
		<ResourceDetails fields={fields.map(({ name }) => name)} onSave={editable ? save : undefined} />
	);

	return (
		<ShowView
			{...props}
			aside={
				sections.length > 0 &&
				(definition.sections ? (
					<Accordion
						multiple
						defaultValue={sections.map(({ title = "" }) => title)}
						order={2}
						chevronSize="1em"
						classNames={classes}
					>
						{sections.map(({ title = "", fields }) => (
							<Accordion.Item key={title} value={title}>
								<Accordion.Control>{translate(title, { _: title })}</Accordion.Control>
								<Accordion.Panel>{details(fields)}</Accordion.Panel>
							</Accordion.Item>
						))}
					</Accordion>
				) : (
					details(sections.flatMap(({ fields }) => fields))
				))
			}
		>
			{children}
			<RelatedRecords />
		</ShowView>
	);
}

function useSaveField(resource: string, record: RaRecord | undefined) {
	const [update] = useUpdate();

	return useCallback(
		async (field: FieldDefinition, value: unknown) => {
			await update(
				resource,
				{ id: record?.id, data: changeAt(record, field.name, value), previousData: record },
				{ mutationMode: "pessimistic", returnPromise: true },
			);
		},
		[update, resource, record],
	);
}

function RelatedRecords() {
	const definition = useDefinition("ResourceDetailPage");
	const definitions = use(DefinitionsContext);
	const getResourceLabel = useGetResourceLabel();
	const resourceName = useResourceName();
	const iconOf = useResourceIcon();
	const translate = useTranslate();

	const pointing = definitions.flatMap((other) =>
		other.fields
			.filter(({ type, resource }) => type === "relation" && resource === definition.name)
			.map((field) => ({ other, field, key: `${other.name}.${field.name}` })),
	);
	const { canAccess } = useCanAccessResources({
		action: "list",
		resources: [...new Set(pointing.map(({ other }) => other.name))],
		placeholderData: keepPreviousData,
	});
	const listed = pointing.filter(({ other }) => canAccess?.[other.name]);
	const [first] = listed;

	if (!first) {
		return null;
	}

	return (
		<Tabs defaultValue={first.key} keepMounted={false}>
			<Tabs.List>
				{listed.map(({ other, key }) => (
					<Tabs.Tab key={key} value={key}>
						{getResourceLabel(other.name, 2)}
					</Tabs.Tab>
				))}
			</Tabs.List>
			{listed.map(({ other, field, key }) => (
				<Tabs.Panel key={key} value={key} pt="md">
					<ReferenceManyFieldBase
						reference={other.name}
						target={field.name}
						sort={other.sort}
						empty={
							<EmptyState
								size="sm"
								icon={iconOf(other.name)}
								title={translate("mantine-admin-kit.navigation.no_results", {
									name: resourceName(other.name, 0),
									_: "No %{name} yet",
								})}
							/>
						}
					>
						<ResourceTable omit={[field.name]} bulkActionButtons={false} />
					</ReferenceManyFieldBase>
				</Tabs.Panel>
			))}
		</Tabs>
	);
}

const empty = (value: unknown) =>
	value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
