import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	genericFactory,
	type StylesApiProps,
	UnstyledButton,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconPencil } from "@tabler/icons-react";
import { type ReactNode, useEffect, useId, useOptimistic, useRef, useState, useTransition } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { TextDisplay, useFieldTypes } from "../../shared/fieldTypes";
import { AutosaveStatus } from "../AutosaveStatus/AutosaveStatus";
import classes from "./InlineEdit.module.css";

export type InlineEditStylesNames = "root" | "display" | "value" | "trigger" | "editor";

export interface InlineEditProps<Value = unknown>
	extends BoxProps,
		StylesApiProps<InlineEditFactory>,
		ElementProps<"div", "children"> {
	/** Its type picks the display and the input, and its label names them */
	field: FieldDefinition;
	/** The saved value */
	value: Value;
	/** Saves a new value, which shows at once. The input opens again with the error if it throws. */
	onSave(value: Value): unknown;
	/** Replaces the display, such as a heading for a title */
	children?: ReactNode;
	/** Accessible name of the button that opens the input @default (label) => `Edit ${label}` */
	editLabel?: (label: string) => string;
}

export type InlineEditFactory = Factory<{
	props: InlineEditProps;
	ref: HTMLDivElement;
	stylesNames: InlineEditStylesNames;
	signature: <Value>(props: InlineEditProps<Value>) => React.JSX.Element;
}>;

const defaultProps = {
	editLabel: (label: string) => `Edit ${label}`,
} satisfies Partial<InlineEditProps>;

type Refocus = "display" | "input" | "open" | null;

export const InlineEdit = genericFactory<InlineEditFactory>(<Value,>(_props: InlineEditProps<Value>) => {
	"use memo";

	const props = useProps("InlineEdit", defaultProps, _props);
	const {
		field,
		value,
		onSave,
		children,
		editLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<InlineEditFactory>({
		name: "InlineEdit",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const type = useFieldTypes()(field.type);
	const Display = type?.display ?? TextDisplay;
	const Input = type?.input;
	const saveOnChange = type?.saveOnChange === true;

	const [editing, setEditing] = useState(false);
	const [draft, setDraft] = useState<unknown>(value);
	const [failure, setFailure] = useState<{ message: string | null } | null>(null);
	const [pending, startTransition] = useTransition();
	const [, startOpening] = useTransition();
	const [shown, show] = useOptimistic(value);

	const id = useId();
	const refocus = useRef<Refocus>(null);
	const displayRef = useRef<HTMLButtonElement>(null);
	const editorRef = useRef<HTMLFieldSetElement>(null);

	useEffect(() => {
		const target = refocus.current;

		if (!target) {
			return;
		}

		refocus.current = null;

		if (!editing) {
			displayRef.current?.focus();

			return;
		}

		const control = editorRef.current?.querySelector<HTMLElement>("input, textarea, select, button");

		control?.focus();

		if (target === "open") {
			control?.click();
		}
	}, [editing]);

	const open = () => {
		setDraft(shown);
		setFailure(null);
		refocus.current = saveOnChange ? "open" : "input";
		startOpening(() => setEditing(true));
	};

	const close = (fromKeyboard: boolean) => {
		setFailure(null);
		refocus.current = fromKeyboard ? "display" : null;
		setEditing(false);
	};

	const commit = (next: unknown, fromKeyboard: boolean) => {
		if (pending) {
			return;
		}

		close(fromKeyboard);

		if (Object.is(next, value)) {
			return;
		}

		startTransition(async () => {
			show(next as Value);

			try {
				await onSave(next as Value);
			} catch (error) {
				const message = error instanceof Error ? error.message : null;

				startTransition(() => {
					refocus.current = fromKeyboard ? "input" : null;
					setDraft(next);
					setFailure({ message });
					setEditing(true);
				});
			}
		});
	};

	const display = (
		<div {...getStyles("value")} id={`${id}-value`}>
			{children ?? <Display value={shown} field={field} />}
		</div>
	);

	const content = () => {
		if (!Input) {
			return display;
		}

		if (!editing) {
			return (
				<div {...getStyles("display")}>
					{display}
					<UnstyledButton
						ref={displayRef}
						aria-label={editLabel(fieldLabel(field))}
						aria-describedby={`${id}-value`}
						onClick={open}
						{...getStyles("trigger")}
					>
						<IconPencil size="1em" aria-hidden />
					</UnstyledButton>
				</div>
			);
		}

		const settled = failure ? "failed" : "idle";

		return (
			<fieldset
				ref={editorRef}
				disabled={pending}
				data-failed={failure ? true : undefined}
				{...getStyles("editor")}
				onKeyDown={(event) => {
					if (event.nativeEvent.isComposing) {
						return;
					}

					if (event.key === "Escape") {
						event.preventDefault();
						close(true);
					} else if (event.key === "Enter" && !saveOnChange && event.target instanceof HTMLInputElement) {
						event.preventDefault();
						commit(draft, true);
					}
				}}
				onBlur={(event) => {
					if (pending || failure || event.currentTarget.contains(event.relatedTarget as Node | null)) {
						return;
					}

					if (saveOnChange) {
						close(false);
					} else {
						commit(draft, false);
					}
				}}
			>
				<Input
					field={field}
					aria-label={fieldLabel(field)}
					value={draft}
					onChange={(next) => {
						setDraft(next);

						if (saveOnChange) {
							commit(next, true);
						}
					}}
				/>
				<AutosaveStatus status={settled} error={failure?.message} onRetry={() => commit(draft, true)} />
			</fieldset>
		);
	};

	return (
		<Box {...getStyles("root")} {...others}>
			{content()}
		</Box>
	);
});

InlineEdit.classes = classes;
InlineEdit.displayName = "mantine-blocks/InlineEdit";
