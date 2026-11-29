import { type Factory, factory, useProps } from "@mantine/core";
import { useState } from "react";
import type { EntityOption, EntitySearchProps } from "../../shared/entitySearch";
import {
	ChipDropdown,
	chipOperator,
	type FilterProps,
	FilterShell,
	filterDefaults,
	operatorSection,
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

	const menu = {
		label: operatorLabel,
		operators,
		value: operator,
		labels: operatorLabels,
		onChange: (next: RelationOperator) => {
			setOperator(next);
			setCondition({ field, operator: next, value: ids });
		},
	};

	const picker = {
		"aria-label": label,
		placeholder,
		value: selected,
		onChange: (next: EntityOption[]) => {
			setPicked((current) => [...next, ...current]);
			setCondition({ field, operator, value: next.map((entity) => entity.id) });
		},
		search: searchOptions,
		recents: options,
		comboboxProps: { withinPortal: false },
	};

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			chipOperator={chipOperator(menu)}
			chipValue={
				<ChipDropdown label={label} text={selected.map((entity) => entity.name).join(", ")}>
					<EntityMultiSelect {...picker} />
				</ChipDropdown>
			}
		>
			<EntityMultiSelect {...picker} {...operatorSection(menu)} />
		</FilterShell>
	);
});

RelationFilter.displayName = "mantine-blocks/RelationFilter";
