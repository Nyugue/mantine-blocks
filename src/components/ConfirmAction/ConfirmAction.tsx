import {
	Alert,
	Button,
	type Factory,
	factory,
	Group,
	Modal,
	Popover,
	Stack,
	Text,
	Textarea,
	TextInput,
	useProps,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { useUncontrolled } from "@mantine/hooks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { useAsyncAction, withTrigger } from "../../shared/asyncAction";
import { fieldErrorDefaults, fieldErrors, useFieldTypes } from "../../shared/fieldTypes";
import type { Tone } from "../../theme/createTheme";
import { PermissionGate } from "../PermissionGate/PermissionGate";

export interface ConfirmActionProps {
	/** The trigger, usually a button, which opens the confirmation on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Title and confirm button, such as "Delete issues" */
	label: string;
	/** Replaces the label in the title */
	title?: ReactNode;
	/** Replaces the label on the confirm button */
	confirmLabel?: string;
	/** What confirming does */
	consequence?: ReactNode;
	/** Keeps the confirm button disabled until the user types this phrase */
	phrase?: string;
	/** Asks for a reason, which `onConfirm` receives */
	reason?: "optional" | "required";
	/** Asks for values, each through its field type's input, which `onConfirm` receives */
	fields?: FieldDefinition[];
	/** Checks the values further than their fields do, before `onConfirm`, which gets its output: a Zod, Valibot or any Standard Schema */
	schema?: Parameters<typeof schemaResolver>[0];
	/** The values the fields start from */
	defaultValues?: Record<string, unknown>;
	/** Colour of the confirm button */
	tone?: Tone;
	/** @default "modal" */
	variant?: "modal" | "popover";
	/** Opens the confirmation without a trigger, from a menu for example */
	opened?: boolean;
	onClose?: () => void;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** Runs on confirm. The confirmation stays open while it runs and shows the error if it throws, with the messages of its `errors`, one per field, on their fields. */
	// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
	onConfirm: (details: { reason?: string; values: Record<string, any> }) => void | Promise<void>;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** @default "Reason" */
	reasonLabel?: string;
	/** Label of the phrase field @default (phrase) => `Type "${phrase}" to confirm` */
	phraseLabel?: (phrase: string) => string;
	/** Shown when `onConfirm` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	/** Under a required field left empty @default "Required" */
	requiredError?: ReactNode;
	/** Under a value its field type refuses @default "Invalid value" */
	invalidError?: ReactNode;
}

export type ConfirmActionFactory = Factory<{
	props: ConfirmActionProps;
}>;

const defaultProps = {
	variant: "modal",
	cancelLabel: "Cancel",
	reasonLabel: "Reason",
	phraseLabel: (phrase: string) => `Type "${phrase}" to confirm`,
	errorMessage: "That didn't work. Try again.",
	...fieldErrorDefaults,
} satisfies Partial<ConfirmActionProps>;

const noFields: FieldDefinition[] = [];

type ContentProps = Required<
	Pick<
		ConfirmActionProps,
		"label" | "fields" | "onConfirm" | "cancelLabel" | "reasonLabel" | "phraseLabel" | "requiredError" | "invalidError"
	>
> &
	Pick<ConfirmActionProps, "confirmLabel" | "consequence" | "phrase" | "reason" | "schema" | "defaultValues" | "tone"> &
	Pick<ReturnType<typeof useAsyncAction>, "pending" | "failure" | "run"> & { compact: boolean; close: () => void };

function ConfirmContent({
	label,
	confirmLabel,
	consequence,
	phrase,
	reason,
	fields,
	schema,
	defaultValues,
	tone,
	onConfirm,
	cancelLabel,
	reasonLabel,
	phraseLabel,
	requiredError,
	invalidError,
	pending,
	failure,
	run,
	compact,
	close,
}: ContentProps) {
	const fieldType = useFieldTypes();
	const form = useForm({
		mode: "controlled",
		initialValues: Object.fromEntries(fields.map(({ name }) => [name, defaultValues?.[name] ?? null])),
		validate: async (values) => ({
			...fieldErrors(fields, values, fieldType, { requiredError, invalidError }),
			...(schema && (await schemaResolver(schema)(values))),
		}),
	});

	const [typed, setTyped] = useState("");
	const [reasonText, setReasonText] = useState("");

	const blocked = (phrase !== undefined && typed !== phrase) || (reason === "required" && reasonText.trim() === "");

	const confirm = form.onSubmit((typedValues) =>
		run(async () => {
			const result = await schema?.["~standard"].validate(typedValues);

			if (result?.issues) return;

			try {
				await onConfirm({
					reason: reason ? reasonText.trim() : undefined,
					values: result ? (result.value as Record<string, unknown>) : typedValues,
				});
				close();
			} catch (error) {
				const { errors } = (error ?? {}) as { errors?: Record<string, ReactNode> };

				if (errors) form.setErrors(errors);

				throw error;
			}
		}),
	);

	return (
		<form noValidate onSubmit={confirm}>
			<Stack gap={compact ? "sm" : "md"}>
				{consequence && (
					<Text size="sm" component="div">
						{consequence}
					</Text>
				)}
				{fields.map((field) => {
					const Input = fieldType(field.type)?.input;

					if (!Input) return null;

					const { value, onChange, error } = form.getInputProps(field.name);

					return (
						<Input
							key={field.name}
							field={field}
							label={fieldLabel(field)}
							value={value}
							onChange={onChange}
							error={error}
							data-path={field.name}
							required={field.required}
						/>
					);
				})}
				{phrase !== undefined && (
					<TextInput
						label={phraseLabel(phrase)}
						value={typed}
						autoComplete="off"
						spellCheck={false}
						onChange={(event) => setTyped(event.currentTarget.value)}
					/>
				)}
				{reason && (
					<Textarea
						label={reasonLabel}
						required={reason === "required"}
						autosize
						minRows={2}
						value={reasonText}
						onChange={(event) => setReasonText(event.currentTarget.value)}
					/>
				)}
				{failure && (
					<Alert color="danger" variant="light">
						{failure}
					</Alert>
				)}
				<Group justify="flex-end" gap="sm">
					<Button variant="default" size={compact ? "xs" : undefined} onClick={close} disabled={pending}>
						{cancelLabel}
					</Button>
					<Button color={tone} size={compact ? "xs" : undefined} loading={pending} disabled={blocked} type="submit">
						{confirmLabel ?? label}
					</Button>
				</Group>
			</Stack>
		</form>
	);
}

export const ConfirmAction = factory<ConfirmActionFactory>((_props) => {
	"use memo";

	const {
		children,
		label,
		title,
		variant,
		opened: openedProp,
		onClose,
		disabledReason,
		fields = noFields,
		errorMessage,
		...others
	} = useProps("ConfirmAction", defaultProps, _props);

	const [opened, setOpened] = useUncontrolled({
		value: openedProp,
		finalValue: false,
		onChange: (next) => !next && onClose?.(),
	});

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	const compact = variant === "popover";

	const trigger = withTrigger(children, () => setOpened(true));

	const content = (
		<ConfirmContent
			{...others}
			label={label}
			fields={fields}
			pending={pending}
			failure={failure}
			run={run}
			compact={compact}
			close={() => setOpened(false)}
		/>
	);

	const close = () => {
		if (!pending) setOpened(false);
	};

	if (compact) {
		return (
			<Popover
				opened={opened}
				onChange={(next) => !next && close()}
				onExitTransitionEnd={clearFailure}
				trapFocus
				withArrow
				shadow="md"
				width={300}
			>
				<Popover.Target>{trigger}</Popover.Target>
				<Popover.Dropdown>
					<Stack gap="sm">
						<Text fw={600} size="sm">
							{title ?? label}
						</Text>
						{content}
					</Stack>
				</Popover.Dropdown>
			</Popover>
		);
	}

	return (
		<>
			{trigger}
			<Modal
				opened={opened}
				onClose={close}
				onExitTransitionEnd={clearFailure}
				centered
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				title={title ?? label}
			>
				{content}
			</Modal>
		</>
	);
});

ConfirmAction.displayName = "mantine-blocks/ConfirmAction";
