import { type Factory, genericFactory, Stack, type StackProps, useProps } from "@mantine/core";
import { type ReactNode, type Ref, useMemo } from "react";
import { AsyncState } from "../../components/AsyncState/AsyncState";
import { CopyableText } from "../../components/CopyableText/CopyableText";
import { type PageBreadcrumb, PageHeader } from "../../components/PageHeader/PageHeader";
import { readPath } from "../../core/path";
import { useFieldTypes } from "../../shared/fieldTypes";
import { RecordContext } from "../../shared/record";
import { type RecordId, useResourceDefinition } from "../../shared/resources";
import { useResourceActions } from "../resourceActions";
import { titleOf, useResourceRecord } from "../resourceRecord";

export interface ResourcePageProps<Row = unknown> extends Omit<StackProps, "children" | "title" | "resource" | "id"> {
	/** The name the resource is registered under. Its `title` field names the page, its `status` field is the badge, and its `actions` are the header's. */
	resource: string;
	/** The record's id, loaded through the resource's `data.get` */
	id: RecordId;
	/** Passed to the resource's `data` after its own `params`, such as the branch to load the record from */
	params?: Record<string, unknown>;
	/** Which of the resource's `actions` the header shows, in order, the last one as the main button @default all of them */
	actions?: string[];
	/** Replaces the record's title */
	title?: (record: Row) => ReactNode;
	/** After the id under the title, such as dates */
	description?: (record: Row) => ReactNode;
	/** Above the title */
	breadcrumbs?: PageBreadcrumb[];
	/** Before the header's main action, such as the trigger of a dialog */
	headerChildren?: ReactNode;
	/** The page under its header, or a function of the record. A `RecordDetails` inside shows this record's fields by name. */
	children?: ReactNode | ((record: Row) => ReactNode);
	/** @default "This didn't load" */
	errorTitle?: ReactNode;
	/** @default "Retry" */
	retryLabel?: string;
}

export type ResourcePageFactory = Factory<{
	props: ResourcePageProps;
	ref: HTMLDivElement;
	signature: <Row>(props: ResourcePageProps<Row> & { ref?: Ref<HTMLDivElement> }) => React.JSX.Element;
}>;

const defaultProps = { gap: "lg" } satisfies Partial<ResourcePageProps>;

export const ResourcePage = genericFactory<ResourcePageFactory>(<Row,>(_props: ResourcePageProps<Row>) => {
	"use memo";

	const {
		resource,
		id,
		params,
		actions: names,
		title,
		description,
		breadcrumbs,
		headerChildren,
		children,
		errorTitle,
		retryLabel,
		...others
	} = useProps("ResourcePage", defaultProps, _props);

	const definition = useResourceDefinition<Row>(resource);
	const fieldType = useFieldTypes();
	const { record, query } = useResourceRecord<Row>({ resource, id, params });
	const actions = useResourceActions<Row>({ resource, record, actions: names });
	const context = useMemo(() => ({ resource: definition, record }), [definition, record]);

	if (record === undefined)
		return (
			<AsyncState
				loading={!query.error}
				error={query.error}
				onRetry={() => void query.refetch()}
				errorTitle={errorTitle}
				retryLabel={retryLabel}
			/>
		);

	const status = definition.fields?.find((field) => field.name === definition.status);
	const Status = status && fieldType(status.type)?.display;
	const more = description?.(record);

	return (
		<RecordContext value={context}>
			<Stack {...others}>
				<PageHeader
					title={title?.(record) ?? titleOf(definition, record as object) ?? String(id)}
					status={status && Status && <Status field={status} value={readPath(record, status.name)} />}
					description={
						<>
							<CopyableText value={String(id)} size="xs" monospace />
							{more && <> · {more}</>}
						</>
					}
					breadcrumbs={breadcrumbs}
					actions={actions}
				>
					{headerChildren}
				</PageHeader>
				{typeof children === "function" ? children(record) : children}
			</Stack>
		</RecordContext>
	);
});

ResourcePage.displayName = "mantine-blocks/ResourcePage";
