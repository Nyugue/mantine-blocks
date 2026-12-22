import type { FieldDefinition, FieldPath, Tone } from "mantine-blocks";
import {
	type DataProvider,
	useGetResourceLabel,
	useResourceContext,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { type ComponentType, createContext, createElement, type ReactNode, use, useCallback } from "react";
import { titleOf } from "./record";

/** A list view the kit builds from what a resource's fields mean, when they're filterable */
export type BuiltInView = "open" | "mine" | "attention" | "overdue" | "done" | "new" | "stale";

// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
type Values = Record<string, any>;

interface ResourceActionBase<Row> {
	label: string;
	/** Such as `<IconX size="1em" />` */
	icon?: ReactNode;
	tone?: Tone;
	/** Leaves the action out for this record */
	hidden?: (record: Row) => boolean;
	/** Shows the action as unavailable for this record, with this reason */
	disabledReason?: (record: Row) => ReactNode;
}

interface ResourceActionAsks<Row> {
	/** Asks first, with this consequence */
	confirm?: ReactNode | ((record: Row) => ReactNode);
	/** The confirmation's button that closes it without running, such as "Keep order" @default "Cancel" */
	cancelLabel?: string;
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
				/** The changes it saves to the record, or a function of the record and the values asked for that gives them */
				update: Partial<Row> | ((record: Row, values: Values) => Partial<Row>);
				/** Shown once it's done */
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
				cancelLabel?: never;
				fields?: never;
				defaultValues?: never;
				successMessage?: never;
		  }
	);

// biome-ignore lint/suspicious/noExplicitAny: without a record type, an action stands for one on any record type
export type CollectionAction<Row = any> = Omit<ResourceActionBase<Row>, "hidden" | "disabledReason"> &
	(
		| {
				/** Asks first, with this consequence */
				confirm?: ReactNode;
				/** The confirmation's button that closes it without running, such as "Keep order" @default "Cancel" */
				cancelLabel?: string;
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
				cancelLabel?: never;
				fields?: never;
				defaultValues?: never;
				successMessage?: never;
		  }
	);

// biome-ignore lint/suspicious/noExplicitAny: without a record type, a section stands for one of any record type
export interface ResourceSection<Row = any> {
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
	/** The field its record page shows as a badge beside the title, such as `"status"`. Its options' `stage` and colours give its list the Open, Needs attention and Done recently views. */
	status?: FieldPath<Row>;
	/** Who a record is assigned to, compared with the id of ra-core's `useGetIdentity`, for its list's Mine view */
	owner?: FieldPath<Row>;
	/** When a record was created, for its list's New view */
	created?: FieldPath<Row>;
	/** When a record last changed, for its list's Stale view, and for Done recently without `closed` */
	updated?: FieldPath<Row>;
	/** When a record was done, for its list's Done recently view */
	closed?: FieldPath<Row>;
	/** When a record is due, for its list's Overdue view */
	due?: FieldPath<Row>;
	/** The built-in views its list offers after All, in order, or `false` for none @default each one its fields allow */
	views?: BuiltInView[] | false;
	/** Its name for people, such as in the sidebar @default `resources.<name>.name` from the i18nProvider, else the name in words */
	label?: string;
	/** Beside its name in the sidebar, the command palette and its metrics, such as `<IconUsers size={18} />` */
	icon?: ReactNode;
	/** The sidebar section it shares with the dashboards and pages of the same group, such as "Billing" @default the Resources section */
	group?: string;
	/** The order its list starts in, such as `{ field: "date", order: "DESC" }` */
	sort?: { field: FieldPath<Row>; order: "ASC" | "DESC" };
	/** The fields its list shows as columns, in order, the others hidden until its Columns menu shows them @default its first six fields and its title */
	columns?: FieldPath<Row>[];
	/** Groups of its fields, each `{ title, description, fields }`, which lay out its record page's side column and its create and edit forms @default one group of every field */
	sections?: ResourceSection<Row>[];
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

export function useResourceName() {
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();

	return useCallback(
		(resource: string, count: number) =>
			translate(`resources.${resource}.forcedCaseName`, {
				smart_count: count,
				_: getResourceLabel(resource, count).toLowerCase(),
			}),
		[translate, getResourceLabel],
	);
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

export function sectionsOf(
	definition: ResourceDefinition,
	keep: (field: FieldDefinition) => boolean,
	component: string,
) {
	const sections: { title?: string; description?: string; fields: string[] }[] = definition.sections ?? [
		{ fields: definition.fields.map(({ name }) => name) },
	];

	return sections
		.map((section) => ({
			...section,
			fields: section.fields.map((name) => definedField(definition, name, component)).filter(keep),
		}))
		.filter(({ fields }) => fields.length > 0);
}

// How many fields a list shows when its resource doesn't name its `columns`
const shownFields = 6;

/** A list's fields: its `columns`, or its first few and its title, then the others, hidden until its Columns menu shows them */
export function listColumns(definition: ResourceDefinition, component: string) {
	const title = titleOf(definition);
	const shown =
		definition.columns?.map((name) => definedField(definition, name, component)) ??
		definition.fields.filter((field, index) => index < shownFields || field.name === title);

	return [
		...shown.map((field) => ({ field, hidden: false })),
		...definition.fields.filter((field) => !shown.includes(field)).map((field) => ({ field, hidden: true })),
	];
}
