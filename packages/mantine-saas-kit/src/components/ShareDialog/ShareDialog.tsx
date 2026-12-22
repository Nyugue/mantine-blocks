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
import { IconBuilding, IconCheck, IconLink, IconLock, IconShare, IconWorld, IconX } from "@tabler/icons-react";
import {
	type DialogStateProps,
	Locked,
	UserChip,
	type UserChipUser,
	useAsyncAction,
	useDialogState,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useOptimistic, useState } from "react";
import { DialogFrame } from "../../shared/DialogFrame";
import { RowSelect } from "../../shared/RowSelect";
import { ScrollList } from "../../shared/ScrollList";
import { SearchInput, useListSearch } from "../../shared/search";

export type ShareDialogStylesNames =
	| "body"
	| "invite"
	| "people"
	| "search"
	| "person"
	| "generalAccess"
	| "actions"
	| "error";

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
	/** The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled `triggerLabel` opens it. */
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
	/** Adds a search box over the people with access @default true from 8 people */
	searchable?: boolean;
	/** @default "Search people" */
	searchPlaceholder?: string;
	/** @default "No one matches" */
	nothingFoundLabel?: string;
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
	/** Labels the button that opens the dialog when it has no trigger of its own @default "Share" */
	triggerLabel?: string;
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
	searchPlaceholder: "Search people",
	nothingFoundLabel: "No one matches",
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
	triggerLabel: "Share",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ShareDialogProps>;

const noCandidates: ShareCandidate[] = [];

interface PersonRowProps {
	person: SharePerson;
	levels: ShareLevel[];
	onLevelChange: ShareDialogProps["onLevelChange"];
	levelSelectLabel: (name: string) => string;
	removeLabel: (name: string) => string;
	action: ReturnType<typeof useAsyncAction<string>>;
	getStyles: GetStylesApi<ShareDialogFactory>;
}

