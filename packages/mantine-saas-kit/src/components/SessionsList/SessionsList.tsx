import {
	Alert,
	Badge,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	type GetStylesApi,
	Group,
	Paper,
	Stack,
	type StylesApiProps,
	ThemeIcon,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconDeviceDesktop, IconDeviceMobile, IconDeviceTablet } from "@tabler/icons-react";
import { ConfirmAction, type DateLike, ListRow, RelativeTime, useAsyncAction } from "mantine-blocks";
import type { ReactNode } from "react";

export interface Session {
	id: string | number;
	/** Such as "MacBook Pro" or "iPhone 16" */
	device: string;
	/** Picks the icon @default "desktop" */
	kind?: "desktop" | "mobile" | "tablet";
	/** Such as "Chrome 131" */
	browser?: string;
	/** Such as "Paris, France" */
	location?: string;
	ip?: string;
	lastActiveAt: DateLike;
	/** The session of this browser, which can't be signed out from here */
	current?: boolean;
}

export type SessionsListStylesNames = "root" | "list" | "row" | "error" | "actions";

export interface SessionsListProps extends BoxProps, StylesApiProps<SessionsListFactory>, ElementProps<"div"> {
	sessions: Session[];
	/** Adds a sign-out button to every session but the current one. It may be async: the button stays pending and the row shows the error if it throws. */
	onRevoke?: (session: Session) => unknown;
	/** Adds a confirmed action that signs out every session but the current one, which may be async */
	onRevokeOthers?: () => unknown;
	/** Instead of the last activity, on the current session @default "This device" */
	currentLabel?: string;
	/** @default "Sign out" */
	revokeLabel?: string;
	/** Names a session's sign-out button to screen readers @default (session) => `Sign out of ${session.device}` */
	revokeSessionLabel?: (session: Session) => string;
	/** The button and the confirmation's title @default "Sign out of all other devices" */
	revokeOthersLabel?: string;
	/** @default "Every other device has to sign in again." */
	revokeOthersConsequence?: ReactNode;
	/** Shown when `onRevoke` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SessionsListFactory = Factory<{
	props: SessionsListProps;
	ref: HTMLDivElement;
	stylesNames: SessionsListStylesNames;
}>;

const defaultProps = {
	currentLabel: "This device",
	revokeLabel: "Sign out",
	revokeSessionLabel: (session: Session) => `Sign out of ${session.device}`,
	revokeOthersLabel: "Sign out of all other devices",
	revokeOthersConsequence: "Every other device has to sign in again.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SessionsListProps>;

const icons = { desktop: IconDeviceDesktop, mobile: IconDeviceMobile, tablet: IconDeviceTablet };

const joined = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" · ");

interface SessionRowProps {
	session: Session;
	divided: boolean;
	onRevoke: SessionsListProps["onRevoke"];
	currentLabel: string;
	revokeLabel: string;
	revokeSessionLabel: (session: Session) => string;
	errorMessage: ReactNode;
	getStyles: GetStylesApi<SessionsListFactory>;
}

function SessionRow({
	session,
	divided,
	onRevoke,
	currentLabel,
	revokeLabel,
	revokeSessionLabel,
	errorMessage,
	getStyles,
}: SessionRowProps) {
	const revocation = useAsyncAction(errorMessage);
	const Icon = icons[session.kind ?? "desktop"];

	return (
		<Box
			role="listitem"
			px="md"
			py="sm"
			{...getStyles("row", {
				style: divided ? { borderTop: "1px solid var(--mantine-color-default-border)" } : undefined,
			})}
		>
			<ListRow
				label={joined(session.device, session.browser)}
				description={joined(session.location, session.ip)}
				leftSection={
					<ThemeIcon variant="light" color="neutral" size="lg" radius="md">
						<Icon size="1.25em" aria-hidden />
					</ThemeIcon>
				}
				rightSection={
					session.current ? (
						<Badge variant="light" color="success">
							{currentLabel}
						</Badge>
					) : (
						<RelativeTime value={session.lastActiveAt} size="xs" c="dimmed" />
					)
				}
			>
				{onRevoke && !session.current ? (
					<Button
						size="xs"
						variant="default"
						aria-label={revokeSessionLabel(session)}
						loading={revocation.pending}
						onClick={() => revocation.run(() => onRevoke(session))}
					>
						{revokeLabel}
					</Button>
				) : undefined}
			</ListRow>

			{revocation.failure && (
				<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
					{revocation.failure}
				</Alert>
			)}
		</Box>
	);
}

export const SessionsList = factory<SessionsListFactory>((_props) => {
	"use memo";

	const props = useProps("SessionsList", defaultProps, _props);
	const {
		sessions,
		onRevoke,
		onRevokeOthers,
		currentLabel,
		revokeLabel,
		revokeSessionLabel,
		revokeOthersLabel,
		revokeOthersConsequence,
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

	const getStyles = useStyles<SessionsListFactory>({
		name: "SessionsList",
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

	const hasOthers = sessions.some((session) => !session.current);

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<Paper withBorder role="list" {...getStyles("list")}>
					{sessions.map((session, index) => (
						<SessionRow
							key={session.id}
							session={session}
							divided={index > 0}
							onRevoke={onRevoke}
							currentLabel={currentLabel}
							revokeLabel={revokeLabel}
							revokeSessionLabel={revokeSessionLabel}
							errorMessage={errorMessage}
							getStyles={getStyles}
						/>
					))}
				</Paper>

				{onRevokeOthers && hasOthers && (
					<Group {...getStyles("actions")}>
						<ConfirmAction
							label={revokeOthersLabel}
							consequence={revokeOthersConsequence}
							tone="danger"
							onConfirm={async () => {
								await onRevokeOthers();
							}}
						>
							<Button variant="default">{revokeOthersLabel}</Button>
						</ConfirmAction>
					</Group>
				)}
			</Stack>
		</Box>
	);
});

SessionsList.displayName = "mantine-saas-kit/SessionsList";
