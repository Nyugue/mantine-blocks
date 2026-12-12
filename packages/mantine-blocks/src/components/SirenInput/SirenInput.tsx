import { type Factory, factory, useProps } from "@mantine/core";
import { IdentifierInput, type IdentifierInputProps } from "../../shared/IdentifierInput";

export interface SirenInputProps extends IdentifierInputProps {}

export type SirenInputFactory = Factory<{
	props: SirenInputProps;
	ref: HTMLInputElement;
}>;

export const SirenInput = factory<SirenInputFactory>((_props) => {
	"use memo";

	const props = useProps("SirenInput", null, _props);

	return <IdentifierInput mask="999 999 999" {...props} />;
});

SirenInput.displayName = "mantine-blocks/SirenInput";
