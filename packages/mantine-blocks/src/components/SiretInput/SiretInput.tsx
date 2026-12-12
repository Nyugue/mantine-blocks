import { type Factory, factory, useProps } from "@mantine/core";
import { IdentifierInput, type IdentifierInputProps } from "../../shared/IdentifierInput";

export interface SiretInputProps extends IdentifierInputProps {}

export type SiretInputFactory = Factory<{
	props: SiretInputProps;
	ref: HTMLInputElement;
}>;

export const SiretInput = factory<SiretInputFactory>((_props) => {
	"use memo";

	const props = useProps("SiretInput", null, _props);

	return <IdentifierInput mask="999 999 999 99999" {...props} />;
});

SiretInput.displayName = "mantine-blocks/SiretInput";
