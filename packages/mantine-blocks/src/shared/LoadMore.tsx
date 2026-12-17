import { Box, type BoxProps, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useIntersection } from "@mantine/hooks";
import { type ReactNode, useEffect } from "react";
import { useAsyncAction } from "./asyncAction";

export interface LoadMoreProps extends BoxProps {
	/** More items come after these */
	hasMore?: boolean;
	/** Loads the next items when the end of the list scrolls into view, or from its button. It may be async, and shows the error if it throws. */
	onLoadMore?: () => unknown;
	loadMoreLabel: string;
	loadingLabel: string;
	errorMessage: ReactNode;
	/** Shown once nothing more comes, such as the end of a feed */
	children?: ReactNode;
}

/** The end of a list that loads the next items as it scrolls into view */
export function LoadMore({
	hasMore,
	onLoadMore,
	loadMoreLabel,
	loadingLabel,
	errorMessage,
	children,
	...others
}: LoadMoreProps) {
	const { ref, entry } = useIntersection();
	const { pending, failure, run } = useAsyncAction(errorMessage, { readOnly: true });

	const canLoad = Boolean(hasMore && onLoadMore) && !pending;
	const atEnd = entry?.isIntersecting ?? false;

	const loadMore = () => onLoadMore && run(onLoadMore);

	useEffect(() => {
		if (atEnd && canLoad && !failure) {
			loadMore();
		}
	});

	const content = () => {
		if (pending) {
			return (
				<Group gap="xs" justify="center">
					<Loader size="xs" />
					<Text size="sm" c="dimmed">
						{loadingLabel}
					</Text>
				</Group>
			);
		}

		if (hasMore && onLoadMore) {
			return (
				<Stack gap="xs" align="center">
					{failure && (
						<Text size="sm" c="danger" role="alert">
							{failure}
						</Text>
					)}
					<Button variant="subtle" size="xs" onClick={loadMore}>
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
