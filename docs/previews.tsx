import {
	Box,
	Button,
	Center,
	Checkbox,
	ColorInput,
	DataList,
	FileInput,
	Group,
	Image,
	JsonInput,
	Menu,
	MultiSelect,
	Stack,
	TagsInput,
	Text,
	Textarea,
	TextInput,
} from "@mantine/core";
import {
	IconBrandGithub,
	IconBrandGoogle,
	IconCircleDot,
	IconDownload,
	IconExternalLink,
	IconFolder,
	IconInbox,
	IconKey,
	IconListDetails,
	IconPencil,
	IconPlus,
	IconSend,
	IconSettings,
	IconUser,
	IconUserPlus,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import {
	ActivityTimeline,
	AddressInput,
	AdvancedFilterBuilder,
	AppFrame,
	AsyncState,
	AuditLog,
	AutosaveStatus,
	BooleanFilter,
	BulkEditor,
	CodeSnippetTabs,
	ColumnsMenu,
	CommandPalette,
	CommentsThread,
	ConfirmAction,
	CopyableText,
	CopyField,
	CountrySelect,
	CurrencySelect,
	Dashboard,
	DateFilter,
	DetailPage,
	DevTools,
	DiffView,
	DurationInput,
	EnumFilter,
	ExportDialog,
	FavoriteToggle,
	type FieldDefinition,
	FieldInput,
	FieldValue,
	FileList,
	FilterBar,
	type FilterNode,
	FilterScope,
	FormSection,
	IbanInput,
	InfiniteFeed,
	InlineEdit,
	KanbanBoard,
	LanguageSelect,
	ListRow,
	MetricCard,
	MoneyInput,
	MoneyText,
	NumberFilter,
	PageHeader,
	Panel,
	PercentDelta,
	PermissionGate,
	PictureInput,
	RecordDetails,
	RecordDrawer,
	RecordTable,
	RelationFilter,
	RunAttempts,
	RunsTable,
	SaveBar,
	SavedViews,
	SchemaForm,
	type ScopedShortcut,
	SelectionBar,
	SettingsLayout,
	ShortcutHint,
	ShortcutsDialog,
	SidebarNav,
	SirenInput,
	SiretInput,
	SplitView,
	StatusBadge,
	StatusMenu,
	StepGraph,
	StepWizard,
	SystemBanner,
	TenantSwitcher,
	TextFilter,
	TimezoneSelect,
	TruncatedText,
	UserChip,
	UserMenu,
	UserStack,
	useShortcutScope,
	VatNumberInput,
	ViewScope,
	WorkflowGraph,
} from "mantine-blocks";
import {
	AcceptInviteCard,
	ApiKeysTable,
	ApiScopesPicker,
	AppearanceSettings,
	BillingOverview,
	CancelSubscription,
	ChangePassword,
	ChangePlan,
	CheckEmailCard,
	ConnectedAccounts,
	CreateApiKey,
	CreateWebhook,
	CreateWorkspaceCard,
	DomainVerification,
	ForgotPasswordCard,
	InviteMembers,
	InvoicesTable,
	IpAllowlist,
	LinkAccountCard,
	MembersTable,
	MfaChallengeCard,
	MfaSetup,
	NewPasswordInput,
	NotificationInbox,
	NotificationPreferences,
	PasskeysList,
	PaymentFailedBanner,
	PaymentMethodCard,
	PermissionMatrix,
	PlanChangeSummary,
	PricingTable,
	passwordRules,
	ReauthModal,
	RecoveryCodes,
	RegionalSettings,
	ResetPasswordCard,
	RoleEditor,
	SeatsInput,
	SessionsList,
	ShareDialog,
	SignInCard,
	SignInSplit,
	SignUpCard,
	SsoSetup,
	TrialEndingBanner,
	UpgradeGate,
	UsageMeter,
	WebhookDeliveries,
	WebhooksTable,
	WorkspacePicker,
	WorkspaceSwitcher,
} from "mantine-saas-kit";
import type { ComponentType, ReactNode } from "react";
import { z } from "zod";
import { usage as onboardingChecklistDemo } from "../packages/mantine-blocks/src/components/OnboardingChecklist/demos/OnboardingChecklist.demo.usage";
import { usage as groupRoleMappingDemo } from "../packages/mantine-saas-kit/src/components/GroupRoleMapping/demos/GroupRoleMapping.demo.usage";
import { usage as personalDataSectionDemo } from "../packages/mantine-saas-kit/src/components/PersonalDataSection/demos/PersonalDataSection.demo.usage";

const people = [
	{ id: "usr_1", name: "Ada Moreau" },
	{ id: "usr_2", name: "Bruno Silva" },
	{ id: "usr_3", name: "Chloé Martin" },
];

const statuses = [
	{ value: "open", label: "Open" },
	{ value: "doing", label: "Doing" },
	{ value: "done", label: "Done" },
];

const fields: FieldDefinition[] = [
	{ name: "title", label: "Title", type: "text", filterable: true },
	{ name: "status", label: "Status", type: "enum", options: statuses, filterable: true },
	{
		name: "assignee",
		label: "Assignee",
		type: "relation",
		options: people.map(({ id, name }) => ({ value: id, label: name })),
	},
	{ name: "estimate", label: "Estimate", type: "number", filterable: true },
	{ name: "budget", label: "Budget", type: "money", filterable: true },
	{ name: "createdAt", label: "Created", type: "date", filterable: true },
	{ name: "blocked", label: "Blocked", type: "boolean", filterable: true },
];

const noSearch = async () => [];

const demoOf = (demo: { component?: ComponentType }) => (demo.component ? <demo.component /> : null);

const noop = () => {};

function Scope({ where, children }: { where?: FilterNode; children: ReactNode }) {
	return (
		<FilterScope fields={fields} defaultValue={{ search: "", where }}>
			{children}
		</FilterScope>
	);
}

function Zoom({ factor, children }: { factor: number; children: ReactNode }) {
	return <div style={{ zoom: factor, width: `${100 / factor}%` }}>{children}</div>;
}

function Frame({ scale, children }: { scale: number; children: ReactNode }) {
	return (
		<div
			style={{ position: "relative", alignSelf: "stretch", flex: 1, margin: "calc(var(--mantine-spacing-md) * -1)" }}
		>
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					width: `${100 / scale}%`,
					height: `${100 / scale}%`,
					transform: `scale(${scale})`,
					transformOrigin: "0 0",
				}}
			>
				{children}
			</div>
		</div>
	);
}

// Keeps an opened overlay inside its Frame, and the page scrolling and focusable
const inFrame = {
	withinPortal: false,
	trapFocus: false,
	lockScroll: false,
	returnFocus: false,
	transitionProps: { duration: 0 },
};

const weeklySignups = [
	{ week: "Nov 2", count: 12 },
	{ week: "Nov 9", count: 18 },
	{ week: "Nov 16", count: 9 },
	{ week: "Nov 23", count: 21 },
	{ week: "Nov 30", count: 16 },
];

const minutes = (count: number) => new Date(Date.now() + count * 60_000);

