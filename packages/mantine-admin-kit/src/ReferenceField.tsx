import { Anchor } from "@mantine/core";
import {
	type Identifier,
	LinkBase,
	type RaRecord,
	ReferenceFieldBase,
	type ReferenceFieldBaseProps,
	useGetPathForRecord,
	useGetRecordRepresentation,
	useReference,
	useReferenceFieldContext,
} from "ra-core";
import type { MouseEvent } from "react";
import { useRecordLink } from "./routes";

export type ReferenceFieldProps = Omit<ReferenceFieldBaseProps, "children" | "render">;

/** The record a field points to, by its `recordRepresentation`, linked to its page. A page's references load together. */
export function ReferenceField(props: ReferenceFieldProps) {
	return (
		<ReferenceFieldBase {...props}>
			<ReferenceFieldView reference={props.reference} />
		</ReferenceFieldBase>
	);
}

function ReferenceFieldView({ reference }: { reference: string }) {
	const { referenceRecord, link } = useReferenceFieldContext();

	return <RecordLink record={referenceRecord} resource={reference} link={link} />;
}

export function ReferenceById({ reference, id }: { reference: string; id: Identifier }) {
	const { referenceRecord } = useReference({ reference, id });
	const link = useGetPathForRecord({ record: referenceRecord, resource: reference });

	return <RecordLink record={referenceRecord} resource={reference} link={link} />;
}

function RecordLink({ record, resource, link }: { record?: RaRecord; resource: string; link?: string | false }) {
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const recordLink = useRecordLink();

	if (!record) {
		return null;
	}

	if (!link) {
		return getRecordRepresentation(record);
	}

	return (
		<Anchor
			inherit
			component={LinkBase}
			to={recordLink(link, resource, record.id)}
			onClick={(event: MouseEvent) => event.stopPropagation()}
		>
			{getRecordRepresentation(record)}
		</Anchor>
	);
}
