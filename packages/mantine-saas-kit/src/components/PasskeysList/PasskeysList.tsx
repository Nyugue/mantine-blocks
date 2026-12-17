import {
	ActionIcon,
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	EmptyState,
	type Factory,
	factory,
	Group,
	Stack,
	type StylesApiProps,
	ThemeIcon,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconKey, IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import {
	ConfirmAction,
	type DateLike,
	formatDate,
	formatRelative,
	ListRow,
	useAsyncAction,
	useFormatSettings,
	useNow,
	useWithBorder,
} from "mantine-blocks";
import type { ReactNode } from "react";
import { RowList } from "../../shared/RowList";

export interface Passkey {
	id: string;
	/** Such as "MacBook Touch ID" */
	name: string;
	createdAt?: DateLike;
	lastUsedAt?: DateLike;
}

export type PasskeysListStylesNames = "root" | "list" | "row" | "empty" | "error" | "actions";

export interface PasskeysListProps extends BoxProps, StylesApiProps<PasskeysListFactory>, ElementProps<"div"> {
	passkeys: Passkey[];
	/** Adds a button that registers a passkey, through the app's WebAuthn ceremony. It may be async: the button stays pending and the list shows the error if it throws. */
	onAdd?: () => unknown;
	/** Adds a button that renames each passkey in a dialog, which may be async */
	onRename?: (passkey: Passkey, name: string) => unknown;
	/** Adds a button that removes each passkey, which asks first and may be async */
	onRemove?: (passkey: Passkey) => unknown;
	/** Frames the list @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** @default "Add a passkey" */
	addLabel?: string;
	/** Shown while there's no passkey @default "No passkeys yet" */
	emptyLabel?: ReactNode;
	/** The date it was added, formatted @default (date) => `Added ${date}` */
	createdLabel?: (date: string) => string;
	/** How long ago it was last used, or its date before the page loads @default (date) => `Last used ${date}` */
	lastUsedLabel?: (date: string) => string;
	/** Names the button and its dialog @default (name) => `Rename ${name}` */
	renameLabel?: (name: string) => string;
	/** Label of the dialog's field @default "Name" */
	nameLabel?: string;
	/** The dialog's confirm button @default "Save" */
	saveLabel?: string;
	/** Names the button and its confirmation @default (name) => `Remove ${name}` */
	removeLabel?: (name: string) => string;
	/** @default "You can't sign in with this passkey any more." */
	removeConsequence?: ReactNode;
	/** Shown when a handler throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PasskeysListFactory = Factory<{
	props: PasskeysListProps;
	ref: HTMLDivElement;
	stylesNames: PasskeysListStylesNames;
}>;

const defaultProps = {
	addLabel: "Add a passkey",
	emptyLabel: "No passkeys yet",
	createdLabel: (date: string) => `Added ${date}`,
	lastUsedLabel: (date: string) => `Last used ${date}`,
	renameLabel: (name: string) => `Rename ${name}`,
	nameLabel: "Name",
	saveLabel: "Save",
	removeLabel: (name: string) => `Remove ${name}`,
	removeConsequence: "You can't sign in with this passkey any more.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PasskeysListProps>;

export const PasskeysList = factory<PasskeysListFactory>((_props) => {
	"use memo";

	const props = useProps("PasskeysList", defaultProps, _props);

	const [settings] = useFormatSettings();
	const now = useNow(60_000);
	const {
		passkeys,
		onAdd,
		onRename,
		onRemove,
		withBorder: withBorderProp,
		addLabel,
		emptyLabel,
		createdLabel,
		lastUsedLabel,
		renameLabel,
		nameLabel,
		saveLabel,
		removeLabel,
		removeConsequence,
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
	const getStyles = useStyles<PasskeysListFactory>({
		name: "PasskeysList",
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

	const date = (value: DateLike) => formatDate(value, "date", settings.locale, settings.timeZone, settings);
	const ago = (value: DateLike) => (now === null ? date(value) : formatRelative(value, now, settings.locale));
	const describe = (passkey: Passkey) => {
		const parts: string[] = [];

		if (passkey.createdAt !== undefined) {
			parts.push(createdLabel(date(passkey.createdAt)));
		}

		if (passkey.lastUsedAt !== undefined) {
			parts.push(lastUsedLabel(ago(passkey.lastUsedAt)));
		}

		return parts.length > 0 ? parts.join(" · ") : undefined;
	};

	const adding = useAsyncAction(errorMessage);

	const addButton = onAdd && (
		<Button
			variant="default"
			leftSection={<IconPlus size="1em" aria-hidden />}
			loading={adding.pending}
			onClick={() => adding.run(onAdd)}
		>
			{addLabel}
		</Button>
	);

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<RowList
					withBorder={withBorder}
					empty={
						passkeys.length === 0 && (
							<EmptyState size="sm" description={emptyLabel} {...getStyles("empty")}>
								{addButton && <EmptyState.Actions {...getStyles("actions")}>{addButton}</EmptyState.Actions>}
							</EmptyState>
						)
					}
					{...getStyles("list")}
				>
					{passkeys.map((passkey) => (
						<Box key={passkey.id} role="listitem" px="md" py="sm" {...getStyles("row")}>
							<ListRow
								label={passkey.name}
								description={describe(passkey)}
								leftSection={
									<ThemeIcon variant="light" color="neutral" size="lg" radius="md">
										<IconKey size="1.25em" aria-hidden />
									</ThemeIcon>
								}
								rightSection={
									(onRename || onRemove) && (
										<Group gap={4} wrap="nowrap">
											{onRename && (
												<ConfirmAction
													label={renameLabel(passkey.name)}
													confirmLabel={saveLabel}
													fields={[{ name: "name", label: nameLabel, type: "text", required: true }]}
													defaultValues={{ name: passkey.name }}
													errorMessage={errorMessage}
													onConfirm={async ({ values }) => {
														const name = String(values.name).trim();

														if (name !== passkey.name) {
															await onRename(passkey, name);
														}
													}}
												>
													{(open) => (
														<Tooltip label={renameLabel(passkey.name)}>
															<ActionIcon
																variant="subtle"
																color="neutral"
																aria-label={renameLabel(passkey.name)}
																disabled={adding.pending}
																onClick={open}
															>
																<IconPencil size="1.1em" aria-hidden />
															</ActionIcon>
														</Tooltip>
													)}
												</ConfirmAction>
											)}
											{onRemove && (
												<ConfirmAction
													label={removeLabel(passkey.name)}
													consequence={removeConsequence}
													tone="danger"
													errorMessage={errorMessage}
													onConfirm={async () => {
														await onRemove(passkey);
													}}
												>
													{(open) => (
														<Tooltip label={removeLabel(passkey.name)}>
															<ActionIcon
																variant="subtle"
																color="neutral"
																aria-label={removeLabel(passkey.name)}
																disabled={adding.pending}
																onClick={open}
															>
																<IconTrash size="1.1em" aria-hidden />
															</ActionIcon>
														</Tooltip>
													)}
												</ConfirmAction>
											)}
										</Group>
									)
								}
							/>
						</Box>
					))}
				</RowList>

				{adding.failure && (
					<Alert color="danger" variant="light" role="alert" p="xs" {...getStyles("error")}>
						{adding.failure}
					</Alert>
				)}

				{addButton && passkeys.length > 0 && <Group {...getStyles("actions")}>{addButton}</Group>}
			</Stack>
		</Box>
	);
});

PasskeysList.displayName = "mantine-saas-kit/PasskeysList";
