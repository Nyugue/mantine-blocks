import { TextInput, type TextInputProps } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useState } from "react";

/** A list longer than this gets a search box, as `WorkspaceSwitcher` does from 8 workspaces */
export const searchThreshold = 7;

/** Filters `items` by the words typed, once there are more than `searchThreshold` of them or `searchable` says so */
export function useListSearch<T>(items: T[], text: (item: T) => string, searchable?: boolean) {
	const [query, setQuery] = useState("");

	const enabled = searchable ?? items.length > searchThreshold;
	const words = enabled ? query.trim().toLowerCase() : "";
	const matches = words === "" ? items : items.filter((item) => text(item).toLowerCase().includes(words));

	return { searchable: enabled, searching: words !== "", query, setQuery, matches };
}

interface SearchInputProps extends Omit<TextInputProps, "value" | "onChange"> {
	value: string;
	onChange: (value: string) => void;
	placeholder: string;
}

export function SearchInput({ value, onChange, placeholder, ...others }: SearchInputProps) {
	return (
		<TextInput
			type="search"
			aria-label={placeholder}
			placeholder={placeholder}
			leftSection={<IconSearch size="1em" aria-hidden />}
			autoComplete="off"
			value={value}
			onChange={(event) => onChange(event.currentTarget.value)}
			{...others}
		/>
	);
}
