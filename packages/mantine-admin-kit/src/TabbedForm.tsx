import { FormGroupContextProvider, useFormGroup, useSplatPathBase } from "ra-core";
import { useFormState } from "react-hook-form";
import {
	RecordTabButton,
	RecordTabPanel,
	type RecordTabProps,
	RecordTabs,
	type RecordTabsProps,
	useTabPart,
	useTabValue,
} from "./RecordTabs";
import { SimpleForm, type SimpleFormProps } from "./SimpleForm";

export interface TabbedFormProps extends SimpleFormProps, Pick<RecordTabsProps, "syncWithLocation"> {}

export type TabbedFormTabProps = RecordTabProps;

/** `SimpleForm` with its inputs in tabs, each a `TabbedForm.Tab`, a tab turning red when it holds an invalid input */
export function TabbedForm({ children, syncWithLocation, ...props }: TabbedFormProps) {
	// Lets the warning about unsaved changes allow moving between tabs
	const formRootPathname = useSplatPathBase();

	return (
		<SimpleForm formRootPathname={formRootPathname} {...props}>
			{/* Closed tabs stay mounted, so their inputs still validate and save */}
			<RecordTabs syncWithLocation={syncWithLocation} keepMountedMode="display-none">
				{children}
			</RecordTabs>
		</SimpleForm>
	);
}

export function TabbedFormTab({ children, ...props }: TabbedFormTabProps) {
	const value = useTabValue();

	return useTabPart() === "tab" ? (
		<FormTabButton {...props} />
	) : (
		<FormGroupContextProvider name={value}>
			<RecordTabPanel>{children}</RecordTabPanel>
		</FormGroupContextProvider>
	);
}

function FormTabButton(props: TabbedFormTabProps) {
	const value = useTabValue();
	const { isValid, isTouched } = useFormGroup(value);
	const { isSubmitted } = useFormState();

	return <RecordTabButton {...props} invalid={!isValid && (isTouched || isSubmitted)} />;
}

TabbedForm.Tab = TabbedFormTab;
