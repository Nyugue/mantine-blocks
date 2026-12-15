import {
	ActionIcon,
	Alert,
	Box,
	Button,
	CopyButton,
	type Factory,
	factory,
	type GetStylesApi,
	Group,
	Input,
	Loader,
	Modal,
	MultiSelect,
	type OptionsFilter,
	Select,
	Stack,
	type StylesApiProps,
	Text,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconBuilding, IconCheck, IconLink, IconLock, IconWorld, IconX } from "@tabler/icons-react";
import {
	type DialogStateProps,
	Locked,
	PermissionGate,
	UserChip,
	type UserChipUser,
	useAsyncAction,
	useDialogState,
	withTrigger,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useOptimistic, useState } from "react";

export type ShareDialogStylesNames = "body" | "invite" | "people" | "person" | "generalAccess" | "actions" | "error";

/** Someone who can be given access */
export interface ShareCandidate {
	id: string | number;
	user: UserChipUser;
}

/** Someone who has access */
export interface SharePerson extends ShareCandidate {
	/** The `value` of one of the levels */
	level: string;
}

/** What someone with access can do, such as view or edit */
export interface ShareLevel {
	value: string;
	label: string;
	/** Locks the level, such as the owner's, and says why: it can't be given, and whoever has it can't be changed or removed */
	disabledReason?: ReactNode;
}

/** Who can open it besides `people`: nobody else, anyone in the workspace, or anyone with the link */
export type GeneralAccess = "restricted" | "workspace" | "link";

export interface ShareDialogProps extends DialogStateProps, StylesApiProps<ShareDialogFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Who has access, each at one of the levels */
	people: SharePerson[];
	/** What people can be given, such as view or edit. The first one that isn't locked is the one invites start from. */
	levels: ShareLevel[];
	/** Who can be added, searched by name and email. Those already in `people` aren't offered. */
	candidates?: ShareCandidate[];
	/** Adds a field that gives people access. It may be async: the field stays pending, and shows the error if it throws. */
	onInvite?: (invite: { users: ShareCandidate[]; level: string }) => unknown;
	/** Adds a level select and a remove button to each person, `null` removing their access. It may be async: the person shows the new level until it settles, and the error if it throws. */
	onLevelChange?: (person: SharePerson, level: string | null) => unknown;
	/** Adds the setting of who else can open it */
	generalAccess?: GeneralAccess;
	/** Lets the user change `generalAccess`. It may be async: the setting shows the new value until it settles, and the error if it throws. */
	onGeneralAccessChange?: (value: GeneralAccess) => unknown;
	/** Adds a button that copies it */
	link?: string;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** @default "Share" */
	title?: ReactNode;
	/** Placeholder and accessible name of the people to add @default "Add people" */
	addPeopleLabel?: string;
	/** Accessible name of the level to give @default "Access to give" */
	inviteLevelLabel?: string;
	/** @default "Invite" */
	inviteLabel?: string;
	/** @default "People with access" */
	peopleLabel?: string;
	/** Accessible name of a person's level @default (name) => `Access of ${name}` */
	levelSelectLabel?: (name: string) => string;
	/** @default (name) => `Remove access of ${name}` */
	removeLabel?: (name: string) => string;
	/** @default "General access" */
	generalAccessLabel?: string;
	/** @default "Restricted" */
	restrictedLabel?: string;
	/** @default "Only people with access can open it" */
	restrictedDescription?: ReactNode;
	/** @default "Anyone in the workspace" */
	workspaceLabel?: string;
	/** @default "Anyone in the workspace can open it" */
	workspaceDescription?: ReactNode;
	/** @default "Anyone with the link" */
	linkLabel?: string;
	/** @default "Anyone on the internet with the link can open it" */
	linkDescription?: ReactNode;
	/** @default "Copy link" */
	copyLinkLabel?: string;
	/** @default "Link copied" */
	linkCopiedLabel?: string;
	/** @default "Done" */
	doneLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** Shown when a change throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ShareDialogFactory = Factory<{
	props: ShareDialogProps;
	stylesNames: ShareDialogStylesNames;
}>;

