import { type Factory, factory, useProps } from "@mantine/core";
import { IdentifierInput, type IdentifierInputProps } from "../../shared/IdentifierInput";

export interface VatNumberInputProps extends IdentifierInputProps {}

export type VatNumberInputFactory = Factory<{
	props: VatNumberInputProps;
	ref: HTMLInputElement;
}>;

export const VatNumberInput = factory<VatNumberInputFactory>((_props) => {
	"use memo";

	const props = useProps("VatNumberInput", null, _props);

	return <IdentifierInput mask="AA************" {...props} />;
});

VatNumberInput.displayName = "mantine-blocks/VatNumberInput";
