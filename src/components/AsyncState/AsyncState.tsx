import { Button, EmptyState, type Factory, factory, Skeleton, Stack, useProps } from "@mantine/core";
import { IconAlertTriangle, IconFilterOff } from "@tabler/icons-react";
import type { ReactNode } from "react";

export interface AsyncStateProps {
	/** The content, once it has loaded */
	children?: ReactNode;
	/** Shows the skeleton in place of the content */
	loading?: boolean;
	/** Replaces the default skeleton */
	skeleton?: ReactNode;
	/** Shows the error with its message in place of the content */
	error?: { message: string } | null;
	/** Adds a retry button to the error */
	onRetry?: () => void;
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
	clearFiltersLabel?: ReactNode;
	/** @default "This didn't load" */
	errorTitle?: ReactNode;
	/** @default "Retry" */
	retryLabel?: ReactNode;
}

export type AsyncStateFactory = Factory<{
	props: AsyncStateProps;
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

	const {
		children,
		loading,
		skeleton,
		error,
		onRetry,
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
	} = useProps("AsyncState", defaultProps, _props);

	if (loading) {
		return (
			skeleton ?? (
				<Stack gap="sm" aria-busy>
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
			>
				{onRetry && (
					<EmptyState.Actions>
						<Button variant="default" onClick={onRetry}>
							{retryLabel}
						</Button>
					</EmptyState.Actions>
				)}
			</EmptyState>
		);
	}

	if (empty && onClearFilters) {
		return (
			<EmptyState icon={<IconFilterOff />} title={noMatchTitle} description={noMatchDescription}>
				<EmptyState.Actions>
					<Button variant="default" onClick={onClearFilters}>
						{clearFiltersLabel}
					</Button>
				</EmptyState.Actions>
			</EmptyState>
		);
	}

	if (empty) {
		return (
			<EmptyState title={emptyTitle} description={emptyDescription}>
				{emptyAction && <EmptyState.Actions>{emptyAction}</EmptyState.Actions>}
			</EmptyState>
		);
	}

	return children;
});

AsyncState.displayName = "mantine-blocks/AsyncState";
