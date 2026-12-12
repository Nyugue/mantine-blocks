import type { FieldDefinition, FieldPath } from "mantine-blocks";
import { type ComponentType, createContext } from "react";

// biome-ignore lint/suspicious/noExplicitAny: without a record type, a definition stands for one of any record type
export interface ResourceDefinition<Row = any> {
	/** The name the data provider knows it by, such as `"orders"` */
	name: string;
	/** What its pages show, in order */
	fields: FieldDefinition[];
	/** What names a record: a field, such as `"reference"`, or a function of the record */
	title?: FieldPath<Row> | ((record: Row) => string);
	/** Its name for people, such as in the sidebar @default `resources.<name>.name` from the i18nProvider, else the name in words */
	label?: string;
	icon?: ComponentType<{ size?: number | string }>;
	/** A list page of your own in place of the built one, or `false` for none */
	list?: ComponentType | false;
}

/** Checks a resource definition against its records' type, such as `defineResource<Order>({ … })` */
export const defineResource = <Row>(definition: ResourceDefinition<Row>) => definition;

/** The definitions `Admin` got, for the pages it builds from them */
export const DefinitionsContext = createContext<ResourceDefinition[]>([]);
