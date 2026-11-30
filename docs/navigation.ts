export const navigation = [
	{
		label: "Elements",
		components: [
			"ActorChip",
			"CopyableId",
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
	{ label: "Containers", components: ["AsyncState", "Panel", "ScrollPane"] },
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
			"FilterSidebar",
			"MoneyFilter",
			"NumberFilter",
			"RelationFilter",
			"TextFilter",
		],
	},
	{ label: "Actions", components: ["ConfirmAction", "PermissionGate", "SelectionBar"] },
];

export const examples = [
	{
		name: "Tracker",
		description: "An issue tracker demo",
		to: "/examples/tracker",
	},
];
