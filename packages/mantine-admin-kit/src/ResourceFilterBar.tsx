import { Box, type Factory, factory, useProps } from "@mantine/core";
import {
	FilterBar,
	type FilterBarProps,
	type FilterBarStylesNames,
	FilterScope,
	type FilterState,
	useFieldTypes,
	useFormatSettings,
} from "mantine-blocks";
import { removeEmpty, useListContext, useTranslate, useTranslateLabel } from "ra-core";
import { use, useMemo, useState } from "react";
import { ColumnsSlotContext } from "./DataTable";
import { useDefinition } from "./defineResource";
import { type FilterValues, toFilterState, toFilterValues } from "./filterValues";

export type ResourceFilterBarProps = FilterBarProps;

const same = (a: FilterValues, b: FilterValues) => JSON.stringify(a) === JSON.stringify(b);

export type ResourceFilterBarFactory = Factory<{ props: ResourceFilterBarProps; stylesNames: FilterBarStylesNames }>;

export const ResourceFilterBar = factory<ResourceFilterBarFactory>((_props) => {
	"use memo";

	const props = useProps("ResourceFilterBar", {}, _props);

	const [sent, setSent] = useState<FilterValues>();

	const definition = useDefinition("ResourceFilterBar");
	const setColumnsSlot = use(ColumnsSlotContext)?.setSlot;
	const { filterValues, setFilters } = useListContext();

	const [seen, setSeen] = useState(filterValues);

	const translate = useTranslate();
	const translateLabel = useTranslateLabel();

	const fields = useMemo(
		() =>
			definition.fields
				.filter((field) => field.filterable)
				.map((field) => ({
					...field,
					label: String(translateLabel({ label: field.label, source: field.name, resource: definition.name })),
				})),
		[definition, translateLabel],
	);

	const fieldType = useFieldTypes();
	const [{ currency }] = useFormatSettings();

	const valuesOf = (state: FilterState): FilterValues =>
		removeEmpty(toFilterValues(state, filterValues, fields, { fieldType, currency }));

	const [state, setState] = useState(() => toFilterState(filterValues, fields, { fieldType, currency }));

	if (filterValues !== seen) {
		setSeen(filterValues);

		if (!sent && !same(valuesOf(state), filterValues)) {
			setState(toFilterState(filterValues, fields, { fieldType, currency }));
		}
	}

	if (sent && same(sent, filterValues)) {
		setSent(undefined);
	}

	return (
		<FilterScope
			fields={fields}
			value={state}
			onChange={(next) => {
				const values = valuesOf(next);

				setState(next);

				if (same(values, sent ?? filterValues)) {
					return;
				}

				setSent(values);
				setFilters(values);
			}}
		>
			<FilterBar
				__staticSelector="ResourceFilterBar"
				searchPlaceholder={translate("ra.action.search")}
				addLabel={translate("ra.action.add_filter")}
				clearAllLabel={translate("ra.navigation.clear_filters")}
				{...props}
			>
				{props.children}
				{setColumnsSlot && <Box component="span" ref={setColumnsSlot} display="contents" />}
			</FilterBar>
		</FilterScope>
	);
});

ResourceFilterBar.displayName = "mantine-admin-kit/ResourceFilterBar";
