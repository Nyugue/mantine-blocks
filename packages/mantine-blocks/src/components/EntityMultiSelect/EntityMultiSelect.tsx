import {
	Combobox,
	type ComboboxProps,
	type Factory,
	factory,
	Loader,
	Pill,
	PillsInput,
	type PillsInputProps,
	useCombobox,
	useProps,
} from "@mantine/core";
import { useId, useUncontrolled } from "@mantine/hooks";
import type { FocusEvent } from "react";
import {
	createValue,
	EntityDropdown,
	type EntityOption,
	type EntitySearchProps,
	entitySearchDefaults,
	useEntitySearch,
} from "../../shared/entitySearch";
import { maxDisplayedValues as defaultMaxDisplayedValues, MoreValues } from "../../shared/longLists";

export interface EntityMultiSelectProps
	extends Omit<PillsInputProps, "value" | "defaultValue" | "onChange" | "onFocus" | "onBlur">,
		EntitySearchProps {
	value?: EntityOption[];
	defaultValue?: EntityOption[];
	onChange?: (value: EntityOption[]) => void;
	placeholder?: string;
	onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
	onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
	comboboxProps?: ComboboxProps;
	/** The values shown as pills, the rest collapsed into "+N" @default 3 */
	maxDisplayedValues?: number;
}

export type EntityMultiSelectFactory = Factory<{
	props: EntityMultiSelectProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	...entitySearchDefaults,
	maxDisplayedValues: defaultMaxDisplayedValues,
} satisfies Partial<EntityMultiSelectProps>;

export const EntityMultiSelect = factory<EntityMultiSelectFactory>((_props) => {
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
		comboboxProps,
		maxDisplayedValues,
		placeholder,
		onFocus,
		onBlur,
		id,
		"aria-label": ariaLabel,
		...others
	} = useProps("EntityMultiSelect", defaultProps, _props);

	const [selected, setSelected] = useUncontrolled({ value, defaultValue, finalValue: [], onChange });

	const inputId = useId(id);

	const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
	const ids = new Set(selected.map((entity) => entity.id));
	const entities = useEntitySearch(search, recents, ids);

	const collapsed = selected.slice(maxDisplayedValues);

	const choose = (id: string) => {
		const entity = entities.find(id);

		if (id === createValue) {
			onCreate?.(entities.trimmed);
		} else if (entity) {
			setSelected([...selected, entity]);
		}

		entities.clear();
		combobox.resetSelectedOption();
	};

	return (
		<Combobox store={combobox} onOptionSubmit={choose} {...comboboxProps}>
			<Combobox.DropdownTarget>
				<PillsInput
					id={inputId}
					onClick={() => combobox.openDropdown()}
					rightSection={entities.loading ? <Loader size="1em" /> : <Combobox.Chevron />}
					rightSectionPointerEvents="none"
					{...others}
				>
					<Pill.Group>
						{selected.slice(0, maxDisplayedValues).map((entity) => (
							<Pill
								key={entity.id}
								withRemoveButton
								onRemove={() => setSelected(selected.filter((item) => item.id !== entity.id))}
							>
								{entity.name}
							</Pill>
						))}

						{collapsed.length > 0 && (
							<Pill>
								<MoreValues names={collapsed.map((entity) => entity.name)} />
							</Pill>
						)}

						<Combobox.EventsTarget withExpandedAttribute>
							<PillsInput.Field
								id={inputId}
								aria-label={ariaLabel}
								value={entities.query}
								placeholder={selected.length === 0 ? placeholder : undefined}
								onChange={(event) => {
									entities.changeQuery(event.currentTarget.value);
									combobox.openDropdown();
									combobox.updateSelectedOptionIndex();
								}}
								onFocus={(event) => {
									combobox.openDropdown();
									onFocus?.(event);
								}}
								onBlur={(event) => {
									combobox.closeDropdown();
									entities.clear();
									onBlur?.(event);
								}}
								onKeyDown={(event) => {
									if (event.key === "Backspace" && entities.query === "" && selected.length > 0) {
										event.preventDefault();
										setSelected(selected.slice(0, -1));
									}
								}}
							/>
						</Combobox.EventsTarget>
					</Pill.Group>
				</PillsInput>
			</Combobox.DropdownTarget>

			<EntityDropdown
				entities={entities}
				selected={ids}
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

EntityMultiSelect.displayName = "mantine-blocks/EntityMultiSelect";
