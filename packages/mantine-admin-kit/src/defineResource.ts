import type { FieldDefinition, FieldPath, Tone } from "mantine-blocks";
import { type DataProvider, useResourceContext } from "ra-core";
import { type ComponentType, createContext, type ReactNode, use } from "react";

interface ResourceActionBase<Row> {
	label: string;
	icon?: ComponentType<{ size?: number | string }>;
	tone?: Tone;
	/** Shows the action as unavailable for this record, with this reason */
	disabledReason?: (record: Row) => ReactNode;
}

// biome-ignore lint/suspicious/noExplicitAny: without a record type, an action stands for one on any record type
export type ResourceAction<Row = any> = ResourceActionBase<Row> &
	(
		| {
				/** The changes it saves to the record, or a function of the record that gives them */
				update: Partial<Row> | ((record: Row) => Partial<Row>);
				/** Asks first, with this consequence */
				confirm?: ReactNode | ((record: Row) => ReactNode);
				/** Shown once it's done @default `ra.notification.updated` from the i18nProvider */
				successMessage?: string;
				run?: never;
				href?: never;
				target?: never;
		  }
		| {
				/** May be async, with ra-core's data provider. The page loads again once it settles. */
				run: (record: Row, context: { dataProvider: DataProvider }) => unknown;
				/** Asks first, with this consequence */
				confirm?: ReactNode | ((record: Row) => ReactNode);
				/** Shown once it's done */
				successMessage?: string;
				update?: never;
				href?: never;
				target?: never;
		  }
		| {
				/** Opens it through the router */
				href: (record: Row) => string;
				/** Such as "_blank", to open it in a new tab */
				target?: string;
				update?: never;
				run?: never;
				confirm?: never;
				successMessage?: never;
		  }
	);

// biome-ignore lint/suspicious/noExplicitAny: without a record type, a definition stands for one of any record type
export interface ResourceDefinition<Row = any> {
	/** The name the data provider knows it by, such as `"orders"` */
	name: string;
	/** What its pages show, in order */
	fields: FieldDefinition[];
	/** What names a record: a field, such as `"reference"`, or a function of the record */
	title?: FieldPath<Row> | ((record: Row) => string);
	/** The field its record page shows as a badge beside the title, such as `"status"` */
	status?: FieldPath<Row>;
	/** Its name for people, such as in the sidebar @default `resources.<name>.name` from the i18nProvider, else the name in words */
	label?: string;
	icon?: ComponentType<{ size?: number | string }>;
	/** Its record page's commands and links, by name, the last one as the page's main button */
	actions?: Record<string, ResourceAction<Row>>;
	/** A list page of your own in place of the built one, or `false` for none */
	list?: ComponentType | false;
	/** A record page of your own in place of the built one, or `false` for none */
	show?: ComponentType | false;
}

export const defineResource = <Row>(definition: ResourceDefinition<Row>) => definition;

export const DefinitionsContext = createContext<ResourceDefinition[]>([]);

export function useDefinition(component: string) {
	const resource = useResourceContext();
	const definition = use(DefinitionsContext).find(({ name }) => name === resource);
	if (!definition) throw new Error(`${component}: give "${resource}" to Admin's resources, from defineResource`);

	return definition;
}
