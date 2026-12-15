import {
	Autocomplete,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Input,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { useDebouncedCallback, useUncontrolled } from "@mantine/hooks";
import { type ChangeEvent, type ReactNode, useRef, useState } from "react";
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

export type AddressInputStylesNames = "root" | "body" | "row" | "field";

export interface AddressInputProps
	extends BoxProps,
		StylesApiProps<AddressInputFactory>,
		ElementProps<"div", "onChange" | "defaultValue"> {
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
	stylesNames: AddressInputStylesNames;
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
	"use memo";

	const props = useProps("AddressInput", defaultProps, _props);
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
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<AddressInputFactory>({
		name: "AddressInput",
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

	const [address, setAddress] = useUncontrolled({ value, defaultValue, finalValue: emptyAddress, onChange });
	const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);

	const latestSearch = useRef(0);

	const search = useDebouncedCallback(async (query: string) => {
		const id = ++latestSearch.current;
		const results = onSearch && query.trim().length >= 3 ? await onSearch(query).catch(() => []) : [];

		if (id === latestSearch.current) {
			setSuggestions(results);
		}
	}, 300);

	const field = (name: keyof AddressValue) => ({
		value: address[name] ?? "",
		onChange: (event: ChangeEvent<HTMLInputElement>) => setAddress({ ...address, [name]: event.currentTarget.value }),
	});

	const typeOrPick = (next: string) => {
		const picked = suggestions.find((suggestion) => suggestion.label === next);

		setAddress(picked ? { ...address, ...picked.address } : { ...address, line1: next });

		if (!picked) {
			search(next);
		}
	};

	return (
		<Input.Wrapper
			label={label}
			description={description}
			error={error}
			labelElement="div"
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="sm" {...getStyles("body")}>
				<CountrySelect
					label={countryLabel}
					required={required}
					autoComplete="country"
					allowDeselect={false}
					value={address.country || null}
					onChange={(next) => next && setAddress({ ...address, country: next })}
					{...getStyles("field")}
				/>

				{onSearch ? (
					<Autocomplete
						label={line1Label}
						required={required}
						autoComplete="address-line1"
						value={address.line1}
						data={[...new Set(suggestions.map((suggestion) => suggestion.label))]}
						filter={({ options }) => options}
						onChange={typeOrPick}
						{...getStyles("field")}
					/>
				) : (
					<TextInput
						label={line1Label}
						required={required}
						autoComplete="address-line1"
						{...field("line1")}
						{...getStyles("field")}
					/>
				)}

				<TextInput label={line2Label} autoComplete="address-line2" {...field("line2")} {...getStyles("field")} />

				<Group gap="sm" wrap="nowrap" align="flex-start" {...getStyles("row")}>
					<TextInput
						label={postalCodeLabel}
						required={required}
						autoComplete="postal-code"
						{...field("postalCode")}
						w="35%"
						{...getStyles("field")}
					/>
					<TextInput
						label={cityLabel}
						required={required}
						autoComplete="address-level2"
						{...field("city")}
						flex={1}
						{...getStyles("field")}
					/>
				</Group>

				{withRegion && (
					<TextInput
						label={regionLabel}
						required={required}
						autoComplete="address-level1"
						{...field("region")}
						{...getStyles("field")}
					/>
				)}
			</Stack>
		</Input.Wrapper>
	);
});

AddressInput.displayName = "mantine-blocks/AddressInput";
