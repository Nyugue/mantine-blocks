import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatIban } from "../../core/identifiers";
import type { FilterStylesNames } from "../../shared/filterShell";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { IbanInput } from "../IbanInput/IbanInput";

export interface IbanFilterProps extends IdentifierFilterProps, Omit<StylesApiProps<IbanFilterFactory>, "variant"> {}

export type IbanFilterFactory = Factory<{
	props: IbanFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const IbanFilter = factory<IbanFilterFactory>((_props) => {
	"use memo";

	const props = useProps("IbanFilter", identifierFilterDefaults, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<IbanFilterFactory>({
		name: "IbanFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return <TextLikeFilter {...others} format={formatIban} input={IbanInput} getStyles={getStyles} />;
});

IbanFilter.displayName = "mantine-blocks/IbanFilter";
