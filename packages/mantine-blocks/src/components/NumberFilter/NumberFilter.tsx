import { type Factory, factory, NumberInput, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatNumber } from "../../core/format";
import type { FilterStylesNames } from "../../shared/filterShell";
import { type NumberFilterBaseProps, NumberLikeFilter, numberFilterDefaults } from "../../shared/numberFilter";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface NumberFilterProps
	extends NumberFilterBaseProps,
		Omit<StylesApiProps<NumberFilterFactory>, "variant"> {}

export type NumberFilterFactory = Factory<{
	props: NumberFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const NumberFilter = factory<NumberFilterFactory>((_props) => {
	"use memo";

	const props = useProps("NumberFilter", numberFilterDefaults, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<NumberFilterFactory>({
		name: "NumberFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [{ locale }] = useFormatSettings();

	return (
		<NumberLikeFilter
			{...others}
			getStyles={getStyles}
			format={(value) => formatNumber(value, { locale })}
			input={({ value, onChange, label, placeholder, props }) => (
				<NumberInput
					aria-label={label}
					placeholder={placeholder}
					value={value ?? ""}
					onChange={(next) => onChange(typeof next === "number" ? next : null)}
					hideControls
					flex={1}
					miw={0}
					{...props}
				/>
			)}
		/>
	);
});

NumberFilter.displayName = "mantine-blocks/NumberFilter";
