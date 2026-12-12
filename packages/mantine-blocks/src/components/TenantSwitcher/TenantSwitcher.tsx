import {
	Avatar,
	type BoxProps,
	Combobox,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type StylesApiProps,
	Text,
	Tooltip,
	UnstyledButton,
	useCombobox,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconCheck, IconSelector, IconStack2 } from "@tabler/icons-react";
import { useState } from "react";
import { EntityAvatar, type EntityOption } from "../../shared/entitySearch";

export type TenantSwitcherStylesNames = "root" | "label" | "icon";

export interface TenantSwitcherProps
	extends BoxProps,
		StylesApiProps<TenantSwitcherFactory>,
		ElementProps<"button", "value" | "defaultValue" | "onChange" | "children"> {
	/** The tenants to pick from, with their `id`, `name` and, for a logo, `icon` */
	tenants: EntityOption[];
	/** The picked tenant's id. `null` is every tenant with `withAll`, and none without it. */
	value?: string | null;
	defaultValue?: string | null;
	onChange?: (value: string | null) => void;
	/** Offers every tenant at once, as `null`, for backends that can read across tenants */
	withAll?: boolean;
	/** Shows the avatar only, as `AppFrame` does while its sidebar is collapsed */
	collapsed?: boolean;
	/** Names the list of tenants for screen readers @default "Tenants" */
	label?: string;
	/** @default "All tenants" */
	allLabel?: string;
	/** Shown while no tenant is picked, without `withAll` @default "Pick a tenant" */
	placeholder?: string;
	/** @default "Search tenants" */
	searchPlaceholder?: string;
	/** @default "No tenant matches" */
	nothingFoundLabel?: string;
}

export type TenantSwitcherFactory = Factory<{
	props: TenantSwitcherProps;
	ref: HTMLButtonElement;
	stylesNames: TenantSwitcherStylesNames;
}>;

const defaultProps = {
	label: "Tenants",
	allLabel: "All tenants",
	placeholder: "Pick a tenant",
	searchPlaceholder: "Search tenants",
	nothingFoundLabel: "No tenant matches",
} satisfies Partial<TenantSwitcherProps>;

const all = "\0all";

export const TenantSwitcher = factory<TenantSwitcherFactory>((_props) => {
	"use memo";

	const props = useProps("TenantSwitcher", defaultProps, _props);
	const {
		tenants,
		value,
		defaultValue,
		onChange,
		withAll,
		collapsed,
		label,
		allLabel,
		placeholder,
		searchPlaceholder,
		nothingFoundLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<TenantSwitcherFactory>({
		name: "TenantSwitcher",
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

	const [tenant, setTenant] = useUncontrolled<string | null>({ value, defaultValue, finalValue: null, onChange });
	const [search, setSearch] = useState("");

	const combobox = useCombobox({
		onDropdownOpen: () => combobox.focusSearchInput(),
		onDropdownClose: () => {
			combobox.resetSelectedOption();
			setSearch("");
		},
	});

	const current =
		tenant === null ? undefined : (tenants.find(({ id }) => id === tenant) ?? { id: tenant, name: tenant });

	const name = current?.name ?? (withAll ? allLabel : placeholder);
	const words = search.trim().toLowerCase();
	const matching = tenants.filter((option) => option.name.toLowerCase().includes(words));

	const avatar = current ? (
		<EntityAvatar entity={current} size="sm" />
	) : (
		<Avatar size="sm" radius="sm">
			{withAll && <IconStack2 size="1.1em" aria-hidden />}
		</Avatar>
	);

	const target = collapsed ? (
		<Tooltip label={name} position="right" disabled={combobox.dropdownOpened}>
			<UnstyledButton
				display="flex"
				mx="auto"
				aria-label={name}
				onClick={() => combobox.toggleDropdown()}
				{...getStyles("root")}
				{...others}
			>
				{avatar}
			</UnstyledButton>
		</Tooltip>
	) : (
		<UnstyledButton w="100%" p={4} onClick={() => combobox.toggleDropdown()} {...getStyles("root")} {...others}>
			<Group gap="sm" wrap="nowrap">
				{avatar}
				<Text size="sm" fw={500} truncate flex={1} {...getStyles("label")}>
					{name}
				</Text>
				<IconSelector size="1em" aria-hidden {...getStyles("icon")} />
			</Group>
		</UnstyledButton>
	);

	const option = (id: string, picked: boolean, content: React.ReactNode) => (
		<Combobox.Option key={id} value={id} active={picked}>
			<Group gap="sm" wrap="nowrap">
				{content}
				{picked && <IconCheck size="1em" aria-hidden />}
			</Group>
		</Combobox.Option>
	);

	return (
		<Combobox
			store={combobox}
			position={collapsed ? "right-start" : "bottom-start"}
			width={collapsed ? 260 : "target"}
			onOptionSubmit={(id) => {
				setTenant(id === all ? null : id);
				combobox.closeDropdown();
			}}
		>
			<Combobox.Target targetType="button">{target}</Combobox.Target>
			<Combobox.Dropdown>
				<Combobox.Search
					value={search}
					placeholder={searchPlaceholder}
					aria-label={searchPlaceholder}
					onChange={(event) => setSearch(event.currentTarget.value)}
				/>
				<Combobox.Options aria-label={label} mah={320} style={{ overflowY: "auto" }}>
					{withAll &&
						words === "" &&
						option(
							all,
							tenant === null,
							<>
								<Avatar size="sm" radius="sm">
									<IconStack2 size="1.1em" aria-hidden />
								</Avatar>
								<Text size="sm" truncate flex={1}>
									{allLabel}
								</Text>
							</>,
						)}
					{matching.map((entry) =>
						option(
							entry.id,
							entry.id === tenant,
							<>
								<EntityAvatar entity={entry} size="sm" />
								<Text size="sm" truncate flex={1}>
									{entry.name}
								</Text>
							</>,
						),
					)}
					{matching.length === 0 && <Combobox.Empty>{nothingFoundLabel}</Combobox.Empty>}
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	);
});

TenantSwitcher.displayName = "mantine-blocks/TenantSwitcher";
