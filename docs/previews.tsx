import {
	Button,
	Center,
	Checkbox,
	ColorInput,
	DataList,
	FileInput,
	Group,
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
	IconCircleDot,
	IconDownload,
	IconExternalLink,
	IconFolder,
	IconInbox,
	IconListDetails,
	IconPencil,
	IconPlus,
	IconSend,
	IconSettings,
	IconUser,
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
	ColumnsMenu,
	CommandPalette,
	CommentsThread,
	ConfirmAction,
	CopyableText,
	CountrySelect,
	CurrencySelect,
	Dashboard,
	DateFilter,
	DiffView,
	DurationInput,
	EnumFilter,
	ExportDialog,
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
	NewPasswordInput,
	NumberFilter,
	PageHeader,
	Panel,
	PercentDelta,
	PermissionGate,
	PermissionMatrix,
	passwordRules,
	RecordDetails,
	RecordDrawer,
	RecordTable,
	RelationFilter,
	SaveBar,
	SavedViews,
	SchemaForm,
	type ScopedShortcut,
	SelectionBar,
	SettingsLayout,
	ShortcutHint,
	ShortcutsDialog,
	SidebarNav,
	SignInCard,
	SirenInput,
	SiretInput,
	SplitView,
	StatusBadge,
	StatusMenu,
	StepFlow,
	StepGraph,
	SystemBanner,
	TenantSwitcher,
	TextFilter,
	TimezoneSelect,
	TruncatedText,
	UserChip,
	UserMenu,
	useShortcutScope,
	VatNumberInput,
	ViewScope,
	WorkflowGraph,
} from "mantine-blocks";
import type { ReactNode } from "react";
import { z } from "zod";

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
		<Button variant="default">Duplicate</Button>
	</Group>
);

const schemaForm = (
	<Zoom factor={0.6}>
		<SchemaForm
			schema={z.object({ name: z.string(), email: z.string() })}
			fields={[
				{ name: "name", label: "Name", type: "text", filterable: true },
				{ name: "email", label: "Billing email", type: "text", filterable: true },
			]}
			sections={[{ title: "Company", description: "Shown on invoices", fields: ["name", "email"] }]}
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
	CopyableText: <CopyableText value="cus_8f2KqL" />,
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
				sparkline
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
				<Button variant="default" leftSection={<IconDownload size="1em" />}>
					Export
				</Button>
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
				<Button variant="subtle" size="xs">
					Edit
				</Button>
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
				withTableBorder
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
	StepFlow: (
		<Zoom factor={0.6}>
			<StepFlow defaultActive={1} onFinish={noop} miw={420}>
				<StepFlow.Step label="Company" />
				<StepFlow.Step label="Billing">
					<TextInput label="Billing email" defaultValue="billing@acme.com" />
				</StepFlow.Step>
				<StepFlow.Step label="Review" />
			</StepFlow>
		</Zoom>
	),

	ConfirmAction: (
		<ConfirmAction label="Delete Acme Logistics" tone="danger" onConfirm={noop}>
			<Button color="danger">Delete customer</Button>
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
			<RecordDrawer
				opened
				onClose={noop}
				title="Fix the invoice export"
				size={360}
				storageKey="mantine-blocks:preview-record-drawer"
				{...inFrame}
			>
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
				withTableBorder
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
				breadcrumbs={[{ label: "Customers", href: "#customers" }, { label: "Acme Logistics" }]}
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
			<SignInCard defaultEmail="ada@example.com" onSso={noop} onSubmit={noop} maw={380} mx="auto" />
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
};

export const previews: Record<string, ReactNode> = {
	...componentPreviews,
	"hooks/useFieldColumns": componentPreviews.RecordTable,
	"hooks/useView": componentPreviews.SavedViews,
	"hooks/useAutosave": componentPreviews.AutosaveStatus,
	"hooks/useUnsavedChangesGuard": componentPreviews.SaveBar,
	"hooks/useActions": componentPreviews.CommandPalette,
};
