import {
	Alert,
	Box,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	Progress,
	Stack,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";
import {
	ConfirmAction,
	type ConfirmActionProps,
	type DateLike,
	formatDate,
	formatFileSize,
	ListRow,
	useAsyncAction,
	useFormatSettings,
} from "mantine-blocks";
import { type ReactNode, useState } from "react";

export type PersonalDataExport =
	| {
			status: "preparing";
			/** From 0 to 100, which adds a progress bar */
			progress?: number;
	  }
	| {
			status: "ready";
			/** Where the file downloads from */
			href: string;
			/** In bytes */
			size?: number;
			/** When the file stops being available */
			expiresAt?: DateLike;
	  };

export type PersonalDataSectionStylesNames = "root" | "export" | "progress" | "error" | "deletion";

export interface PersonalDataSectionProps
	extends BoxProps,
		StylesApiProps<PersonalDataSectionFactory>,
		ElementProps<"div"> {
	/** The user's email, which they type to confirm the deletion */
	email: string;
	/** Adds the export, and requests one. It may be async: the button stays pending and the section shows the error if it throws. */
	onExport?: () => unknown;
	/** The export being prepared or ready to download, and `null` while there's none. Without it, the section shows the export as being prepared once `onExport` resolves. */
	dataExport?: PersonalDataExport | null;
	/** Adds the deletion, which asks the user to type their email first. It may be async: the confirmation stays open and shows the error if it throws. */
	onDelete?: () => unknown;
	/** Props of the deletion's `ConfirmAction`, such as `disabledReason` while the user still owns a workspace, or its `phraseLabel` */
	deleteConfirmProps?: Partial<Omit<ConfirmActionProps, "children" | "onConfirm" | "phrase">>;
	/** The export's title and its button @default "Export data" */
	exportLabel?: string;
	/** @default "Get a copy of everything in your account." */
	exportDescription?: ReactNode;
	/** Instead of the description while the export is being prepared @default (email) => `We're preparing your export. We'll email ${email} when it's ready.` */
	preparingMessage?: (email: string) => ReactNode;
	/** @default "Download export" */
	downloadLabel?: string;
	/** Beside the size of an export that expires @default (date) => `Expires on ${date}` */
	expiresLabel?: (date: string) => string;
	/** The deletion's title, its button and its confirmation @default "Delete account" */
	deleteLabel?: string;
	/** @default "Your profile, sessions and sign-in methods are deleted for good." */
	deleteDescription?: ReactNode;
	/** In the confirmation @default "This can't be undone. You'll be signed out everywhere." */
	deleteConsequence?: ReactNode;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PersonalDataSectionFactory = Factory<{
	props: PersonalDataSectionProps;
	ref: HTMLDivElement;
	stylesNames: PersonalDataSectionStylesNames;
}>;

const defaultProps = {
	exportLabel: "Export data",
	exportDescription: "Get a copy of everything in your account.",
	preparingMessage: (email: string) => `We're preparing your export. We'll email ${email} when it's ready.`,
	downloadLabel: "Download export",
	expiresLabel: (date: string) => `Expires on ${date}`,
	deleteLabel: "Delete account",
	deleteDescription: "Your profile, sessions and sign-in methods are deleted for good.",
	deleteConsequence: "This can't be undone. You'll be signed out everywhere.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PersonalDataSectionProps>;

export const PersonalDataSection = factory<PersonalDataSectionFactory>((_props) => {
	"use memo";

	const props = useProps("PersonalDataSection", defaultProps, _props);
	const {
		email,
		onExport,
		dataExport,
		onDelete,
		deleteConfirmProps,
		exportLabel,
		exportDescription,
		preparingMessage,
		downloadLabel,
		expiresLabel,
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

	const getStyles = useStyles<PersonalDataSectionFactory>({
		name: "PersonalDataSection",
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

	const [requested, setRequested] = useState(false);

	const [settings] = useFormatSettings();
	const request = useAsyncAction(errorMessage);

	const tracked = dataExport === undefined && requested ? { status: "preparing" as const } : dataExport;
	const preparing = tracked?.status === "preparing";
	const ready = tracked?.status === "ready" ? tracked : undefined;

	const details = [
		ready?.size != null && formatFileSize(ready.size, settings.locale),
		ready?.expiresAt != null &&
			expiresLabel(formatDate(ready.expiresAt, "date", settings.locale, settings.timeZone, settings)),
	]
		.filter(Boolean)
		.join(" · ");

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				{onExport && (
					<Box {...getStyles("export")}>
						<ListRow
							label={exportLabel}
							description={preparing ? preparingMessage(email) : details || exportDescription}
						>
							{ready ? (
								<Button
									component="a"
									href={ready.href}
									download
									leftSection={<IconDownload size="1em" aria-hidden />}
									aria-label={downloadLabel}
								>
									{downloadLabel}
								</Button>
							) : (
								<Button
									variant="default"
									loading={request.pending}
									disabled={preparing}
									onClick={() =>
										request.run(async () => {
											await onExport();
											setRequested(true);
										})
									}
								>
									{exportLabel}
								</Button>
							)}
						</ListRow>

						{preparing && tracked.progress !== undefined && (
							<Progress
								value={tracked.progress}
								size="sm"
								mt="sm"
								aria-label={exportLabel}
								{...getStyles("progress")}
							/>
						)}

						{request.failure && (
							<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
								{request.failure}
							</Alert>
						)}
					</Box>
				)}

				{onExport && onDelete && <Divider />}

				{onDelete && (
					<ListRow label={deleteLabel} description={deleteDescription} {...getStyles("deletion")}>
						<ConfirmAction
							label={deleteLabel}
							consequence={deleteConsequence}
							tone="danger"
							errorMessage={errorMessage}
							{...deleteConfirmProps}
							phrase={email}
							onConfirm={async () => {
								await onDelete();
							}}
						>
							<Button variant="light" color="danger">
								{deleteLabel}
							</Button>
						</ConfirmAction>
					</ListRow>
				)}
			</Stack>
		</Box>
	);
});

PersonalDataSection.displayName = "mantine-saas-kit/PersonalDataSection";
