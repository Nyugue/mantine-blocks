import {
	Alert,
	Avatar,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	FileButton,
	factory,
	Group,
	Stack,
	type StylesApiProps,
	Text,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { isEmail, useAsyncAction } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";

export interface ProfileValues {
	name: string;
	email: string;
}

export type ProfileSectionStylesNames =
	| "root"
	| "picture"
	| "avatar"
	| "pictureActions"
	| "pictureError"
	| "fields"
	| "error"
	| "actions";

export interface ProfileSectionProps
	extends BoxProps,
		StylesApiProps<ProfileSectionFactory>,
		ElementProps<"form", "onSubmit"> {
	/** The saved profile, which the fields start with */
	defaultValues?: ProfileValues;
	/** Saves the profile. It may be async: the button stays pending and the section shows the error if it throws. */
	onSubmit: (values: ProfileValues) => unknown;
	/** URL of the user's picture. Without it, the avatar shows the name's initials. */
	avatar?: string | null;
	/** Adds buttons to upload a picture and, while there's one, to remove it, which passes `null`. It may be async: the button stays pending and the section shows the error if it throws. */
	onAvatarChange?: (file: File | null) => unknown;
	/** Under the email field, such as what changing it does */
	emailDescription?: ReactNode;
	/** @default "Name" */
	nameLabel?: string;
	/** @default "Enter your name" */
	missingNameMessage?: ReactNode;
	/** @default "Email" */
	emailLabel?: string;
	/** @default "Enter an email address like name@company.com" */
	invalidEmailMessage?: ReactNode;
	/** @default "Upload a picture" */
	uploadLabel?: string;
	/** @default "Remove picture" */
	removeLabel?: string;
	/** @default "Save" */
	saveLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ProfileSectionFactory = Factory<{
	props: ProfileSectionProps;
	ref: HTMLFormElement;
	stylesNames: ProfileSectionStylesNames;
}>;

const defaultProps = {
	nameLabel: "Name",
	missingNameMessage: "Enter your name",
	emailLabel: "Email",
	invalidEmailMessage: "Enter an email address like name@company.com",
	uploadLabel: "Upload a picture",
	removeLabel: "Remove picture",
	saveLabel: "Save",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ProfileSectionProps>;

const emptyProfile: ProfileValues = { name: "", email: "" };

type Problem = "name" | "email";

export const ProfileSection = factory<ProfileSectionFactory>((_props) => {
	"use memo";

	const props = useProps("ProfileSection", defaultProps, _props);
	const {
		defaultValues = emptyProfile,
		onSubmit,
		avatar,
		onAvatarChange,
		emailDescription,
		nameLabel,
		missingNameMessage,
		emailLabel,
		invalidEmailMessage,
		uploadLabel,
		removeLabel,
		saveLabel,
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

	const getStyles = useStyles<ProfileSectionFactory>({
		name: "ProfileSection",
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
	const [email, setEmail] = useState(defaultValues.email);
	const [saved, setSaved] = useState(defaultValues);
	const [submitted, setSubmitted] = useState(false);

	const nameInput = useRef<HTMLInputElement>(null);
	const emailInput = useRef<HTMLInputElement>(null);
	const resetPicker = useRef<() => void>(null);

	const saving = useAsyncAction(errorMessage);
	const picture = useAsyncAction<"upload" | "remove">(errorMessage);
	const uploading = picture.pending && picture.key === "upload";
	const removing = picture.pending && picture.key === "remove";

	const values: ProfileValues = { name: name.trim(), email: email.trim() };
	const changed = values.name !== saved.name || values.email !== saved.email;

	const found: Problem[] = [];

	if (values.name === "") {
		found.push("name");
	}

	if (!isEmail(values.email)) {
		found.push("email");
	}

	const problems = submitted ? found : [];

	const submit = () => {
		setSubmitted(true);
		const [first] = found;

		if (first) {
			({ name: nameInput, email: emailInput })[first].current?.focus();

			return;
		}

		saving.run(async () => {
			await onSubmit(values);
			setSaved(values);
			setSubmitted(false);
		});
	};

	return (
		<Box
			component="form"
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				submit();
			}}
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="lg">
				<Group gap="md" wrap="nowrap" {...getStyles("picture")}>
					<Avatar
						src={avatar}
						name={values.name}
						alt={values.name}
						color="initials"
						size="xl"
						{...getStyles("avatar")}
					/>

					{onAvatarChange && (
						<Stack gap="xs" align="flex-start">
							<Group gap="xs" {...getStyles("pictureActions")}>
								<FileButton
									accept="image/png,image/jpeg"
									resetRef={resetPicker}
									onChange={(file) => {
										resetPicker.current?.();

										if (file) {
											picture.run(() => onAvatarChange(file), "upload");
										}
									}}
								>
									{(button) => (
										<Button variant="default" loading={uploading} disabled={removing} {...button}>
											{uploadLabel}
										</Button>
									)}
								</FileButton>
								{avatar && (
									<Button
										variant="default"
										loading={removing}
										disabled={uploading}
										onClick={() => picture.run(() => onAvatarChange(null), "remove")}
									>
										{removeLabel}
									</Button>
								)}
							</Group>
							{picture.failure && (
								<Text size="sm" c="danger" role="alert" {...getStyles("pictureError")}>
									{picture.failure}
								</Text>
							)}
						</Stack>
					)}
				</Group>

				<Stack gap="sm" {...getStyles("fields")}>
					<TextInput
						ref={nameInput}
						label={nameLabel}
						autoComplete="name"
						value={name}
						onChange={(event) => setName(event.currentTarget.value)}
						error={problems.includes("name") && missingNameMessage}
					/>
					<TextInput
						ref={emailInput}
						label={emailLabel}
						description={emailDescription}
						type="email"
						autoComplete="email"
						value={email}
						onChange={(event) => setEmail(event.currentTarget.value)}
						error={problems.includes("email") && invalidEmailMessage}
					/>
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
	);
});

ProfileSection.displayName = "mantine-saas-kit/ProfileSection";
