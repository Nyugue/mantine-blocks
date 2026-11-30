import { type Factory, factory, Stack } from "@mantine/core";
import { FieldFilter } from "../../shared/fieldTypes";
import { useFilterScope } from "../../shared/filterScope";
import { ChecklistContext } from "../../shared/filterShell";

export type FilterSidebarProps = Record<string, never>;

export type FilterSidebarFactory = Factory<{
	props: FilterSidebarProps;
}>;

export const FilterSidebar = factory<FilterSidebarFactory>(() => {
	"use memo";

	const scope = useFilterScope();

	return (
		<ChecklistContext value>
			<Stack gap="md">
				{scope?.fields.map((field) => (
					<FieldFilter key={field.name} field={field} variant="field" />
				))}
			</Stack>
		</ChecklistContext>
	);
});

FilterSidebar.displayName = "mantine-blocks/FilterSidebar";
