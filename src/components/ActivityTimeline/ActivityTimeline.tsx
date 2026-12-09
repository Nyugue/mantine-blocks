import {
	ActionIcon,
	Box,
	type Factory,
	factory,
	type MantineColor,
	Popover,
	Text,
	Timeline,
	useProps,
} from "@mantine/core";
import { IconInfoCircle, IconPoint } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { type DateLike, formatNumber } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { type DiffChange, DiffView } from "../DiffView/DiffView";
import { InfiniteFeed, type InfiniteFeedProps } from "../InfiniteFeed/InfiniteFeed";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import type { UserChipUser } from "../UserChip/UserChip";
import classes from "./ActivityTimeline.module.css";

export interface ActivityItem {
	id: string | number;
	at: DateLike;
	/** Who did it, when that's known */
	actor?: UserChipUser;
	/** What the actor did, after their name, such as "moved it from Todo to Done" */
	title: ReactNode;
	/** The bullet, such as the icon of what changed */
	icon?: ReactNode;
	/** Colour of the icon, as a tone or any theme colour, such as a status's from `BlocksProvider` */
	tone?: MantineColor;
	/** A note, shown under the line */
	body?: ReactNode;
	/** Shown in a DiffView, from a button after the title */
	changes?: DiffChange[];
}

export interface ActivityTimelineProps
	extends Pick<
		InfiniteFeedProps<ActivityItem>,
		"hasMore" | "onLoadMore" | "loadMoreLabel" | "loadingLabel" | "endLabel" | "errorMessage"
	> {
	/** Newest first */
	items: ActivityItem[];
	/** Groups the items under "Today", "Yesterday" or the date */
	groupByDay?: boolean;
	/** Draws an item beside its bullet, in place of the actor, the title, the time and the body */
	renderItem?: (item: ActivityItem) => ReactNode;
	/** Accessible name of the button that shows the changes @default (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` */
	showChangesLabel?: (count: number, formatted: string) => string;
}

export type ActivityTimelineFactory = Factory<{
	props: ActivityTimelineProps;
}>;

const defaultProps = {
	showChangesLabel: (count: number, formatted: string) =>
		count === 1 ? "Show the change" : `Show ${formatted} changes`,
} satisfies Partial<ActivityTimelineProps>;

function Changes({ changes, label }: { changes: DiffChange[]; label: string }) {
	return (
		<Popover position="bottom-start" shadow="md" withArrow>
			<Popover.Target>
				<ActionIcon variant="subtle" color="neutral" size="xs" aria-label={label} className={classes.changes}>
					<IconInfoCircle size="1em" aria-hidden />
				</ActionIcon>
			</Popover.Target>
			<Popover.Dropdown>
				<DiffView changes={changes} />
			</Popover.Dropdown>
		</Popover>
	);
}

export const ActivityTimeline = factory<ActivityTimelineFactory>((_props) => {
	"use memo";

	const { items, groupByDay, renderItem, showChangesLabel, ...feed } = useProps(
		"ActivityTimeline",
		defaultProps,
		_props,
	);
	const [{ locale }] = useFormatSettings();

	return (
		<InfiniteFeed
			items={items}
			dayOf={groupByDay ? (item) => item.at : undefined}
			renderGroup={(group) => (
				<Timeline active={-1} lineWidth={1} classNames={{ item: classes.item, itemBullet: classes.bullet }}>
					{group.map((item) => (
						<Timeline.Item
							key={item.id}
							bullet={
								<Box c={item.tone ?? "dimmed"} display="flex">
									{item.icon ?? <IconPoint size="1em" aria-hidden />}
								</Box>
							}
						>
							{renderItem ? (
								renderItem(item)
							) : (
								<>
									<Text size="sm" c="dimmed">
										{item.actor && (
											<>
												<Text span inherit c="var(--mantine-color-text)" fw={500}>
													{item.actor.name}
												</Text>{" "}
											</>
										)}
										{item.title}
										{item.changes && item.changes.length > 0 ? (
											<Changes
												changes={item.changes}
												label={showChangesLabel(item.changes.length, formatNumber(item.changes.length, { locale }))}
											/>
										) : (
											" "
										)}
										· <RelativeTime value={item.at} />
									</Text>
									{item.body && (
										<Text size="sm" className={classes.body}>
											{item.body}
										</Text>
									)}
								</>
							)}
						</Timeline.Item>
					))}
				</Timeline>
			)}
			{...feed}
		/>
	);
});

ActivityTimeline.displayName = "mantine-blocks/ActivityTimeline";
