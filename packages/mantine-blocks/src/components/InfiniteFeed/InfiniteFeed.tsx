import {
	Box,
	type BoxProps,
	Button,
	type Factory,
	Group,
	genericFactory,
	Loader,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { useIntersection } from "@mantine/hooks";
import { type ReactNode, useEffect } from "react";
import { type DateLike, formatDayLabel, groupByDay } from "../../core/format";
import { useNow } from "../../hooks/useNow";
import { useAsyncAction } from "../../shared/asyncAction";
import { useFormatSettings } from "../../theme/BlocksProvider";

export type InfiniteFeedStylesNames = "root" | "group" | "label" | "list" | "item" | "footer";

export interface InfiniteFeedProps<Item = unknown> extends BoxProps, StylesApiProps<InfiniteFeedFactory> {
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
	stylesNames: InfiniteFeedStylesNames;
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

	const props = useProps("InfiniteFeed", defaultProps, _props);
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
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<InfiniteFeedFactory>({
		name: "InfiniteFeed",
		classes: {},
		props: props as unknown as InfiniteFeedProps,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [{ locale, timeZone }] = useFormatSettings();
	const now = useNow() ?? undefined;
	const { ref: end, entry } = useIntersection();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const canLoad = Boolean(hasMore && onLoadMore) && !pending;
	const loadMore = () => onLoadMore && run(onLoadMore);
	const atEnd = entry?.isIntersecting ?? false;

	useEffect(() => {
		if (atEnd && canLoad && !failure) {
			loadMore();
		}
	});

	const groups = dayOf
		? groupByDay(items, dayOf, { timeZone }).map((group) => ({
				key: group.day,
				label: formatDayLabel(group.date, { now, locale, timeZone }),
				items: group.items,
			}))
		: [{ key: "all", label: null, items }];

	const footer = () => {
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

		if (hasMore) {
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

		if (items.length === 0 && emptyLabel) {
			return (
				<Text size="sm" c="dimmed" ta="center" py="lg">
					{emptyLabel}
				</Text>
			);
		}

		return (
			endLabel && (
				<Text size="sm" c="dimmed" ta="center">
					{endLabel}
				</Text>
			)
		);
	};

	return (
		<Stack gap="md" aria-busy={pending} {...getStyles("root")} {...others}>
			{groups.map((group) => (
				<Box key={group.key} {...getStyles("group")}>
					{group.label && (
						<Text size="xs" fw={600} c="dimmed" mb="xs" {...getStyles("label")}>
							{group.label}
						</Text>
					)}
					{renderGroup ? (
						renderGroup(group.items)
					) : (
						<Stack gap="sm" {...getStyles("list")}>
							{group.items.map((item) => (
								<Box key={itemKey(item)} {...getStyles("item")}>
									{renderItem?.(item)}
								</Box>
							))}
						</Stack>
					)}
				</Box>
			))}

			<Box ref={end} {...getStyles("footer")}>
				{footer()}
			</Box>
		</Stack>
	);
});

InfiniteFeed.displayName = "mantine-blocks/InfiniteFeed";
