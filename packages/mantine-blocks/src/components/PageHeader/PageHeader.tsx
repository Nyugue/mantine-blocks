import {
	ActionIcon,
	Anchor,
	Box,
	type BoxProps,
	Breadcrumbs,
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
	UnstyledButton,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconDots } from "@tabler/icons-react";
import { Fragment, type ReactNode, use, useState, useTransition } from "react";
import { useActions, useRegisteredActions } from "../../hooks/useActions";
import {
	type Action,
	type ActionForm,
	ActionStoreContext,
	asks,
	confirmProps,
	type LinkAction,
	type RunAction,
} from "../../shared/actions";
import { Count } from "../../shared/Count";
import { linkRoot } from "../../shared/linkRoot";
import { type Undoable, useUndoable } from "../../shared/undo";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate, type PermissionGateProps } from "../PermissionGate/PermissionGate";
import { currentItem } from "../SidebarNav/SidebarNav";
import classes from "./PageHeader.module.css";

export type PageAction =
	| (Omit<RunAction, "run"> &
			ActionForm &
			Undoable & {
				tone?: Tone;
				/** Asks first, with this consequence, from the button, the command palette or the shortcut */
				confirm?: ReactNode;
			})
	| (LinkAction & { tone?: Tone; confirm?: never; fields?: never; schema?: never; defaultValues?: never });

export interface PageBreadcrumb {
	label: ReactNode;
	/** Through the provider's `linkComponent`. Without it, the crumb is the current page. */
	href?: string;
}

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
	| "breadcrumbs"
	| "row"
	| "heading"
	| "title"
	| "actions"
	| "description"
	| "tabs"
	| "tab";

export interface PageHeaderProps extends BoxProps, StylesApiProps<PageHeaderFactory>, ElementProps<"div", "title"> {
	title: ReactNode;
	/** Above the title, usually ending with the current page */
	breadcrumbs?: PageBreadcrumb[];
	/** Beside the title, such as a `StatusBadge` or a `StatusMenu` */
	status?: ReactNode;
	/** Under the title, such as an identifier and dates */
	description?: ReactNode;
	/** Buttons, or links for those with an `href`, the last one filled as the page's main action. While the page is open, the command palette lists them under the title or their `group`, and their shortcuts work. When they don't fit, the others move into a menu, first ones first; in a narrow container, they go under the title. */
	actions?: PageAction[];
	/** Before the main action, such as the trigger of `ExportDialog` */
	children?: ReactNode;
	/** Under the title, links to the sections of the page, such as a record's overview and activity, each `{ label, href, badge }` */
	tabs?: PageTab[];
	/** The current path, whose tab is marked current, as in `SidebarNav` */
	currentPath?: string;
	/** @default 2 */
	order?: TitleOrder;
	/** @default "Breadcrumbs" */
	breadcrumbsLabel?: string;
	/** Accessible name of the menu of actions that don't fit @default "More actions" */
	moreLabel?: string;
	/** Accessible name of the tabs @default "Sections" */
	tabsLabel?: string;
	/** The button of the notification that offers to undo an action with `undo` @default "Undo" */
	undoLabel?: string;
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PageHeaderFactory = Factory<{
	props: PageHeaderProps;
	ref: HTMLDivElement;
	stylesNames: PageHeaderStylesNames;
}>;

const defaultProps = {
	order: 2,
	breadcrumbsLabel: "Breadcrumbs",
	moreLabel: "More actions",
	tabsLabel: "Sections",
	undoLabel: "Undo",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PageHeaderProps>;

const noActions: PageAction[] = [];

export const PageHeader = factory<PageHeaderFactory>((_props) => {
	"use memo";

	const props = useProps("PageHeader", defaultProps, _props);
	const {
		title,
		breadcrumbs,
		status,
		description,
		actions: pageActions = noActions,
		children,
		tabs,
		currentPath,
		order,
		breadcrumbsLabel,
		moreLabel,
		tabsLabel,
		undoLabel,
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

	const { linkComponent: Link } = useBlocksSettings();
	const store = use(ActionStoreContext);
	const registry = useRegisteredActions();
	const undoable = useUndoable({ undoLabel, errorMessage });

	const actions = pageActions.map(undoable);
	const currentTab = tabs && currentItem([{ items: tabs }], currentPath);

	const attempt = async ({ run }: PageAction) => {
		setFailure(null);

		if (!run) {
			return;
		}

		try {
			await run({});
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
		const group = action.group ?? (typeof title === "string" ? title : undefined);

		return action.href === undefined
			? { ...action, group, run: () => (asks(action) ? confirm(action) : attempt(action)) }
			: { ...action, group };
	});

	useActions(registered);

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

	const button = (action: PageAction, main: boolean) => {
		const secondary = action.tone ? "light" : "default";

		return gated(
			action,
			<Button
				variant={main ? undefined : secondary}
				color={action.tone}
				leftSection={action.icon}
				loading={running(action)}
				onClick={() => trigger(action)}
				{...link(action)}
			>
				{action.label}
			</Button>,
		);
	};

	const menu = (hidden: PageAction[]) => (
		<Box>
			<Menu position="bottom-end">
				<Menu.Target>
					<ActionIcon variant="default" size="input-sm" aria-label={moreLabel}>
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

	const main = actions.at(-1);
	const secondary = actions.slice(0, -1);

	return (
		<Box {...getStyles("root")} {...others}>
			{breadcrumbs && breadcrumbs.length > 0 && (
				<Box {...getStyles("breadcrumbs")}>
					<Breadcrumbs separatorMargin={6} aria-label={breadcrumbsLabel}>
						{breadcrumbs.map((crumb) =>
							crumb.href === undefined ? (
								<Text key="page" size="sm" c="dimmed" aria-current="page">
									{crumb.label}
								</Text>
							) : (
								<Anchor key={crumb.href} size="sm" c="dimmed" renderRoot={linkRoot(Link, crumb)}>
									{crumb.label}
								</Anchor>
							),
						)}
					</Breadcrumbs>
				</Box>
			)}

			<div {...getStyles("row")}>
				<Group gap="sm" wrap="nowrap" {...getStyles("heading")}>
					<Title order={order} lineClamp={1} {...getStyles("title")}>
						{title}
					</Title>
					{status}
				</Group>

				{(main || children) && (
					<Group gap="xs" wrap="nowrap" {...getStyles("actions")}>
						<OverflowList<PageAction>
							data={secondary}
							gap="xs"
							collapseFrom="start"
							getItemKey={(action) => action.id}
							renderItem={(action) => <div>{button(action, false)}</div>}
							renderOverflow={menu}
							className={classes.overflow}
						/>
						{children}
						{main && button(main, true)}
					</Group>
				)}

				{description && (
					<Text size="sm" c="dimmed" component="div" {...getStyles("description")}>
						{description}
					</Text>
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
