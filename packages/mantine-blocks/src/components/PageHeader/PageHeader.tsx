import {
	ActionIcon,
	Anchor,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	Menu,
	OverflowList,
	type StylesApiProps,
	Text,
	Title,
	type TitleOrder,
	Tooltip,
	UnstyledButton,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconArrowLeft, IconChevronDown, IconChevronUp, IconDots } from "@tabler/icons-react";
import { Fragment, type ReactNode, use, useId, useState, useTransition } from "react";
import { useRegisterActions, useRegisteredActions } from "../../hooks/useActions";
import { useShortcut } from "../../hooks/useShortcut";
import {
	type Action,
	type ActionForm,
	ActionStoreContext,
	asks,
	confirmProps,
	type LinkAction,
	type RunAction,
} from "../../shared/actions";
import { useMutate } from "../../shared/asyncAction";
import { Count } from "../../shared/Count";
import { linkRoot } from "../../shared/linkRoot";
import { defaultPositionLabel, formatPosition, type PositionLabel } from "../../shared/positionLabel";
import { type Undoable, useUndoable } from "../../shared/undo";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate, type PermissionGateProps } from "../PermissionGate/PermissionGate";
import { ShortcutHint } from "../ShortcutHint/ShortcutHint";
import { currentItem } from "../SidebarNav/SidebarNav";
import { TruncatedText } from "../TruncatedText/TruncatedText";
import classes from "./PageHeader.module.css";

export type PageAction =
	| (Omit<RunAction, "run"> &
			ActionForm &
			Undoable & {
				tone?: Tone;
				/** Asks first, with this consequence, from the button, the command palette or the shortcut */
				confirm?: ReactNode;
				/** Replaces the label in the confirmation's title, such as "Delete customer Odie Brakus" */
				title?: ReactNode;
			})
	| (LinkAction & {
			tone?: Tone;
			confirm?: never;
			title?: never;
			fields?: never;
			schema?: never;
			defaultValues?: never;
	  });

/** A link to a section of the page */
export interface PageTab {
	label: string;
	/** Through the provider's `linkComponent` */
	href: string;
	/** A count shown after the label, such as open issues */
	badge?: number;
}

export type PageHeaderStylesNames =
	| "root"
	| "back"
	| "row"
	| "heading"
	| "title"
	| "actions"
	| "description"
	| "tabs"
	| "tab"
	| "position"
	| "step";

export interface PageHeaderProps extends BoxProps, StylesApiProps<PageHeaderFactory>, ElementProps<"div", "title"> {
	title: ReactNode;
	/** Before the title, "← Customers", a link back to where the page belongs, such as a record's list, `{ label, href }`, through the provider's `linkComponent` */
	back?: Pick<PageTab, "label" | "href">;
	/** Beside the title, such as a `StatusBadge` or a `StatusMenu` */
	status?: ReactNode;
	/** After the title, such as an identifier and dates, or under it in a narrow container */
	description?: ReactNode;
	/** Ghost buttons, or links for those with an `href`, the last one the page's main action. While the page is open, the command palette lists them under the title or their `group`, and their shortcuts work. When they don't fit, the others move into a menu, first ones first; in a narrow container, they go under the title. */
	actions?: PageAction[];
	/** Before the main action, such as the trigger of `ExportDialog` */
	children?: ReactNode;
	/** Under the title, links to the sections of the page, such as a record's overview and activity, each `{ label, href, badge }` */
	tabs?: PageTab[];
	/** The current path, whose tab is marked current, as in `SidebarNav` */
	currentPath?: string;
	/** The record, from 0, among the ones the arrows step through, such as its list's matches */
	recordPosition?: { index: number; total: number };
	/** Adds an arrow to the record before and the `k` key, through the provider's `linkComponent` */
	previousHref?: string;
	/** Adds an arrow to the record after and the `j` key */
	nextHref?: string;
	/** @default 1 */
	order?: TitleOrder;
	/** Accessible name of the menu of actions that don't fit @default "More actions" */
	moreLabel?: string;
	/** Accessible name of the tabs @default "Sections" */
	tabsLabel?: string;
	/** The button of the notification that offers to undo an action with `undo` @default "Undo" */
	undoLabel?: string;
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	/** @default "Previous" */
	previousLabel?: string;
	/** @default "Next" */
	nextLabel?: string;
	/** @default (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` */
	positionLabel?: PositionLabel;
}

