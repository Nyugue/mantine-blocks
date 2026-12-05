export const navigation = [
	{
		label: "Elements",
		components: [
			"ActorChip",
			"CopyableText",
			"CopyField",
			"DiffView",
			"ShortcutHint",
			"StatusBadge",
			"TruncatedText",
			"UserChip",
			"UserStack",
		],
	},
	{ label: "Format", components: ["DateText", "MoneyText", "NumberText", "PercentDelta", "RelativeTime"] },
	{ label: "Containers", components: ["AsyncState", "InfiniteFeed", "Panel", "ScrollPane"] },
	{
		label: "Inputs",
		components: [
			"AddressInput",
			"CountrySelect",
			"CurrencySelect",
			"DateRangeInput",
			"DateRangePicker",
			"DurationInput",
			"EntityMultiSelect",
			"EntitySelect",
			"IbanInput",
			"LanguageSelect",
			"MoneyInput",
			"NewPasswordInput",
			"SirenInput",
			"SiretInput",
			"TimezoneSelect",
			"VatNumberInput",
		],
	},
	{
		label: "Filters",
		components: [
			"AdvancedFilterBuilder",
			"BooleanFilter",
			"DateFilter",
			"EnumFilter",
			"FilterBar",
			"FilterScope",
			"ViewScope",
			"FilterSidebar",
			"MoneyFilter",
			"NumberFilter",
			"RelationFilter",
			"TextFilter",
		],
	},
	{ label: "Dashboards", components: ["ChartCard", "Dashboard", "StatCard", "UsageMeter"] },
	{ label: "Tables", components: ["BulkEditor", "ColumnsMenu", "ExportDialog", "SavedViews", "SelectionBar"] },
	{ label: "Data", components: ["KanbanBoard", "RecordTable"] },
	{
		label: "Forms",
		components: [
			"AutosaveStatus",
			"FormErrorSummary",
			"FormSection",
			"InlineEdit",
			"SaveBar",
			"SchemaForm",
			"SettingRow",
			"StepFlow",
		],
	},
	{ label: "Actions", components: ["ConfirmAction", "PermissionGate"] },
	{ label: "Records", components: ["ActivityTimeline", "CommentsThread", "RecordDrawer", "StatusMenu"] },
	{ label: "Operations", components: ["AuditLog"] },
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
		],
	},
	{ label: "Access", components: ["InviteMembers", "MembersTable", "PermissionMatrix"] },
	{ label: "Sign-in", components: ["SignInCard"] },
	{ label: "Developers", components: ["ApiKeysTable", "ApiScopesPicker", "CreateApiKey"] },
	{ label: "Billing", components: ["InvoicesTable"] },
];

export const hookNavigation = [
	{ label: "Forms", components: ["hooks/useAutosave", "hooks/useUnsavedChangesGuard"] },
	{
		label: "Refine",
		components: ["hooks/useAccess", "hooks/useResourceFilters", "hooks/useResourceSelect", "hooks/useResourceTable"],
	},
];

export const refineNavigation = [
	{
		label: "Components",
		components: ["refine/CommandPalette", "refine/PermissionGate", "refine/ResourceLink", "refine/SchemaForm"],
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
