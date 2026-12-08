/** Resources: what a definition gives */
export const resourceNavigation = [
	{
		label: "Components",
		components: [
			"resources/ResourceForm",
			"resources/ResourceGate",
			"resources/ResourceLink",
			"resources/ResourceListPage",
			"resources/ResourceMultiSelect",
			"resources/ResourcePage",
			"resources/ResourcePalette",
			"resources/ResourceSelect",
			"resources/ResourceTable",
		],
	},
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
			"fields/enum",
			"fields/file",
			"fields/iban",
			"fields/json",
			"fields/language",
			"fields/longtext",
			"fields/money",
			"fields/multienum",
			"fields/number",
			"fields/relation",
			"fields/siren",
			"fields/siret",
			"fields/tags",
			"fields/text",
			"fields/timezone",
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
	{ label: "Dashboards", components: ["Dashboard", "MetricCard", "MetricsDashboard", "UsageMeter"] },
	{ label: "Records", components: ["ActivityTimeline", "CommentsThread", "RecordDetails", "RecordDrawer"] },
	{ label: "Access", components: ["InviteMembers", "MembersTable", "PermissionMatrix"] },
	{ label: "Sign-in", components: ["SignInCard"] },
	{
		label: "Developers",
		components: [
			"ApiKeysTable",
			"ApiScopesPicker",
			"CreateApiKey",
			"CreateWebhook",
			"WebhookDeliveries",
			"WebhooksTable",
		],
	},
	{ label: "Billing", components: ["InvoicesTable", "PricingTable"] },
	{ label: "Files", components: ["FileList", "FilePreview"] },
	{ label: "Operations", components: ["AuditLog", "RunAttempts", "RunsTable", "StepGraph", "WorkflowGraph"] },
];

/** Primitives: what Mantine lacks, usable without a resource */
export const navigation = [
	{
		label: "Elements",
		components: [
			"ActorChip",
			"CopyableText",
			"CopyField",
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
	{ label: "Containers", components: ["AsyncState", "InfiniteFeed", "ListRow", "Panel", "ScrollPane", "SplitView"] },
	{
		label: "Forms",
		components: [
			"AutosaveStatus",
			"FieldInput",
			"FormErrorSummary",
			"FormSection",
			"InlineEdit",
			"NewPasswordInput",
			"SaveBar",
			"SchemaForm",
			"SettingRow",
			"StepFlow",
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
		name: "Tracker",
		description: "An issue tracker demo",
		to: "/examples/tracker",
	},
	{
		name: "Back office",
		description: "A subscription business's admin panel",
		to: "/examples/backoffice",
	},
];
