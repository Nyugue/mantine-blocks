import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { useState } from "react";
import type { EntityOption, EntitySearchProps } from "../../shared/entitySearch";
import {
	ChipDropdown,
	emptyOperatorLabels,
	type FilterProps,
	FilterShell,
	type FilterStylesNames,
	filterDefaults,
	operatorSection,
	useOperatorMenu,
} from "../../shared/filterShell";
import { EntityMultiSelect } from "../EntityMultiSelect/EntityMultiSelect";

type RelationOperator = "isAnyOf" | "isNoneOf" | "isEmpty" | "isNotEmpty";

export interface RelationFilterProps extends FilterProps, Omit<StylesApiProps<RelationFilterFactory>, "variant"> {
	/** Records listed before anything is typed, such as the team's members */
	options?: EntityOption[];
	/** Finds records for the typed text. Without it, `options` are searched by name. */
	search?: EntitySearchProps["search"];
	/** @default ["isAnyOf", "isNoneOf"] */
	operators?: RelationOperator[];
	/** @default { isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" } */
	operatorLabels?: Record<RelationOperator, string>;
	placeholder?: string;
}

export type RelationFilterFactory = Factory<{
	props: RelationFilterProps;
	stylesNames: FilterStylesNames;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["isAnyOf", "isNoneOf"],
	operatorLabels: { isAnyOf: "is", isNoneOf: "is not", ...emptyOperatorLabels },
} satisfies Partial<RelationFilterProps>;

const noOptions: EntityOption[] = [];

export const RelationFilter = factory<RelationFilterFactory>((_props) => {
	"use memo";

	const props = useProps("RelationFilter", defaultProps, _props);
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
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<RelationFilterFactory>({
		name: "RelationFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [picked, setPicked] = useState<EntityOption[]>([]);

	const { condition, setCondition, operator, menu } = useOperatorMenu(field, {
		operators,
		operatorLabels,
		operatorLabel,
	});
	const ids = Array.isArray(condition?.value) ? (condition.value as string[]) : [];
	const known = [...picked, ...options];
	const selected = ids.map((id) => known.find((entity) => entity.id === id) ?? { id, name: id });

	const searchOptions =
		search ??
		(async (query: string) => options.filter((option) => option.name.toLowerCase().includes(query.toLowerCase())));

	const picker = {
		"aria-label": label,
		placeholder,
		value: selected,
		onChange: (next: EntityOption[]) => {
			setPicked((current) => [...next, ...current.filter((entity) => !next.some((item) => item.id === entity.id))]);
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
			menu={menu}
			chipValue={
				<ChipDropdown label={label} text={selected.map((entity) => entity.name).join(", ")} getStyles={getStyles}>
					<EntityMultiSelect {...picker} w="var(--blocks-popover-width)" />
				</ChipDropdown>
			}
			getStyles={getStyles}
		>
			<EntityMultiSelect {...picker} {...operatorSection(menu, getStyles)} {...getStyles("value")} />
		</FilterShell>
	);
});

RelationFilter.displayName = "mantine-blocks/RelationFilter";