const defaultProps = {
	title: "Share",
	addPeopleLabel: "Add people",
	inviteLevelLabel: "Access to give",
	inviteLabel: "Invite",
	peopleLabel: "People with access",
	levelSelectLabel: (name: string) => `Access of ${name}`,
	removeLabel: (name: string) => `Remove access of ${name}`,
	generalAccessLabel: "General access",
	restrictedLabel: "Restricted",
	restrictedDescription: "Only people with access can open it",
	workspaceLabel: "Anyone in the workspace",
	workspaceDescription: "Anyone in the workspace can open it",
	linkLabel: "Anyone with the link",
	linkDescription: "Anyone on the internet with the link can open it",
	copyLinkLabel: "Copy link",
	linkCopiedLabel: "Link copied",
	doneLabel: "Done",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ShareDialogProps>;

const accessIcons = { restricted: IconLock, workspace: IconBuilding, link: IconWorld };

const noCandidates: ShareCandidate[] = [];

interface PersonRowProps {
	person: SharePerson;
	levels: ShareLevel[];
	onLevelChange: ShareDialogProps["onLevelChange"];
	levelSelectLabel: (name: string) => string;
	removeLabel: (name: string) => string;
	errorMessage: ReactNode;
	getStyles: GetStylesApi<ShareDialogFactory>;
}

function PersonRow({
	person,
	levels,
	onLevelChange,
	levelSelectLabel,
	removeLabel,
	errorMessage,
	getStyles,
}: PersonRowProps) {
	const { pending, failure, key, run } = useAsyncAction<"level" | "remove">(errorMessage);
	const [level, setLevel] = useOptimistic(person.level);
	const current = levels.find((candidate) => candidate.value === person.level);
	const name = person.user.name;

	return (
		<Box role="listitem" {...getStyles("person")}>
			<Group justify="space-between" gap="sm" wrap="nowrap">
				<UserChip user={person.user} withEmail />
				{current?.disabledReason ? (
					<Locked label={current.label} reason={current.disabledReason} />
				) : onLevelChange ? (
					<Group gap={4} wrap="nowrap">
						<Select
							size="xs"
							w="8rem"
							data={levels.filter((candidate) => !candidate.disabledReason)}
							value={level}
							allowDeselect={false}
							comboboxProps={{ width: "max-content", position: "bottom-end" }}
							aria-label={levelSelectLabel(name)}
							readOnly={pending}
							rightSection={pending && key === "level" ? <Loader size="xs" /> : undefined}
							onChange={(value) =>
								value !== null &&
								run(async () => {
									setLevel(value);
									await onLevelChange(person, value);
								}, "level")
							}
						/>
						<Tooltip label={removeLabel(name)}>
							<ActionIcon
								variant="subtle"
								color="neutral"
								aria-label={removeLabel(name)}
								loading={pending && key === "remove"}
								disabled={pending && key !== "remove"}
								onClick={() => run(() => onLevelChange(person, null), "remove")}
							>
								<IconX size="1em" aria-hidden />
							</ActionIcon>
						</Tooltip>
					</Group>
				) : (
					<Text size="sm">{current?.label ?? person.level}</Text>
				)}
			</Group>

			{failure && (
				<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
					{failure}
				</Alert>
			)}
		</Box>
	);
}

export const ShareDialog = factory<ShareDialogFactory>((_props) => {
	"use memo";

	const props = useProps("ShareDialog", defaultProps, _props);
	const {
		children,
		people,
		levels,
		candidates = noCandidates,
		onInvite,
		onLevelChange,
		generalAccess,
		onGeneralAccessChange,
		link,
		disabledReason,
		title,
		addPeopleLabel,
		inviteLevelLabel,
		inviteLabel,
		peopleLabel,
		levelSelectLabel,
		removeLabel,
		generalAccessLabel,
		restrictedLabel,
		restrictedDescription,
		workspaceLabel,
		workspaceDescription,
		linkLabel,
		linkDescription,
		copyLinkLabel,
		linkCopiedLabel,
		doneLabel,
		closeLabel,
		errorMessage,
		opened: openedProp,
		onOpen,
		onClose,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<ShareDialogFactory>({
		name: "ShareDialog",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const peopleId = useId();
	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [picked, setPicked] = useState<ShareCandidate["id"][]>([]);
	const [pickedLevel, setPickedLevel] = useState<string | null>(null);
	const [access, setAccess] = useOptimistic(generalAccess);
	const inviting = useAsyncAction(errorMessage);
	const changingAccess = useAsyncAction(errorMessage);

	const grantable = levels.filter((level) => !level.disabledReason);
	const inviteLevel = pickedLevel ?? grantable[0]?.value ?? null;
	const available = candidates.filter((candidate) => !people.some((person) => person.id === candidate.id));
	const candidateOf = (id: ShareCandidate["id"]) => candidates.find((candidate) => candidate.id === id);

	const filter: OptionsFilter<ShareCandidate["id"]> = ({ options, search }) => {
		const text = search.trim().toLowerCase();

		return options.filter((option) => {
			const user = "value" in option ? candidateOf(option.value)?.user : undefined;

			return !user || `${user.name} ${user.email ?? ""}`.toLowerCase().includes(text);
		});
	};

	const accessChoices = [
		{ value: "restricted" as const, label: restrictedLabel, description: restrictedDescription },
		{ value: "workspace" as const, label: workspaceLabel, description: workspaceDescription },
		{ value: "link" as const, label: linkLabel, description: linkDescription },
	];
	const accessChoice = accessChoices.find((choice) => choice.value === access);
	const AccessIcon = accessIcons[access ?? "restricted"];

	const reset = () => {
		setPicked([]);
		setPickedLevel(null);
		inviting.clearFailure();
		changingAccess.clearFailure();
	};

	const close = () => {
		if (!inviting.pending && !changingAccess.pending) setOpened(false);
	};

	const invite = () => {
		const users = picked.flatMap((id) => candidateOf(id) ?? []);

		if (!onInvite || inviteLevel === null) return;

		inviting.run(async () => {
			await onInvite({ users, level: inviteLevel });
			setPicked([]);
		});
	};

	const changeAccess = (value: GeneralAccess) => {
		if (!onGeneralAccessChange) return;

		changingAccess.run(async () => {
			setAccess(value);
			await onGeneralAccessChange(value);
		});
	};

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal.Root opened={opened} onClose={close} onExitTransitionEnd={reset}>
				<Modal.Overlay />
				<Modal.Content>
					<Modal.Header>
						<Modal.Title>{title}</Modal.Title>
						<Modal.CloseButton aria-label={closeLabel} />
					</Modal.Header>
					<Modal.Body>
						<Stack gap="lg" {...getStyles("body")}>
							{onInvite && (
								<div {...getStyles("invite")}>
									<Group gap="xs" wrap="nowrap" align="flex-start">
										<MultiSelect<ShareCandidate["id"]>
											data-autofocus
											flex={1}
											miw={0}
											aria-label={addPeopleLabel}
											placeholder={picked.length === 0 ? addPeopleLabel : undefined}
											data={available.map((candidate) => ({ value: candidate.id, label: candidate.user.name }))}
											value={picked}
											onChange={setPicked}
											searchable
											hidePickedOptions
											openOnFocus={false}
											filter={filter}
											readOnly={inviting.pending}
											renderOption={({ option }) => {
												const candidate = candidateOf(option.value);

												return candidate ? <UserChip user={candidate.user} withEmail /> : option.label;
											}}
										/>
										<Select
											w="8rem"
											aria-label={inviteLevelLabel}
											data={grantable}
											value={inviteLevel}
											onChange={(value) => value !== null && setPickedLevel(value)}
											allowDeselect={false}
											readOnly={inviting.pending}
											comboboxProps={{ width: "max-content", position: "bottom-end" }}
										/>
										<Button
											loading={inviting.pending}
											disabled={picked.length === 0 || inviteLevel === null}
											onClick={invite}
										>
											{inviteLabel}
										</Button>
									</Group>

									{inviting.failure && (
										<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
											{inviting.failure}
										</Alert>
									)}
								</div>
							)}

							{people.length > 0 && (
								<Input.Wrapper
									label={peopleLabel}
									labelElement="div"
									labelProps={{ id: peopleId }}
									{...getStyles("people")}
								>
									<Stack gap="sm" mt="xs" role="list" aria-labelledby={peopleId}>
										{people.map((person) => (
											<PersonRow
												key={person.id}
												person={person}
												levels={levels}
												onLevelChange={onLevelChange}
												levelSelectLabel={levelSelectLabel}
												removeLabel={removeLabel}
												errorMessage={errorMessage}
												getStyles={getStyles}
											/>
										))}
									</Stack>
								</Input.Wrapper>
							)}

							{generalAccess !== undefined && (
								<div {...getStyles("generalAccess")}>
									<Select<GeneralAccess>
										label={generalAccessLabel}
										description={accessChoice?.description}
										inputWrapperOrder={["label", "input", "description", "error"]}
										data={accessChoices.map(({ value, label }) => ({ value, label }))}
										value={access ?? null}
										onChange={(value) => value !== null && changeAccess(value)}
										allowDeselect={false}
										readOnly={!onGeneralAccessChange || changingAccess.pending}
										leftSection={<AccessIcon size="1em" aria-hidden />}
										rightSection={changingAccess.pending ? <Loader size="xs" /> : undefined}
										renderOption={({ option }) => (
											<div>
												<Text size="sm">{option.label}</Text>
												<Text size="xs" c="dimmed">
													{accessChoices.find((choice) => choice.value === option.value)?.description}
												</Text>
											</div>
										)}
									/>

									{changingAccess.failure && (
										<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
											{changingAccess.failure}
										</Alert>
									)}
								</div>
							)}
						</Stack>
					</Modal.Body>
					<Modal.Footer>
						<Group justify={link ? "space-between" : "flex-end"} gap="sm" flex={1} {...getStyles("actions")}>
							{link && (
								<CopyButton value={link}>
									{({ copied, copy }) => (
										<Button
											variant="default"
											leftSection={copied ? <IconCheck size="1em" aria-hidden /> : <IconLink size="1em" aria-hidden />}
											onClick={copy}
										>
											{copied ? linkCopiedLabel : copyLinkLabel}
										</Button>
									)}
								</CopyButton>
							)}
							<Button onClick={close}>{doneLabel}</Button>
						</Group>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

ShareDialog.displayName = "mantine-saas-kit/ShareDialog";
