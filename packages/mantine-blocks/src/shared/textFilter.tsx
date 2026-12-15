import { TextInput } from "@mantine/core";
import type { ComponentType } from "react";
import type { FilterOperator } from "../core/filters";
import {
	emptyOperatorLabels,
	type FilterGetStyles,
	type FilterProps,
	FilterShell,
	filterDefaults,
	operatorSection,
	useChipInput,
	useOperatorMenu,
} from "./filterShell";

export interface TextInputSlot {
	"aria-label": string;
	placeholder?: string;
	value: string;
	onChange: (value: string) => void;
}

function PlainTextInput({ onChange, ...others }: TextInputSlot) {
	return <TextInput {...others} onChange={(event) => onChange(event.currentTarget.value)} />;
}

const unchanged = (value: string) => value;

export function TextLikeFilter<Operator extends FilterOperator>({
	field,
	label,
	variant,
	clearLabel,
	operatorLabel,
	operators,
	operatorLabels,
	placeholder,
	input: Input = PlainTextInput,
	format = unchanged,
	getStyles,
}: Required<FilterProps> & {
	operators: Operator[];
	operatorLabels: Record<Operator, string>;
	placeholder?: string;
	/** The value's input, given the slot and then the chip's or the field's props @default TextInput */
	input?: ComponentType<TextInputSlot>;
	/** The value as the input shows it, which sizes the chip */
	format?: (value: string) => string;
	getStyles: FilterGetStyles;
}) {
	const { condition, setCondition, operator, menu } = useOperatorMenu(field, {
		operators,
		operatorLabels,
		operatorLabel,
	});
	const value = typeof condition?.value === "string" ? condition.value : "";

	const slot = {
		"aria-label": label,
		placeholder,
		value,
		onChange: (next: string) => setCondition({ field, operator, value: next }),
	};

	const chipInput = useChipInput((value && format(value)) || placeholder || "");

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			menu={menu}
			chipValue={<Input {...slot} {...chipInput} {...getStyles("value")} />}
			getStyles={getStyles}
		>
			<Input {...slot} {...operatorSection(menu, getStyles)} {...getStyles("value")} />
		</FilterShell>
	);
}

export type IdentifierOperator = "is" | "isNot" | "isEmpty" | "isNotEmpty";

export interface IdentifierFilterProps extends FilterProps {
	/** @default ["is", "isNot"] */
	operators?: IdentifierOperator[];
	/** @default { is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" } */
	operatorLabels?: Record<IdentifierOperator, string>;
	placeholder?: string;
}

export const identifierFilterDefaults = {
	...filterDefaults,
	operators: ["is", "isNot"],
	operatorLabels: { is: "is", isNot: "is not", ...emptyOperatorLabels },
} satisfies Partial<IdentifierFilterProps>;