export type PageHeaderFactory = Factory<{
	props: PageHeaderProps;
	ref: HTMLDivElement;
	stylesNames: PageHeaderStylesNames;
}>;

const defaultProps = {
	order: 1,
	moreLabel: "More actions",
	tabsLabel: "Sections",
	undoLabel: "Undo",
	errorMessage: "That didn't work. Try again.",
	previousLabel: "Previous",
	nextLabel: "Next",
	positionLabel: defaultPositionLabel,
} satisfies Partial<PageHeaderProps>;

const noActions: PageAction[] = [];

export const PageHeader = factory<PageHeaderFactory>((_props) => {
	"use memo";

	const props = useProps("PageHeader", defaultProps, _props);
	const {
		title,
		back,
		status,
		description,
		actions: pageActions = noActions,
		children,
		tabs,
		currentPath,
		recordPosition,
		previousHref,
		nextHref,
		order,
		moreLabel,
		tabsLabel,
		undoLabel,
		errorMessage,
		previousLabel,
		nextLabel,
		positionLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<PageHeaderFactory>({
		name: "PageHeader",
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

	const [started, setStarted] = useState<string | null>(null);
	const [failure, setFailure] = useState<ReactNode>(null);
	const [confirming, setConfirming] = useState<PageAction | null>(null);
	const [confirmOpened, setConfirmOpened] = useState(false);
	const [pending, startTransition] = useTransition();

	const previousId = useId();
	const nextId = useId();

	const { linkComponent: Link } = useBlocksSettings();
	const [{ locale }] = useFormatSettings();
	const store = use(ActionStoreContext);
	const registry = useRegisteredActions();
	const undoable = useUndoable({ undoLabel, errorMessage });
	const mutate = useMutate();

	const actions = pageActions.map(undoable);
	const currentTab = tabs && currentItem([{ items: tabs }], currentPath);
	const titleGroup = typeof title === "string" ? title : undefined;
	const stepping = previousHref !== undefined || nextHref !== undefined;

	const attempt = async ({ run }: PageAction) => {
		setFailure(null);

		if (!run) {
			return;
		}

		try {
			await mutate(() => run({}));
		} catch (error) {
			setFailure(error instanceof Error ? error.message : errorMessage);
		}
	};

	const confirm = (action: PageAction) => {
		setFailure(null);
		setConfirming(action);
		setConfirmOpened(true);
	};

	const registered = actions.map((action): Action => {
		const group = action.group ?? titleGroup;

		return action.href === undefined
			? { ...action, group, run: () => (asks(action) ? confirm(action) : attempt(action)) }
			: { ...action, group };
	});

	useRegisterActions(registered);
	// The keys follow the arrow's link, so the app's router handles them as a click
	useShortcut(previousHref === undefined ? null : "k", () => document.getElementById(previousId)?.click(), {
		description: previousLabel,
		group: titleGroup,
	});
	useShortcut(nextHref === undefined ? null : "j", () => document.getElementById(nextId)?.click(), {
		description: nextLabel,
		group: titleGroup,
	});

	const running = (action: PageAction) => registry.running.has(action.id) || (pending && started === action.id);

	const trigger = (action: PageAction) => {
		if (asks(action)) {
			return confirm(action);
		}

		if (store) {
			return void store.run(action.id);
		}

		setStarted(action.id);
		startTransition(() => attempt(action));
	};

	const link = (action: PageAction) => {
		const renderRoot = linkRoot(Link, action);

		return renderRoot ? { onClick: undefined, renderRoot } : {};
	};

	const gated = (action: PageAction, control: PermissionGateProps["children"]) =>
		action.disabledReason ? <PermissionGate disabledReason={action.disabledReason}>{control}</PermissionGate> : control;

	const button = (action: PageAction) =>
		gated(
			action,
			<Button
				variant="subtle"
				color={action.tone}
				leftSection={action.icon}
				loading={running(action)}
				onClick={() => trigger(action)}
				{...link(action)}
			>
				{action.label}
			</Button>,
		);

	const menu = (hidden: PageAction[]) => (
		<Box>
			<Menu position="bottom-end">
				<Menu.Target>
					<ActionIcon aria-label={moreLabel}>
						<IconDots size="1em" aria-hidden />
					</ActionIcon>
				</Menu.Target>
				<Menu.Dropdown>
					{hidden.map((action) => (
						<Fragment key={action.id}>
							{gated(
								action,
								<Menu.Item
									color={action.tone}
									leftSection={action.icon}
									rightSection={running(action) ? <Loader size="xs" /> : undefined}
									onClick={() => trigger(action)}
									{...link(action)}
								>
									{action.label}
								</Menu.Item>,
							)}
						</Fragment>
					))}
				</Menu.Dropdown>
			</Menu>
		</Box>
	);

	const arrow = (id: string, label: string, keys: "j" | "k", href: string | undefined, icon: ReactNode) => (
		<Tooltip
			label={
				<Group gap="xs" wrap="nowrap">
					{label}
					<ShortcutHint keys={keys} />
				</Group>
			}
			withArrow
		>
			<ActionIcon
				id={id}
				aria-label={label}
				aria-disabled={href === undefined || undefined}
				data-disabled={href === undefined || undefined}
				renderRoot={href === undefined ? undefined : linkRoot(Link, { href })}
				{...getStyles("step")}
			>
				{icon}
			</ActionIcon>
		</Tooltip>
	);

	const main = actions.at(-1);
	const secondary = actions.slice(0, -1);

	return (
		<Box {...getStyles("root")} {...others}>
			<div {...getStyles("row")}>
				<div {...getStyles("heading")}>
					<div className={classes.titleLine}>
						<div className={classes.path}>
							{back && (
								<Anchor c="dimmed" data-report-hidden renderRoot={linkRoot(Link, back)} {...getStyles("back")}>
									<IconArrowLeft size="1em" aria-hidden />
									<TruncatedText value={back.label} />
									<span className={classes.backFloor} aria-hidden>
										{back.label.slice(0, 10)}
									</span>
								</Anchor>
							)}
							<Title order={order} lineClamp={1} {...getStyles("title")}>
								{title}
							</Title>
						</div>
						{status}
					</div>
					{description && (
						<Text size="sm" c="dimmed" component="div" truncate {...getStyles("description")}>
							{description}
						</Text>
					)}
				</div>

				{(main || children || stepping || recordPosition) && (
					<Group gap="xs" wrap="nowrap" {...getStyles("actions")}>
						<OverflowList<PageAction>
							data={secondary}
							gap="xs"
							collapseFrom="start"
							getItemKey={(action) => action.id}
							renderItem={(action) => <div>{button(action)}</div>}
							renderOverflow={menu}
							className={classes.overflow}
						/>
						{children}
						{main && button(main)}
						{(recordPosition || stepping) && (
							<Group gap="xs" wrap="nowrap">
								{recordPosition && (
									<Text size="xs" c="dimmed" {...getStyles("position", { style: { whiteSpace: "nowrap" } })}>
										{formatPosition(recordPosition, positionLabel, locale)}
									</Text>
								)}
								{stepping && (
									<Group gap={0} wrap="nowrap">
										{arrow(previousId, previousLabel, "k", previousHref, <IconChevronUp size="1em" aria-hidden />)}
										{arrow(nextId, nextLabel, "j", nextHref, <IconChevronDown size="1em" aria-hidden />)}
									</Group>
								)}
							</Group>
						)}
					</Group>
				)}
			</div>

			{tabs && tabs.length > 0 && (
				<Box component="nav" aria-label={tabsLabel} {...getStyles("tabs")}>
					{tabs.map((tab) => (
						<UnstyledButton
							key={tab.href}
							renderRoot={linkRoot(Link, tab)}
							aria-current={tab === currentTab ? "page" : undefined}
							{...getStyles("tab")}
						>
							{tab.label}
							{tab.badge !== undefined && <Count value={tab.badge} />}
						</UnstyledButton>
					))}
				</Box>
			)}

			{failure && (
				<Text size="sm" c="danger" role="alert">
					{failure}
				</Text>
			)}

			{confirming && (
				<ConfirmAction
					key={confirming.id}
					opened={confirmOpened}
					{...confirmProps(confirming)}
					onClose={() => setConfirmOpened(false)}
					errorMessage={errorMessage}
				/>
			)}
		</Box>
	);
});

PageHeader.classes = classes;
PageHeader.displayName = "mantine-blocks/PageHeader";
