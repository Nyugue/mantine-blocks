import { type Factory, factory, Stack } from "@mantine/core";
import { FieldFilter, useFieldTypes } from "../../shared/fieldTypes";
import { InSidebarContext } from "../../shared/filterSidebar";
import { useFilterScope } from "../FilterScope/FilterScope";

export type FilterSidebarProps = Record<string, never>;

export type FilterSidebarFactory = Factory<{
	props: FilterSidebarProps;
}>;

export const FilterSidebar = factory<FilterSidebarFactory>(() => {
	const scope = useFilterScope();
	const fieldType = useFieldTypes();

	return (
		<InSidebarContext value>
			<Stack gap="md">
				{(scope?.fields ?? [])
					.filter((field) => fieldType(field.type))
					.map((field) => (
						<FieldFilter key={field.name} field={field} variant="field" />
					))}
			</Stack>
		</InSidebarContext>
	);
});

FilterSidebar.displayName = "mantine-blocks/FilterSidebar";