function PersonRow({
	person,
	levels,
	onLevelChange,
	levelSelectLabel,
	removeLabel,
	action: { pending, failure, key, run },
	getStyles,
}: PersonRowProps) {
	const levelKey = `level:${person.id}`;
	const removeKey = `remove:${person.id}`;
	const [level, setLevel] = useOptimistic(person.level);
	const current = levels.find((candidate) => candidate.value === person.level);
	const name = person.user.name;

	const access = () => {
		if (current?.disabledReason) {
			return <Locked label={current.label} reason={current.disabledReason} />;
		}

		if (!onLevelChange) {
			return <Text>{current?.label ?? person.level}</Text>;
		}

		const options = levels.filter((candidate) => !candidate.disabledReason);

		return (
			<Group gap="xs" wrap="nowrap">
				<RowSelect
					data={options}
					value={level}
					aria-label={levelSelectLabel(name)}
					readOnly={pending}
					rightSection={pending && key === levelKey ? <Loader size="1em" /> : undefined}
					onChange={(value) =>
						value !== null &&
						run(async () => {
							setLevel(value);
							await onLevelChange(person, value);
						}, levelKey)
					}
				/>
				<Tooltip label={removeLabel(name)}>
					<ActionIcon
						aria-label={removeLabel(name)}
						loading={pending && key === removeKey}
						disabled={pending && key !== removeKey}
						onClick={() => run(() => onLevelChange(person, null), removeKey)}
					>
						<IconX size="1em" aria-hidden />
					</ActionIcon>
				</Tooltip>
			</Group>
		);
	};

	return (
		<Box role="listitem" {...getStyles("person")}>
			<Group gap="sm" style={{ rowGap: "var(--mantine-spacing-xs)" }}>
				<UserChip user={person.user} withEmail flex="1 1 9rem" miw={0} />
				<Box ml="auto">{access()}</Box>
			</Group>

			{failure && (key === levelKey || key === removeKey) && (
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
		searchable,
		searchPlaceholder,
		nothingFoundLabel,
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
		triggerLabel,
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

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [pickedIds, setPicked] = useState<ShareCandidate["id"][]>([]);
	const [pickedLevel, setPickedLevel] = useState<string | null>(null);
	const [access, setAccess] = useOptimistic(generalAccess);

	const peopleId = useId();

	const search = useListSearch(people, (person) => `${person.user.name} ${person.user.email ?? ""}`, searchable);
	const inviting = useAsyncAction(errorMessage);
	const changingAccess = useAsyncAction(errorMessage);
	const changingPerson = useAsyncAction<string>(errorMessage);

	const grantable = levels.filter((level) => !level.disabledReason);
	const inviteLevel = pickedLevel ?? grantable[0]?.value ?? null;
	const peopleIds = new Set(people.map((person) => person.id));
	const picked = pickedIds.filter((id) => !peopleIds.has(id));
	const available = candidates.filter((candidate) => !peopleIds.has(candidate.id));
	const candidatesById = new Map(
		candidates.map(
			(candidate) =>
				[
					candidate.id,
					{ candidate, text: `${candidate.user.name} ${candidate.user.email ?? ""}`.toLowerCase() },
				] as const,
		),
	);

	const filter: OptionsFilter<ShareCandidate["id"]> = ({ options, search }) => {
		const text = search.trim().toLowerCase();

		return options.filter((option) => {
			const entry = "value" in option ? candidatesById.get(option.value) : undefined;

			return !entry || entry.text.includes(text);
		});
	};

	const accessChoices = [
		{ value: "restricted" as const, label: restrictedLabel, description: restrictedDescription, icon: IconLock },
		{ value: "workspace" as const, label: workspaceLabel, description: workspaceDescription, icon: IconBuilding },
		{ value: "link" as const, label: linkLabel, description: linkDescription, icon: IconWorld },
	];
	const accessChoice = accessChoices.find((choice) => choice.value === access);
	const AccessIcon = accessChoice?.icon ?? IconLock;

	const reset = () => {
		setPicked([]);
		setPickedLevel(null);
		inviting.clearFailure();
		changingAccess.clearFailure();
		changingPerson.clearFailure();
	};

	const invite = () => {
		const users = picked.flatMap((id) => candidatesById.get(id)?.candidate ?? []);

		if (!onInvite || inviteLevel === null) {
			return;
		}

		inviting.run(async () => {
			await onInvite({ users, level: inviteLevel });
			setPicked([]);
		});
	};

	const changeAccess = (value: GeneralAccess) => {
		if (!onGeneralAccessChange) {
			return;
		}

		changingAccess.run(async () => {
			setAccess(value);
			await onGeneralAccessChange(value);
		});
	};

	return (
		<DialogFrame
			trigger={children}
			withDefaultTrigger={openedProp === undefined}
			triggerIcon={<IconShare />}
			triggerLabel={triggerLabel}
			disabledReason={disabledReason}
			opened={opened}
			onChange={setOpened}
			onExitTransitionEnd={reset}
			pending={inviting.pending || changingAccess.pending || changingPerson.pending}
			title={title}
			closeLabel={closeLabel}
			actions={
				link && (
					<CopyButton value={link}>
						{({ copied, copy }) => (
							<Button
								leftSection={copied ? <IconCheck size="1em" aria-hidden /> : <IconLink size="1em" aria-hidden />}
								onClick={copy}
							>
								{copied ? linkCopiedLabel : copyLinkLabel}
							</Button>
						)}
					</CopyButton>
				)
			}
			doneLabel={doneLabel}
			justify={link ? "space-between" : "flex-end"}
			getStyles={getStyles}
		>
			<Stack gap="lg" {...getStyles("body")}>
				{onInvite && (
					<div {...getStyles("invite")}>
						<Group gap="xs" align="flex-start">
							<MultiSelect<ShareCandidate["id"]>
								data-autofocus
								flex="100 1 12rem"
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
									const candidate = candidatesById.get(option.value)?.candidate;

									return candidate ? <UserChip user={candidate.user} withEmail /> : option.label;
								}}
							/>
							<Group gap="xs" wrap="nowrap" ml="auto">
								<RowSelect
									aria-label={inviteLevelLabel}
									data={grantable}
									value={inviteLevel}
									onChange={(value) => value !== null && setPickedLevel(value)}
									readOnly={inviting.pending}
								/>
								<Button
									variant="filled"
									flex="none"
									loading={inviting.pending}
									disabled={picked.length === 0 || inviteLevel === null}
									onClick={invite}
								>
									{inviteLabel}
								</Button>
							</Group>
						</Group>

						{inviting.failure && (
							<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
								{inviting.failure}
							</Alert>
						)}
					</div>
				)}

				{people.length > 0 && (
					<Input.Wrapper label={peopleLabel} labelElement="div" labelProps={{ id: peopleId }} {...getStyles("people")}>
						{search.searchable && (
							<SearchInput
								mt="xs"
								value={search.query}
								onChange={search.setQuery}
								placeholder={searchPlaceholder}
								{...getStyles("search")}
							/>
						)}
						{search.matches.length === 0 ? (
							<Text c="dimmed" mt="sm">
								{nothingFoundLabel}
							</Text>
						) : (
							<ScrollList
								mah="var(--blocks-scroll-height)"
								mt="xs"
								gap="sm"
								listProps={{ role: "list", "aria-labelledby": peopleId }}
							>
								{search.matches.map((person) => (
									<PersonRow
										key={person.id}
										person={person}
										levels={levels}
										onLevelChange={onLevelChange}
										levelSelectLabel={levelSelectLabel}
										removeLabel={removeLabel}
										action={changingPerson}
										getStyles={getStyles}
									/>
								))}
							</ScrollList>
						)}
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
							rightSection={changingAccess.pending ? <Loader size="1em" /> : undefined}
							renderOption={({ option }) => (
								<div>
									<Text>{option.label}</Text>
									<Text size="detail" c="dimmed">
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
		</DialogFrame>
	);
});

ShareDialog.displayName = "mantine-saas-kit/ShareDialog";
