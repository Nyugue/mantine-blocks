import {
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Input,
	PasswordInput,
	Radio,
	SegmentedControl,
	Stack,
	type StylesApiProps,
	Switch,
	Text,
	Textarea,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { CopyField, ListRow, Locked, PermissionGate, useAsyncAction, useFormatSettings } from "mantine-blocks";
import { type ReactNode, useId, useRef, useState } from "react";

export type SsoConfig =
	| {
			protocol: "saml";
			/** Where the identity provider publishes its metadata, in place of `metadataXml` */
			metadataUrl?: string;
			/** The identity provider's metadata, pasted, in place of `metadataUrl` */
			metadataXml?: string;
			/** Members of the verified domains have to sign in through single sign-on */
			enforced: boolean;
	  }
	| {
			protocol: "oidc";
			/** Such as "https://login.example.com" */
			issuer: string;
			clientId: string;
			/** Left out to keep the saved secret, which the app doesn't have to pass back */
			clientSecret?: string;
			/** Members of the verified domains have to sign in through single sign-on */
			enforced: boolean;
	  };

/** The app's values that the admin copies into the identity provider */
export interface SsoServiceProvider {
	/** The SAML entity ID, also called audience URI */
	entityId?: string;
	/** The SAML assertion consumer service URL, where the identity provider sends its responses */
	acsUrl?: string;
	/** The OpenID Connect redirect URI, also called callback URL */
	redirectUri?: string;
}

export type SsoSetupStylesNames =
	| "root"
	| "protocol"
	| "section"
	| "sectionTitle"
	| "sectionDescription"
	| "enforced"
	| "error"
	| "test"
	| "actions";

export interface SsoSetupProps extends BoxProps, StylesApiProps<SsoSetupFactory>, ElementProps<"form", "onSubmit"> {
	/** The values each protocol needs from the app, which the section for the identity provider shows to copy */
	serviceProvider: SsoServiceProvider;
	/** The saved configuration, which the fields start with */
	defaultValues?: SsoConfig;
	/** The verified domains, whose members have to sign in through single sign-on once it's required */
	domains: string[];
	/** Saves the configuration. It may be async: the button stays pending and the form shows the error if it throws. */
	onSubmit: (config: SsoConfig) => unknown;
	/** Adds a button that tries signing in with the saved configuration. It may be async: the button stays pending and the form shows the error if it throws. */
	onTest?: () => unknown;
	/** @default "Protocol" */
	protocolLabel?: string;
	/** @default "SAML" */
	samlLabel?: string;
	/** @default "OpenID Connect" */
	oidcLabel?: string;
	/** @default "In your identity provider" */
	serviceProviderTitle?: ReactNode;
	/** @default "Add an app for single sign-on in your identity provider, and give it these values." */
	serviceProviderDescription?: ReactNode;
	/** @default "Entity ID" */
	entityIdLabel?: string;
	/** @default "ACS URL" */
	acsUrlLabel?: string;
	/** @default "Redirect URI" */
	redirectUriLabel?: string;
	/** @default "From your identity provider" */
	identityProviderTitle?: ReactNode;
	/** @default "Copy these from the app you added in your identity provider." */
	identityProviderDescription?: ReactNode;
	/** Names the choice between a URL and pasted XML, and the field that follows it @default "Metadata" */
	metadataLabel?: string;
	/** @default "URL" */
	metadataUrlLabel?: string;
	/** @default "https://idp.example.com/metadata.xml" */
	metadataUrlPlaceholder?: string;
	/** @default "XML" */
	metadataXmlLabel?: string;
	/** @default "<EntityDescriptor …>" */
	metadataXmlPlaceholder?: string;
	/** @default "Issuer URL" */
	issuerLabel?: string;
	/** @default "https://login.example.com" */
	issuerPlaceholder?: string;
	/** @default "Client ID" */
	clientIdLabel?: string;
	/** @default "Client secret" */
	clientSecretLabel?: string;
	/** Under the client secret while a saved one is kept @default "Leave it empty to keep the saved secret." */
	keepSecretDescription?: ReactNode;
	/** @default "Require single sign-on" */
	enforcedLabel?: string;
	/** @default (domains) => `Members with an email address at ${domains} must sign in through your identity provider.` */
	enforcedDescription?: (domains: string) => ReactNode;
	/** Why single sign-on can't be required while there's no verified domain @default "Verify a domain first, so single sign-on knows which members to require it for." */
	noDomainReason?: ReactNode;
	/** @default "Fill in this field" */
	requiredMessage?: ReactNode;
	/** @default "Enter an https:// address" */
	urlInvalidMessage?: ReactNode;
	/** @default "Test sign-in" */
	testLabel?: string;
	/** Disables the test button while the form has changes @default "Save your changes to test them" */
	unsavedTestReason?: ReactNode;
	/** Shown once `onTest` succeeds @default "Signing in through your identity provider works." */
	testPassedMessage?: ReactNode;
	/** @default "Save" */
	saveLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SsoSetupFactory = Factory<{
	props: SsoSetupProps;
	ref: HTMLFormElement;
	stylesNames: SsoSetupStylesNames;
}>;

const defaultProps = {
	protocolLabel: "Protocol",
	samlLabel: "SAML",
	oidcLabel: "OpenID Connect",
	serviceProviderTitle: "In your identity provider",
	serviceProviderDescription: "Add an app for single sign-on in your identity provider, and give it these values.",
	entityIdLabel: "Entity ID",
	acsUrlLabel: "ACS URL",
	redirectUriLabel: "Redirect URI",
	identityProviderTitle: "From your identity provider",
	identityProviderDescription: "Copy these from the app you added in your identity provider.",
	metadataLabel: "Metadata",
	metadataUrlLabel: "URL",
	metadataUrlPlaceholder: "https://idp.example.com/metadata.xml",
	metadataXmlLabel: "XML",
	metadataXmlPlaceholder: "<EntityDescriptor …>",
	issuerLabel: "Issuer URL",
	issuerPlaceholder: "https://login.example.com",
	clientIdLabel: "Client ID",
	clientSecretLabel: "Client secret",
	keepSecretDescription: "Leave it empty to keep the saved secret.",
	enforcedLabel: "Require single sign-on",
	enforcedDescription: (domains: string) =>
		`Members with an email address at ${domains} must sign in through your identity provider.`,
	noDomainReason: "Verify a domain first, so single sign-on knows which members to require it for.",
	requiredMessage: "Fill in this field",
	urlInvalidMessage: "Enter an https:// address",
	testLabel: "Test sign-in",
	unsavedTestReason: "Save your changes to test them",
	testPassedMessage: "Signing in through your identity provider works.",
	saveLabel: "Save",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SsoSetupProps>;

interface Draft {
	protocol: SsoConfig["protocol"];
	metadataSource: "url" | "xml";
	metadataUrl: string;
	metadataXml: string;
	issuer: string;
	clientId: string;
	clientSecret: string;
	enforced: boolean;
}

type Field = "metadataUrl" | "metadataXml" | "issuer" | "clientId" | "clientSecret";

const draftOf = (config: SsoConfig | undefined): Draft => {
	const saml = config?.protocol === "saml" ? config : undefined;
	const oidc = config?.protocol === "oidc" ? config : undefined;

	return {
		protocol: config?.protocol ?? "saml",
		metadataSource: saml?.metadataXml ? "xml" : "url",
		metadataUrl: saml?.metadataUrl ?? "",
		metadataXml: saml?.metadataXml ?? "",
		issuer: oidc?.issuer ?? "",
		clientId: oidc?.clientId ?? "",
		clientSecret: oidc?.clientSecret ?? "",
		enforced: config?.enforced ?? false,
	};
};

const configOf = (draft: Draft): SsoConfig => {
	if (draft.protocol === "saml")
		return draft.metadataSource === "url"
			? { protocol: "saml", metadataUrl: draft.metadataUrl.trim(), enforced: draft.enforced }
			: { protocol: "saml", metadataXml: draft.metadataXml.trim(), enforced: draft.enforced };

	const clientSecret = draft.clientSecret.trim();

	return {
		protocol: "oidc",
		issuer: draft.issuer.trim(),
		clientId: draft.clientId.trim(),
		...(clientSecret !== "" && { clientSecret }),
		enforced: draft.enforced,
	};
};

const sameConfig = (a: SsoConfig, b: SsoConfig) => JSON.stringify(a) === JSON.stringify(b);

const secure = (url: string) => URL.canParse(url) && new URL(url).protocol === "https:";

export const SsoSetup = factory<SsoSetupFactory>((_props) => {
	"use memo";

	const props = useProps("SsoSetup", defaultProps, _props);
	const {
		serviceProvider,
		defaultValues,
		domains,
		onSubmit,
		onTest,
		protocolLabel,
		samlLabel,
		oidcLabel,
		serviceProviderTitle,
		serviceProviderDescription,
		entityIdLabel,
		acsUrlLabel,
		redirectUriLabel,
		identityProviderTitle,
		identityProviderDescription,
		metadataLabel,
		metadataUrlLabel,
		metadataUrlPlaceholder,
		metadataXmlLabel,
		metadataXmlPlaceholder,
		issuerLabel,
		issuerPlaceholder,
		clientIdLabel,
		clientSecretLabel,
		keepSecretDescription,
		enforcedLabel,
		enforcedDescription,
		noDomainReason,
		requiredMessage,
		urlInvalidMessage,
		testLabel,
		unsavedTestReason,
		testPassedMessage,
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

	const getStyles = useStyles<SsoSetupFactory>({
		name: "SsoSetup",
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

	const id = useId();
	const [{ locale }] = useFormatSettings();
	const saving = useAsyncAction(errorMessage);
	const testing = useAsyncAction(errorMessage);

	const [draft, setDraft] = useState(() => draftOf(defaultValues));
	const [saved, setSaved] = useState(() => configOf(draftOf(defaultValues)));
	const [submitted, setSubmitted] = useState(false);
	const [tested, setTested] = useState(false);
	const metadataUrlInput = useRef<HTMLInputElement>(null);
	const metadataXmlInput = useRef<HTMLTextAreaElement>(null);
	const issuerInput = useRef<HTMLInputElement>(null);
	const clientIdInput = useRef<HTMLInputElement>(null);
	const clientSecretInput = useRef<HTMLInputElement>(null);

	const update = (change: Partial<Draft>) => setDraft({ ...draft, ...change });

	const config = configOf(draft);
	const changed = !sameConfig(config, saved);
	const keepsSecret = saved.protocol === "oidc" && saved.clientSecret === undefined;
	const lockedReason = domains.length === 0 ? noDomainReason : undefined;

	const required = (value: string) => (value.trim() === "" ? requiredMessage : undefined);
	const url = (value: string) => required(value) ?? (secure(value.trim()) ? undefined : urlInvalidMessage);
	const errors: Partial<Record<Field, ReactNode>> =
		draft.protocol === "saml"
			? draft.metadataSource === "url"
				? { metadataUrl: url(draft.metadataUrl) }
				: { metadataXml: required(draft.metadataXml) }
			: {
					issuer: url(draft.issuer),
					clientId: required(draft.clientId),
					clientSecret: keepsSecret ? undefined : required(draft.clientSecret),
				};
	const shown = (field: Field) => submitted && errors[field];

	const submit = () => {
		setSubmitted(true);
		const first = (Object.keys(errors) as Field[]).find((field) => errors[field]);
		if (first) {
			({
				metadataUrl: metadataUrlInput,
				metadataXml: metadataXmlInput,
				issuer: issuerInput,
				clientId: clientIdInput,
				clientSecret: clientSecretInput,
			})[first].current?.focus();
			return;
		}

		saving.run(async () => {
			await onSubmit(config);
			setSaved(config);
			setSubmitted(false);
			setTested(false);
			testing.clearFailure();
		});
	};

	const test = (run: () => unknown) => {
		setTested(false);
		testing.run(async () => {
			await run();
			setTested(true);
		});
	};

	const section = (title: ReactNode, description: ReactNode, children: ReactNode) => (
		<Stack gap="sm" {...getStyles("section")}>
			<div>
				<Text fw={500} {...getStyles("sectionTitle")}>
					{title}
				</Text>
				<Text size="sm" c="dimmed" {...getStyles("sectionDescription")}>
					{description}
				</Text>
			</div>
			{children}
		</Stack>
	);

	const providerValues =
		draft.protocol === "saml"
			? [
					{ label: entityIdLabel, value: serviceProvider.entityId },
					{ label: acsUrlLabel, value: serviceProvider.acsUrl },
				]
			: [{ label: redirectUriLabel, value: serviceProvider.redirectUri }];
	const copied = providerValues.filter((entry): entry is { label: string; value: string } => Boolean(entry.value));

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
			<Stack gap="xl">
				<Input.Wrapper
					label={protocolLabel}
					labelElement="div"
					labelProps={{ id: `${id}-protocol` }}
					withBlockChildren
					{...getStyles("protocol")}
				>
					<SegmentedControl
						fullWidth
						aria-labelledby={`${id}-protocol`}
						data={[
							{ value: "saml" as const, label: samlLabel },
							{ value: "oidc" as const, label: oidcLabel },
						]}
						value={draft.protocol}
						onChange={(protocol) => update({ protocol })}
					/>
				</Input.Wrapper>

				{copied.length > 0 &&
					section(
						serviceProviderTitle,
						serviceProviderDescription,
						copied.map(({ label, value }) => <CopyField key={label} label={label} value={value} />),
					)}

				{section(
					identityProviderTitle,
					identityProviderDescription,
					draft.protocol === "saml" ? (
						<Stack gap="xs">
							<Radio.Group
								label={metadataLabel}
								value={draft.metadataSource}
								onChange={(metadataSource) => update({ metadataSource })}
							>
								<Group gap="lg" mt="xs">
									<Radio value="url" label={metadataUrlLabel} />
									<Radio value="xml" label={metadataXmlLabel} />
								</Group>
							</Radio.Group>
							{draft.metadataSource === "url" ? (
								<TextInput
									ref={metadataUrlInput}
									type="url"
									aria-label={metadataLabel}
									placeholder={metadataUrlPlaceholder}
									required
									value={draft.metadataUrl}
									onChange={(event) => update({ metadataUrl: event.currentTarget.value })}
									error={shown("metadataUrl")}
								/>
							) : (
								<Textarea
									ref={metadataXmlInput}
									aria-label={metadataLabel}
									placeholder={metadataXmlPlaceholder}
									required
									autosize
									minRows={4}
									maxRows={12}
									spellCheck={false}
									data-monospace
									value={draft.metadataXml}
									onChange={(event) => update({ metadataXml: event.currentTarget.value })}
									error={shown("metadataXml")}
								/>
							)}
						</Stack>
					) : (
						<>
							<TextInput
								ref={issuerInput}
								type="url"
								label={issuerLabel}
								placeholder={issuerPlaceholder}
								required
								value={draft.issuer}
								onChange={(event) => update({ issuer: event.currentTarget.value })}
								error={shown("issuer")}
							/>
							<TextInput
								ref={clientIdInput}
								label={clientIdLabel}
								placeholder={clientIdLabel}
								required
								autoComplete="off"
								spellCheck={false}
								value={draft.clientId}
								onChange={(event) => update({ clientId: event.currentTarget.value })}
								error={shown("clientId")}
							/>
							<PasswordInput
								ref={clientSecretInput}
								label={clientSecretLabel}
								placeholder={clientSecretLabel}
								description={keepsSecret && keepSecretDescription}
								required={!keepsSecret}
								autoComplete="new-password"
								value={draft.clientSecret}
								onChange={(event) => update({ clientSecret: event.currentTarget.value })}
								error={shown("clientSecret")}
							/>
						</>
					),
				)}

				<ListRow
					label={lockedReason ? <Locked label={enforcedLabel} reason={lockedReason} /> : enforcedLabel}
					description={
						!lockedReason && enforcedDescription(new Intl.ListFormat(locale, { type: "disjunction" }).format(domains))
					}
					{...getStyles("enforced")}
				>
					<Switch
						checked={draft.enforced}
						disabled={Boolean(lockedReason)}
						onChange={(event) => update({ enforced: event.currentTarget.checked })}
					/>
				</ListRow>

				{saving.failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{saving.failure}
					</Alert>
				)}

				{!changed && testing.failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("test")}>
						{testing.failure}
					</Alert>
				)}

				{!changed && tested && (
					<Alert color="success" variant="light" role="status" {...getStyles("test")}>
						{testPassedMessage}
					</Alert>
				)}

				<Group justify="flex-end" gap="sm" {...getStyles("actions")}>
					{onTest && (
						<PermissionGate disabledReason={changed ? unsavedTestReason : undefined}>
							<Button variant="default" loading={testing.pending} onClick={() => test(onTest)}>
								{testLabel}
							</Button>
						</PermissionGate>
					)}
					<Button type="submit" loading={saving.pending} disabled={!changed}>
						{saveLabel}
					</Button>
				</Group>
			</Stack>
		</Box>
	);
});

SsoSetup.displayName = "mantine-saas-kit/SsoSetup";
