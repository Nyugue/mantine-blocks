import {
	type Factory,
	Group,
	genericFactory,
	Loader,
	Menu,
	type MenuProps,
	type MenuStylesNames,
	type StylesApiProps,
	Text,
	UnstyledButton,
	useProps,
	useResolvedStylesApi,
	useStyles,
} from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import { useAsyncAction } from "../../shared/asyncAction";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate } from "../PermissionGate/PermissionGate";
import { StatusBadge } from "../StatusBadge/StatusBadge";

export interface StatusMenuOption<Status extends string | number = string> {
	value: Status;
	label: string;
	/** Names the move to it in the menu, such as "Approve", in place of its badge, and titles its confirmation */
	action?: string;
	/** Before the `action` */
	icon?: ReactNode;
	/** Asks for confirmation before moving to it, saying what moving does */
	consequence?: ReactNode;
	/** Asks for a reason before moving to it, which `onChange` receives */
	reason?: "optional" | "required";
	/** Colour of the confirmation's button */
	tone?: Tone;
}

export type StatusMenuStylesNames = MenuStylesNames | "trigger" | "icon";

export interface StatusMenuProps<Status extends string | number = string>
	extends Omit<
			MenuProps,
			| "children"
			| "onChange"
			| "opened"
			| "defaultOpened"
			| "classNames"
			| "styles"
			| "vars"
			| "unstyled"
			| "attributes"
		>,
		Omit<StylesApiProps<StatusMenuFactory>, "variant"> {
	/** Group of statuses in `BlocksProvider`'s `statuses`, which colour the badges */
	namespace: string;
	value: Status;
	/** Every status, in order, with its label */
	options: StatusMenuOption<Status>[];
	/** The statuses each one can move to. A status it leaves out can't move. @default any status to any other */
	moves?: Partial<Record<Status, Status[]>>;
	/** Runs on a move. The menu stays open while it runs, and shows the error if it throws. */
	onChange: (status: Status, details: { reason?: string }) => unknown;
	/** Disables the menu and shows why */
	disabledReason?: ReactNode;
	/** Accessible name of the badge that opens the menu @default (label) => `Status: ${label}` */
	targetLabel?: (label: string) => string;
	/** Title and button of the confirmation @default (label) => `Move to ${label}` */
	confirmLabel?: (label: string) => string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type StatusMenuFactory = Factory<{
	props: StatusMenuProps;
	stylesNames: StatusMenuStylesNames;
	signature: <Status extends string | number>(props: StatusMenuProps<Status>) => React.JSX.Element;
}>;

const defaultProps = {
	targetLabel: (label: string) => `Status: ${label}`,
	confirmLabel: (label: string) => `Move to ${label}`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<StatusMenuProps>;

export const StatusMenu = genericFactory<StatusMenuFactory>(
	<Status extends string | number>(_props: StatusMenuProps<Status>) => {
		"use memo";

		const props = useProps("StatusMenu", defaultProps, _props);
		const {
			namespace,
			value,
			options,
			moves,
			onChange,
			disabledReason,
			targetLabel,
			confirmLabel,
			errorMessage,
			classNames,
			styles,
			unstyled,
			vars,
			attributes,
			...others
		} = props;

		const getStyles = useStyles<StatusMenuFactory>({
			name: "StatusMenu",
			classes: {},
			props: props as unknown as StatusMenuProps,
			classNames,
			styles,
			unstyled,
			attributes,
			vars,
		});
		const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<StatusMenuFactory>({
			classNames,
			styles,
			props: props as unknown as StatusMenuProps,
		});

		const [opened, setOpened] = useState(false);
		const [confirming, setConfirming] = useState<StatusMenuOption<Status> | null>(null);
		const [confirmOpened, setConfirmOpened] = useState(false);

		const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

		const current = options.find((option) => option.value === value);
		const label = current?.label ?? String(value);
		const targets = options.filter(
			(option) => option.value !== value && (!moves || (moves[value] ?? []).includes(option.value)),
		);

		const badge = (
			<StatusBadge namespace={namespace} value={value}>
				{label}
			</StatusBadge>
		);

		if (targets.length === 0) {
			return badge;
		}

		const trigger = (
			<UnstyledButton aria-label={targetLabel(label)} bdrs="xl" {...getStyles("trigger")}>
				<Group gap={0} wrap="nowrap">
					{badge}
					{pending ? <Loader size="1em" /> : <IconChevronDown size="1em" aria-hidden {...getStyles("icon")} />}
				</Group>
			</UnstyledButton>
		);

		if (disabledReason) {
			return <PermissionGate disabledReason={disabledReason}>{trigger}</PermissionGate>;
		}

		const move = (option: StatusMenuOption<Status>) => {
			if (option.consequence || option.reason) {
				setOpened(false);
				setConfirming(option);
				setConfirmOpened(true);
			} else {
				run(async () => {
					await onChange(option.value, {});
					setOpened(false);
				});
			}
		};

		return (
			<>
				<Menu
					position="bottom-start"
					opened={opened}
					onChange={(next) => {
						setOpened(next);

						if (!next) {
							clearFailure();
						}
					}}
					classNames={resolvedClassNames}
					styles={resolvedStyles}
					unstyled={unstyled}
					attributes={attributes}
					{...others}
				>
					<Menu.Target>{trigger}</Menu.Target>
					<Menu.Dropdown>
						{targets.map((option) => (
							<Menu.Item
								key={option.value}
								closeMenuOnClick={false}
								disabled={pending}
								leftSection={option.action && option.icon}
								onClick={() => move(option)}
							>
								{option.action ?? (
									<StatusBadge namespace={namespace} value={option.value}>
										{option.label}
									</StatusBadge>
								)}
							</Menu.Item>
						))}
						{failure && (
							<Text size="detail" c="danger" px="sm" pb="xs" role="alert">
								{failure}
							</Text>
						)}
					</Menu.Dropdown>
				</Menu>

				{confirming && (
					<ConfirmAction
						opened={confirmOpened}
						onClose={() => setConfirmOpened(false)}
						label={confirming.action ?? confirmLabel(confirming.label)}
						consequence={confirming.consequence}
						reason={confirming.reason}
						tone={confirming.tone}
						onConfirm={async ({ reason }) => {
							await onChange(confirming.value, { reason });
						}}
					/>
				)}
			</>
		);
	},
);

StatusMenu.displayName = "mantine-blocks/StatusMenu";
