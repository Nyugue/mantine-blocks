import {
	Box,
	type BoxProps,
	Button,
	Collapse,
	DataList,
	type Factory,
	factory,
	type GetStylesApi,
	type MantineColor,
	type StylesApiProps,
	Text,
	Timeline,
	useProps,
	useStyles,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconPoint } from "@tabler/icons-react";
import { type CSSProperties, type ReactNode, useId } from "react";
import type { FieldDefinition } from "../../core/filters";
import { type DateLike, emptyValue, formatNumber } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { type DiffChange, plainText, useChangeRows } from "../DiffView/DiffView";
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
	/** Each as its field, the value before struck through, then the value after: one follows the title, and more are listed under it from a button after it */
	changes?: DiffChange[];
}

export type ActivityTimelineStylesNames =
	| "root"
	| "list"
	| "item"
	| "bullet"
	| "title"
	| "actor"
	| "changes"
	| "changeList"
	| "body";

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
	/** The button that shows an item's changes, when it has more than one @default (count, formatted) => `Show ${formatted} changes` */
	showChangesLabel?: (count: number, formatted: string) => string;
	/** The button that hides them again @default () => "Hide the changes" */
	hideChangesLabel?: (count: number, formatted: string) => string;
}

export type ActivityTimelineFactory = Factory<{
	props: ActivityTimelineProps;
	stylesNames: ActivityTimelineStylesNames;
}>;

const defaultProps = {
	showChangesLabel: (_count: number, formatted: string) => `Show ${formatted} changes`,
	hideChangesLabel: () => "Hide the changes",
} satisfies Partial<ActivityTimelineProps>;

function ChangeValue({ value, render }: { value: unknown; render?: (value: unknown) => ReactNode }) {
	if (value == null || value === "") {
		return emptyValue;
	}

	return render ? render(value) : plainText(value);
}

type ChangeRow = ReturnType<typeof useChangeRows>[number];

function Change({ row }: { row: ChangeRow }) {
	return (
		<>
			{row.before != null && row.before !== "" && (
				<>
					<Box component="s" c="dimmed" opacity={0.7}>
						<ChangeValue value={row.before} render={row.render} />
					</Box>{" "}
					→{" "}
				</>
			)}
			<ChangeValue value={row.after} render={row.render} />
		</>
	);
}

function ChangeList({ rows, ...others }: { rows: ChangeRow[]; id: string; className: string; style: CSSProperties }) {
	return (
		<DataList gap="xs" {...others}>
			{rows.map((row) => (
				<DataList.Item key={row.field}>
					<DataList.ItemLabel c="dimmed">{row.label}</DataList.ItemLabel>
					<DataList.ItemValue miw={0} style={{ overflowWrap: "anywhere" }}>
						<Change row={row} />
					</DataList.ItemValue>
				</DataList.Item>
			))}
		</DataList>
	);
}

interface EntryProps {
	item: ActivityItem;
	fields?: FieldDefinition[];
	showChangesLabel: NonNullable<ActivityTimelineProps["showChangesLabel"]>;
	hideChangesLabel: NonNullable<ActivityTimelineProps["hideChangesLabel"]>;
	getStyles: GetStylesApi<ActivityTimelineFactory>;
}

function Entry({ item, fields, showChangesLabel, hideChangesLabel, getStyles }: EntryProps) {
	const [opened, { toggle }] = useDisclosure(false);

	const listId = useId();

	const [{ locale }] = useFormatSettings();
	const rows = useChangeRows(item.changes ?? [], fields);

	const count = rows.length;
	const formatted = formatNumber(count, { locale });
	const [onlyChange] = count === 1 ? rows : [];

	return (
		<>
			<Text component="div" c="dimmed" {...getStyles("title")}>
				{item.actor && (
					<>
						<Text span inherit c="var(--mantine-color-text)" fw={500} {...getStyles("actor")}>
							{item.actor.name}
						</Text>{" "}
					</>
				)}
				{item.title}
				{onlyChange && (
					<>
						{" · "}
						{onlyChange.label}{" "}
						<Text span inherit c="var(--mantine-color-text)">
							<Change row={onlyChange} />
						</Text>
					</>
				)}
				{" · "}
				<RelativeTime value={item.at} />
				{count > 1 && (
					<Button
						variant="subtle"
						color="neutral"
						size="compact"
						aria-expanded={opened}
						aria-controls={listId}
						rightSection={<IconChevronDown size="1em" aria-hidden style={{ rotate: opened ? "180deg" : undefined }} />}
						onClick={toggle}
						{...getStyles("changes")}
					>
						{opened ? hideChangesLabel(count, formatted) : showChangesLabel(count, formatted)}
					</Button>
				)}
			</Text>
			{count > 1 && (
				<Collapse expanded={opened}>
					<ChangeList id={listId} rows={rows} {...getStyles("changeList")} />
				</Collapse>
			)}
			{item.body && <Text {...getStyles("body")}>{item.body}</Text>}
		</>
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
		hideChangesLabel,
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
								<Entry
									item={item}
									fields={fields}
									showChangesLabel={showChangesLabel}
									hideChangesLabel={hideChangesLabel}
									getStyles={getStyles}
								/>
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
