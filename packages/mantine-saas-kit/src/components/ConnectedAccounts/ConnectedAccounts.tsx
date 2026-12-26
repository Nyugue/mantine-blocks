import {
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	ThemeIcon,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconLock } from "@tabler/icons-react";
import {
	ConfirmAction,
	type DateLike,
	formatDate,
	ListRow,
	useAsyncAction,
	useFormatSettings,
	useWithBorder,
} from "mantine-blocks";

import type { ReactNode } from "react";
import { RowList } from "../../shared/RowList";
import type { SignInProvider } from "../../shared/signInProviders";
import { ChangePassword, type ChangePasswordProps, type ChangePasswordValues } from "../ChangePassword/ChangePassword";

export interface ConnectedAccount {
	/** The `value` of the provider it signs in with */
	provider: string;
	/** Such as the account's email or username */
	name?: string;
	connectedAt?: DateLike;
	/** Disables disconnecting and shows why, such as when it's the only way the user signs in */
	disabledReason?: ReactNode;
}

export interface AccountPassword {
	/** Whether the account has a password, which an account made with a provider may lack */
	set: boolean;
	changedAt?: DateLike;
}

export type ConnectedAccountsStylesNames = "root" | "list" | "row" | "error";

export interface ConnectedAccountsProps
	extends BoxProps,
		StylesApiProps<ConnectedAccountsFactory>,
		ElementProps<"div"> {
	/** The services an account can link, a row each, as `SignInCard` takes them */
	providers: SignInProvider[];
	/** The linked accounts, matched to their row by `provider` */
	accounts: ConnectedAccount[];
	/** Adds a button that links an account to each provider without one, and gets its `value`. It may be async, such as while it redirects: the button stays pending and the row shows the error if it throws. */
	onConnect?: (provider: string) => unknown;
	/** Adds a button that unlinks each account, which asks first and may be async */
	onDisconnect?: (account: ConnectedAccount) => unknown;
	/** Adds a row for the password before the providers, which says whether the account has one */
	password?: AccountPassword;
	/** Adds a button to the password's row, which asks for a new password, and for the current one when the account has one. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onPasswordChange?: (values: ChangePasswordValues) => unknown;
	/** Passed to the password's `ChangePassword`, such as its `passwordRules` and its texts */
	changePasswordProps?: Omit<Partial<ChangePasswordProps>, "children" | "onSubmit" | "withCurrentPassword">;
	/** Frames the list @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** @default "Password" */
	passwordLabel?: string;
	/** In place of the date, for an account without a password @default "Not set" */
	passwordNotSetLabel?: string;
	/** @default (date) => `Changed ${date}` */
	passwordChangedLabel?: (date: string) => string;
	/** The button of an account without a password, and its dialog's title @default "Set a password" */
	setPasswordLabel?: string;
	/** @default "Change" */
	changePasswordLabel?: string;
	/** The dialog's title, which also names the change button to screen readers @default "Change your password" */
	changePasswordTitle?: string;
	/** In place of the account, for a provider without one @default "Not connected" */
	notConnectedLabel?: string;
	/** After the account's name @default (date) => `Connected ${date}` */
	connectedLabel?: (date: string) => string;
	/** @default "Connect" */
	connectLabel?: string;
	/** Names a provider's connect button to screen readers @default (provider) => `Connect ${provider}` */
	connectProviderLabel?: (provider: string) => string;
	/** @default "Disconnect" */
	disconnectLabel?: string;
	/** The confirmation's title, which also names the disconnect button to screen readers @default (provider) => `Disconnect ${provider}` */
	disconnectTitle?: (provider: string) => string;
	/** @default "You can't sign in with this account until you connect it again." */
	disconnectConsequence?: ReactNode;
	/** Shown when `onConnect` or `onDisconnect` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ConnectedAccountsFactory = Factory<{
	props: ConnectedAccountsProps;
	ref: HTMLDivElement;
	stylesNames: ConnectedAccountsStylesNames;
}>;

const defaultProps = {
	passwordLabel: "Password",
	passwordNotSetLabel: "Not set",
	passwordChangedLabel: (date: string) => `Changed ${date}`,
	setPasswordLabel: "Set a password",
	changePasswordLabel: "Change",
	changePasswordTitle: "Change your password",
	notConnectedLabel: "Not connected",
	connectedLabel: (date: string) => `Connected ${date}`,
	connectLabel: "Connect",
	connectProviderLabel: (provider: string) => `Connect ${provider}`,
	disconnectLabel: "Disconnect",
	disconnectTitle: (provider: string) => `Disconnect ${provider}`,
	disconnectConsequence: "You can't sign in with this account until you connect it again.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ConnectedAccountsProps>;

export const ConnectedAccounts = factory<ConnectedAccountsFactory>((_props) => {
	"use memo";

	const props = useProps("ConnectedAccounts", defaultProps, _props);

	const [settings] = useFormatSettings();
	const {
		providers,
		accounts,
		onConnect,
		onDisconnect,
		password,
		onPasswordChange,
		changePasswordProps,
		withBorder: withBorderProp,
		passwordLabel,
		passwordNotSetLabel,
		passwordChangedLabel,
		setPasswordLabel,
		changePasswordLabel,
		changePasswordTitle,
		notConnectedLabel,
		connectedLabel,
		connectLabel,
		connectProviderLabel,
		disconnectLabel,
		disconnectTitle,
		disconnectConsequence,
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
	const getStyles = useStyles<ConnectedAccountsFactory>({
		name: "ConnectedAccounts",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const withBorder = useWithBorder(withBorderProp);
	const { pending, failure, key: connecting, run } = useAsyncAction<string>(errorMessage);

	const dated = (date: DateLike) => formatDate(date, "date", settings.locale, settings.timeZone, settings);

	const passwordState = (state: AccountPassword) => {
		if (!state.set) {
			return passwordNotSetLabel;
		}

		return state.changedAt === undefined ? undefined : passwordChangedLabel(dated(state.changedAt));
	};

	const rowAction = (provider: SignInProvider, account: ConnectedAccount | undefined) => {
		if (account && onDisconnect) {
			return (
				<ConfirmAction
					label={disconnectTitle(provider.label)}
					consequence={disconnectConsequence}
					tone="danger"
					errorMessage={errorMessage}
					disabledReason={account.disabledReason}
					onConfirm={async () => {
						await onDisconnect(account);
					}}
				>
					<Button aria-label={disconnectTitle(provider.label)} disabled={pending}>
						{disconnectLabel}
					</Button>
				</ConfirmAction>
			);
		}

		if (!account && onConnect) {
			return (
				<Button
					aria-label={connectProviderLabel(provider.label)}
					loading={pending && connecting === provider.value}
					disabled={pending && connecting !== provider.value}
					onClick={() => run(() => onConnect(provider.value), provider.value)}
				>
					{connectLabel}
				</Button>
			);
		}

		return undefined;
	};

	return (
		<Box {...getStyles("root")} {...others}>
			<RowList withBorder={withBorder} {...getStyles("list")}>
				{password && (
					<Box role="listitem" px="md" py="sm" {...getStyles("row")}>
						<ListRow
							label={passwordLabel}
							description={passwordState(password)}
							leftSection={
								<ThemeIcon variant="light" color="neutral" radius="md">
									<IconLock aria-hidden />
								</ThemeIcon>
							}
						>
							{onPasswordChange && (
								<ChangePassword
									title={password.set ? changePasswordTitle : setPasswordLabel}
									errorMessage={errorMessage}
									{...changePasswordProps}
									withCurrentPassword={password.set}
									onSubmit={onPasswordChange}
								>
									<Button aria-label={password.set ? changePasswordTitle : undefined} disabled={pending}>
										{password.set ? changePasswordLabel : setPasswordLabel}
									</Button>
								</ChangePassword>
							)}
						</ListRow>
					</Box>
				)}

				{providers.map((provider) => {
					const account = accounts.find((candidate) => candidate.provider === provider.value);

					return (
						<Box key={provider.value} role="listitem" px="md" py="sm" {...getStyles("row")}>
							<ListRow
								label={provider.label}
								description={
									account
										? [account.name, account.connectedAt !== undefined && connectedLabel(dated(account.connectedAt))]
												.filter(Boolean)
												.join(" · ") || undefined
										: notConnectedLabel
								}
								leftSection={
									provider.icon && (
										<ThemeIcon variant="light" color="neutral" radius="md">
											{provider.icon}
										</ThemeIcon>
									)
								}
							>
								{rowAction(provider, account)}
							</ListRow>

							{failure && connecting === provider.value && (
								<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
									{failure}
								</Alert>
							)}
						</Box>
					);
				})}
			</RowList>
		</Box>
	);
});

ConnectedAccounts.displayName = "mantine-saas-kit/ConnectedAccounts";
