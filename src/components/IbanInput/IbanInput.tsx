import { type Factory, factory, useProps } from "@mantine/core";
import { ibanLength } from "../../core/identifiers";
import { IdentifierInput, type IdentifierInputProps } from "../../shared/IdentifierInput";

export interface IbanInputProps extends IdentifierInputProps {}

export type IbanInputFactory = Factory<{
	props: IbanInputProps;
	ref: HTMLInputElement;
}>;

const ibanMask = (length: number) => `AA99${"*".repeat(length - 4)}`.replace(/(.{4})(?=.)/g, "$1 ");

export const IbanInput = factory<IbanInputFactory>((_props) => {
	"use memo";

	const props = useProps("IbanInput", null, _props);

	return <IdentifierInput mask={ibanMask(34)} modify={(raw) => ({ mask: ibanMask(ibanLength(raw)) })} {...props} />;
});

IbanInput.displayName = "mantine-blocks/IbanInput";
