import { createContext, type ReactNode, use, useMemo } from "react";
import type { FieldDefinition, FilterNode } from "../core/filters.js";
import type { FieldPath } from "../core/path.js";
import type { Tone } from "../theme/createTheme.js";
import { AccessContext, type Can } from "./access.js";
import type { ActionForm } from "./actions.js";

export type RecordId = string | number;

export interface ResourceListRequest {
	/** The scope's conditions and search text as one tree, in the resource's field names, with relative dates resolved */
	where?: FilterNode;
	sort?: { field: string; direction: "asc" | "desc" };
	/** Without a page, every matching record, such as for an export */
	page?: number;
	pageSize?: number;
	/** The resource's `params`, then those of the block that asks */
	params?: Record<string, unknown>;
	signal?: AbortSignal;
}

export interface ResourceData<Row> {
	/** A page of the records that match */
	list?: (request: ResourceListRequest) => Promise<{ records: Row[]; total: number }>;
	/** Every record, for a list small enough that the blocks filter, sort and page it themselves */
	all?: (request: Pick<ResourceListRequest, "params" | "signal">) => Promise<Row[]>;
	/** The records with these ids. Ids asked for together arrive in one call. */
	get?: (ids: RecordId[], request: Pick<ResourceListRequest, "params">) => Promise<Row[]>;
	/** Saves a new record and returns it. Throw to keep the form open, with `errors`, a message per field, on the error. */
	create?: (values: NoInfer<Partial<Row>>, request: Pick<ResourceListRequest, "params">) => Promise<Row>;
	/** Saves a record's changes and returns it, as `create` does */
	update?: (id: RecordId, values: NoInfer<Partial<Row>>, request: Pick<ResourceListRequest, "params">) => Promise<Row>;
	/** Milliseconds to wait after an action or a save before refetching, for lists that trail writes, such as a search index */
	refetchDelay?: number;
}

interface ResourceActionBase<Row> {
	label: string;
	/** In a page header's button, and alone in a table row's */
	icon?: ReactNode;
	tone?: Tone;
	/** Shows the action as unavailable for this record, with this reason */
	disabledReason?: ReactNode | ((record: Row) => ReactNode);
}

/** A command on a record, or a link from it */
export type ResourceAction<Row> = ResourceActionBase<Row> &
	(
		| {
				/** May be async. With `fields`, it gets their values. Once it settles, what the blocks show of the resource refetches. */
				// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
				run: (record: Row, values: Record<string, any>) => unknown;
				/** Asks first, with this consequence */
				confirm?: ReactNode | ((record: Row) => ReactNode);
				/** Asks for values first, each through its field type's input, in a modal with the label as its title and button. A name stands for the resource's field, which starts from the record's value. */
				fields?: (FieldDefinition | FieldPath<Row>)[];
				/** Checks the values further than their fields do, before `run`, which gets its output: a Zod, Valibot or any Standard Schema */
				schema?: ActionForm["schema"];
				/** The values the fields start from, over the record's for the resource's fields */
				defaultValues?: Record<string, unknown> | ((record: Row) => Record<string, unknown>);
				/** Other resources it changes, which refetch too */
				invalidates?: string[];
				/** Shown in a toast once it's done */
				// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
				successMessage?: string | ((record: Row, values: Record<string, any>) => string);
				href?: never;
				target?: never;
		  }
		| {
				/** Opens it through the provider's `linkComponent` */
				href: (record: Row) => string;
				/** Such as "_blank", to open the link in a new tab */
				target?: string;
				run?: never;
				confirm?: never;
				fields?: never;
				schema?: never;
				defaultValues?: never;
				invalidates?: never;
				successMessage?: never;
		  }
	);

// biome-ignore lint/suspicious/noExplicitAny: without a row type, a definition stands for one of any record type
export interface ResourceDefinition<Row = any> {
	/** The name your data source knows it by, such as `"orders"` */
	name: string;
	/** What its forms edit, and what its lists filter, sort and show once given to their scope */
	fields?: FieldDefinition[];
	/** The field that names a record, such as `"number"` */
	title?: FieldPath<Row>;
	/** Where typed text looks: fields searched with `contains`, or a function from the text to a condition, for a backend with its own search @default the `title` field */
	search?: FieldPath<Row>[] | ((text: string) => FilterNode);
	/** How its ids start, such as `"ord_"`, or a pattern they match, so an id alone finds its resource */
	idPattern?: string | RegExp;
	/** The field a record page shows as its badge, such as `"status"` */
	status?: FieldPath<Row>;
	/** A record's page. A table's row, and a link once its record loaded, give the record too, for a page whose address needs more than the id, such as its tenant. */
	show?: (id: string, record?: Row) => string;
	/** Its name for people, such as beside a record in `CommandPalette` */
	label?: string;
	icon?: ReactNode;
	/** Where its records come from, written over what your app already calls: your SDK, fetch or a data provider */
	data?: ResourceData<Row>;
	/** Its commands and links by name, which a page header or a table's rows pick, such as `actions={["refund", "cancel"]}` */
	actions?: Record<string, ResourceAction<Row>>;
	/** Passed to `data` with each request, and part of what its cache tells apart */
	params?: Record<string, unknown>;
}

/** Checks a resource definition against its records' type, such as `defineResource<Order>({ … })` */
export const defineResource = <Row,>(definition: ResourceDefinition<Row>) => definition;

export const matchesId = ({ idPattern }: ResourceDefinition, id: string) =>
	typeof idPattern === "string" ? id.startsWith(idPattern) : (idPattern?.test(id) ?? false);

const ResourcesContext = createContext<ResourceDefinition[]>([]);

export interface ResourceProviderProps {
	/** Definitions for the blocks inside, ahead of those of a provider around it */
	resources: ResourceDefinition[];
	/** Access checks for the blocks inside, in place of those of a provider around it */
	can?: Can;
	children?: ReactNode;
}

export function ResourceProvider({ resources, can, children }: ResourceProviderProps) {
	const outer = use(ResourcesContext);
	const outerCan = use(AccessContext);
	const value = useMemo(() => (outer.length === 0 ? resources : [...resources, ...outer]), [resources, outer]);

	return (
		<AccessContext value={can ?? outerCan}>
			<ResourcesContext value={value}>{children}</ResourcesContext>
		</AccessContext>
	);
}

export const useResources = () => use(ResourcesContext);

/** A definition as is, or the one registered under a name, or a bare one with only that name */
export const findResource = <Row,>(
	resources: ResourceDefinition[],
	resource: string | ResourceDefinition<Row>,
): ResourceDefinition<Row> =>
	typeof resource === "string" ? (resources.find(({ name }) => name === resource) ?? { name: resource }) : resource;

export function useResourceDefinition<Row = unknown>(resource: string | ResourceDefinition<Row>) {
	const resources = useResources();

	return useMemo(() => findResource(resources, resource), [resources, resource]);
}
