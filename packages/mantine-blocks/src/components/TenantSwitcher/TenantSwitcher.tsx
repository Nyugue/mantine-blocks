import {
	Avatar,
	type BoxProps,
	Combobox,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	type StylesApiProps,
	Text,
	Tooltip,
	UnstyledButton,
	useCombobox,
	useProps,
	useStyles,
} from "@mantine/core";
import { useMergedRef, useUncontrolled } from "@mantine/hooks";
import { IconCheck, IconPlus, IconSelector, IconStack2 } from "@tabler/icons-react";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useAsyncAction } from "../../shared/asyncAction";
import { createValue, EntityAvatar, type EntityOption, EntityOptionBody } from "../../shared/entitySearch";

export type TenantSwitcherStylesNames = "root" | "label" | "icon" | "error";

export interface TenantSwitcherProps
	extends BoxProps,
		StylesApiProps<TenantSwitcherFactory>,
		ElementProps<"button", "value" | "defaultValue" | "onChange" | "children"> {
	/** The tenants to pick from, with their `id`, `name` and, for a logo, `icon` or `image` */
	tenants: EntityOption[];
	/** The picked tenant's id. `null` is every tenant with `withAll`, and none without it. */
	value?: string | null;
	defaultValue?: string | null;
	/** Switches to the picked tenant. It may be async: the list stays open and pending until it resolves, and shows the error if it throws. */
	onChange?: (value: string | null) => unknown;
	/** Offers every tenant at once, as `null`, for backends that can read across tenants */
	withAll?: boolean;
	/** Adds an entry at the end of the list that runs it, such as opening a form to create a tenant */
	onCreate?: () => void;
	/** Shows the avatar only, as `AppFrame` does while its sidebar is collapsed */
	collapsed?: boolean;
	/** Adds a search box over the list @default true */
	searchable?: boolean;
	/** Names the switcher and its list of tenants for screen readers @default "Tenants" */
	label?: string;
	/** @default "All tenants" */
	allLabel?: string;
	/** Shown while no tenant is picked, without `withAll` @default "Pick a tenant" */
	placeholder?: string;
	/** @default "Search tenants" */
	searchPlaceholder?: string;
	/** @default "No tenant matches" */
	nothingFoundLabel?: string;
	/** @default "Create a tenant" */
	createLabel?: string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	__staticSelector?: string;
}

export type TenantSwitcherFactory = Factory<{
	props: TenantSwitcherProps;
	ref: HTMLButtonElement;
	stylesNames: TenantSwitcherStylesNames;
}>;

