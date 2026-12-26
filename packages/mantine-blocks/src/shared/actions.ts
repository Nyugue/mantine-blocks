import type { schemaResolver } from "@mantine/form";
import { createContext, type ReactNode } from "react";
import type { ConfirmActionProps } from "../components/ConfirmAction/ConfirmAction";
import type { Shortcut } from "../components/ShortcutHint/ShortcutHint";
import type { FieldDefinition } from "../core/filters";
import type { Tone } from "../theme/createTheme";

interface ActionBase {
	/** Unique across the app */
	id: string;
	/** Names it in the command palette and the shortcuts dialog */
	label: string;
	/** Groups actions in the command palette and the shortcuts dialog */
	group?: string;
	/** Under its label in the command palette */
	description?: string;
	/** Before its label in the command palette */
	icon?: ReactNode;
	/** More words that find it in the command palette */
	keywords?: string[];
	/** Shows the action as unavailable, with this reason, and stops its shortcut */
	disabledReason?: ReactNode;
}

export interface RunAction extends ActionBase {
	/** May be async: until it settles, the palette and the shortcut ignore repeats */
	run: () => unknown;
	/** Runs it, and lists it in the shortcuts dialog */
	shortcut?: Shortcut;
	href?: never;
	target?: never;
}

export interface LinkAction extends ActionBase {
	/** Opens it through the provider's `linkComponent` */
	href: string;
	/** Such as "_blank", to open the link in a new tab */
	target?: string;
	run?: never;
	shortcut?: never;
}

/** What an action asks for before it runs, in the confirmation it opens */
export interface ActionForm {
	/** May be async. With `fields`, it gets their values. */
	// biome-ignore lint/suspicious/noExplicitAny: the values of any fields, which the caller types
	run: (values: any) => unknown;
	/** Asks for values first, each through its field type's input, in a modal with the label as its title and button */
	fields?: FieldDefinition[];
	/** Checks the values further than their fields do, before `run`, which gets its output: a Zod, Valibot or any Standard Schema */
	schema?: Parameters<typeof schemaResolver>[0];
	/** The values the fields start from */
	defaultValues?: Record<string, unknown>;
	/** Offers to start again with empty fields once `run` succeeds, for adding several in a row */
	withCreateMore?: boolean;
	/** The confirmation's button that closes it without running, such as "Keep order" @default "Cancel" */
	cancelLabel?: string;
}

export const asks = (action: { confirm?: ReactNode; fields?: FieldDefinition[] }) =>
	action.confirm !== undefined || action.fields !== undefined;

export const confirmProps = (
	action: Partial<ActionForm> & { label: string; title?: ReactNode; tone?: Tone; confirm?: ReactNode },
): Pick<
	ConfirmActionProps,
	| "label"
	| "title"
	| "consequence"
	| "fields"
	| "schema"
	| "defaultValues"
	| "withCreateMore"
	| "cancelLabel"
	| "tone"
	| "onConfirm"
> => ({
	label: action.label,
	title: action.title,
	consequence: action.confirm,
	fields: action.fields,
	schema: action.schema,
	defaultValues: action.defaultValues,
	withCreateMore: action.withCreateMore,
	cancelLabel: action.cancelLabel,
	tone: action.tone,
	onConfirm: async ({ values }) => {
		await action.run?.(values);
	},
});

/** Runs `run`, or opens `href` as a link */
export type Action = RunAction | LinkAction;

export interface ActionsSnapshot {
	actions: Action[];
	running: ReadonlySet<string>;
}

const signatureOf = (actions: Action[]) =>
	JSON.stringify(
		actions.map(({ id, label, group, description, keywords, shortcut, disabledReason, href, target }) => [
			id,
			label,
			group,
			description,
			keywords,
			shortcut,
			href,
			target,
			typeof disabledReason === "string" ? disabledReason : Boolean(disabledReason),
		]),
	);

export function createActionStore() {
	const registered = new Map<string, Action[]>();
	const signatures = new Map<string, string>();
	const running = new Set<string>();
	const listeners = new Set<() => void>();
	let snapshot: ActionsSnapshot = { actions: [], running: new Set() };

	const changed = () => {
		snapshot = { actions: [...registered.values()].flat(), running: new Set(running) };

		for (const listener of listeners) {
			listener();
		}
	};

	return {
		subscribe: (listener: () => void) => {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
		getSnapshot: () => snapshot,
		set: (scope: string, actions: Action[]) => {
			const signature = signatureOf(actions);
			const unchanged = signatures.get(scope) === signature;

			registered.set(scope, actions);
			signatures.set(scope, signature);

			if (!unchanged) {
				changed();
			}
		},
		remove: (scope: string) => {
			registered.delete(scope);
			signatures.delete(scope);
			changed();
		},
		run: async (id: string) => {
			const action = [...registered.values()].flat().find((candidate) => candidate.id === id);

			if (!action || action.disabledReason || running.has(id)) {
				return;
			}

			running.add(id);
			changed();

			try {
				await action.run?.();
			} finally {
				running.delete(id);
				changed();
			}
		},
	};
}

export const ActionStoreContext = createContext<ReturnType<typeof createActionStore> | null>(null);
