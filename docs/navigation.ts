/** Resources: what a definition gives */
export const resourceNavigation = [
	{
		label: "Components",
		components: [
			"resources/RecordPage",
			"resources/ResourceForm",
			"resources/ResourceGate",
			"resources/ResourceLink",
			"resources/ResourceMultiSelect",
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
			"fields/country",
			"fields/currency",
			"fields/date",
			"fields/duration",
			"fields/enum",
			"fields/iban",
			"fields/language",
			"fields/money",
			"fields/number",
			"fields/relation",
			"fields/siren",
			"fields/siret",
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
			"FilterSidebar",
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
	{ label: "Dashboards", components: ["ChartCard", "Dashboard", "StatCard", "UsageMeter"] },
	{ label: "Records", components: ["ActivityTimeline", "CommentsThread", "RecordDetails", "RecordDrawer"] },
	{ label: "Access", components: ["InviteMembers", "MembersTable", "PermissionMatrix"] },
	{ label: "Sign-in", components: ["SignInCard"] },
	{ label: "Developers", components: ["ApiKeysTable", "ApiScopesPicker", "CreateApiKey"] },
	{ label: "Billing", components: ["InvoicesTable"] },
	{ label: "Operations", components: ["AuditLog"] },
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
			"PercentDelta",
			"ShortcutHint",
			"StatusBadge",
			"TruncatedText",
			"UserChip",
			"UserStack",
		],
	},
	{ label: "Containers", components: ["AsyncState", "InfiniteFeed", "Panel", "ScrollPane"] },
	{
		label: "Forms",
		components: [
			"AutosaveStatus",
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
