import { Anchor } from "@mantine/core";
import {
	LinkBase,
	ReferenceFieldBase,
	type ReferenceFieldBaseProps,
	useGetRecordRepresentation,
	useReferenceFieldContext,
} from "ra-core";
import type { MouseEvent } from "react";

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
	const getRecordRepresentation = useGetRecordRepresentation(reference);

	if (!referenceRecord) return null;
	if (!link) return getRecordRepresentation(referenceRecord);

	return (
		<Anchor inherit component={LinkBase} to={link} onClick={(event: MouseEvent) => event.stopPropagation()}>
			{getRecordRepresentation(referenceRecord)}
		</Anchor>
	);
}
