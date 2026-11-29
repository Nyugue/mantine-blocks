import { Button, Input, Popover, Select } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import type { FilterCondition } from "../core/filters";

export interface FilterProps {
	/** The record field it filters, such as "status" or "customer.region" */
	field: string;
	label: string;
	/** A labelled field for a toolbar or a sidebar, or a chip that opens a popover, as in a FilterBar @default "field" */
	variant?: "field" | "chip";
	/** Accessible name of the chip's clear button @default "Clear" */
	clearLabel?: string;
	/** Accessible name of the operator menu @default "Condition" */
	operatorLabel?: string;
}

export const filterDefaults = {
	variant: "field",
	clearLabel: "Clear",
	operatorLabel: "Condition",
} satisfies Partial<FilterProps>;

interface FilterShellProps extends Required<Pick<FilterProps, "label" | "variant" | "clearLabel">> {
	/** What the chip says once the filter is set */
	summary: ReactNode;
	onClear: () => void;
	children: ReactNode;
}

export function FilterShell({ label, variant, summary, clearLabel, onClear, children }: FilterShellProps) {
	if (variant === "field") {
		return (
			<Input.Wrapper label={label} labelElement="div">
				{children}
			</Input.Wrapper>
		);
	}

	return (
		<Popover position="bottom-start" shadow="md" trapFocus>
			<Button.Group>
				<Popover.Target>
					<Button variant={summary ? "light" : "default"} size="xs">
						{summary || label}
					</Button>
				</Popover.Target>
				{summary && (
					<Button variant="light" size="xs" px="xs" aria-label={clearLabel} onClick={onClear}>
						<IconX size="1em" aria-hidden />
					</Button>
				)}
			</Button.Group>
			<Popover.Dropdown>{children}</Popover.Dropdown>
		</Popover>
	);
}

export function OperatorSelect<Operator extends string>({
	operators,
	value,
	labels,
	label,
	onChange,
}: {
	operators: readonly Operator[];
	value: Operator;
	labels: Record<Operator, string>;
	label: string;
	onChange: (operator: Operator) => void;
}) {
	if (operators.length < 2) return null;

	return (
		<Select
			aria-label={label}
			data={operators.map((operator) => ({ value: operator, label: labels[operator] }))}
			value={value}
			onChange={(next) => next && onChange(next as Operator)}
			allowDeselect={false}
			comboboxProps={{ withinPortal: false }}
			w="9rem"
		/>
	);
}

/** The condition's operator, or the one picked before any value was typed */
export function useFilterOperator<Operator extends string>(
	condition: FilterCondition | undefined,
	operators: readonly Operator[],
) {
	const [picked, setPicked] = useState<Operator>();

	return [(condition?.operator as Operator | undefined) ?? picked ?? (operators[0] as Operator), setPicked] as const;
}
