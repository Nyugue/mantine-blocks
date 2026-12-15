/** Field types, each with its filter, input and display */
export const fieldNavigation = [
	{
		label: "Field types",
		components: [
			"fields/address",
			"fields/boolean",
			"fields/checkbox",
			"fields/color",
			"fields/country",
			"fields/currency",
			"fields/date",
			"fields/duration",
			"fields/email",
			"fields/enum",
			"fields/file",
			"fields/iban",
			"fields/json",
			"fields/language",
			"fields/longtext",
			"fields/money",
			"fields/multienum",
			"fields/multirelation",
			"fields/number",
			"fields/phone",
			"fields/relation",
			"fields/siren",
			"fields/siret",
			"fields/tags",
			"fields/text",
			"fields/time",
			"fields/timezone",
			"fields/url",
			"fields/vat",
		],
	},
];

/** Blocks: whole features and pages of an app, each fed through props */
export const blockNavigation = [
	{
		label: "Lists",
		components: [
			"FilterScope",
			"ViewScope",
			"FilterBar",
			"AdvancedFilterBuilder",
			"RecordTable",
			"ColumnsMenu",
			"SavedViews",
			"SelectionBar",
			"BulkEditor",
			"ExportDialog",
			"KanbanBoard",
			"hooks/useFieldColumns",
			"hooks/useView",
		],
	},
	{ label: "Dashboards", components: ["Dashboard", "MetricCard", "OnboardingChecklist"] },
	{ label: "Records", components: ["ActivityTimeline", "CommentsThread", "RecordDetails", "RecordDrawer"] },
	{ label: "Files", components: ["FileList", "FilePreview"] },
	{ label: "Operations", components: ["AuditLog", "StepGraph", "WorkflowGraph"] },
];

/** SaaS kit: the pages every SaaS app has */
export const saasKitNavigation = [
	{
		label: "Sign-in",
		components: [
			"SignInCard",
			"SignInSplit",
			"SignUpCard",
			"ForgotPasswordCard",
			"CheckEmailCard",
			"ResetPasswordCard",
			"MfaChallengeCard",
			"ReauthModal",
			"SessionExpiredCard",
			"WorkspacePicker",
			"NewPasswordInput",
		],
	},
	{
		label: "Workspaces",
		components: ["WorkspaceSwitcher", "InviteMembers", "AcceptInviteCard", "MembersTable", "WorkspaceSettings"],
	},
	{
		label: "Access",
		components: [
			"PermissionMatrix",
			"RoleEditor",
			"ShareDialog",
			"ShareSettings",
			"AccessExplainer",
			"DomainVerification",
			"SsoSetup",
			"GroupRoleMapping",
			"IpAllowlist",
		],
	},
	{
		label: "Billing",
		components: [
			"BillingOverview",
			"PaymentMethodCard",
			"PricingTable",
			"PlanChangeSummary",
			"ChangePlan",
			"InvoicesTable",
			"UsageMeter",
			"SeatsInput",
			"TrialEndingBanner",
			"PaymentFailedBanner",
			"CancelSubscription",
			"UpgradeGate",
			"RefundForm",
			"RefundModal",
		],
	},
	{
		label: "Developers",
		components: [
			"ApiKeysTable",
			"ApiScopesPicker",
			"CreateApiKey",
			"CreateWebhook",
			"WebhooksTable",
			"WebhookDeliveries",
			"CodeSnippetTabs",
		],
	},
	{
		label: "Account",
		components: [
			"ProfileSection",
			"RegionalSettings",
			"AppearanceSettings",
			"PersonalDataSection",
			"MfaSetup",
			"RecoveryCodes",
			"PasskeysList",
			"SessionsList",
			"ConnectedAccounts",
			"NotificationPreferences",
		],
	},
	{ label: "Jobs", components: ["RunsTable", "RunAttempts"] },
];

/** Primitives: what Mantine lacks, usable without a resource */
export const navigation = [
	{
		label: "Elements",
		components: [
			"CopyableText",
			"DiffView",
			"FieldValue",
			"PercentDelta",
			"ShortcutHint",
			"StatusBadge",
			"TruncatedText",
			"UserChip",
			"UserStack",
		],
	},
	{ label: "Containers", components: ["AsyncState", "InfiniteFeed", "ListRow", "Panel", "SplitView"] },
	{
		label: "Forms",
		components: [
			"AutosaveStatus",
			"CopyField",
			"FieldInput",
			"FormSection",
			"InlineEdit",
			"SaveBar",
			"SchemaForm",
			"StepWizard",
			"hooks/useAutosave",
			"hooks/useUnsavedChangesGuard",
		],
	},
	{ label: "Actions", components: ["ConfirmAction", "PermissionGate", "StatusMenu"] },
	{
		label: "App frame",
		components: [
			"AppFrame",
			"CommandPalette",
			"DevTools",
			"PageHeader",
			"SettingsLayout",
			"ShortcutsDialog",
			"SidebarNav",
			"TenantSwitcher",
			"SystemBanner",
			"UserMenu",
			"hooks/useActions",
		],
	},
];

export const examples = [
	{
		name: "E-commerce",
		description: "react-admin's e-commerce demo",
		to: "/examples/ecommerce",
	},
];

export const saasExamples = [
	{
		name: "Northwind Analytics",
		description: "Sign-in, members, billing, security and developer settings",
		to: "/examples/saas",
	},
];
