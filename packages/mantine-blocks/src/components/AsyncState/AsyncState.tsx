import {
	Button,
	EmptyState,
	type Factory,
	factory,
	Skeleton,
	Stack,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconAlertTriangle, IconFilterOff } from "@tabler/icons-react";
import type { ReactNode } from "react";

export type AsyncStateStylesNames = "skeleton" | "error" | "empty" | "actions" | "button";

export interface AsyncStateProps extends StylesApiProps<AsyncStateFactory> {
	/** The content, once it has loaded */
	children?: ReactNode;
	/** Shows the skeleton in place of the content, as well as while `query` is pending */
	loading?: boolean;
	/** Replaces the default skeleton */
	skeleton?: ReactNode;
	/** Shows the error with its message in place of the content, instead of `query`'s */
	error?: { message: string } | null;
	/** Adds a retry button to the error, instead of `query`'s refetch */
	onRetry?: () => void;
	/** Shows this query's state, such as a TanStack Query result's: the skeleton while it's pending, then its error with a retry button that refetches it */
	query?: { isPending?: boolean; error: { message: string } | null; refetch: () => unknown };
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
}>;

const defaultProps = {
	emptyTitle: "Nothing here yet",
	noMatchTitle: "Nothing matches",
	noMatchDescription: "Try other filters.",
	clearFiltersLabel: "Clear filters",
	errorTitle: "This didn't load",
	retryLabel: "Retry",
} satisfies Partial<AsyncStateProps>;

export const AsyncState = factory<AsyncStateFactory>((_props) => {
	"use memo";

	const props = useProps("AsyncState", defaultProps, _props);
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

	const error = ownError ?? query?.error;
	const onRetry = ownRetry ?? (query && (() => void query.refetch()));

	if (loading || query?.isPending) {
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

	return children;
});

AsyncState.displayName = "mantine-blocks/AsyncState";
