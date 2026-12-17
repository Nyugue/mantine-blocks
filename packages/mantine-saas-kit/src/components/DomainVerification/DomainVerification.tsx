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
	type GetStylesApi,
	Grid,
	Group,
	Stack,
	type StylesApiProps,
	Text,
	TextInput,
	ThemeIcon,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconTrash, IconWorld } from "@tabler/icons-react";
import {
	ConfirmAction,
	CopyField,
	type DateLike,
	formatDate,
	ListRow,
	StatusBadge,
	useAsyncAction,
	useFormatSettings,
	useWithBorder,
} from "mantine-blocks";
import type { ReactNode } from "react";
import { useAddInput } from "../../shared/addInput";
import { RowList } from "../../shared/RowList";
import { saasStatuses } from "../../shared/statuses";

export type DomainStatus = "pending" | "verified" | "failed";

export interface WorkspaceDomain {
	/** Such as "northwind.dev" */
	domain: string;
	status: DomainStatus;
	/** The DNS record that proves the workspace owns the domain, shown until it's verified */
	record?: { type: string; name: string; value: string };
	verifiedAt?: DateLike;
}

export type DomainVerificationStylesNames = "root" | "list" | "row" | "empty" | "verification" | "error" | "form";

export interface DomainVerificationProps
	extends BoxProps,
		StylesApiProps<DomainVerificationFactory>,
		ElementProps<"div"> {
	domains: WorkspaceDomain[];
	/** Adds a field that adds a domain. It may be async: the field stays pending and shows the error if it throws. */
	onAdd?: (domain: string) => unknown;
	/** Adds a button that checks the DNS record of each domain that isn't verified. It may be async: the button stays pending and the row shows the error if it throws, such as when the record isn't found yet. */
	onVerify?: (domain: WorkspaceDomain) => unknown;
	/** Adds a button that removes each domain, which asks first and may be async */
	onRemove?: (domain: WorkspaceDomain) => unknown;
	/** Frames the list @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "domain" */
	statusNamespace?: string;
	/** Shown in the status badges, by status @default { pending: "Pending", verified: "Verified", failed: "Failed" } */
	statusLabels?: Record<DomainStatus, string>;
	/** Shown while there's no domain @default "No domains yet" */
	emptyLabel?: ReactNode;
	/** @default (date) => `Verified on ${date}` */
	verifiedLabel?: (date: string) => string;
	/** Above the DNS record @default "Add this record at your DNS provider, then verify the domain. The record can take a few hours to show up." */
	recordDescription?: ReactNode;
	/** @default "Type" */
	recordTypeLabel?: string;
	/** @default "Name" */
	recordNameLabel?: string;
	/** @default "Value" */
	recordValueLabel?: string;
	/** @default "Verify" */
	verifyLabel?: string;
	/** Names a domain's Verify button to screen readers @default (domain) => `Verify ${domain}` */
	verifyDomainLabel?: (domain: string) => string;
	/** Names the button and its confirmation @default (domain) => `Remove ${domain}` */
	removeLabel?: (domain: string) => string;
	/** @default "Single sign-on and automatic joining stop applying to its email addresses." */
	removeConsequence?: ReactNode;
	/** @default "Domain" */
	domainLabel?: string;
	/** @default "example.com" */
	domainPlaceholder?: string;
	/** @default "Enter a domain name like example.com" */
	domainInvalidMessage?: ReactNode;
	/** @default "Add domain" */
	addLabel?: string;
	/** Shown when a handler throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type DomainVerificationFactory = Factory<{
	props: DomainVerificationProps;
	ref: HTMLDivElement;
	stylesNames: DomainVerificationStylesNames;
}>;

const defaultProps = {
	statusNamespace: "domain",
	statusLabels: { pending: "Pending", verified: "Verified", failed: "Failed" },
	emptyLabel: "No domains yet",
	verifiedLabel: (date: string) => `Verified on ${date}`,
	recordDescription:
		"Add this record at your DNS provider, then verify the domain. The record can take a few hours to show up.",
	recordTypeLabel: "Type",
	recordNameLabel: "Name",
	recordValueLabel: "Value",
	verifyLabel: "Verify",
	verifyDomainLabel: (domain: string) => `Verify ${domain}`,
	removeLabel: (domain: string) => `Remove ${domain}`,
	removeConsequence: "Single sign-on and automatic joining stop applying to its email addresses.",
	domainLabel: "Domain",
	domainPlaceholder: "example.com",
	domainInvalidMessage: "Enter a domain name like example.com",
	addLabel: "Add domain",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<DomainVerificationProps>;

const hostLabel = "[\\p{L}\\p{N}](?:[\\p{L}\\p{N}-]{0,61}[\\p{L}\\p{N}])?";
const domainPattern = new RegExp(`^(?:${hostLabel}\\.)+(?:\\p{L}{2,63}|xn--[a-z0-9-]{1,59})$`, "u");

const isDomain = (value: string) => value.length <= 253 && domainPattern.test(value);

interface DomainRowProps {
	domain: WorkspaceDomain;
	description: string | undefined;
	props: ReturnType<typeof useProps<DomainVerificationProps, typeof defaultProps>>;
	getStyles: GetStylesApi<DomainVerificationFactory>;
}

function DomainRow({ domain, description, props, getStyles }: DomainRowProps) {
	const {
		onVerify,
		onRemove,
		statusNamespace,
		statusLabels,
		recordDescription,
		recordTypeLabel,
		recordNameLabel,
		recordValueLabel,
		verifyLabel,
		verifyDomainLabel,
		removeLabel,
		removeConsequence,
		errorMessage,
	} = props;
	const verification = useAsyncAction(errorMessage);
	const { record } = domain;

	return (
		<Box role="listitem" px="md" py="sm" {...getStyles("row")}>
			<ListRow
				label={domain.domain}
				description={description}
				leftSection={
					<ThemeIcon variant="light" color="neutral" size="lg" radius="md">
						<IconWorld size="1.25em" aria-hidden />
					</ThemeIcon>
				}
				rightSection={
					<Group gap="xs" wrap="nowrap">
						<StatusBadge namespace={statusNamespace} colors={saasStatuses.domain} value={domain.status}>
							{statusLabels[domain.status]}
						</StatusBadge>
						{onRemove && (
							<ConfirmAction
								label={removeLabel(domain.domain)}
								consequence={removeConsequence}
								tone="danger"
								errorMessage={errorMessage}
								onConfirm={async () => {
									await onRemove(domain);
								}}
							>
								{(open) => (
									<Tooltip label={removeLabel(domain.domain)}>
										<ActionIcon variant="subtle" color="neutral" aria-label={removeLabel(domain.domain)} onClick={open}>
											<IconTrash size="1.1em" aria-hidden />
										</ActionIcon>
									</Tooltip>
								)}
							</ConfirmAction>
						)}
					</Group>
				}
			/>

			{domain.status !== "verified" && (record || onVerify) && (
				<Stack gap="sm" mt="sm" {...getStyles("verification")}>
					{record && (
						<>
							<Text size="sm" c="dimmed">
								{recordDescription}
							</Text>
							<Grid gap="sm">
								<Grid.Col span={{ base: 12, sm: 2 }}>
									<CopyField label={recordTypeLabel} value={record.type} />
								</Grid.Col>
								<Grid.Col span={{ base: 12, sm: 5 }}>
									<CopyField label={recordNameLabel} value={record.name} />
								</Grid.Col>
								<Grid.Col span={{ base: 12, sm: 5 }}>
									<CopyField label={recordValueLabel} value={record.value} />
								</Grid.Col>
							</Grid>
						</>
					)}

					{verification.failure && (
						<Alert color="danger" variant="light" role="alert" p="xs" {...getStyles("error")}>
							{verification.failure}
						</Alert>
					)}

					{onVerify && (
						<Group>
							<Button
								size="xs"
								variant="default"
								aria-label={verifyDomainLabel(domain.domain)}
								loading={verification.pending}
								onClick={() => verification.run(() => onVerify(domain))}
							>
								{verifyLabel}
							</Button>
						</Group>
					)}
				</Stack>
			)}
		</Box>
	);
}

export const DomainVerification = factory<DomainVerificationFactory>((_props) => {
	"use memo";

	const props = useProps("DomainVerification", defaultProps, _props);
	const {
		domains,
		onAdd,
		onVerify,
		onRemove,
		withBorder: withBorderProp,
		statusNamespace,
		statusLabels,
		emptyLabel,
		verifiedLabel,
		recordDescription,
		recordTypeLabel,
		recordNameLabel,
		recordValueLabel,
		verifyLabel,
		verifyDomainLabel,
		removeLabel,
		removeConsequence,
		domainLabel,
		domainPlaceholder,
		domainInvalidMessage,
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
	const getStyles = useStyles<DomainVerificationFactory>({
		name: "DomainVerification",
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
	const [settings] = useFormatSettings();
	const adding = useAsyncAction(errorMessage);
	const domainInput = useAddInput(adding, isDomain, domainInvalidMessage);

	const verifiedOn = (domain: WorkspaceDomain) =>
		domain.status === "verified" && domain.verifiedAt !== undefined
			? verifiedLabel(formatDate(domain.verifiedAt, "date", settings.locale, settings.timeZone, settings))
			: undefined;

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<RowList
					withBorder={withBorder}
					empty={domains.length === 0 && <EmptyState size="sm" description={emptyLabel} {...getStyles("empty")} />}
					{...getStyles("list")}
				>
					{domains.map((domain) => (
						<DomainRow
							key={domain.domain}
							domain={domain}
							description={verifiedOn(domain)}
							props={props}
							getStyles={getStyles}
						/>
					))}
				</RowList>

				{onAdd && (
					<Box
						component="form"
						noValidate
						onSubmit={domainInput.onSubmit(
							(value) => domains.some(({ domain }) => domain.toLowerCase() === value) || onAdd(value),
						)}
						{...getStyles("form")}
					>
						<TextInput
							label={domainLabel}
							placeholder={domainPlaceholder}
							{...domainInput.inputProps}
							inputContainer={domainInput.inputContainer(addLabel)}
						/>
					</Box>
				)}
			</Stack>
		</Box>
	);
});

DomainVerification.displayName = "mantine-saas-kit/DomainVerification";
