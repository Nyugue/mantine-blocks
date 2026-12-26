import {
	Alert,
	Button,
	type Factory,
	factory,
	type GetStylesApi,
	Group,
	Modal,
	type ModalProps,
	Popover,
	type PopoverProps,
	Stack,
	type StylesApiProps,
	Switch,
	Text,
	Textarea,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { type AriaAttributes, cloneElement, type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import type { FieldDefinition } from "../../core/filters";
import { type Trigger, useAsyncAction, withTrigger } from "../../shared/asyncAction";
import { type DialogStateProps, useDialogState } from "../../shared/dialogState";
import { fieldErrorDefaults, fieldErrors, useFieldTypes } from "../../shared/fieldTypes";
import { unplacedErrors } from "../../shared/unplacedErrors";
import type { Tone } from "../../theme/createTheme";
import { FieldInput } from "../FieldInput/FieldInput";
import { PermissionGate } from "../PermissionGate/PermissionGate";

export type ConfirmActionStylesNames = "title" | "body" | "description" | "error" | "actions";

export interface ConfirmActionProps
	extends DialogStateProps,
		StylesApiProps<ConfirmActionFactory>,
		Pick<AriaAttributes, "aria-label" | "aria-labelledby" | "aria-describedby"> {
	/** The trigger, usually a button, which opens the confirmation on click. A function gets `open` and returns the trigger, for a button inside a wrapper such as a `Tooltip`. */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }> | ((open: () => void) => ReactElement<object>);
	/** Title and confirm button, such as "Delete issues" */
	label: string;
	/** Replaces the label in the title. `null` leaves a popover without one. */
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
	/** With `fields`, offers to start again with empty fields once `onConfirm` succeeds, for adding several in a row */
	withCreateMore?: boolean;
	/** @default "Create more" */
	createMoreLabel?: string;
	/** Colour of the confirm button */
	tone?: Tone;
	/** @default "modal" */
	variant?: "modal" | "popover";
	/** Width of the modal, as Mantine's `Modal` takes it */
	size?: ModalProps["size"];
	/** Side of the trigger the popover opens on */
	position?: PopoverProps["position"];
	/** Accessible name of the modal's close button @default "Close" */
	closeLabel?: string;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** Runs on confirm. The confirmation stays open while it runs and shows the error if it throws, with the messages of its `errors`, one per field, on their fields. */
	// biome-ignore lint/suspicious/noExplicitAny: the values of any fields, which the caller types
	onConfirm: (details: { reason?: string; values: any }) => unknown;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** @default "Reason" */
	reasonLabel?: string;
	/** In the empty reason, such as what a good one says */
	reasonPlaceholder?: string;
	/** Label of the phrase field @default (phrase) => `Type "${phrase}" to confirm` */
	phraseLabel?: (phrase: string) => string;
	/** Shown when `onConfirm` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	/** Above the error, such as "Couldn't delete the policy" */
	errorTitle?: ReactNode;
	/** Under a required field left empty @default "Required" */
	requiredError?: ReactNode;
	/** Under a value its field type refuses @default "Invalid value" */
	invalidError?: ReactNode;
}

export type ConfirmActionFactory = Factory<{
	props: ConfirmActionProps;
	stylesNames: ConfirmActionStylesNames;
}>;

const defaultProps = {
	variant: "modal",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	reasonLabel: "Reason",
	phraseLabel: (phrase: string) => `Type "${phrase}" to confirm`,
	errorMessage: "That didn't work. Try again.",
	createMoreLabel: "Create more",
	...fieldErrorDefaults,
} satisfies Partial<ConfirmActionProps>;

const noFields: FieldDefinition[] = [];

type ContentProps = Required<
	Pick<
		ConfirmActionProps,
		| "label"
		| "fields"
		| "onConfirm"
		| "cancelLabel"
		| "reasonLabel"
		| "phraseLabel"
		| "requiredError"
		| "invalidError"
		| "createMoreLabel"
	>
> &
	Pick<
		ConfirmActionProps,
		| "reasonPlaceholder"
		| "confirmLabel"
		| "consequence"
		| "phrase"
		| "reason"
		| "schema"
		| "defaultValues"
		| "withCreateMore"
		| "tone"
		| "errorTitle"
	> &
	Pick<ReturnType<typeof useAsyncAction>, "pending" | "failure" | "run"> & {
		compact: boolean;
		close: () => void;
		getStyles: GetStylesApi<ConfirmActionFactory>;
	};

function ConfirmContent({
	label,
	confirmLabel,
	consequence,
	phrase,
	reason,
	fields,
	schema,
	defaultValues,
	withCreateMore,
	tone,
	onConfirm,
	cancelLabel,
	reasonLabel,
	reasonPlaceholder,
	phraseLabel,
	requiredError,
	invalidError,
	createMoreLabel,
	errorTitle,
	pending,
	failure,
	run,
	compact,
	close,
	getStyles,
}: ContentProps) {
	const [typed, setTyped] = useState("");
	const [reasonText, setReasonText] = useState("");
	const [more, setMore] = useState(false);

	const fieldType = useFieldTypes();

	const form = useForm({
		mode: "controlled",
		initialValues: Object.fromEntries(fields.map(({ name }) => [name, defaultValues?.[name] ?? null])),
		validate: async (values) => ({
			...fieldErrors(fields, values, fieldType, { requiredError, invalidError }),
			...(schema && (await schemaResolver(schema)(values))),
		}),
	});

	const blocked = (phrase !== undefined && typed !== phrase) || (reason === "required" && reasonText.trim() === "");

	const confirm = form.onSubmit((typedValues) =>
		run(async () => {
			const result = await schema?.["~standard"].validate(typedValues);

			if (result?.issues) {
				return;
			}

			const confirmed = {
				reason: reason ? reasonText.trim() : undefined,
				values: result ? (result.value as Record<string, unknown>) : typedValues,
			};

			try {
				await onConfirm(confirmed);
			} catch (error) {
				const { errors } = (error ?? {}) as { errors?: Record<string, ReactNode> };

				if (errors) {
					form.setErrors(errors);
				}

				throw error;
			}

			if (!more) {
				return close();
			}

			const [first] = fields;

			form.reset();
			setTyped("");
			setReasonText("");

			if (first) {
				form.getInputNode(first.name)?.focus();
			}
		}),
	);

	const creatingMore = withCreateMore && fields.length > 0;
	const refusal = failure ?? unplacedErrors(form.errors, fields);

	return (
		<form noValidate onSubmit={confirm}>
			<Stack gap={compact ? "sm" : "md"} {...getStyles("body")}>
				{consequence && (
					<Text component="div" {...getStyles("description")}>
						{consequence}
					</Text>
				)}
				{fields.map((field) => {
					const { value, onChange, error } = form.getInputProps(field.name);

					return (
						<FieldInput
							key={field.name}
							{...field}
							value={value}
							onChange={onChange}
							error={error}
							data-path={field.name}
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
						placeholder={reasonPlaceholder}
						required={reason === "required"}
						autosize
						minRows={2}
						value={reasonText}
						onChange={(event) => setReasonText(event.currentTarget.value)}
					/>
				)}
				{refusal && (
					<Alert color="danger" variant="light" title={errorTitle} {...getStyles("error")}>
						{refusal}
					</Alert>
				)}
				<Group justify="flex-end" gap="sm" {...getStyles("actions")}>
					{creatingMore && (
						<Switch
							label={createMoreLabel}
							checked={more}
							onChange={(event) => setMore(event.currentTarget.checked)}
							me="auto"
						/>
					)}
					<Button onClick={close} disabled={pending}>
						{cancelLabel}
					</Button>
					<Button variant="filled" color={tone} loading={pending} disabled={blocked} type="submit">
						{confirmLabel ?? label}
					</Button>
				</Group>
			</Stack>
		</form>
	);
}

export const ConfirmAction = factory<ConfirmActionFactory>((_props) => {
	"use memo";

	const props = useProps("ConfirmAction", defaultProps, _props);
	const {
		children,
		label,
		title,
		variant,
		size,
		position,
		opened: openedProp,
		onOpen,
		onClose,
		closeLabel,
		disabledReason,
		fields = noFields,
		errorMessage,
		"aria-label": ariaLabel,
		"aria-labelledby": ariaLabelledby,
		"aria-describedby": ariaDescribedby,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<ConfirmActionFactory>({
		name: "ConfirmAction",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const open = () => setOpened(true);
	const own = (typeof children === "function" ? children(open) : withTrigger(children, open)) as
		| ReactElement<AriaAttributes>
		| undefined;
	const named = Boolean(own?.props["aria-label"] || own?.props["aria-labelledby"]);
	const trigger = (own &&
		cloneElement(own, {
			...(!named && { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby }),
			"aria-describedby": [own.props["aria-describedby"], ariaDescribedby].filter(Boolean).join(" ") || undefined,
		})) as Trigger | undefined;

	if (disabledReason) {
		return trigger ? <PermissionGate disabledReason={disabledReason}>{trigger}</PermissionGate> : null;
	}

	const compact = variant === "popover";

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
			getStyles={getStyles}
		/>
	);

	const close = () => {
		if (!pending) {
			setOpened(false);
		}
	};

	if (compact) {
		return (
			<Popover
				opened={opened}
				onChange={(next) => !next && close()}
				onExitTransitionEnd={clearFailure}
				position={position}
				trapFocus
				withArrow
				shadow="md"
				width="var(--blocks-popover-width)"
			>
				<Popover.Target>{trigger}</Popover.Target>
				<Popover.Dropdown>
					<Stack gap="sm">
						{title !== null && (
							<Text fw={600} {...getStyles("title")}>
								{title ?? label}
							</Text>
						)}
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
				size={size}
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				closeButtonProps={{ "aria-label": closeLabel }}
				title={title ?? label}
			>
				{content}
			</Modal>
		</>
	);
});

ConfirmAction.displayName = "mantine-blocks/ConfirmAction";
