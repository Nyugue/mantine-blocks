import {
	Combobox,
	type ComboboxProps,
	type ElementProps,
	type Factory,
	factory,
	Input,
	InputBase,
	type InputBaseProps,
	Loader,
	useCombobox,
	useProps,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconSearch } from "@tabler/icons-react";
import {
	createValue,
	EntityAvatar,
	EntityDropdown,
	type EntityOption,
	type EntitySearchProps,
	entitySearchDefaults,
	useEntitySearch,
} from "../../shared/entitySearch";

export type { EntityOption };

export interface EntitySelectProps
	extends Omit<InputBaseProps, "value" | "defaultValue" | "onChange">,
		EntitySearchProps,
		ElementProps<"input", "value" | "defaultValue" | "onChange" | "size"> {
	value?: EntityOption | null;
	defaultValue?: EntityOption | null;
	onChange?: (value: EntityOption | null) => void;
	/** Accessible name of the clear button @default "Clear" */
	clearLabel?: string;
	comboboxProps?: ComboboxProps;
}

export type EntitySelectFactory = Factory<{
	props: EntitySelectProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	...entitySearchDefaults,
	clearLabel: "Clear",
} satisfies Partial<EntitySelectProps>;

const nothingHidden = new Set<string>();

export const EntitySelect = factory<EntitySelectFactory>((_props) => {
	"use memo";

	const {
		value,
		defaultValue,
		onChange,
		search,
		recents,
		onCreate,
		recentLabel,
		emptyLabel,
		searchingLabel,
		nothingFoundLabel,
		createLabel,
		limit,
		clearLabel,
		comboboxProps,
		placeholder,
		disabled,
		onFocus,
		onBlur,
		...others
	} = useProps("EntitySelect", defaultProps, _props);

	const [selected, setSelected] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });

	const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
	const entities = useEntitySearch(search, recents, nothingHidden);

	const choose = (id: string) => {
		if (id === createValue) {
			onCreate?.(entities.trimmed);
		} else {
			setSelected(entities.find(id) ?? selected);
		}

		entities.clear();
		combobox.closeDropdown();
	};

	const opened = combobox.dropdownOpened;

	const rightSection = () => {
		if (entities.loading) {
			return <Loader size="1em" />;
		}

		if (selected && !disabled) {
			return (
				<Input.ClearButton
					aria-label={clearLabel}
					onMouseDown={(event) => event.preventDefault()}
					onClick={() => setSelected(null)}
				/>
			);
		}

		return <Combobox.Chevron />;
	};

	return (
		<Combobox store={combobox} onOptionSubmit={choose} {...comboboxProps}>
			<Combobox.Target>
				<InputBase
					value={opened ? entities.query : (selected?.name ?? "")}
					placeholder={selected?.name ?? placeholder}
					disabled={disabled}
					leftSection={selected && !opened ? <EntityAvatar entity={selected} size="1em" /> : <IconSearch size="1em" />}
					rightSection={rightSection()}
					rightSectionPointerEvents={selected && !entities.loading ? "all" : "none"}
					onChange={(event) => {
						entities.changeQuery(event.currentTarget.value);
						combobox.openDropdown();
						combobox.updateSelectedOptionIndex();
					}}
					onClick={() => combobox.openDropdown()}
					onFocus={(event) => {
						combobox.openDropdown();
						onFocus?.(event);
					}}
					onBlur={(event) => {
						combobox.closeDropdown();
						entities.clear();
						onBlur?.(event);
					}}
					{...others}
				/>
			</Combobox.Target>

			<EntityDropdown
				entities={entities}
				selected={new Set(selected ? [selected.id] : [])}
				creatable={Boolean(onCreate)}
				recentLabel={recentLabel}
				emptyLabel={emptyLabel}
				searchingLabel={searchingLabel}
				nothingFoundLabel={nothingFoundLabel}
				createLabel={createLabel}
				limit={limit}
			/>
		</Combobox>
	);
});

EntitySelect.displayName = "mantine-blocks/EntitySelect";
