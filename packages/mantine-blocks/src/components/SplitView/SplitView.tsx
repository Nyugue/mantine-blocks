import {
	type BoxProps,
	Button,
	type ElementProps,
	EmptyState,
	type Factory,
	genericFactory,
	Paper,
	type PaperProps,
	rem,
	type StylesApiProps,
	UnstyledButton,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconArrowLeft } from "@tabler/icons-react";
import { type ReactNode, useRef } from "react";
import { useShortcutScope } from "../../hooks/useShortcut";
import { Panel } from "../Panel/Panel";
import classes from "./SplitView.module.css";

export type SplitViewStylesNames = "root" | "list" | "item" | "detail" | "back";

export type SplitViewValue = string | number | null;

export interface SplitViewProps<Item = unknown>
	extends BoxProps,
		Pick<PaperProps, "radius" | "shadow">,
		StylesApiProps<SplitViewFactory>,
		ElementProps<"div", "title" | "children" | "onChange" | "defaultValue"> {
	items: Item[];
	/** @default (item) => item.id */
	itemKey?: (item: Item) => string | number;
	/** The key of the selected item, `null` for none */
	value?: SplitViewValue;
	defaultValue?: SplitViewValue;
	onChange?: (value: SplitViewValue) => void;
	/** An item in the list, such as a `ListRow` */
	renderItem: (item: Item, state: { selected: boolean }) => ReactNode;
	/** The selected item's details */
	children: (item: Item) => ReactNode;
	/** Heads the list, a level 2 heading */
	title?: ReactNode;
	/** Buttons or menus at the end of the list's header */
	actions?: ReactNode;
	/** In place of the items while there are none */
	emptyList?: ReactNode;
	/** In place of the details while nothing is selected, centred when it's text */
	emptyDetail?: ReactNode;
	/** @default 320 */
	listWidth?: number | string;
	/** @default true */
	withBorder?: boolean;
	/** Returns to the list in a narrow container, where the details replace it @default "Back" */
	backLabel?: string;
	/** Describes the J and Down keys in the shortcuts dialog @default "Next item" */
	nextLabel?: string;
	/** Describes the K and Up keys @default "Previous item" */
	previousLabel?: string;
	/** Heads these shortcuts in the shortcuts dialog @default "List" */
	shortcutsGroup?: string;
}

export type SplitViewFactory = Factory<{
	props: SplitViewProps;
	ref: HTMLDivElement;
	stylesNames: SplitViewStylesNames;
	signature: <Item>(props: SplitViewProps<Item>) => React.JSX.Element;
}>;

const defaultProps = {
	listWidth: 320,
	withBorder: true,
	backLabel: "Back",
	nextLabel: "Next item",
	previousLabel: "Previous item",
	shortcutsGroup: "List",
} satisfies Partial<SplitViewProps>;

const idOf = (item: unknown) => (item as { id: string | number }).id;

export const SplitView = genericFactory<SplitViewFactory>(<Item,>(_props: SplitViewProps<Item>) => {
	"use memo";

	const props = useProps("SplitView", defaultProps, _props as SplitViewProps);
	const {
		items,
		itemKey = idOf,
		value,
		defaultValue,
		onChange,
		renderItem,
		children,
		title,
		actions,
		emptyList,
		emptyDetail,
		listWidth,
		backLabel,
		nextLabel,
		previousLabel,
		shortcutsGroup,
		onKeyDown,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SplitViewFactory>({
		name: "SplitView",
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

	const [selectedKey, select] = useUncontrolled<SplitViewValue>({ value, defaultValue, finalValue: null, onChange });

	const list = useRef<HTMLDivElement>(null);

	const index = items.findIndex((item) => String(itemKey(item)) === String(selectedKey));
	const selected = selectedKey === null ? undefined : items[index];

	const move = (step: number) => {
		const target = Math.min(Math.max(index + step, 0), items.length - 1);
		const item = items[target];

		if (item === undefined || target === index) {
			return;
		}

		select(itemKey(item));
		list.current?.querySelectorAll<HTMLElement>("[data-split-item]")[target]?.focus();
	};

	const handleKeys = useShortcutScope(
		[
			{ keys: ["J", "ArrowDown"], description: nextLabel, handler: () => move(1) },
			{ keys: ["K", "ArrowUp"], description: previousLabel, handler: () => move(-1) },
		],
		{ group: shortcutsGroup },
	);

	const detail = () => {
		if (selected !== undefined) {
			return children(selected as Item);
		}

		if (typeof emptyDetail === "string") {
			return <EmptyState size="sm" m="auto" description={emptyDetail} />;
		}

		return emptyDetail;
	};

	return (
		<Paper
			{...getStyles("root", { style: { "--split-list-width": rem(listWidth) } })}
			data-selected={selected !== undefined || undefined}
			{...others}
			onKeyDown={(event) => {
				onKeyDown?.(event);
				handleKeys(event);
			}}
		>
			<Panel scrollable withBorder={false} title={title} actions={actions} {...getStyles("list")}>
				<div ref={list}>
					{items.length === 0
						? emptyList
						: items.map((item) => {
								const key = itemKey(item);
								const isSelected = item === selected;

								return (
									<UnstyledButton
										key={key}
										data-split-item
										aria-current={isSelected || undefined}
										onClick={() => select(key)}
										{...getStyles("item")}
									>
										{renderItem(item as Item, { selected: isSelected })}
									</UnstyledButton>
								);
							})}
				</div>
			</Panel>

			<div {...getStyles("detail")}>
				<div {...getStyles("back")}>
					<Button
						variant="subtle"
						size="compact-sm"
						leftSection={<IconArrowLeft size="1em" aria-hidden />}
						onClick={() => select(null)}
					>
						{backLabel}
					</Button>
				</div>
				{detail()}
			</div>
		</Paper>
	);
});

SplitView.classes = classes;
SplitView.displayName = "mantine-blocks/SplitView";