const payouts = [
	{ id: 1, at: minutes(-30), customer: "Acme Logistics", amount: 296625, status: "pending" },
	{ id: 2, at: minutes(-2 * 60), customer: "Orbit Foods", amount: 118000, status: "paid" },
	{ id: 3, at: minutes(-26 * 60), customer: "Kestrel Labs", amount: 54250, status: "paid" },
];

const orderStatuses = [
	{ value: "pending", label: "Pending" },
	{ value: "paid", label: "Paid" },
];

const apiScopes = [
	{ value: "issues", label: "Issues" },
	{ value: "comments", label: "Comments" },
	{ value: "members", label: "Members", readOnly: true },
];

const ada = { id: "usr_1", name: "Ada Moreau", email: "ada@example.com" };

const places = [
	{ href: "#inbox", label: "Inbox", icon: <IconInbox size={18} />, badge: 3 },
	{ href: "#issues", label: "Issues", icon: <IconListDetails size={18} /> },
	{ href: "#projects", label: "Projects", icon: <IconFolder size={18} /> },
];

const shortcuts: ScopedShortcut[] = [
	{ keys: "mod+K", description: "Open the command palette", handler: noop },
	{ keys: "/", description: "Search issues", handler: noop },
	{ keys: "j", description: "Next issue", handler: noop },
	{ keys: "k", description: "Previous issue", handler: noop },
];

const openPalette = {
	shortcut: null,
	forceOpened: true,
	yOffset: "var(--mantine-spacing-md)",
	navigation: [{ items: places }],
	...inFrame,
};

const permissionGate = (
	<Group gap="xs">
		<PermissionGate disabledReason="Paid invoices can't be edited">
			<Button>Edit</Button>
		</PermissionGate>
		<Button>Duplicate</Button>
	</Group>
);

const schemaForm = (
	<Zoom factor={0.6}>
		<SchemaForm
			schema={z.object({ name: z.string(), email: z.string() })}
			sections={[
				{
					title: "Company",
					description: "Shown on invoices",
					fields: [
						{ name: "name", label: "Name", type: "text" },
						{ name: "email", label: "Billing email", type: "text" },
					],
				},
			]}
			defaultValues={{ name: "Acme", email: "billing@acme.com" }}
			onSubmit={noop}
		/>
	</Zoom>
);

function ShortcutsPreview() {
	useShortcutScope(shortcuts);

	return <ShortcutsDialog opened shortcut={null} centered {...inFrame} />;
}

