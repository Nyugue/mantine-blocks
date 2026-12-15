import {
	ActionIcon,
	Box,
	type BoxProps,
	type Factory,
	factory,
	type MantineColor,
	Popover,
	type StylesApiProps,
	Text,
	Timeline,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconInfoCircle, IconPoint } from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";
import type { FieldDefinition } from "../../core/filters";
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

export type ActivityTimelineStylesNames = "root" | "list" | "item" | "bullet" | "title" | "actor" | "changes" | "body";

export interface ActivityTimelineProps
	extends Pick<
			InfiniteFeedProps<ActivityItem>,
			"hasMore" | "onLoadMore" | "loadMoreLabel" | "loadingLabel" | "endLabel" | "errorMessage"
		>,
		BoxProps,
		StylesApiProps<ActivityTimelineFactory> {
	/** Newest first */
	items: ActivityItem[];
	/** The fields that name the items' `changes` and show their values */
	fields?: FieldDefinition[];
	/** Groups the items under "Today", "Yesterday" or the date */
	groupByDay?: boolean;
	/** Draws an item beside its bullet, in place of the actor, the title, the time and the body */
	renderItem?: (item: ActivityItem) => ReactNode;
	/** Accessible name of the button that shows the changes @default (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` */
	showChangesLabel?: (count: number, formatted: string) => string;
}

export type ActivityTimelineFactory = Factory<{
	props: ActivityTimelineProps;
	stylesNames: ActivityTimelineStylesNames;
}>;

const defaultProps = {
	showChangesLabel: (count: number, formatted: string) =>
		count === 1 ? "Show the change" : `Show ${formatted} changes`,
} satisfies Partial<ActivityTimelineProps>;

function Changes({
	changes,
	fields,
	label,
	...button
}: {
	changes: DiffChange[];
	fields?: FieldDefinition[];
	label: string;
	className: string;
	style: CSSProperties;
}) {
	return (
		<Popover position="bottom-start" shadow="md" withArrow>
			<Popover.Target>
				<ActionIcon variant="subtle" color="neutral" size="xs" aria-label={label} {...button}>
					<IconInfoCircle size="1em" aria-hidden />
				</ActionIcon>
			</Popover.Target>
			<Popover.Dropdown>
				<DiffView changes={changes} fields={fields} />
			</Popover.Dropdown>
		</Popover>
	);
}

export const ActivityTimeline = factory<ActivityTimelineFactory>((_props) => {
	"use memo";

	const props = useProps("ActivityTimeline", defaultProps, _props);
	const {
		items,
		fields,
		groupByDay,
		renderItem,
		showChangesLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...feed
	} = props;
	const getStyles = useStyles<ActivityTimelineFactory>({
		name: "ActivityTimeline",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [{ locale }] = useFormatSettings();

	return (
		<InfiniteFeed
			items={items}
			dayOf={groupByDay ? (item) => item.at : undefined}
			renderGroup={(group) => (
				<Timeline
					active={-1}
					lineWidth={1}
					classNames={{ itemBullet: getStyles("bullet").className }}
					styles={{ itemBullet: getStyles("bullet").style }}
					{...getStyles("list")}
				>
					{group.map((item) => (
						<Timeline.Item
							key={item.id}
							bullet={
								<Box c={item.tone ?? "dimmed"} display="flex">
									{item.icon ?? <IconPoint size="1em" aria-hidden />}
								</Box>
							}
							{...getStyles("item")}
						>
							{renderItem ? (
								renderItem(item)
							) : (
								<>
									<Text size="sm" c="dimmed" {...getStyles("title")}>
										{item.actor && (
											<>
												<Text span inherit c="var(--mantine-color-text)" fw={500} {...getStyles("actor")}>
													{item.actor.name}
												</Text>{" "}
											</>
										)}
										{item.title}
										{item.changes && item.changes.length > 0 ? (
											<Changes
												changes={item.changes}
												fields={fields}
												label={showChangesLabel(item.changes.length, formatNumber(item.changes.length, { locale }))}
												{...getStyles("changes")}
											/>
										) : (
											" "
										)}
										· <RelativeTime value={item.at} />
									</Text>
									{item.body && (
										<Text size="sm" {...getStyles("body")}>
											{item.body}
										</Text>
									)}
								</>
							)}
						</Timeline.Item>
					))}
				</Timeline>
			)}
			{...getStyles("root")}
			{...feed}
		/>
	);
});

ActivityTimeline.classes = classes;
ActivityTimeline.displayName = "mantine-blocks/ActivityTimeline";
