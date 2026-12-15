import {
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { UserChip, useAsyncAction, useBlocksSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import { AuthCard } from "../../shared/AuthCard";

export type SessionExpiredCardStylesNames = "root" | "inner" | "header" | "title" | "description" | "account" | "error";

export interface SessionExpiredCardProps
	extends BoxProps,
		StylesApiProps<SessionExpiredCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** The account that was signed in */
	email?: string;
	/** Shows a link to sign in again, through the provider's `linkComponent`, in place of the button */
	signInHref?: string;
	/** Shows a button to sign in again. It may be async: the button stays pending and the card shows the error if it throws. */
	onSignIn?: () => unknown;
	/** @default "Your session expired" */
	title?: ReactNode;
	/** @default "For your security, you were signed out. Sign in again to continue." */
	description?: ReactNode;
	/** @default "Sign in again" */
	signInLabel?: string;
	/** Shown when `onSignIn` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SessionExpiredCardFactory = Factory<{
	props: SessionExpiredCardProps;
	ref: HTMLFormElement;
	stylesNames: SessionExpiredCardStylesNames;
}>;

const defaultProps = {
	title: "Your session expired",
	description: "For your security, you were signed out. Sign in again to continue.",
	signInLabel: "Sign in again",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SessionExpiredCardProps>;

export const SessionExpiredCard = factory<SessionExpiredCardFactory>((_props) => {
	"use memo";

	const props = useProps("SessionExpiredCard", defaultProps, _props);
	const {
		email,
		signInHref,
		onSignIn,
		title,
		description,
		signInLabel,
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

	const getStyles = useStyles<SessionExpiredCardFactory>({
		name: "SessionExpiredCard",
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

	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	return (
		<AuthCard
			getStyles={getStyles}
			title={title}
			description={description}
			failure={failure}
			onSubmit={() => onSignIn && run(onSignIn)}
			{...others}
		>
			{email && <UserChip user={{ name: email }} {...getStyles("account")} />}

			{signInHref ? (
				<Button fullWidth renderRoot={(root) => <Link {...root} href={signInHref} />}>
					{signInLabel}
				</Button>
			) : (
				onSignIn && (
					<Button type="submit" fullWidth loading={pending}>
						{signInLabel}
					</Button>
				)
			)}
		</AuthCard>
	);
});

SessionExpiredCard.displayName = "mantine-saas-kit/SessionExpiredCard";
