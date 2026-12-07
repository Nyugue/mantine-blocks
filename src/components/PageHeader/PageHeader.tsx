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
	type LinkAction,
	type RunAction,
} from "../../shared/actions";
import { linkRoot } from "../../shared/linkRoot";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate, type PermissionGateProps } from "../PermissionGate/PermissionGate";
import classes from "./PageHeader.module.css";

export type PageAction =
	| (Omit<RunAction, "run"> &
			ActionForm & {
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

export type PageHeaderStylesNames = "root" | "breadcrumbs" | "row" | "heading" | "title" | "actions" | "description";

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
	/** @default 2 */
	order?: TitleOrder;
	/** @default "Breadcrumbs" */
	breadcrumbsLabel?: string;
	/** Accessible name of the menu of actions that don't fit @default "More actions" */
	moreLabel?: string;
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
		actions = noActions,
		children,
		order,
		breadcrumbsLabel,
		moreLabel,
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

	const { linkComponent: Link } = useBlocksSettings();
	const store = use(ActionStoreContext);
	const registry = useRegisteredActions();
	const [pending, startTransition] = useTransition();
	const [started, setStarted] = useState<string | null>(null);
	const [failure, setFailure] = useState<ReactNode>(null);
	const [confirming, setConfirming] = useState<PageAction | null>(null);
	const [confirmOpened, setConfirmOpened] = useState(false);

	const attempt = async ({ run }: PageAction) => {
		setFailure(null);

		if (!run) return;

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
		if (asks(action)) return confirm(action);
		if (store) return void store.run(action.id);

		setStarted(action.id);
		startTransition(() => attempt(action));
	};

	const link = (action: PageAction) => {
		const renderRoot = linkRoot(Link, action);

		return renderRoot ? { onClick: undefined, renderRoot } : {};
	};

	const gated = (action: PageAction, control: PermissionGateProps["children"]) =>
		action.disabledReason ? <PermissionGate disabledReason={action.disabledReason}>{control}</PermissionGate> : control;

	const button = (action: PageAction, main: boolean) =>
		gated(
			action,
			<Button
				variant={main ? undefined : action.tone ? "light" : "default"}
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
				<Box component="nav" aria-label={breadcrumbsLabel} {...getStyles("breadcrumbs")}>
					<Breadcrumbs separatorMargin={6}>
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

			{failure && (
				<Text size="sm" c="danger" role="alert">
					{failure}
				</Text>
			)}

			{confirming && (
				<ConfirmAction
					key={confirming.id}
					opened={confirmOpened}
					onClose={() => setConfirmOpened(false)}
					label={confirming.label}
					consequence={confirming.confirm}
					fields={confirming.fields}
					schema={confirming.schema}
					defaultValues={confirming.defaultValues}
					tone={confirming.tone}
					errorMessage={errorMessage}
					onConfirm={async ({ values }) => {
						await confirming.run?.(values);
					}}
				/>
			)}
		</Box>
	);
});

PageHeader.classes = classes;
PageHeader.displayName = "mantine-blocks/PageHeader";
