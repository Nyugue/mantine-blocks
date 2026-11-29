import { type Factory, factory, Stack } from "@mantine/core";
import { FieldFilter } from "../../shared/fieldTypes";
import { useFilterScope } from "../../shared/filterScope";
import { InSidebarContext } from "../../shared/filterShell";

export type FilterSidebarProps = Record<string, never>;

export type FilterSidebarFactory = Factory<{
	props: FilterSidebarProps;
}>;

export const FilterSidebar = factory<FilterSidebarFactory>(() => {
	"use memo";

	const scope = useFilterScope();

	return (
		<InSidebarContext value>
			<Stack gap="md">
				{scope?.fields.map((field) => (
					<FieldFilter key={field.name} field={field} variant="field" />
				))}
			</Stack>
		</InSidebarContext>
	);
});

FilterSidebar.displayName = "mantine-blocks/FilterSidebar";
