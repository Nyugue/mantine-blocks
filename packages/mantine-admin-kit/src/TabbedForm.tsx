import { FormGroupContextProvider, useFormGroup, useSplatPathBase } from "ra-core";
import { type ReactNode, useCallback, useEffect, useRef } from "react";
import { useFormState } from "react-hook-form";
import {
	RecordTabButton,
	RecordTabPanel,
	type RecordTabProps,
	RecordTabs,
	type RecordTabsProps,
	useOpenedTab,
	useTabPart,
	useTabValue,
} from "./RecordTabs";
import { FocusFieldContext } from "./ResourceInput";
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
	return useTabPart() === "tab" ? <FormTabButton {...props} /> : <FormTabPanel>{children}</FormTabPanel>;
}

function FormTabPanel({ children }: { children?: ReactNode }) {
	const pending = useRef<HTMLElement | null>(null);

	const value = useTabValue();
	const { opened, open } = useOpenedTab();

	const shown = opened === value;

	const focusField = useCallback(
		(element: HTMLElement) => {
			if (shown) {
				element.focus();

				return;
			}

			if (!pending.current) {
				open(value);
			}

			pending.current = element;
		},
		[shown, open, value],
	);

	useEffect(() => {
		if (shown && pending.current) {
			pending.current.focus();
			pending.current = null;
		}
	}, [shown]);

	return (
		<FormGroupContextProvider name={value}>
			<FocusFieldContext value={focusField}>
				<RecordTabPanel>{children}</RecordTabPanel>
			</FocusFieldContext>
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
