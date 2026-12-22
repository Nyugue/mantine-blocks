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
	Grid,
	Group,
	Stack,
	type StylesApiProps,
	Switch,
	Text,
	TextInput,
	ThemeIcon,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconNetwork, IconTrash } from "@tabler/icons-react";
import { ConfirmAction, ListRow, Locked, useAsyncAction, useWithBorder } from "mantine-blocks";

import { type ReactNode, useOptimistic, useState } from "react";
import { useAddInput } from "../../shared/addInput";
import { RowList } from "../../shared/RowList";
import { SearchInput, useListSearch } from "../../shared/search";

export interface IpAllowlistEntry {
	/** An address, such as "203.0.113.42", or a range in CIDR notation, such as "203.0.113.0/24" or "2001:db8::/32" */
	value: string;
	/** Such as "Paris office" */
	label?: string;
}

export type IpAllowlistStylesNames =
	| "root"
	| "enforced"
	| "error"
	| "currentIp"
	| "search"
	| "list"
	| "row"
	| "empty"
	| "form";

export interface IpAllowlistProps extends BoxProps, StylesApiProps<IpAllowlistFactory>, ElementProps<"div"> {
	entries: IpAllowlistEntry[];
	/** The address the user is connected from. While no entry covers it, a hint offers to add it and the list can't be enforced. */
	currentIp?: string;
	/** Sign-ins and API calls from addresses outside the list are refused */
	enforced?: boolean;
	/** Adds a switch that enforces the list. It may be async: the switch stays pending, then shows the error and switches back if it throws. */
	onEnforcedChange?: (enforced: boolean) => unknown;
	/** Adds a form that adds an address or a range, and a button that adds the current IP address. It may be async: the button stays pending and shows the error if it throws. */
	onAdd?: (entry: IpAllowlistEntry) => unknown;
	/** Adds a button that removes each entry, which asks first and may be async */
	onRemove?: (entry: IpAllowlistEntry) => unknown;
	/** Frames the list @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** @default "Restrict access to these addresses" */
	enforcedLabel?: string;
	/** @default "Sign-ins and API calls from any other IP address are refused." */
	enforcedDescription?: ReactNode;
	/** Why the list can't be enforced while no entry covers the current IP address @default "Add your current IP address first, or you'd lock yourself out" */
	lockoutReason?: ReactNode;
	/** @default (ip) => `Your current IP address, ${ip}, isn't on the list.` */
	currentIpLabel?: (ip: string) => ReactNode;
	/** Adds the current IP address @default "Add it" */
	addCurrentLabel?: string;
	/** Shown while there's no entry @default "No IP addresses yet" */
	emptyLabel?: ReactNode;
	/** Adds a search box over the list @default true from 8 entries */
	searchable?: boolean;
	/** @default "Search addresses" */
	searchPlaceholder?: string;
	/** @default "No address matches" */
	nothingFoundLabel?: ReactNode;
	/** Names the button and its confirmation @default (value) => `Remove ${value}` */
	removeLabel?: (value: string) => string;
	/** @default "Sign-ins and API calls from it are refused while access is restricted." */
	removeConsequence?: ReactNode;
	/** Why the only entry that lets the user in can't be removed while the list is enforced @default "This is the only entry that lets you in, so removing it would lock you out" */
	removeLockoutReason?: ReactNode;
	/** @default "IP address or range" */
	addressLabel?: string;
	/** @default "203.0.113.0/24" */
	addressPlaceholder?: string;
	/** @default "Enter an IP address like 203.0.113.42, or a range like 203.0.113.0/24" */
	addressInvalidMessage?: ReactNode;
	/** Names the field of the entry's label @default "Label" */
	labelLabel?: string;
	/** @default "Paris office" */
	labelPlaceholder?: string;
	/** @default "Add" */
	addLabel?: string;
	/** Shown when a handler throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type IpAllowlistFactory = Factory<{
	props: IpAllowlistProps;
	ref: HTMLDivElement;
	stylesNames: IpAllowlistStylesNames;
}>;

const defaultProps = {
	enforcedLabel: "Restrict access to these addresses",
	enforcedDescription: "Sign-ins and API calls from any other IP address are refused.",
	lockoutReason: "Add your current IP address first, or you'd lock yourself out",
	currentIpLabel: (ip: string) => `Your current IP address, ${ip}, isn't on the list.`,
	addCurrentLabel: "Add it",
	emptyLabel: "No IP addresses yet",
	searchPlaceholder: "Search addresses",
	nothingFoundLabel: "No address matches",
	removeLabel: (value: string) => `Remove ${value}`,
	removeConsequence: "Sign-ins and API calls from it are refused while access is restricted.",
	removeLockoutReason: "This is the only entry that lets you in, so removing it would lock you out",
	addressLabel: "IP address or range",
	addressPlaceholder: "203.0.113.0/24",
	addressInvalidMessage: "Enter an IP address like 203.0.113.42, or a range like 203.0.113.0/24",
	labelLabel: "Label",
	labelPlaceholder: "Paris office",
	addLabel: "Add",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<IpAllowlistProps>;

interface IpRange {
	bits: bigint;
	prefix: number;
	size: 32 | 128;
}

const decimal = /^(?:0|[1-9]\d{0,2})$/;
const hextet = /^[\da-f]{1,4}$/i;
const embeddedIpv4 = /^(.*:)(\d+\.[\d.]+)$/;

function ipv4(text: string) {
	const octets = text.split(".");

	if (octets.length !== 4 || !octets.every((octet) => decimal.test(octet) && Number(octet) <= 255)) {
		return undefined;
	}

	return octets.reduce((bits, octet) => (bits << 8n) | BigInt(octet), 0n);
}

function ipv6(text: string) {
	const embedded = embeddedIpv4.exec(text);
	const v4 = embedded ? ipv4(embedded[2] ?? "") : undefined;

	if (embedded && v4 === undefined) {
		return undefined;
	}

	const hex =
		embedded && v4 !== undefined ? `${embedded[1]}${(v4 >> 16n).toString(16)}:${(v4 & 0xffffn).toString(16)}` : text;
	const halves = hex.split("::");

	if (halves.length > 2) {
		return undefined;
	}

	const [head = [], tail = []] = halves.map((half) => (half === "" ? [] : half.split(":")));
	const count = head.length + tail.length;

	if ((halves.length === 1 ? count !== 8 : count > 7) || ![...head, ...tail].every((group) => hextet.test(group))) {
		return undefined;
	}

	return [...head, ...Array<string>(8 - count).fill("0"), ...tail].reduce(
		(bits, group) => (bits << 16n) | BigInt(`0x${group}`),
		0n,
	);
}

function prefixLength(prefix: string | undefined, size: number) {
	if (prefix === undefined) {
		return size;
	}

	return decimal.test(prefix) ? Number(prefix) : Number.NaN;
}

function parseRange(text: string): IpRange | undefined {
	const [address = "", prefix, ...extra] = text.split("/");
	const v4 = ipv4(address);
	const size = v4 === undefined ? 128 : 32;
	const bits = v4 ?? ipv6(address);
	const length = prefixLength(prefix, size);

	if (extra.length > 0 || bits === undefined || !(length <= size)) {
		return undefined;
	}

	return size === 128 && bits >> 32n === 0xffffn && length >= 96
		? { bits: bits & 0xffffffffn, prefix: length - 96, size: 32 }
		: { bits, prefix: length, size };
}

function covers(range: IpRange, address: IpRange) {
	const shift = BigInt(range.size - range.prefix);

	return range.size === address.size && address.prefix >= range.prefix && range.bits >> shift === address.bits >> shift;
}

const coversAddress = (entry: IpAllowlistEntry, address: IpRange) => {
	const range = parseRange(entry.value);

	return range !== undefined && covers(range, address);
};

const isRange = (value: string) => parseRange(value) !== undefined;

export const IpAllowlist = factory<IpAllowlistFactory>((_props) => {
	"use memo";

	const props = useProps("IpAllowlist", defaultProps, _props);
	const {
		entries,
		currentIp,
		enforced = false,
		onEnforcedChange,
		onAdd,
		onRemove,
		withBorder: withBorderProp,
		enforcedLabel,
		enforcedDescription,
		lockoutReason,
		currentIpLabel,
		addCurrentLabel,
		emptyLabel,
		searchable,
		searchPlaceholder,
		nothingFoundLabel,
		removeLabel,
		removeConsequence,
		removeLockoutReason,
		addressLabel,
		addressPlaceholder,
		addressInvalidMessage,
		labelLabel,
		labelPlaceholder,
		addLabel,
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
	const getStyles = useStyles<IpAllowlistFactory>({
		name: "IpAllowlist",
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

	const [shownEnforced, setShownEnforced] = useOptimistic(enforced);
	const [label, setLabel] = useState("");

	const withBorder = useWithBorder(withBorderProp);
	const enforcing = useAsyncAction(errorMessage);
	const adding = useAsyncAction<"current" | "form">(errorMessage);
	const address = useAddInput(adding, isRange, addressInvalidMessage, "form");
	const search = useListSearch(entries, (entry) => `${entry.value} ${entry.label ?? ""}`, searchable);

	const current = currentIp === undefined ? undefined : parseRange(currentIp);
	const lettingIn = current ? entries.filter((entry) => coversAddress(entry, current)) : entries;
	const lockedReason = !shownEnforced && lettingIn.length === 0 ? lockoutReason : undefined;
	const removeLockedReason = (entry: IpAllowlistEntry) =>
		shownEnforced && lettingIn.length === 1 && lettingIn[0] === entry ? removeLockoutReason : undefined;

	const removeButton = (entry: IpAllowlistEntry, open?: () => void) => (
		<ActionIcon aria-label={removeLabel(entry.value)} onClick={open}>
			<IconTrash size="1.1em" aria-hidden />
		</ActionIcon>
	);

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				{onEnforcedChange && (
					<ListRow
						label={lockedReason ? <Locked label={enforcedLabel} reason={lockedReason} /> : enforcedLabel}
						description={enforcedDescription}
						{...getStyles("enforced")}
					>
						<Switch
							checked={shownEnforced}
							disabled={Boolean(lockedReason)}
							readOnly={enforcing.pending}
							onChange={(event) => {
								const next = event.currentTarget.checked;

								enforcing.run(async () => {
									setShownEnforced(next);
									await onEnforcedChange(next);
								});
							}}
						/>
					</ListRow>
				)}

				{enforcing.failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{enforcing.failure}
					</Alert>
				)}

				{current && currentIp && lettingIn.length === 0 && (
					<Alert color="info" variant="light" role="status" {...getStyles("currentIp")}>
						<Group justify="space-between" gap="sm">
							<Text size="sm">{currentIpLabel(currentIp)}</Text>
							{onAdd && (
								<Button
									loading={adding.pending && adding.key === "current"}
									disabled={adding.pending && adding.key === "form"}
									onClick={() => adding.run(() => onAdd({ value: currentIp }), "current")}
								>
									{addCurrentLabel}
								</Button>
							)}
						</Group>
						{adding.key === "current" && adding.failure && (
							<Text size="sm" c="danger" mt="xs" role="alert" {...getStyles("error")}>
								{adding.failure}
							</Text>
						)}
					</Alert>
				)}

				{onAdd && (
					<Box
						component="form"
						noValidate
						onSubmit={address.onSubmit(async (value) => {
							const name = label.trim();

							if (!entries.some((entry) => entry.value.toLowerCase() === value)) {
								await onAdd({ value, ...(name !== "" && { label: name }) });
							}

							setLabel("");
						})}
						{...getStyles("form")}
					>
						<Grid gap="sm" align="flex-start">
							<Grid.Col span={{ base: 12, sm: 7 }}>
								<TextInput label={addressLabel} placeholder={addressPlaceholder} {...address.inputProps} />
							</Grid.Col>
							<Grid.Col span={{ base: 12, sm: 5 }}>
								<TextInput
									label={labelLabel}
									placeholder={labelPlaceholder}
									autoComplete="off"
									value={label}
									onChange={(event) => setLabel(event.currentTarget.value)}
									readOnly={adding.pending}
									inputContainer={address.inputContainer(addLabel)}
								/>
							</Grid.Col>
						</Grid>
					</Box>
				)}

				{search.searchable && (
					<SearchInput
						value={search.query}
						onChange={search.setQuery}
						placeholder={searchPlaceholder}
						{...getStyles("search")}
					/>
				)}

				<RowList
					withBorder={withBorder}
					empty={
						search.matches.length === 0 && (
							<EmptyState
								size="sm"
								description={entries.length === 0 ? emptyLabel : nothingFoundLabel}
								{...getStyles("empty")}
							/>
						)
					}
					{...getStyles("list")}
				>
					{search.matches.map((entry) => {
						const removeReason = removeLockedReason(entry);

						return (
							<ListRow
								key={entry.value}
								role="listitem"
								px="md"
								py="sm"
								label={entry.value}
								description={entry.label}
								leftSection={
									<ThemeIcon variant="light" color="neutral" size="lg" radius="md">
										<IconNetwork size="1.25em" aria-hidden />
									</ThemeIcon>
								}
								rightSection={
									onRemove && (
										<ConfirmAction
											label={removeLabel(entry.value)}
											consequence={removeConsequence}
											tone="danger"
											errorMessage={errorMessage}
											disabledReason={removeReason}
											onConfirm={async () => {
												await onRemove(entry);
											}}
										>
											{(open) =>
												removeReason ? (
													removeButton(entry)
												) : (
													<Tooltip label={removeLabel(entry.value)}>{removeButton(entry, open)}</Tooltip>
												)
											}
										</ConfirmAction>
									)
								}
								{...getStyles("row")}
							/>
						);
					})}
				</RowList>
			</Stack>
		</Box>
	);
});

IpAllowlist.displayName = "mantine-saas-kit/IpAllowlist";
