import { TextInput } from "@mantine/core";
import type { ComponentType } from "react";
import type { FilterOperator } from "../core/filters";
import {
	chipOperator,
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
	format = (value) => value,
}: Required<FilterProps> & {
	operators: Operator[];
	operatorLabels: Record<Operator, string>;
	placeholder?: string;
	/** The value's input, given the slot and then the chip's or the field's props @default TextInput */
	input?: ComponentType<TextInputSlot>;
	/** The value as the input shows it, which sizes the chip */
	format?: (value: string) => string;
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
			chipOperator={chipOperator(menu)}
			chipValue={<Input {...slot} {...chipInput} />}
		>
			<Input {...slot} {...operatorSection(menu)} />
		</FilterShell>
	);
}

export type IdentifierOperator = "is" | "isNot";

export interface IdentifierFilterProps extends FilterProps {
	/** @default ["is", "isNot"] */
	operators?: IdentifierOperator[];
	/** @default { is: "is", isNot: "is not" } */
	operatorLabels?: Record<IdentifierOperator, string>;
	placeholder?: string;
}

export const identifierFilterDefaults = {
	...filterDefaults,
	operators: ["is", "isNot"],
	operatorLabels: { is: "is", isNot: "is not" },
} satisfies Partial<IdentifierFilterProps>;