const componentPreviews: Record<string, ReactNode> = {
	OnboardingChecklist: <Zoom factor={0.6}>{demoOf(onboardingChecklistDemo)}</Zoom>,
	CopyableText: <CopyableText value="cus_8f2KqL" />,
	FavoriteToggle: <FavoriteToggle favoriteLabel="Acme Logistics" href="/customers/acme" />,
	DiffView: (
		<Zoom factor={0.8}>
			<DiffView
				changes={[
					{ field: "plan", label: "Plan", before: "Starter", after: "Business" },
					{ field: "seats", label: "Seats", before: 5, after: 12 },
				]}
			/>
		</Zoom>
	),
	ShortcutHint: (
		<Group gap="lg">
			<ShortcutHint keys="mod+K" size="md" />
			<ShortcutHint keys="mod+shift+P" size="md" />
		</Group>
	),
	StatusBadge: (
		<Group gap="xs" justify="center">
			<StatusBadge namespace="invoice" value="sent" />
			<StatusBadge namespace="invoice" value="paid" />
			<StatusBadge namespace="invoice" value="overdue" />
		</Group>
	),
	TruncatedText: (
		<Stack gap="xs" align="center">
			<TruncatedText value="Moved to annual billing after the sales call" maw={200} />
			<TruncatedText value="evt_1Px8f2KqLmN0pQrStUvWxYz9" mode="middle" maw={200} />
		</Stack>
	),
	UserChip: <UserChip user={{ name: "Ada Moreau", email: "ada@example.com" }} withEmail />,
	UserStack: (
		<UserStack
			users={["Ada Moreau", "Bilal Haddad", "Chen Wei", "Dana Okafor", "Emil Lindqvist"].map((name) => ({ name }))}
			size="md"
		/>
	),
	CopyField: <CopyField value="sk_live_51Hx8f2KqLmN0pQrStUv" w="100%" />,
	PictureInput: <PictureInput name="Ada Moreau" cropShape="circle" size="lg" onChange={noop} />,
	DevTools: <DevTools shortcut={null} panels={[{ label: "Background jobs", badge: 2, content: null }]} />,
	PercentDelta: (
		<Group gap="lg">
			<PercentDelta value={0.042} />
			<PercentDelta value={-0.018} />
			<PercentDelta value={0.031} goodWhen="down" />
		</Group>
	),

	AsyncState: (
		<Zoom factor={0.8}>
			<AsyncState empty emptyTitle="No payouts yet" emptyDescription="They start after the first charge." />
		</Zoom>
	),
	Panel: (
		<Zoom factor={0.8}>
			<Panel title="Payment terms">
				<Text size="sm">Due 30 days after the invoice date</Text>
			</Panel>
		</Zoom>
	),
	InfiniteFeed: (
		<Zoom factor={0.65}>
			<InfiniteFeed
				items={payouts}
				dayOf={(payout) => payout.at}
				renderItem={(payout) => (
					<Group justify="space-between">
						<Text size="sm">{payout.customer}</Text>
						<MoneyText value={payout.amount} size="sm" />
					</Group>
				)}
			/>
		</Zoom>
	),
	ListRow: (
		<Stack gap="sm" w={220}>
			<ListRow
				label="Nova Studio"
				description="Document mismatch"
				rightSection={<MoneyText value={296625} size="sm" />}
			/>
			<ListRow
				label="Orbit Foods"
				description="Proof of address"
				rightSection={<MoneyText value={48000} size="sm" />}
			/>
		</Stack>
	),
	SplitView: (
		<Zoom factor={0.6}>
			<SplitView
				h={200}
				w={420}
				listWidth={180}
				items={[
					{ id: 1, name: "Nova Studio", check: "Document mismatch" },
					{ id: 2, name: "Orbit Foods", check: "Proof of address" },
					{ id: 3, name: "Kestrel Labs", check: "New account" },
				]}
				defaultValue={1}
				renderItem={(item) => <ListRow label={item.name} description={item.check} />}
			>
				{(item) => (
					<Stack p="md" gap={4}>
						<Text fw={600}>{item.name}</Text>
						<Text size="sm" c="dimmed">
							{item.check}
						</Text>
					</Stack>
				)}
			</SplitView>
		</Zoom>
	),

	NewPasswordInput: (
		<Zoom factor={0.8}>
			<NewPasswordInput
				label="New password"
				defaultValue="tangerine42"
				rules={[passwordRules.minLength(12), passwordRules.number()]}
			/>
		</Zoom>
	),

	AdvancedFilterBuilder: (
		<Zoom factor={0.45}>
			<Scope
				where={{
					and: [
						{ field: "status", operator: "isAnyOf", value: ["open"] },
						{ field: "estimate", operator: "greaterThan", value: 4 },
					],
				}}
			>
				<AdvancedFilterBuilder />
			</Scope>
		</Zoom>
	),
	FilterBar: (
		<Zoom factor={0.7}>
			<Scope where={{ field: "status", operator: "isAnyOf", value: ["open"] }}>
				<FilterBar />
			</Scope>
		</Zoom>
	),
	FilterScope: (
		<Scope where={{ field: "status", operator: "isAnyOf", value: ["open"] }}>
			<Stack gap="xs" align="center">
				<EnumFilter field="status" label="Status" options={statuses} variant="chip" />
			</Stack>
		</Scope>
	),
	ViewScope: (
		<Zoom factor={0.7}>
			<ViewScope fields={fields} defaultValue={{ search: "invoice", where: { field: "blocked", operator: "isTrue" } }}>
				<FilterBar />
			</ViewScope>
		</Zoom>
	),

	FieldInput: (
		<Zoom factor={0.8}>
			<FieldInput type="money" label="Price" currency="EUR" value={129900} onChange={() => {}} />
		</Zoom>
	),
	FieldValue: (
		<Zoom factor={0.9}>
			<FieldValue type="money" value={129900} currency="EUR" />
		</Zoom>
	),
	MetricCard: (
		<Zoom factor={0.8}>
			<MetricCard
				label="Signups"
				data={weeklySignups}
				series={[{ name: "count" }]}
				withSparkline
				delta={0.042}
				deltaLabel="vs last week"
			/>
		</Zoom>
	),
	Dashboard: (
		<Zoom factor={0.6}>
			<Dashboard
				fields={fields}
				toolbar={<EnumFilter field="status" label="Status" options={statuses} />}
				metrics={[
					{ name: "preview-revenue", label: "Revenue", format: "money", query: () => 1186500 },
					{ name: "preview-orders", label: "Orders", query: () => 312 },
				]}
			/>
		</Zoom>
	),
	BulkEditor: (
		<Scope>
			<BulkEditor
				fields={["status"]}
				selection={{
					count: 3,
					props: { selectedRecords: [], onSelectedRecordsChange: noop },
					target: { records: [] },
					clear: noop,
				}}
				onApply={noop}
			>
				<Button leftSection={<IconPencil size="1em" />}>Edit 3 tasks</Button>
			</BulkEditor>
		</Scope>
	),
	ColumnsMenu: <ColumnsMenu dataTable={{ columns: [] }} size="sm" />,
	ExportDialog: (
		<Scope>
			<ExportDialog
				dataTable={{ columns: [] }}
				selection={{ count: 0, total: 140, target: { records: [] } }}
				fetchMatching={() => []}
			>
				<Button leftSection={<IconDownload size="1em" />}>Export</Button>
			</ExportDialog>
		</Scope>
	),
	SavedViews: (
		<SavedViews
			view={{ state: { search: "", page: 1, pageSize: 25, view: "1" }, update: noop, reset: noop }}
			views={[
				{ id: 1, name: "My open issues", state: { search: "", pageSize: 25 } },
				{ id: 2, name: "Bugs", state: { search: "", pageSize: 25 } },
			]}
			onSave={() => 1}
			w="100%"
		/>
	),
	SelectionBar: (
		<Frame scale={0.7}>
			<SelectionBar
				selection={{ count: 3, total: 140, canSelectAll: true, selectAll: noop, clear: noop }}
				withinPortal={false}
				transitionProps={{ duration: 0 }}
			>
				<Button variant="subtle">Edit</Button>
			</SelectionBar>
		</Frame>
	),

	KanbanBoard: (
		<Zoom factor={0.5}>
			<KanbanBoard
				columns={[
					{ value: "todo", label: "Todo" },
					{ value: "doing", label: "In progress", wipLimit: 1 },
					{ value: "done", label: "Done" },
				]}
				items={[
					{ id: 1, title: "Fix the invoice export", status: "todo" },
					{ id: 2, title: "Add tests for webhook retries", status: "todo" },
					{ id: 3, title: "Redesign the settings layout", status: "doing" },
					{ id: 4, title: "Audit API key rotation", status: "doing" },
					{ id: 5, title: "Document date range presets", status: "done" },
				]}
				columnOf={(task) => task.status}
				onMove={noop}
				renderCard={(task) => (
					<Text size="sm" fw={500}>
						{task.title}
					</Text>
				)}
				styles={{ columns: { overflow: "hidden" } }}
			/>
		</Zoom>
	),
	RecordTable: (
		<Zoom factor={0.55}>
			<RecordTable
				records={payouts}
				columns={[
					{ accessor: "customer", title: "Customer", type: "text" },
					{ accessor: "amount", title: "Amount", type: "money" },
					{ accessor: "status", title: "Status", type: "enum", statusNamespace: "order", options: orderStatuses },
				]}
				rowActions={(payout) => [
					{ label: `Open ${payout.customer}`, icon: <IconExternalLink size="1em" aria-hidden />, href: "#" },
				]}
			/>
		</Zoom>
	),
	RecordDetails: (
		<Zoom factor={0.8}>
			<RecordDetails
				record={payouts[0]}
				fields={[
					{ name: "customer", label: "Customer", type: "text", filterable: true },
					{ name: "amount", label: "Amount", type: "money", filterable: true },
					{
						name: "status",
						label: "Status",
						type: "enum",
						statusNamespace: "order",
						options: orderStatuses,
						filterable: true,
					},
				]}
				miw={260}
			/>
		</Zoom>
	),

	AutosaveStatus: (
		<Stack gap="xs">
			<AutosaveStatus status="saving" />
			<AutosaveStatus status="saved" />
			<AutosaveStatus status="failed" onRetry={noop} />
		</Stack>
	),
	FormSection: (
		<Zoom factor={0.6}>
			<FormSection title="Company" description="Shown on your invoices">
				<TextInput label="Name" defaultValue="Acme" />
				<TextInput label="Billing email" defaultValue="billing@acme.com" />
			</FormSection>
		</Zoom>
	),
	InlineEdit: (
		<Stack gap={4} w="100%">
			<InlineEdit
				field={{ name: "title", label: "Title", type: "text", filterable: true }}
				value="Login fails on Safari"
				onSave={noop}
			/>
			<InlineEdit
				field={{ name: "status", label: "Status", type: "enum", options: statuses, filterable: true }}
				value="doing"
				onSave={noop}
			/>
		</Stack>
	),
	SaveBar: (
		<div style={{ contain: "layout", width: "100%", height: "100%" }}>
			<Zoom factor={0.65}>
				<SaveBar dirty={false} saving onDiscard={noop} />
			</Zoom>
		</div>
	),
	SchemaForm: schemaForm,
	StepWizard: (
		<Zoom factor={0.6}>
			<StepWizard defaultActive={1} onFinish={noop} miw={420}>
				<StepWizard.Step label="Company" />
				<StepWizard.Step label="Billing">
					<TextInput label="Billing email" defaultValue="billing@acme.com" />
				</StepWizard.Step>
				<StepWizard.Step label="Review" />
			</StepWizard>
		</Zoom>
	),

	ConfirmAction: (
		<ConfirmAction label="Delete Acme Logistics" tone="danger" onConfirm={noop}>
			<Button variant="filled" color="danger">
				Delete customer
			</Button>
		</ConfirmAction>
	),
	PermissionGate: permissionGate,

	ActivityTimeline: (
		<Zoom factor={0.65}>
			<ActivityTimeline
				items={[
					{
						id: 1,
						at: minutes(-20),
						actor: { type: "user", name: "Ada Moreau" },
						icon: <IconCircleDot size="1em" />,
						tone: "info",
						title: "moved it from Todo to In progress",
					},
					{
						id: 2,
						at: minutes(-3 * 60),
						actor: { type: "user", name: "Bilal Haddad" },
						icon: <IconPencil size="1em" />,
						title: "changed the priority from Low to High",
					},
					{
						id: 3,
						at: minutes(-26 * 60),
						actor: { type: "user", name: "Chen Wei" },
						icon: <IconPlus size="1em" />,
						title: "created the issue",
					},
				]}
			/>
		</Zoom>
	),
	CommentsThread: (
		<Zoom factor={0.55}>
			<CommentsThread
				comments={[
					{
						id: 1,
						author: { id: "usr_2", name: "Bilal Haddad" },
						body: "The export times out on large accounts. @[Ada Moreau](usr_1) can you take a look?",
						createdAt: minutes(-26 * 60),
					},
					{ id: 2, author: ada, body: "On it, moving it to a background job.", createdAt: minutes(-3 * 60) },
				]}
				currentUser={ada}
				onSubmit={noop}
			/>
		</Zoom>
	),
	RecordDrawer: (
		<Frame scale={0.55}>
			<RecordDrawer opened onClose={noop} title="Fix the invoice export" snapPoints={[360, "90%"]} {...inFrame}>
				<DataList>
					<DataList.Item>
						<DataList.ItemLabel>Status</DataList.ItemLabel>
						<DataList.ItemValue>
							<StatusBadge namespace="issue" value="in_progress">
								In progress
							</StatusBadge>
						</DataList.ItemValue>
					</DataList.Item>
					<DataList.Item>
						<DataList.ItemLabel>Assignee</DataList.ItemLabel>
						<DataList.ItemValue>
							<UserChip user={ada} />
						</DataList.ItemValue>
					</DataList.Item>
					<DataList.Item>
						<DataList.ItemLabel>Estimate</DataList.ItemLabel>
						<DataList.ItemValue>3 points</DataList.ItemValue>
					</DataList.Item>
				</DataList>
			</RecordDrawer>
		</Frame>
	),
	StatusMenu: (
		<StatusMenu
			namespace="invoice"
			value="sent"
			options={[
				{ value: "draft", label: "Draft" },
				{ value: "sent", label: "Sent" },
				{ value: "paid", label: "Paid" },
			]}
			onChange={noop}
		/>
	),

	AuditLog: (
		<Zoom factor={0.55}>
			<AuditLog
				events={[
					{
						id: 2,
						at: "2026-11-30T16:42:00Z",
						actor: { type: "user", name: "Hana Kobayashi" },
						action: "Canceled the subscription",
						source: "203.0.113.24",
						changes: [{ field: "status", label: "Status", before: "Active", after: "Canceled" }],
					},
					{
						id: 1,
						at: "2026-11-29T14:31:00Z",
						actor: { type: "system", name: "billing" },
						action: "Marked the account past due",
					},
				]}
			/>
		</Zoom>
	),

	CommandPalette: (
		<Frame scale={0.45}>
			<CommandPalette
				{...openPalette}
				recents={[
					{ id: "12", name: "Fix the invoice export", description: "In progress", icon: <IconCircleDot size="1em" /> },
					{ id: "7", name: "Add tests for webhook retries", description: "Todo", icon: <IconCircleDot size="1em" /> },
				]}
			/>
		</Frame>
	),
	ShortcutsDialog: (
		<Frame scale={0.45}>
			<ShortcutsPreview />
		</Frame>
	),
	PageHeader: (
		<Zoom factor={0.6}>
			<PageHeader
				w={560}
				title="Acme Logistics"
				status={<StatusBadge namespace="customer" value="active" />}
				description="Team plan · 12 seats"
				actions={[
					{ id: "preview-edit", label: "Edit", icon: <IconPencil size="1em" />, run: noop },
					{ id: "preview-send", label: "Send statement", icon: <IconSend size="1em" />, run: noop },
				]}
			/>
		</Zoom>
	),
	DetailPage: (
		<Zoom factor={0.45}>
			<DetailPage
				w={880}
				back={{ label: "Customers", href: "#customers" }}
				title="Acme Logistics"
				status={<StatusBadge namespace="customer" value="active" />}
				actions={[{ id: "preview-detail-send", label: "Send statement", icon: <IconSend size="1em" />, run: noop }]}
				aside={
					<RecordDetails>
						<RecordDetails.Item label="Plan">Team</RecordDetails.Item>
						<RecordDetails.Item label="Seats">12</RecordDetails.Item>
						<RecordDetails.Item label="Country">France</RecordDetails.Item>
					</RecordDetails>
				}
			>
				<Panel title="Invoices">
					<Text size="sm" c="dimmed">
						Three invoices, all paid
					</Text>
				</Panel>
			</DetailPage>
		</Zoom>
	),
	SystemBanner: (
		<Zoom factor={0.6}>
			<Stack gap="sm" w={520}>
				<SystemBanner kind="impersonation">You're signed in as Ada Moreau from Acme Logistics.</SystemBanner>
				<SystemBanner kind="environment">Staging: the data resets every night.</SystemBanner>
			</Stack>
		</Zoom>
	),
	AppFrame: (
		<Frame scale={0.42}>
			<AppFrame
				mode="static"
				h="100%"
				withSearch={false}
				title="Acme"
				sections={[{ items: places }]}
				currentPath="#issues"
				storageKey="preview-app-frame"
				userMenu={<UserMenu user={ada} />}
			>
				<Text fw={600} size="lg">
					Issues
				</Text>
			</AppFrame>
		</Frame>
	),
	SidebarNav: (
		<Zoom factor={0.8}>
			<SidebarNav w={220} currentPath="#issues" sections={[{ items: places }]} />
		</Zoom>
	),
	SettingsLayout: (
		<Zoom factor={0.45}>
			<SettingsLayout
				currentPath="#members"
				backHref="#settings"
				sections={[
					{ label: "Account", items: [{ href: "#profile", label: "Profile", icon: <IconUser size={18} /> }] },
					{ label: "Workspace", items: [{ href: "#members", label: "Members", icon: <IconUsers size={18} /> }] },
				]}
			>
				<Text fw={600} size="lg">
					Members
				</Text>
				<Text c="dimmed">Who's in the workspace and what they can do.</Text>
			</SettingsLayout>
		</Zoom>
	),
	TenantSwitcher: (
		<TenantSwitcher
			tenants={[
				{ id: "ten_northwind", name: "Northwind Traders" },
				{ id: "ten_kestrel", name: "Kestrel Analytics" },
			]}
			value="ten_northwind"
			onChange={noop}
			w="100%"
		/>
	),
	UserMenu: (
		<Frame scale={0.42}>
			<Group justify="flex-end" p="sm">
				<UserMenu
					user={ada}
					opened
					withinPortal={false}
					trapFocus={false}
					transitionProps={{ duration: 0 }}
					onSignOut={noop}
				>
					<Menu.Item leftSection={<IconSettings size="1em" />}>Settings</Menu.Item>
				</UserMenu>
			</Group>
		</Frame>
	),

	SignInCard: (
		<Zoom factor={0.4}>
			<SignInCard
				defaultEmail="ada@example.com"
				providers={[{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> }]}
				onProvider={noop}
				onSubmit={noop}
				mx="auto"
			/>
		</Zoom>
	),
	SignUpCard: (
		<Zoom factor={0.4}>
			<SignUpCard
				onSubmit={noop}
				passwordRules={[passwordRules.minLength(12), passwordRules.number()]}
				signInHref="#"
				mx="auto"
			/>
		</Zoom>
	),
	ForgotPasswordCard: (
		<Zoom factor={0.4}>
			<ForgotPasswordCard defaultEmail="ada@example.com" onSubmit={noop} signInHref="#" mx="auto" />
		</Zoom>
	),
	ResetPasswordCard: (
		<Zoom factor={0.4}>
			<ResetPasswordCard
				onSubmit={noop}
				passwordRules={[passwordRules.minLength(12), passwordRules.number()]}
				signInHref="#"
				mx="auto"
			/>
		</Zoom>
	),
	CheckEmailCard: (
		<Zoom factor={0.4}>
			<CheckEmailCard email="ada@example.com" onResend={noop} signInHref="#" mx="auto" />
		</Zoom>
	),
	AcceptInviteCard: (
		<Zoom factor={0.4}>
			<AcceptInviteCard
				workspace={{ name: "Acme" }}
				invitedBy={{ name: "Ada Moreau" }}
				memberRole="Admin"
				email="bruno@acme.com"
				onAccept={noop}
				onDecline={noop}
				mx="auto"
			/>
		</Zoom>
	),
	BillingOverview: (
		<BillingOverview
			plan="Pro"
			status="active"
			currency="EUR"
			price={{ amount: 4900, interval: "month" }}
			renewsAt="2027-01-14"
			nextInvoice={{ amount: 14700, dueAt: "2027-01-14" }}
			paymentMethod={{ type: "card", brand: "visa", last4: "4242", expMonth: 8, expYear: 2028 }}
			onChangePlan={noop}
			onUpdatePayment={noop}
			maw={480}
			mx="auto"
		/>
	),
	PaymentMethodCard: (
		<PaymentMethodCard
			method={{ type: "card", brand: "visa", last4: "4242", expMonth: 8, expYear: 2028, holder: "Ada Moreau" }}
			onUpdate={noop}
			maw={400}
			mx="auto"
		/>
	),
	PlanChangeSummary: (
		<PlanChangeSummary
			from={{ name: "Starter", price: { amount: 1900, interval: "month" } }}
			to={{ name: "Pro", price: { amount: 4900, interval: "month" } }}
			lines={[
				{ label: "Unused time on Starter", amount: -1200 },
				{ label: "Pro until Jan 14", amount: 4900 },
			]}
			dueToday={3700}
			currency="EUR"
			nextRenewal={{ amount: 4900, renewsAt: "2027-01-14" }}
			onConfirm={noop}
			onBack={noop}
			maw={420}
			mx="auto"
		/>
	),
	ChangePlan: (
		<ChangePlan
			plans={[{ id: "pro", name: "Pro", price: 4900, features: ["10 members"] }]}
			preview={(plan) => ({
				from: { name: "Starter", price: { amount: 0, interval: "month" } },
				to: { name: plan.name, price: { amount: 4900, interval: "month" } },
				lines: [],
				dueToday: 4900,
			})}
			onConfirm={noop}
		>
			<Button>Change plan</Button>
		</ChangePlan>
	),
	TrialEndingBanner: (
		<Zoom factor={0.6}>
			<Stack gap="sm" w={520}>
				<TrialEndingBanner endsAt={minutes(12 * 1440)} onChoosePlan={noop} />
				<TrialEndingBanner endsAt={minutes(2 * 1440)} onChoosePlan={noop} />
			</Stack>
		</Zoom>
	),
	PaymentFailedBanner: (
		<Zoom factor={0.6}>
			<PaymentFailedBanner w={520} amount={4900} suspendsAt={minutes(5 * 1440)} onUpdatePayment={noop} />
		</Zoom>
	),
	SeatsInput: (
		<Zoom factor={0.8}>
			<SeatsInput w={260} defaultValue={8} used={6} max={50} pricePerSeat={1200} interval="month" />
		</Zoom>
	),
	CancelSubscription: (
		<CancelSubscription reasons={[{ value: "price", label: "It costs too much" }]} onCancel={noop}>
			<Button color="danger">Cancel subscription</Button>
		</CancelSubscription>
	),
	WorkspaceSwitcher: (
		<WorkspaceSwitcher
			workspaces={[
				{ id: "ws_northwind", name: "Northwind", description: "Pro · Owner" },
				{ id: "ws_kestrel", name: "Kestrel Analytics", description: "Starter · Member" },
			]}
			value="ws_northwind"
			onChange={noop}
			w="100%"
		/>
	),
	RoleEditor: (
		<RoleEditor
			mode="create"
			permissions={[
				{ value: "invoices.send", group: "Invoices", label: "Send invoices" },
				{ value: "members.invite", group: "Members", label: "Invite people" },
			]}
			onSubmit={noop}
		>
			<Button leftSection={<IconPlus size="1em" />}>New role</Button>
		</RoleEditor>
	),
	NotificationInbox: (
		<Zoom factor={0.5}>
			<NotificationInbox
				w={560}
				notifications={[
					{
						id: 1,
						actor: { name: "Bruno Silva" },
						title: "Bruno Silva shared Weekly signups",
						body: "Can you check the numbers before Monday?",
						createdAt: "2026-12-14T09:40:00Z",
					},
					{
						id: 2,
						actor: { name: "Nightly export", type: "system" },
						title: "The nightly export failed",
						createdAt: "2026-12-13T02:10:00Z",
					},
					{
						id: 3,
						actor: { name: "Chloé Martin" },
						title: "Chloé Martin commented on Churn by plan",
						createdAt: "2026-12-12T16:05:00Z",
						read: true,
					},
				]}
				onReadChange={noop}
				onArchive={noop}
				onMarkAllRead={noop}
			/>
		</Zoom>
	),
	NotificationPreferences: (
		<Zoom factor={0.55}>
			<NotificationPreferences
				channels={[
					{ value: "email", label: "Email" },
					{ value: "app", label: "In the app" },
					{ value: "push", label: "Push" },
				]}
				types={[
					{ value: "mentions", group: "Activity", label: "Mentions" },
					{ value: "digest", group: "Activity", label: "Weekly digest", channels: ["email"] },
					{
						value: "sign_in",
						group: "Security",
						label: "New sign-ins",
						disabledReason: "Security alerts always reach you",
					},
				]}
				defaultValue={{ mentions: ["email", "app"], digest: ["email"], sign_in: ["email", "app"] }}
			/>
		</Zoom>
	),
	MfaChallengeCard: (
		<Zoom factor={0.4}>
			<MfaChallengeCard mx="auto" signInHref="#" onSubmit={noop} />
		</Zoom>
	),
	LinkAccountCard: (
		<Zoom factor={0.4}>
			<LinkAccountCard
				mx="auto"
				provider={{ value: "google", label: "Google", icon: <IconBrandGoogle /> }}
				email="ada@acme.com"
				forgotPasswordHref="#"
				signInHref="#"
				onSubmit={noop}
			/>
		</Zoom>
	),
	ChangePassword: (
		<ChangePassword onSubmit={noop}>
			<Button>Change password</Button>
		</ChangePassword>
	),
	ReauthModal: (
		<ReauthModal email="ada@acme.com" onSubmit={noop}>
			<Button>Show recovery codes</Button>
		</ReauthModal>
	),
	IpAllowlist: (
		<Zoom factor={0.5}>
			<IpAllowlist
				w={620}
				entries={[
					{ value: "203.0.113.0/24", label: "Paris office" },
					{ value: "198.51.100.7", label: "VPN" },
				]}
				currentIp="203.0.113.42"
				enforced
				onEnforcedChange={noop}
			/>
		</Zoom>
	),
	RegionalSettings: (
		<Zoom factor={0.55}>
			<RegionalSettings w={480} locales={[{ value: "en-GB", label: "English (UK)" }]} onChange={noop} />
		</Zoom>
	),
	AppearanceSettings: (
		<Zoom factor={0.55}>
			<AppearanceSettings w={480} value={{ colorScheme: "light" }} onChange={noop} />
		</Zoom>
	),
	WorkspacePicker: (
		<Zoom factor={0.45}>
			<WorkspacePicker
				mx="auto"
				workspaces={[
					{ id: "acme", name: "Acme", description: "Pro" },
					{ id: "globex", name: "Globex", description: "Business" },
				]}
				onPick={noop}
			/>
		</Zoom>
	),
	CreateWorkspaceCard: (
		<Zoom factor={0.45}>
			<CreateWorkspaceCard defaultName="Acme" onSubmit={noop} workspacesHref="#" mx="auto" />
		</Zoom>
	),
	SignInSplit: (
		<Zoom factor={0.3}>
			<SignInSplit
				mih={560}
				w={1000}
				aside={<Image src={`${import.meta.env.BASE_URL}mountains.jpg`} alt="" pos="absolute" inset={0} h="100%" />}
			>
				<SignInCard onSubmit={noop} />
			</SignInSplit>
		</Zoom>
	),
	ShareDialog: (
		<ShareDialog
			people={[{ id: "usr_1", user: ada, level: "owner" }]}
			levels={[
				{ value: "owner", label: "Owner", disabledReason: "The owner always has access" },
				{ value: "view", label: "Can view" },
			]}
		>
			<Button>Share</Button>
		</ShareDialog>
	),
	DomainVerification: (
		<Zoom factor={0.55}>
			<DomainVerification
				w={620}
				domains={[
					{ domain: "acme.com", status: "verified", verifiedAt: "2026-02-01T10:00:00Z" },
					{
						domain: "acme.io",
						status: "pending",
						record: { type: "TXT", name: "_acme-challenge.acme.io", value: "acme-verify=8f2c1d" },
					},
				]}
				onAdd={noop}
				onVerify={noop}
				onRemove={noop}
			/>
		</Zoom>
	),
	SsoSetup: (
		<Zoom factor={0.45}>
			<SsoSetup
				w={620}
				serviceProvider={{ entityId: "https://app.acme.com/sso/ws_42", acsUrl: "https://app.acme.com/sso/ws_42/acs" }}
				defaultValues={{ protocol: "saml", metadataUrl: "https://login.acme.com/saml/metadata", enforced: false }}
				domains={["acme.com"]}
				onSubmit={noop}
			/>
		</Zoom>
	),
	MfaSetup: (
		<MfaSetup
			uri="otpauth://totp/Acme:ada@acme.com?secret=JBSWY3DPEHPK3PXP&issuer=Acme"
			secret="JBSWY3DPEHPK3PXP"
			onVerify={noop}
		>
			<Button>Set up two-factor authentication</Button>
		</MfaSetup>
	),
	RecoveryCodes: (
		<RecoveryCodes
			maw={420}
			codes={["7KQ2-M9XD", "P4TR-8HNW", "C3ZB-L6VE", "Y9FJ-2SQA", "H5WM-K7RU", "N8DG-4XPC"]}
			onRegenerate={noop}
		/>
	),
	SessionsList: (
		<SessionsList
			maw={560}
			sessions={[
				{
					id: 1,
					device: "MacBook Pro",
					browser: "Chrome 131",
					location: "Paris, France",
					lastActiveAt: "2026-12-14T09:40:00Z",
					current: true,
				},
				{
					id: 2,
					device: "iPhone 16",
					kind: "mobile",
					browser: "Safari",
					location: "Lyon, France",
					lastActiveAt: "2026-12-13T18:05:00Z",
				},
			]}
			onRevoke={noop}
			onRevokeOthers={noop}
		/>
	),
	PasskeysList: (
		<PasskeysList
			maw={560}
			passkeys={[
				{ id: "pk_1", name: "MacBook Touch ID", createdAt: "2026-08-02T10:00:00Z", lastUsedAt: "2026-12-14T09:40:00Z" },
				{ id: "pk_2", name: "YubiKey 5C", createdAt: "2026-02-11T10:00:00Z", lastUsedAt: "2026-11-03T18:05:00Z" },
			]}
			onAdd={noop}
			onRename={noop}
			onRemove={noop}
		/>
	),
	ConnectedAccounts: (
		<ConnectedAccounts
			maw={560}
			providers={[
				{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
				{ value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
			]}
			accounts={[{ provider: "google", name: "ada@gmail.com", connectedAt: "2026-03-02T10:00:00Z" }]}
			onConnect={noop}
			onDisconnect={noop}
		/>
	),
	UpgradeGate: (
		<Zoom factor={0.6}>
			<UpgradeGate w={520} allowed={false} plan="Business" onUpgrade={noop}>
				{null}
			</UpgradeGate>
		</Zoom>
	),
	CodeSnippetTabs: (
		<Zoom factor={0.6}>
			<CodeSnippetTabs
				w={520}
				snippets={[
					{
						value: "curl",
						label: "cURL",
						language: "bash",
						code: 'curl https://api.example.com/v1/events \\\n  -H "Authorization: Bearer $API_KEY"',
					},
					{ value: "node", label: "Node.js", language: "js", code: 'await fetch("https://api.example.com/v1/events")' },
				]}
			/>
		</Zoom>
	),

	PermissionMatrix: (
		<Zoom factor={0.55}>
			<PermissionMatrix
				roles={[
					{ value: "owner", label: "Owner", disabledReason: "The owner can do everything" },
					{ value: "admin", label: "Admin" },
					{ value: "member", label: "Member" },
				]}
				permissions={[
					{ value: "issues.delete", group: "Issues", label: "Delete issues" },
					{ value: "members.invite", group: "Members", label: "Invite people" },
				]}
				defaultValue={{
					owner: ["issues.delete", "members.invite"],
					admin: ["issues.delete", "members.invite"],
					member: ["members.invite"],
				}}
			/>
		</Zoom>
	),

	FileList: (
		<Zoom factor={0.75}>
			<FileList
				w={340}
				files={[
					{ id: 1, name: "contract.pdf", url: "#", size: 482_000 },
					{ id: 2, name: "id-card.png", url: "#", size: 1_240_000 },
				]}
				onUpload={noop}
			/>
		</Zoom>
	),
	FilePreview: (
		<Frame scale={0.45}>
			<Stack gap={0} h="100%" bg="rgba(0, 0, 0, 0.9)" c="white">
				<Group justify="space-between" h={56} px="md">
					<span />
					<Text size="sm" opacity={0.8}>
						1 / 2
					</Text>
					<Group gap="md" opacity={0.8}>
						<IconExternalLink size={20} />
						<IconDownload size={20} />
						<IconX size={20} />
					</Group>
				</Group>
				<Center flex={1} mih={0} p="md">
					<img
						src={`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><rect width="320" height="120" fill="#f1f3f5"/><path d="M30 80 C60 20 90 100 120 60 S180 30 210 70 250 90 290 40" fill="none" stroke="#364fc7" stroke-width="4" stroke-linecap="round"/></svg>')}`}
						alt=""
						style={{ maxWidth: "100%", maxHeight: "100%" }}
					/>
				</Center>
				<Text size="sm" ta="center" py="xs" opacity={0.8}>
					signature.svg · 412 bytes
				</Text>
			</Stack>
		</Frame>
	),
	StepGraph: (
		<Zoom factor={0.5}>
			<StepGraph
				h={260}
				statusNamespace="step"
				nodes={[
					{ id: "charge", label: "Charge the card", status: "completed" },
					{ id: "paid", label: "Paid?", type: "condition", status: "running" },
					{ id: "receipt", label: "Send the receipt" },
					{ id: "retry", label: "Retry", type: "wait" },
				]}
				edges={[
					{ from: "charge", to: "paid" },
					{ from: "paid", to: "receipt", label: "yes", traversed: false },
					{ from: "paid", to: "retry", label: "no", traversed: false },
				]}
			/>
		</Zoom>
	),

	WorkflowGraph: (
		<Zoom factor={0.5}>
			<WorkflowGraph
				h={260}
				definition={{
					startAt: "ChargeCard",
					states: {
						ChargeCard: { type: "task", next: "IsPaid" },
						IsPaid: { type: "choice", choices: [{ next: "SendReceipt" }], default: "Retry" },
						SendReceipt: { type: "task", end: true },
						Retry: { type: "wait", next: "ChargeCard" },
					},
				}}
				executions={[
					{ state: "ChargeCard", status: "completed" },
					{ state: "IsPaid", status: "running" },
				]}
			/>
		</Zoom>
	),

	"fields/text": (
		<Scope where={{ field: "title", operator: "contains", value: "safari" }}>
			<TextFilter field="title" label="Title" variant="chip" />
		</Scope>
	),
	"fields/number": (
		<Scope where={{ field: "estimate", operator: "greaterThan", value: 4 }}>
			<NumberFilter field="estimate" label="Estimate" variant="chip" />
		</Scope>
	),
	"fields/money": <MoneyInput label="Amount" defaultValue={125000} currency="EUR" onCurrencyChange={noop} w="100%" />,
	"fields/date": (
		<Scope where={{ field: "createdAt", operator: "within", value: { last: 30, unit: "day" } }}>
			<DateFilter field="createdAt" label="Created" variant="chip" />
		</Scope>
	),
	"fields/enum": (
		<Scope where={{ field: "status", operator: "isAnyOf", value: ["open"] }}>
			<EnumFilter field="status" label="Status" options={statuses} variant="chip" />
		</Scope>
	),
	"fields/relation": (
		<Scope where={{ field: "assignee", operator: "isAnyOf", value: ["usr_1"] }}>
			<RelationFilter field="assignee" label="Assignee" options={people} variant="chip" />
		</Scope>
	),
	"fields/boolean": (
		<Scope where={{ field: "blocked", operator: "isTrue" }}>
			<BooleanFilter field="blocked" label="Blocked" variant="chip" />
		</Scope>
	),
	"fields/checkbox": <Checkbox label="Email the customer" defaultChecked />,
	"fields/file": <FileInput label="Contract" placeholder="Pick a PDF" accept="application/pdf" w="100%" />,
	"fields/longtext": (
		<Textarea label="Notes" defaultValue={"Asked for a quote by email.\nCall back on Monday."} w="100%" />
	),
	"fields/multienum": (
		<MultiSelect label="Channels" data={["Email", "SMS", "Post"]} defaultValue={["Email", "SMS"]} w="100%" />
	),
	"fields/tags": <TagsInput label="Labels" defaultValue={["vip", "renewal"]} w="100%" />,
	"fields/json": <JsonInput label="Metadata" defaultValue={'{\n  "source": "import"\n}'} autosize w="100%" />,
	"fields/color": <ColorInput label="Brand colour" defaultValue="#364fc7" w="100%" />,
	"fields/country": <CountrySelect label="Country" defaultValue="FR" withFlags w="100%" />,
	"fields/currency": <CurrencySelect label="Currency" defaultValue="EUR" w="100%" />,
	"fields/language": <LanguageSelect label="Language" defaultValue="fr" w="100%" />,
	"fields/timezone": <TimezoneSelect label="Time zone" defaultValue="Europe/Paris" w="100%" />,
	"fields/iban": <IbanInput label="IBAN" defaultValue="FR7630006000011234567890189" w="100%" />,
	"fields/vat": <VatNumberInput label="VAT number" defaultValue="FR11123456782" w="100%" />,
	"fields/siren": <SirenInput label="SIREN" defaultValue="123456782" w="100%" />,
	"fields/siret": <SiretInput label="SIRET" defaultValue="12345678200010" w="100%" />,
	"fields/address": (
		<Zoom factor={0.7}>
			<AddressInput
				defaultValue={{ line1: "12 rue des Acacias", line2: "", postalCode: "69003", city: "Lyon", country: "FR" }}
				onSearch={noSearch}
			/>
		</Zoom>
	),
	"fields/duration": <DurationInput label="Send a reminder after" defaultValue={120} w="100%" />,
	"fields/email": (
		<Box w="100%">
			<FieldInput type="email" label="Billing email" value="billing@acme.example" onChange={noop} />
		</Box>
	),
	"fields/url": (
		<Box w="100%">
			<FieldInput type="url" label="Website" value="https://acme.example" onChange={noop} />
		</Box>
	),
	"fields/phone": (
		<Box w="100%">
			<FieldInput type="phone" label="Phone" value="+33612345678" onChange={noop} />
		</Box>
	),
	"fields/time": (
		<Box w="100%">
			<FieldInput type="time" label="Opens at" value="14:30" onChange={noop} />
		</Box>
	),
	"fields/multirelation": (
		<FieldInput
			type="multirelation"
			label="Reviewers"
			options={people.map(({ id, name }) => ({ value: id, label: name }))}
			value={["usr_1", "usr_3"]}
			onChange={noop}
		/>
	),
};

const saasKitPreviews: Record<string, ReactNode> = {
	GroupRoleMapping: <Zoom factor={0.6}>{demoOf(groupRoleMappingDemo)}</Zoom>,
	PersonalDataSection: <Zoom factor={0.6}>{demoOf(personalDataSectionDemo)}</Zoom>,
	UsageMeter: (
		<Zoom factor={0.8}>
			<Stack gap="md" w={260}>
				<UsageMeter label="Seats" used={7} limit={10} />
				<UsageMeter label="API calls" used={9240} limit={10000} compact />
			</Stack>
		</Zoom>
	),
	InviteMembers: (
		<InviteMembers roles={[{ value: "member", label: "Member" }]} defaultRole="member" members={[]} onSubmit={noop}>
			<Button leftSection={<IconUserPlus size="1em" />}>Invite members</Button>
		</InviteMembers>
	),
	MembersTable: (
		<Zoom factor={0.5}>
			<MembersTable
				members={[
					{ id: 1, user: ada, role: "owner", status: "active", mfa: true },
					{
						id: 2,
						user: { name: "Bilal Haddad", email: "bilal@example.com" },
						role: "admin",
						status: "active",
						mfa: true,
					},
				]}
				invites={[{ id: 3, email: "chen@example.com", role: "member" }]}
				roles={[
					{ value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer" },
					{ value: "admin", label: "Admin" },
					{ value: "member", label: "Member" },
				]}
				currentUserId={1}
			/>
		</Zoom>
	),
	ApiKeysTable: (
		<Zoom factor={0.5}>
			<ApiKeysTable
				scopes={apiScopes}
				keys={[
					{
						id: 1,
						name: "Deploy bot",
						hint: "trk_live_…7c2e",
						scopes: { issues: "write", comments: "write" },
						lastUsedAt: minutes(-180),
					},
					{ id: 2, name: "Weekly report", hint: "trk_live_…41ad", scopes: { issues: "read" }, lastUsedAt: null },
				]}
			/>
		</Zoom>
	),
	ApiScopesPicker: (
		<Zoom factor={0.6}>
			<ApiScopesPicker scopes={apiScopes} defaultValue={{ issues: "write", members: "read" }} />
		</Zoom>
	),
	CreateApiKey: (
		<CreateApiKey scopes={apiScopes} onCreate={() => ({ secret: "" })}>
			<Button leftSection={<IconKey size="1em" />}>Create key</Button>
		</CreateApiKey>
	),
	InvoicesTable: (
		<Zoom factor={0.55}>
			<InvoicesTable
				statusLabels={{ paid: "Paid", due: "Due" }}
				invoices={[
					{ id: 2, number: "INV-0048", issuedAt: minutes(-3 * 1440), amount: 12000, currency: "EUR", status: "due" },
					{ id: 1, number: "INV-0047", issuedAt: minutes(-33 * 1440), amount: 12000, currency: "EUR", status: "paid" },
				]}
			/>
		</Zoom>
	),
	WebhooksTable: (
		<Zoom factor={0.5}>
			<WebhooksTable
				endpoints={[
					{ id: 1, url: "https://hooks.acme.example/accounting", events: ["invoice.paid"], enabled: true },
					{ id: 2, url: "https://crm.acme.example/customers", events: ["customer.created"], enabled: false },
				]}
				onToggle={noop}
			/>
		</Zoom>
	),
	CreateWebhook: (
		<CreateWebhook eventTypes={[]} onCreate={noop}>
			<Button leftSection={<IconPlus size="1em" />}>Add endpoint</Button>
		</CreateWebhook>
	),
	WebhookDeliveries: (
		<Zoom factor={0.5}>
			<WebhookDeliveries
				defaultValue={1}
				h={260}
				deliveries={[
					{
						id: 1,
						event: "invoice.paid",
						status: "succeeded",
						responseStatus: 200,
						duration: 184,
						sentAt: "2026-12-07T09:11:00Z",
					},
					{
						id: 2,
						event: "invoice.paid",
						status: "failed",
						responseStatus: 503,
						duration: 30000,
						sentAt: "2026-12-07T09:12:00Z",
					},
				]}
				onReplay={noop}
			/>
		</Zoom>
	),
	PricingTable: (
		<Zoom factor={0.4}>
			<PricingTable
				w={560}
				cols={2}
				plans={[
					{ id: "starter", name: "Starter", price: 0, features: ["3 members", "1 project"] },
					{
						id: "team",
						name: "Team",
						price: 2900,
						period: "per month",
						featured: true,
						features: ["Unlimited members", "Audit log"],
					},
				]}
				onSelect={noop}
			/>
		</Zoom>
	),
	RunsTable: (
		<Zoom factor={0.5}>
			<RunsTable
				runs={[
					{
						id: 1,
						name: "Send reminders",
						status: "running",
						attempt: 1,
						maxAttempts: 3,
						startedAt: "2026-12-07T09:13:00Z",
					},
					{
						id: 2,
						name: "Export invoices",
						status: "failed",
						attempt: 3,
						maxAttempts: 3,
						startedAt: "2026-12-07T09:14:00Z",
						duration: 92400,
					},
					{
						id: 3,
						name: "Rebuild search index",
						status: "succeeded",
						attempt: 1,
						maxAttempts: 3,
						startedAt: "2026-12-07T09:15:00Z",
						duration: 4180,
					},
				]}
				onRetry={noop}
			/>
		</Zoom>
	),
	RunAttempts: (
		<Zoom factor={0.7}>
			<RunAttempts
				attempts={[
					{ number: 1, status: "failed", startedAt: "2026-12-07T09:16:00Z", duration: 30000 },
					{ number: 2, status: "succeeded", startedAt: "2026-12-07T09:17:00Z", duration: 4180 },
				]}
			/>
		</Zoom>
	),
};

export const previews: Record<string, ReactNode> = {
	...componentPreviews,
	...saasKitPreviews,
	"hooks/useFieldColumns": componentPreviews.RecordTable,
	"hooks/useView": componentPreviews.SavedViews,
	"hooks/useAutosave": componentPreviews.AutosaveStatus,
	"hooks/useUnsavedChangesGuard": componentPreviews.SaveBar,
	"hooks/useActions": componentPreviews.CommandPalette,
};
