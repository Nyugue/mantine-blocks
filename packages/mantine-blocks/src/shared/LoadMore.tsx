import { Box, type BoxProps, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useIntersection } from "@mantine/hooks";
import { type ReactNode, useEffect, useEffectEvent, useRef } from "react";
import { useAsyncAction } from "./asyncAction";

export interface LoadMoreProps extends BoxProps {
	/** More items come after these */
	hasMore?: boolean;
	/** How many items the list shows: it loads again only once this has changed, so a load whose items haven't arrived yet isn't repeated */
	itemCount: number;
	/** Loads the next items when the end of the list scrolls into view, or from its button. It may be async, and shows the error if it throws. */
	onLoadMore?: () => unknown;
	loadMoreLabel: string;
	loadingLabel: string;
	errorMessage: ReactNode;
	/** Loads only from its button, for a list read from its end, such as a thread's earlier comments */
	manual?: boolean;
	/** Shown once nothing more comes, such as the end of a feed */
	children?: ReactNode;
}

/** The end of a list that loads the next items as it scrolls into view */
export function LoadMore({
	hasMore,
	itemCount,
	onLoadMore,
	loadMoreLabel,
	loadingLabel,
	errorMessage,
	manual,
	children,
	...others
}: LoadMoreProps) {
	const loadedAt = useRef<number>(undefined);

	const { ref, entry } = useIntersection();
	const { pending, failure, run } = useAsyncAction(errorMessage, { readOnly: true });

	const canLoad = Boolean(hasMore && onLoadMore) && !pending;
	const atEnd = entry?.isIntersecting ?? false;

	const loadMore = () => onLoadMore && run(onLoadMore);

	const loadAtEnd = useEffectEvent((count: number) => {
		if (canLoad && !manual && !failure && loadedAt.current !== count) {
			loadedAt.current = count;
			loadMore();
		}
	});

	// Loads when the end comes into view, then again once the last load has finished and brought its items while the end is still in view
	useEffect(() => {
		if (atEnd && !pending) {
			loadAtEnd(itemCount);
		}
	}, [atEnd, pending, itemCount]);

	const content = () => {
		if (pending) {
			return (
				<Group gap="xs" justify="center">
					<Loader size="1em" />
					<Text c="dimmed">{loadingLabel}</Text>
				</Group>
			);
		}

		if (hasMore && onLoadMore) {
			return (
				<Stack gap="xs" align="center">
					{failure && (
						<Text c="danger" role="alert">
							{failure}
						</Text>
					)}
					<Button variant="subtle" onClick={loadMore}>
						{loadMoreLabel}
					</Button>
				</Stack>
			);
		}

		return children;
	};

	return (
		<Box ref={ref} aria-busy={pending || undefined} {...others}>
			{content()}
		</Box>
	);
}