const defaultProps = {
	searchable: true,
	label: "Tenants",
	allLabel: "All tenants",
	placeholder: "Pick a tenant",
	searchPlaceholder: "Search tenants",
	nothingFoundLabel: "No tenant matches",
	createLabel: "Create a tenant",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<TenantSwitcherProps>;

const all = "\0all";

// As wide as the longest name, from the switcher's width up to the dropdown's `maw`, so names that share a start read in full
const atLeastTarget = {
	flip: true,
	shift: true,
	size: {
		apply: ({ rects, elements }: { rects: { reference: { width: number } }; elements: { floating: HTMLElement } }) => {
			elements.floating.style.minWidth = `${rects.reference.width}px`;
		},
	},
};

export const TenantSwitcher = factory<TenantSwitcherFactory>((_props) => {
	"use memo";

	const props = useProps("TenantSwitcher", defaultProps, _props);
	const {
		tenants,
		value,
		defaultValue,
		onChange,
		withAll,
		onCreate,
		collapsed,
		searchable,
		label,
		allLabel,
		placeholder,
		searchPlaceholder,
		nothingFoundLabel,
		createLabel,
		errorMessage,
		__staticSelector,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		ref,
		...others
	} = props;

	const getStyles = useStyles<TenantSwitcherFactory>({
		name: ["TenantSwitcher", __staticSelector],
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

	const [tenant, setTenant] = useUncontrolled<string | null>({ value, defaultValue, finalValue: null });
	const [search, setSearch] = useState("");
	const [opened, setOpened] = useState(false);

	const buttonRef = useRef<HTMLButtonElement>(null);

	const mergedRef = useMergedRef(ref, buttonRef);
	const { pending, failure, key: picked, run, clearFailure } = useAsyncAction<string>(errorMessage);

	const close = () => {
		setOpened(false);
		setSearch("");
		clearFailure();
	};

	const combobox = useCombobox({
		opened,
		onOpenedChange: (next) => {
			if (next) {
				setOpened(true);
			} else if (!pending) {
				close();
			}
		},
		onDropdownOpen: () => searchable && combobox.focusSearchInput(),
		onDropdownClose: () => combobox.resetSelectedOption(),
	});

	const current =
		tenant === null ? undefined : (tenants.find(({ id }) => id === tenant) ?? { id: tenant, name: tenant });

	const name = current?.name ?? (withAll ? allLabel : placeholder);
	const words = search.trim().toLowerCase();
	const matching = tenants.filter((option) => option.name.toLowerCase().includes(words));

	const pick = (id: string) => {
		if (id === createValue) {
			close();
			onCreate?.();

			return;
		}

		const next = id === all ? null : id;

		if (next === tenant) {
			close();

			return;
		}

		run(async () => {
			await onChange?.(next);
			setTenant(next);
			close();
		}, id);
	};

	const avatar = current ? (
		<EntityAvatar entity={current} size="sm" radius="sm" />
	) : (
		<Avatar size="sm" radius="sm">
			{withAll && <IconStack2 size="1.1em" aria-hidden />}
		</Avatar>
	);

	const target = collapsed ? (
		<UnstyledButton
			ref={mergedRef}
			display="flex"
			mx="auto"
			aria-label={name}
			onClick={() => combobox.toggleDropdown()}
			{...getStyles("root")}
			{...others}
		>
			{avatar}
		</UnstyledButton>
	) : (
		<UnstyledButton
			ref={mergedRef}
			w="100%"
			p={4}
			aria-label={label}
			onClick={() => combobox.toggleDropdown()}
			{...getStyles("root")}
			{...others}
		>
			<Group gap="sm" wrap="nowrap">
				{avatar}
				<Text size="sm" fw={500} truncate flex={1} {...getStyles("label")}>
					{name}
				</Text>
				<IconSelector size="1em" aria-hidden {...getStyles("icon")} />
			</Group>
		</UnstyledButton>
	);

	const option = (id: string, active: boolean, avatar: ReactNode, name: string, entry?: EntityOption) => (
		<Combobox.Option key={id} value={id} active={active} disabled={pending}>
			<EntityOptionBody avatar={avatar} name={name} description={entry?.description} highlight={entry ? words : ""}>
				{entry?.status}
				{pending && id === picked ? <Loader size="xs" /> : active && <IconCheck size="1em" aria-hidden />}
			</EntityOptionBody>
		</Combobox.Option>
	);

	return (
		<>
			<Combobox
				store={combobox}
				position={collapsed ? "right-start" : "bottom-start"}
				width="max-content"
				middlewares={collapsed ? undefined : atLeastTarget}
				onOptionSubmit={pick}
			>
				<Combobox.Target targetType="button">{target}</Combobox.Target>
				<Combobox.Dropdown miw={collapsed ? "16rem" : undefined} maw="min(24rem, calc(100vw - 2rem))">
					{searchable && (
						<Combobox.Search
							value={search}
							placeholder={searchPlaceholder}
							aria-label={searchPlaceholder}
							onChange={(event) => {
								const next = event.currentTarget.value;

								flushSync(() => setSearch(next));
								combobox.selectFirstOption();
							}}
						/>
					)}
					{failure && (
						<Text size="xs" c="danger" role="alert" px="xs" py="xs" {...getStyles("error")}>
							{failure}
						</Text>
					)}
					<Combobox.Options aria-label={label} mah="20rem" style={{ overflowY: "auto" }}>
						{withAll &&
							words === "" &&
							option(
								all,
								tenant === null,
								<Avatar size="sm" radius="sm">
									<IconStack2 size="1.1em" aria-hidden />
								</Avatar>,
								allLabel,
							)}
						{matching.map((entry) =>
							option(
								entry.id,
								entry.id === tenant,
								<EntityAvatar entity={entry} size="sm" radius="sm" />,
								entry.name,
								entry,
							),
						)}
						{matching.length === 0 && <Combobox.Empty>{nothingFoundLabel}</Combobox.Empty>}
						{onCreate &&
							option(
								createValue,
								false,
								<Avatar size="sm" radius="sm" variant="transparent">
									<IconPlus size="1.1em" aria-hidden />
								</Avatar>,
								createLabel,
							)}
					</Combobox.Options>
				</Combobox.Dropdown>
			</Combobox>
			{collapsed && <Tooltip target={buttonRef} label={name} position="right" disabled={opened} />}
		</>
	);
});

TenantSwitcher.displayName = "mantine-blocks/TenantSwitcher";
