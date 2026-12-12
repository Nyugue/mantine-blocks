import type { FieldDefinition } from "../core/filters";

type Options = FieldDefinition["options"];

export const optionValue = (options: Options, text: string) =>
	options?.find((option) => String(option.value) === text)?.value ?? text;

export const textOptions = (options: Options = []) =>
	options.map(({ value, label }) => ({ value: String(value), label }));
