import { Box, Button, type Factory, Group, genericFactory, Loader, Stack, Text, useProps } from "@mantine/core";
import { useIntersection } from "@mantine/hooks";
import { type ReactNode, useEffect, useState } from "react";
import { type DateLike, formatDayLabel, groupByDay } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface InfiniteFeedProps<Item = unknown> {
	items: Item[];
	/** @default (item) => item.id */
	itemKey?: (item: Item) => string | number;
	/** Shows one item */
	renderItem?: (item: Item) => ReactNode;
	/** Shows a day's items at once, such as in a Timeline, instead of one by one */
	renderGroup?: (items: Item[]) => ReactNode;
	/** Groups the items by day, under "Today", "Yesterday" or the date */
	dayOf?: (item: Item) => DateLike;
	/** More items come after these */
	hasMore?: boolean;
	/** Loads the next items when the end of the feed scrolls into view, or from its button. It may be async, and shows the error if it throws. */
	onLoadMore?: () => unknown;
	/** @default "Load more" */
	loadMoreLabel?: string;
	/** @default "Loading" */
	loadingLabel?: string;
	/** Shown in place of the feed while it has no items and nothing more comes */
	emptyLabel?: ReactNode;
	/** Shown at the end once nothing more comes */
	endLabel?: string;
	/** Shown when `onLoadMore` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type InfiniteFeedFactory = Factory<{
	props: InfiniteFeedProps;
	signature: <Item>(props: InfiniteFeedProps<Item>) => React.JSX.Element;
}>;

const defaultProps = {
	loadMoreLabel: "Load more",
	loadingLabel: "Loading",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<InfiniteFeedProps>;

const idOf = (item: unknown) => (item as { id: string | number }).id;

export const InfiniteFeed = genericFactory<InfiniteFeedFactory>(<Item,>(_props: InfiniteFeedProps<Item>) => {
	"use memo";

	const {
		items,
		itemKey = idOf,
		renderItem,
		renderGroup,
		dayOf,
		hasMore,
		onLoadMore,
		loadMoreLabel,
		loadingLabel,
		emptyLabel,
		endLabel,
		errorMessage,
	} = useProps("InfiniteFeed", defaultProps, _props);

	const [{ locale, timeZone }] = useFormatSettings();
	const [now, setNow] = useState(() => Date.now());
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const { ref: end, entry } = useIntersection();

	useEffect(() => setNow(Date.now()), []);

	const canLoad = Boolean(hasMore && onLoadMore) && !pending;
	const loadMore = () => onLoadMore && run(onLoadMore);
	const atEnd = entry?.isIntersecting ?? false;

	useEffect(() => {
		if (atEnd && canLoad && !failure) loadMore();
	});

	const groups = dayOf
		? groupByDay(items, dayOf, { timeZone }).map((group) => ({
				key: group.day,
				label: formatDayLabel(group.date, { now, locale, timeZone }),
				items: group.items,
			}))
		: [{ key: "all", label: null, items }];

	return (
		<Stack gap="md" aria-busy={pending}>
			{groups.map((group) => (
				<Box key={group.key}>
					{group.label && (
						<Text size="xs" fw={600} c="dimmed" mb="xs">
							{group.label}
						</Text>
					)}
					{renderGroup ? (
						renderGroup(group.items)
					) : (
						<Stack gap="sm">
							{group.items.map((item) => (
								<Box key={itemKey(item)}>{renderItem?.(item)}</Box>
							))}
						</Stack>
					)}
				</Box>
			))}

			<Box ref={end}>
				{pending ? (
					<Group gap="xs" justify="center">
						<Loader size="xs" />
						<Text size="sm" c="dimmed">
							{loadingLabel}
						</Text>
					</Group>
				) : hasMore ? (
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
				) : items.length === 0 && emptyLabel ? (
					<Text size="sm" c="dimmed" ta="center" py="lg">
						{emptyLabel}
					</Text>
				) : (
					endLabel && (
						<Text size="sm" c="dimmed" ta="center">
							{endLabel}
						</Text>
					)
				)}
			</Box>
		</Stack>
	);
});

InfiniteFeed.displayName = "mantine-blocks/InfiniteFeed";
