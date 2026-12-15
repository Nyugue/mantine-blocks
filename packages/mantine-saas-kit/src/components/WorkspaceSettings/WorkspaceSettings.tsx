import {
	Alert,
	Box,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { ConfirmAction, type ConfirmActionProps, ListRow, useAsyncAction } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { PictureField } from "../../shared/PictureField";
import type { Workspace } from "../WorkspaceSwitcher/WorkspaceSwitcher";

export interface WorkspaceValues extends Pick<Workspace, "name"> {
	/** The part of the workspace's URL that names it, with `withSlug` */
	slug?: string;
}

export type WorkspaceSettingsStylesNames =
	| "root"
	| "form"
	| "logo"
	| "avatar"
	| "logoActions"
	| "logoError"
	| "fields"
	| "error"
	| "actions"
	| "deletion";

export interface WorkspaceSettingsProps
	extends BoxProps,
		StylesApiProps<WorkspaceSettingsFactory>,
		ElementProps<"div", "onSubmit"> {
	/** The saved settings, which the fields start with. A `Workspace` fits. */
	defaultValues?: WorkspaceValues;
	/** Saves the settings. It may be async: the button stays pending and the form shows the error if it throws. */
	onSubmit: (values: WorkspaceValues) => unknown;
	/** URL of the workspace's logo, a `Workspace`'s `image`. Without it, the avatar shows the name's initials. */
	logo?: string | null;
	/** Adds buttons to upload a logo and, while there's one, to remove it, which passes `null`. It may be async: the button stays pending and the form shows the error if it throws. */
	onLogoChange?: (file: File | null) => unknown;
	/** Adds the field of the URL slug, which takes lowercase letters, digits and hyphens @default false */
	withSlug?: boolean;
	/** Under the slug field, from what's typed, such as the URL it gives */
	slugDescription?: (slug: string) => ReactNode;
	/** Adds the deletion, which asks the user to type the workspace's name first. It may be async: the confirmation stays open and shows the error if it throws. */
	onDelete?: () => unknown;
	/** Props of the deletion's `ConfirmAction`, such as `disabledReason` or its `phraseLabel` */
	deleteConfirmProps?: Partial<Omit<ConfirmActionProps, "children" | "onConfirm" | "phrase">>;
	/** @default "Name" */
	nameLabel?: string;
	/** @default "Enter a name for the workspace" */
	missingNameMessage?: ReactNode;
	/** @default "URL" */
	slugLabel?: string;
	/** @default "Use lowercase letters, numbers and hyphens, such as my-team" */
	invalidSlugMessage?: ReactNode;
	/** @default "Upload a logo" */
	uploadLabel?: string;
	/** @default "Remove logo" */
	removeLabel?: string;
	/** @default "Save" */
	saveLabel?: string;
	/** The deletion's title, its button and its confirmation @default "Delete workspace" */
	deleteLabel?: string;
	/** @default "The workspace, its data and its members' access are deleted for good." */
	deleteDescription?: ReactNode;
	/** In the confirmation @default "This can't be undone." */
	deleteConsequence?: ReactNode;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type WorkspaceSettingsFactory = Factory<{
	props: WorkspaceSettingsProps;
	ref: HTMLDivElement;
	stylesNames: WorkspaceSettingsStylesNames;
}>;

const defaultProps = {
	withSlug: false,
	nameLabel: "Name",
	missingNameMessage: "Enter a name for the workspace",
	slugLabel: "URL",
	invalidSlugMessage: "Use lowercase letters, numbers and hyphens, such as my-team",
	uploadLabel: "Upload a logo",
	removeLabel: "Remove logo",
	saveLabel: "Save",
	deleteLabel: "Delete workspace",
	deleteDescription: "The workspace, its data and its members' access are deleted for good.",
	deleteConsequence: "This can't be undone.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WorkspaceSettingsProps>;

const emptyWorkspace: WorkspaceValues = { name: "" };

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

type Problem = "name" | "slug";

export const WorkspaceSettings = factory<WorkspaceSettingsFactory>((_props) => {
	"use memo";

	const props = useProps("WorkspaceSettings", defaultProps, _props);
	const {
		defaultValues = emptyWorkspace,
		onSubmit,
		logo,
		onLogoChange,
		withSlug,
		slugDescription,
		onDelete,
		deleteConfirmProps,
		nameLabel,
		missingNameMessage,
		slugLabel,
		invalidSlugMessage,
		uploadLabel,
		removeLabel,
		saveLabel,
		deleteLabel,
		deleteDescription,
		deleteConsequence,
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

	const getStyles = useStyles<WorkspaceSettingsFactory>({
		name: "WorkspaceSettings",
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

	const [name, setName] = useState(defaultValues.name);
	const [slug, setSlug] = useState(defaultValues.slug ?? "");
	const [saved, setSaved] = useState<WorkspaceValues>({ name: defaultValues.name, slug: defaultValues.slug ?? "" });
	const [submitted, setSubmitted] = useState(false);

	const nameInput = useRef<HTMLInputElement>(null);
	const slugInput = useRef<HTMLInputElement>(null);

	const saving = useAsyncAction(errorMessage);

	const typed = { name: name.trim(), slug: slug.trim() };
	const values: WorkspaceValues = withSlug ? typed : { name: typed.name };
	const changed = values.name !== saved.name || (withSlug && values.slug !== saved.slug);

	const found: Problem[] = [];

	if (typed.name === "") {
		found.push("name");
	}

	if (withSlug && !slugPattern.test(typed.slug)) {
		found.push("slug");
	}

	const problems = submitted ? found : [];

	const submit = () => {
		setSubmitted(true);
		const [first] = found;

		if (first) {
			({ name: nameInput, slug: slugInput })[first].current?.focus();

			return;
		}

		saving.run(async () => {
			await onSubmit(values);
			setSaved(typed);
			setSubmitted(false);
		});
	};

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="lg">
				<Box
					component="form"
					noValidate
					onSubmit={(event) => {
						event.preventDefault();
						submit();
					}}
					{...getStyles("form")}
				>
					<Stack gap="lg">
						<PictureField
							src={logo}
							name={typed.name}
							radius="md"
							accept="image/png,image/jpeg,image/svg+xml"
							onChange={onLogoChange}
							uploadLabel={uploadLabel}
							removeLabel={removeLabel}
							errorMessage={errorMessage}
							parts={{
								root: getStyles("logo"),
								avatar: getStyles("avatar"),
								actions: getStyles("logoActions"),
								error: getStyles("logoError"),
							}}
						/>

						<Stack gap="sm" {...getStyles("fields")}>
							<TextInput
								ref={nameInput}
								label={nameLabel}
								autoComplete="organization"
								value={name}
								onChange={(event) => setName(event.currentTarget.value)}
								error={problems.includes("name") && missingNameMessage}
							/>
							{withSlug && (
								<TextInput
									ref={slugInput}
									label={slugLabel}
									description={slugDescription?.(typed.slug)}
									autoComplete="off"
									autoCapitalize="none"
									spellCheck={false}
									value={slug}
									onChange={(event) => setSlug(event.currentTarget.value)}
									error={problems.includes("slug") && invalidSlugMessage}
								/>
							)}
						</Stack>

						{saving.failure && (
							<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
								{saving.failure}
							</Alert>
						)}

						<Group justify="flex-end" {...getStyles("actions")}>
							<Button type="submit" loading={saving.pending} disabled={!changed}>
								{saveLabel}
							</Button>
						</Group>
					</Stack>
				</Box>

				{onDelete && (
					<>
						<Divider />

						<ListRow label={deleteLabel} description={deleteDescription} {...getStyles("deletion")}>
							<ConfirmAction
								label={deleteLabel}
								consequence={deleteConsequence}
								tone="danger"
								errorMessage={errorMessage}
								{...deleteConfirmProps}
								phrase={saved.name}
								onConfirm={async () => {
									await onDelete();
								}}
							>
								<Button variant="light" color="danger">
									{deleteLabel}
								</Button>
							</ConfirmAction>
						</ListRow>
					</>
				)}
			</Stack>
		</Box>
	);
});

WorkspaceSettings.displayName = "mantine-saas-kit/WorkspaceSettings";
