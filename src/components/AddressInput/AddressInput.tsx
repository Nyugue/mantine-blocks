import {
	Autocomplete,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Input,
	Stack,
	TextInput,
	useProps,
} from "@mantine/core";
import { useDebouncedCallback, useUncontrolled } from "@mantine/hooks";
import { type ReactNode, useRef, useState } from "react";
import { CountrySelect } from "../CountrySelect/CountrySelect";

export interface AddressValue {
	line1: string;
	line2: string;
	postalCode: string;
	city: string;
	/** State, province or prefecture, with `withRegion` */
	region?: string;
	/** ISO 3166-1 alpha-2 code */
	country: string;
}

export interface AddressSuggestion {
	/** Shown in the list, such as "18 rue des Lilas, 75019 Paris" */
	label: string;
	address: Partial<AddressValue>;
}

export interface AddressInputProps extends BoxProps, ElementProps<"div", "onChange" | "defaultValue"> {
	value?: AddressValue;
	defaultValue?: AddressValue;
	onChange?: (value: AddressValue) => void;
	/** Suggests addresses while the first line is typed, from a provider such as Google Places, Mapbox or France's address API */
	onSearch?: (query: string) => Promise<AddressSuggestion[]>;
	/** Shown above the fields */
	label?: ReactNode;
	description?: ReactNode;
	/** Shown under the fields */
	error?: ReactNode;
	/** Marks every field but the second line as required */
	required?: boolean;
	/** Adds a field for the state, province or prefecture, which addresses in the US, Canada or Japan need */
	withRegion?: boolean;
	/** @default "Country" */
	countryLabel?: string;
	/** @default "Address" */
	line1Label?: string;
	/** @default "Address line 2" */
	line2Label?: string;
	/** @default "Postal code" */
	postalCodeLabel?: string;
	/** @default "City" */
	cityLabel?: string;
	/** @default "Region" */
	regionLabel?: string;
}

export type AddressInputFactory = Factory<{
	props: AddressInputProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	countryLabel: "Country",
	line1Label: "Address",
	line2Label: "Address line 2",
	postalCodeLabel: "Postal code",
	cityLabel: "City",
	regionLabel: "Region",
} satisfies Partial<AddressInputProps>;

const emptyAddress: AddressValue = { line1: "", line2: "", postalCode: "", city: "", country: "" };

export const AddressInput = factory<AddressInputFactory>((_props) => {
	const {
		value,
		defaultValue,
		onChange,
		onSearch,
		label,
		description,
		error,
		required,
		withRegion,
		countryLabel,
		line1Label,
		line2Label,
		postalCodeLabel,
		cityLabel,
		regionLabel,
		...others
	} = useProps("AddressInput", defaultProps, _props);

	const [address, setAddress] = useUncontrolled({ value, defaultValue, finalValue: emptyAddress, onChange });

	const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
	const latestSearch = useRef(0);

	const search = useDebouncedCallback(async (query: string) => {
		const id = ++latestSearch.current;
		const results = onSearch && query.trim().length >= 3 ? await onSearch(query) : [];

		if (id === latestSearch.current) setSuggestions(results);
	}, 300);

	const set = (field: keyof AddressValue) => (next: string) => setAddress({ ...address, [field]: next });

	const typeOrPick = (next: string) => {
		const picked = suggestions.find((suggestion) => suggestion.label === next);

		setAddress(picked ? { ...address, ...picked.address } : { ...address, line1: next });

		if (!picked) search(next);
	};

	const line1Props = { label: line1Label, required, autoComplete: "address-line1", value: address.line1 };

	return (
		<Input.Wrapper label={label} description={description} error={error} labelElement="div" {...others}>
			<Stack gap="sm">
				<CountrySelect
					label={countryLabel}
					required={required}
					autoComplete="country"
					allowDeselect={false}
					value={address.country || null}
					onChange={(next) => next && set("country")(next)}
				/>

				{onSearch ? (
					<Autocomplete
						{...line1Props}
						data={[...new Set(suggestions.map((suggestion) => suggestion.label))]}
						filter={({ options }) => options}
						onChange={typeOrPick}
					/>
				) : (
					<TextInput {...line1Props} onChange={(event) => set("line1")(event.currentTarget.value)} />
				)}

				<TextInput
					label={line2Label}
					autoComplete="address-line2"
					value={address.line2}
					onChange={(event) => set("line2")(event.currentTarget.value)}
				/>

				<Group gap="sm" wrap="nowrap" align="flex-start">
					<TextInput
						label={postalCodeLabel}
						required={required}
						autoComplete="postal-code"
						value={address.postalCode}
						onChange={(event) => set("postalCode")(event.currentTarget.value)}
						w="35%"
					/>
					<TextInput
						label={cityLabel}
						required={required}
						autoComplete="address-level2"
						value={address.city}
						onChange={(event) => set("city")(event.currentTarget.value)}
						flex={1}
					/>
				</Group>

				{withRegion && (
					<TextInput
						label={regionLabel}
						required={required}
						autoComplete="address-level1"
						value={address.region ?? ""}
						onChange={(event) => set("region")(event.currentTarget.value)}
					/>
				)}
			</Stack>
		</Input.Wrapper>
	);
});

AddressInput.displayName = "mantine-blocks/AddressInput";
