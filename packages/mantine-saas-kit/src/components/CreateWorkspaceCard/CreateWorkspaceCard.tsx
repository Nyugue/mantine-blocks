import {
	Anchor,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { AuthCard } from "../../shared/AuthCard";

export interface CreateWorkspaceValues {
	name: string;
}

export type CreateWorkspaceCardStylesNames = "root" | "inner" | "header" | "title" | "description" | "error";

export interface CreateWorkspaceCardProps
	extends BoxProps,
		StylesApiProps<CreateWorkspaceCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Shown after the name and before the button, such as the app's own fields, whose state the app holds. `onSubmit` may throw to refuse them. */
	children?: ReactNode;
	/** Creates the workspace. It may be async: the button stays pending and the card shows the error if it throws. */
	onSubmit: (values: CreateWorkspaceValues) => unknown;
	/** The name the field starts with, such as the company's from the user's email */
	defaultName?: string;
	/** Shows a link back to the user's workspaces, through the provider's `linkComponent` */
	workspacesHref?: string;
	/** @default "Create a workspace" */
	title?: ReactNode;
	description?: ReactNode;
	/** @default "Workspace name" */
	nameLabel?: string;
	/** In the empty name, such as "Acme" */
	namePlaceholder?: string;
	/** @default "Enter a name for the workspace" */
	missingNameMessage?: ReactNode;
	/** @default "Create workspace" */
	submitLabel?: string;
	/** @default "Back to your workspaces" */
	workspacesLabel?: string;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CreateWorkspaceCardFactory = Factory<{
	props: CreateWorkspaceCardProps;
	ref: HTMLFormElement;
	stylesNames: CreateWorkspaceCardStylesNames;
}>;

const defaultProps = {
	title: "Create a workspace",
	nameLabel: "Workspace name",
	missingNameMessage: "Enter a name for the workspace",
	submitLabel: "Create workspace",
	workspacesLabel: "Back to your workspaces",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CreateWorkspaceCardProps>;

export const CreateWorkspaceCard = factory<CreateWorkspaceCardFactory>((_props) => {
	"use memo";

	const props = useProps("CreateWorkspaceCard", defaultProps, _props);
	const {
		onSubmit,
		defaultName,
		workspacesHref,
		title,
		description,
		nameLabel,
		namePlaceholder,
		missingNameMessage,
		submitLabel,
		workspacesLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		children,
		...others
	} = props;

	const getStyles = useStyles<CreateWorkspaceCardFactory>({
		name: "CreateWorkspaceCard",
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

	const [name, setName] = useState(defaultName ?? "");
	const [submitted, setSubmitted] = useState(false);

	const nameInput = useRef<HTMLInputElement>(null);

	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);

	const missingName = name.trim() === "";

	const submit = () => {
		setSubmitted(true);

		if (missingName) {
			nameInput.current?.focus();

			return;
		}

		submission.run(() => onSubmit({ name: name.trim() }));
	};

	return (
		<AuthCard
			getStyles={getStyles}
			title={title}
			description={description}
			failure={submission.failure}
			onSubmit={submit}
			{...others}
		>
			<TextInput
				ref={nameInput}
				label={nameLabel}
				placeholder={namePlaceholder}
				autoComplete="organization"
				value={name}
				onChange={(event) => setName(event.currentTarget.value)}
				error={submitted && missingName && missingNameMessage}
			/>

			{children}

			<Button variant="filled" type="submit" fullWidth loading={submission.pending}>
				{submitLabel}
			</Button>

			{workspacesHref && (
				<Anchor ta="center" renderRoot={(root) => <Link {...root} href={workspacesHref} />}>
					{workspacesLabel}
				</Anchor>
			)}
		</AuthCard>
	);
});

CreateWorkspaceCard.displayName = "mantine-saas-kit/CreateWorkspaceCard";
