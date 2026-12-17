import {
	Button,
	EmptyState,
	type Factory,
	genericFactory,
	Skeleton,
	Stack,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconAlertTriangle, IconFilterOff } from "@tabler/icons-react";
import type { ReactNode } from "react";

export type AsyncStateStylesNames = "skeleton" | "error" | "empty" | "actions" | "button";

export interface AsyncQuery<Data = unknown> {
	data?: Data;
	isLoading?: boolean;
	error: { message: string } | null;
	refetch: () => unknown;
}

/** What `children` gets: the query's data, or each query's in order */
export type AsyncData<Query> = Query extends readonly AsyncQuery[]
	? { [Index in keyof Query]: Query[Index] extends AsyncQuery<infer Data> ? Exclude<Data, undefined> : never }
	: Query extends AsyncQuery<infer Data>
		? Exclude<Data, undefined>
		: never;

export interface AsyncStateProps<Query extends AsyncQuery | readonly AsyncQuery[] = AsyncQuery | readonly AsyncQuery[]>
	extends StylesApiProps<AsyncStateFactory> {
	/** The content, once it has loaded, or a function of the loaded data, called once every query has its data */
	children?: ReactNode | ((data: AsyncData<Query>) => ReactNode);
	/** Shows the skeleton in place of the content, as well as while `query` is loading */
	loading?: boolean;
	/** Replaces the default skeleton */
	skeleton?: ReactNode;
	/** Shows the error with its message in place of the content, instead of `query`'s */
	error?: { message: string } | null;
	/** Adds a retry button to the error, instead of `query`'s refetch */
	onRetry?: () => void;
	/** Shows this query's state, such as a TanStack Query result's, or that of several: the skeleton while any is loading, then the first error with a retry button that refetches the queries that failed */
	query?: Query;
	/** Shows the empty state in place of the content */
	empty?: boolean;
	/** Turns the empty state into "nothing matches", with a button that calls it */
	onClearFilters?: () => void;
	/** @default "Nothing here yet" */
	emptyTitle?: ReactNode;
	emptyDescription?: ReactNode;
	/** A call to action in the empty state, such as a button that creates the first item */
	emptyAction?: ReactNode;
	/** @default "Nothing matches" */
	noMatchTitle?: ReactNode;
	/** @default "Try other filters." */
	noMatchDescription?: ReactNode;
	/** @default "Clear filters" */
	clearFiltersLabel?: string;
	/** @default "This didn't load" */
	errorTitle?: ReactNode;
	/** @default "Retry" */
	retryLabel?: string;
}

export type AsyncStateFactory = Factory<{
	props: AsyncStateProps;
	stylesNames: AsyncStateStylesNames;
	signature: <const Query extends AsyncQuery | readonly AsyncQuery[]>(props: AsyncStateProps<Query>) => ReactNode;
}>;

const defaultProps = {
	emptyTitle: "Nothing here yet",
	noMatchTitle: "Nothing matches",
	noMatchDescription: "Try other filters.",
	clearFiltersLabel: "Clear filters",
	errorTitle: "This didn't load",
	retryLabel: "Retry",
} satisfies Partial<AsyncStateProps>;

export const AsyncState = genericFactory<AsyncStateFactory>(
	<Query extends AsyncQuery | readonly AsyncQuery[]>(_props: AsyncStateProps<Query>) => {
		"use memo";

		const props = useProps("AsyncState", defaultProps, _props as AsyncStateProps);
		const {
			children,
			loading,
			skeleton,
			error: ownError,
			onRetry: ownRetry,
			query,
			empty,
			onClearFilters,
			emptyTitle,
			emptyDescription,
			emptyAction,
			noMatchTitle,
			noMatchDescription,
			clearFiltersLabel,
			errorTitle,
			retryLabel,
			classNames,
			styles,
			unstyled,
			vars,
			attributes,
		} = props;

		const getStyles = useStyles<AsyncStateFactory>({
			name: "AsyncState",
			classes: {},
			props,
			classNames,
			styles,
			unstyled,
			attributes,
			vars,
		});

		const queries = queriesOf(query);
		const failed = queries.filter((each) => each.error);
		const error = ownError ?? failed[0]?.error;
		const onRetry = ownRetry ?? (failed.length > 0 ? () => failed.forEach((each) => void each.refetch()) : undefined);

		if (loading || queries.some((each) => each.isLoading)) {
			return (
				skeleton ?? (
					<Stack gap="sm" aria-busy {...getStyles("skeleton")}>
						{["70%", "90%", "55%"].map((width) => (
							<Skeleton key={width} h="var(--mantine-spacing-sm)" w={width} />
						))}
					</Stack>
				)
			);
		}

		if (error) {
			return (
				<EmptyState
					icon={<IconAlertTriangle />}
					variant="light"
					color="danger"
					title={errorTitle}
					description={error.message}
					{...getStyles("error")}
				>
					{onRetry && (
						<EmptyState.Actions {...getStyles("actions")}>
							<Button variant="default" onClick={() => onRetry()} {...getStyles("button")}>
								{retryLabel}
							</Button>
						</EmptyState.Actions>
					)}
				</EmptyState>
			);
		}

		if (empty && onClearFilters) {
			return (
				<EmptyState
					icon={<IconFilterOff />}
					title={noMatchTitle}
					description={noMatchDescription}
					{...getStyles("empty")}
				>
					<EmptyState.Actions {...getStyles("actions")}>
						<Button variant="default" onClick={onClearFilters} {...getStyles("button")}>
							{clearFiltersLabel}
						</Button>
					</EmptyState.Actions>
				</EmptyState>
			);
		}

		if (empty) {
			return (
				<EmptyState title={emptyTitle} description={emptyDescription} {...getStyles("empty")}>
					{emptyAction && <EmptyState.Actions {...getStyles("actions")}>{emptyAction}</EmptyState.Actions>}
				</EmptyState>
			);
		}

		if (typeof children !== "function") {
			return children;
		}

		if (queries.some((each) => each.data === undefined)) {
			return null;
		}

		const data = Array.isArray(query) ? queries.map((each) => each.data) : queries[0]?.data;

		return (children as (data: unknown) => ReactNode)(data);
	},
);

function queriesOf(query: AsyncStateProps["query"]): readonly AsyncQuery[] {
	if (query === undefined) {
		return [];
	}

	return Array.isArray(query) ? query : [query as AsyncQuery];
}

AsyncState.displayName = "mantine-blocks/AsyncState";
