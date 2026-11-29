import { type Factory, factory, Group, useProps } from "@mantine/core";
import { useState } from "react";
import type { EntityOption, EntitySearchProps } from "../../shared/entitySearch";
import {
	type FilterProps,
	FilterShell,
	filterDefaults,
	OperatorSelect,
	useFilterOperator,
} from "../../shared/filterShell";
import { EntityMultiSelect } from "../EntityMultiSelect/EntityMultiSelect";
import { useFieldCondition } from "../FilterScope/FilterScope";

type RelationOperator = "isAnyOf" | "isNoneOf";

export interface RelationFilterProps extends FilterProps {
	/** Records listed before anything is typed, such as the team's members */
	options?: EntityOption[];
	/** Finds records for the typed text. Without it, `options` are searched by name. */
	search?: EntitySearchProps["search"];
	/** @default ["isAnyOf", "isNoneOf"] */
	operators?: RelationOperator[];
	/** @default { isAnyOf: "is", isNoneOf: "is not" } */
	operatorLabels?: Record<RelationOperator, string>;
	placeholder?: string;
}

export type RelationFilterFactory = Factory<{
	props: RelationFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["isAnyOf", "isNoneOf"],
	operatorLabels: { isAnyOf: "is", isNoneOf: "is not" },
} satisfies Partial<RelationFilterProps>;

const noOptions: EntityOption[] = [];

export const RelationFilter = factory<RelationFilterFactory>((_props) => {
	const {
		field,
		label,
		variant,
		clearLabel,
		operatorLabel,
		options = noOptions,
		search,
		operators,
		operatorLabels,
		placeholder,
	} = useProps("RelationFilter", defaultProps, _props);

	const [condition, setCondition] = useFieldCondition(field);
	const [operator, setOperator] = useFilterOperator(condition, operators);
	const ids = Array.isArray(condition?.value) ? (condition.value as string[]) : [];

	const [picked, setPicked] = useState<EntityOption[]>([]);
	const known = [...picked, ...options];
	const selected = ids.map((id) => known.find((entity) => entity.id === id) ?? { id, name: id });

	const searchOptions =
		search ??
		(async (query: string) => options.filter((option) => option.name.toLowerCase().includes(query.toLowerCase())));

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			summary={
				selected.length > 0 &&
				`${label} ${operatorLabels[operator]} ${selected.map((entity) => entity.name).join(", ")}`
			}
			onClear={() => setCondition(undefined)}
		>
			<Group gap="xs" wrap="nowrap" align="flex-start">
				<OperatorSelect
					label={operatorLabel}
					operators={operators}
					value={operator}
					labels={operatorLabels}
					onChange={(next) => {
						setOperator(next);
						setCondition({ field, operator: next, value: ids });
					}}
				/>
				<EntityMultiSelect
					aria-label={label}
					placeholder={placeholder}
					value={selected}
					onChange={(next) => {
						setPicked((current) => [...next, ...current]);
						setCondition({ field, operator, value: next.map((entity) => entity.id) });
					}}
					search={searchOptions}
					recents={options}
					comboboxProps={{ withinPortal: false }}
					flex={1}
				/>
			</Group>
		</FilterShell>
	);
});

RelationFilter.displayName = "mantine-blocks/RelationFilter";
