import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { FieldInput, type FieldInputProps } from "../FieldInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { FieldInput } from "mantine-blocks";

const plans = [
  { value: "free", label: "Free" },
  { value: "team", label: "Team" },
  { value: "scale", label: "Scale" },
];

function Demo() {
  const [value, setValue] = useState<unknown>(null);

  return (
    <Stack>
      <FieldInput{{props}} options={plans} currency="EUR" value={value} onChange={setValue} />
      <Code>{JSON.stringify(value)}</Code>
    </Stack>
  );
}
`;

const plans = [
	{ value: "free", label: "Free" },
	{ value: "team", label: "Team" },
	{ value: "scale", label: "Scale" },
];

function Typed(props: Partial<FieldInputProps>) {
	const [value, setValue] = useState<unknown>(null);

	return (
		<Stack>
			<FieldInput {...props} options={plans} currency="EUR" value={value} onChange={setValue} />
			<Code>{JSON.stringify(value) ?? "undefined"}</Code>
		</Stack>
	);
}

function Demo(props: Partial<FieldInputProps>) {
	return <Typed key={props.type} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	maxWidth: 360,
	controls: [
		{
			prop: "type",
			type: "select",
			initialValue: "money",
			libraryValue: "text",
			data: [
				"text",
				"longtext",
				"number",
				"money",
				"date",
				"datetime",
				"duration",
				"enum",
				"multienum",
				"tags",
				"boolean",
				"checkbox",
				"country",
				"currency",
				"language",
				"timezone",
				"iban",
				"vat",
				"address",
				"color",
				"json",
			],
		},
		{ prop: "label", type: "string", initialValue: "Value", libraryValue: null },
		{ prop: "description", type: "string", initialValue: "", libraryValue: "" },
		{ prop: "placeholder", type: "string", initialValue: "", libraryValue: "" },
		{ prop: "required", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "disabled", type: "boolean", initialValue: false, libraryValue: false },
	],
};
