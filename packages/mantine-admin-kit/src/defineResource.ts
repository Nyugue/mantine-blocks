import type { FieldDefinition, FieldPath, Tone } from "mantine-blocks";
import { type DataProvider, useResourceContext, useResourceDefinitions } from "ra-core";
import { type ComponentType, createContext, createElement, type ReactNode, use } from "react";

// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
type Values = Record<string, any>;

interface ResourceActionBase<Row> {
	label: string;
	/** Such as `<IconX size="1em" />` */
	icon?: ReactNode;
	tone?: Tone;
	/** Shows the action as unavailable for this record, with this reason */
	disabledReason?: (record: Row) => ReactNode;
}

interface ResourceActionAsks<Row> {
	/** Asks first, with this consequence */
	confirm?: ReactNode | ((record: Row) => ReactNode);
	/** Asks for values first, each through its field type's input, in a modal with the label as its title and button. A name stands for the resource's field, which starts from the record's value. */
	fields?: (FieldDefinition | FieldPath<Row>)[];
	/** The values the fields start from, over the record's */
	defaultValues?: Values | ((record: Row) => Values);
	href?: never;
	target?: never;
}

// biome-ignore lint/suspicious/noExplicitAny: without a record type, an action stands for one on any record type
export type ResourceAction<Row = any> = ResourceActionBase<Row> &
	(
		| (ResourceActionAsks<Row> & {
				/** The changes it saves to the record, which its message can undo, or a function of the record and the values asked for that gives them */
				update: Partial<Row> | ((record: Row, values: Values) => Partial<Row>);
				/** Shown once it's done @default `resources.<name>.notifications.updated` from the i18nProvider, else `ra.notification.updated` */
				successMessage?: string;
				run?: never;
		  })
		| (ResourceActionAsks<Row> & {
				/** May be async, with ra-core's data provider and the values asked for. The page loads again once it settles. */
				run: (record: Row, context: { dataProvider: DataProvider; values: Values }) => unknown;
				/** Shown once it's done */
				successMessage?: string;
				update?: never;
		  })
		| {
				/** Opens it through the router */
				href: (record: Row) => string;
				/** Such as "_blank", to open it in a new tab */
				target?: string;
				update?: never;
				run?: never;
				confirm?: never;
				fields?: never;
				defaultValues?: never;
				successMessage?: never;
		  }
	);

// biome-ignore lint/suspicious/noExplicitAny: without a record type, an action stands for one on any record type
export type CollectionAction<Row = any> = Omit<ResourceActionBase<Row>, "disabledReason"> &
	(
		| {
				/** Asks first, with this consequence */
				confirm?: ReactNode;
				/** Asks for values first, each through its field type's input, in a modal with the label as its title and button. A name stands for the resource's field. */
				fields?: (FieldDefinition | FieldPath<Row>)[];
				defaultValues?: Values;
				/** May be async, with ra-core's data provider and the values asked for. The list loads again once it settles. */
				run: (context: { dataProvider: DataProvider; values: Values }) => unknown;
				/** Shown once it's done */
				successMessage?: string;
				href?: never;
				target?: never;
		  }
		| {
				/** Opens it through the router */
				href: string;
				/** Such as "_blank", to open it in a new tab */
				target?: string;
				run?: never;
				confirm?: never;
				fields?: never;
				defaultValues?: never;
				successMessage?: never;
		  }
	);

// biome-ignore lint/suspicious/noExplicitAny: without a record type, a section stands for one of any record type
export interface ResourceFormSection<Row = any> {
	/** Names the group, from the i18nProvider or as is */
	title: string;
	/** Under the title, from the i18nProvider or as is */
	description?: string;
	fields: FieldPath<Row>[];
}

// biome-ignore lint/suspicious/noExplicitAny: without a record type, a definition stands for one of any record type
export interface ResourceDefinition<Row = any> {
	/** The name the data provider knows it by, such as `"orders"` */
	name: string;
	/** What its pages show, in order */
	fields: FieldDefinition[];
	/** What names a record: a field, such as `"reference"`, or a function of the record @default the first of its fields named `name`, `title`, `label` or `reference` */
	title?: FieldPath<Row> | ((record: Row) => string);
	/** How its ids start, such as `"ord_"`, or a pattern they match, so the command palette opens a pasted id */
	idPattern?: string | RegExp;
	/** The field its record page shows as a badge beside the title, such as `"status"` */
	status?: FieldPath<Row>;
	/** Its name for people, such as in the sidebar @default `resources.<name>.name` from the i18nProvider, else the name in words */
	label?: string;
	/** Beside its name in the sidebar, the command palette and its metrics, such as `<IconUsers size={18} />` */
	icon?: ReactNode;
	/** The sidebar section it shares with the dashboards and pages of the same group, such as "Billing" @default the Resources section */
	group?: string;
	/** The order its list starts in, such as `{ field: "date", order: "DESC" }` */
	sort?: { field: FieldPath<Row>; order: "ASC" | "DESC" };
	/** The fields its list shows as columns, in order @default every field */
	columns?: FieldPath<Row>[];
	/** What its create and edit forms edit: fields by name, in one group, or groups of them, each a `FormSection` @default every field whose type has an input */
	form?: FieldPath<Row>[] | ResourceFormSection<Row>[];
	/** Its record page's commands and links, by name, the last one as the page's main button. The commands also show when records are selected in its list, each applying to those it's available for. */
	actions?: Record<string, ResourceAction<Row>>;
	/** Its list page's commands and links that act on the whole collection rather than on records, such as "Pause all", by name, before its create button */
	collectionActions?: Record<string, CollectionAction<Row>>;
	/** A list page of your own in place of the built one, or `false` for none */
	list?: ComponentType | false;
	/** A record page of your own in place of the built one, or `false` for none */
	show?: ComponentType | false;
	/** An edit page of your own in place of the built one, or `false` for none */
	edit?: ComponentType | false;
	/** A create page of your own in place of the built one, or `false` for none */
	create?: ComponentType | false;
	/** `false` hides Delete on its record page and in its list's selection bar */
	delete?: false;
}

export const defineResource = <Row>(definition: ResourceDefinition<Row>) => definition;

export const DefinitionsContext = createContext<ResourceDefinition[]>([]);

export function useDefinitionOf(resource: string | undefined) {
	return use(DefinitionsContext).find(({ name }) => name === resource);
}

export function useResourceIcon() {
	const definitions = use(DefinitionsContext);
	const resources = useResourceDefinitions();

	return (name: string): ReactNode => {
		const icon = resources[name]?.icon;

		return definitions.find((definition) => definition.name === name)?.icon ?? (icon && createElement(icon));
	};
}

export function useDefinition(component: string) {
	const resource = useResourceContext();
	const definition = useDefinitionOf(resource);

	if (!definition) {
		throw new Error(`${component}: give "${resource}" to Admin's resources, from defineResource`);
	}

	return definition;
}

export function definedField(definition: ResourceDefinition, name: string, component: string) {
	const field = definition.fields.find((candidate) => candidate.name === name);

	if (!field) {
		throw new Error(`${component}: "${name}" isn't one of the fields of "${definition.name}"`);
	}

	return field;
}
