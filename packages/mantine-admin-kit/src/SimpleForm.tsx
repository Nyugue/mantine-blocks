import { Button, Group, Stack } from "@mantine/core";
import { SaveBar } from "mantine-blocks";
import {
	Form,
	type FormProps,
	LinkBase,
	useCanBlock,
	useFormIsDirty,
	useRecordContext,
	useResourceContext,
	useResourceDefinition,
	useSaveContext,
	useTranslate,
} from "ra-core";
import type { ReactNode } from "react";
import { useFormContext, useFormState } from "react-hook-form";
import { useCreatePath } from "./routes";

export interface SimpleFormProps extends Omit<FormProps, "children"> {
	children?: ReactNode;
	/** Replaces the form's buttons, or `false` for none @default a `SaveBar` once a saved record changes, and Cancel and Create buttons under a new one */
	toolbar?: ReactNode;
}

export function SimpleForm({
	children,
	toolbar,
	warnWhenUnsavedChanges,
	disableInvalidFormNotification = true,
	...props
}: SimpleFormProps) {
	const canBlock = useCanBlock();

	return (
		<Form
			noValidate
			warnWhenUnsavedChanges={warnWhenUnsavedChanges ?? canBlock}
			disableInvalidFormNotification={disableInvalidFormNotification}
			{...props}
		>
			<Stack>{children}</Stack>
			{toolbar === undefined ? <FormButtons /> : toolbar}
		</Form>
	);
}

function FormButtons() {
	const record = useRecordContext();

	return record?.id === undefined ? <CreateButtons /> : <FormSaveBar />;
}

function FormSaveBar() {
	const translate = useTranslate();
	const dirty = useFormIsDirty();
	const { isSubmitting } = useFormState();
	const { reset } = useFormContext();
	const { saving } = useSaveContext();

	return (
		<SaveBar
			dirty={dirty}
			saving={saving || isSubmitting}
			onDiscard={() => reset()}
			dirtyLabel={translate("mantine-admin-kit.message.unsaved_changes", { _: "Unsaved changes" })}
			discardLabel={translate("mantine-admin-kit.action.discard", { _: "Discard" })}
			saveLabel={translate("ra.action.save")}
		/>
	);
}

function CreateButtons() {
	const translate = useTranslate();
	const resource = useResourceContext();
	const createPath = useCreatePath();
	const { hasList } = useResourceDefinition({ resource });
	const { isSubmitting } = useFormState();
	const { saving } = useSaveContext();

	return (
		<Group justify="flex-end" mt="xl">
			{hasList && (
				<Button variant="default" component={LinkBase} to={createPath({ resource, type: "list" })}>
					{translate("ra.action.cancel")}
				</Button>
			)}
			<Button type="submit" loading={saving || isSubmitting}>
				{translate("ra.action.create")}
			</Button>
		</Group>
	);
}
