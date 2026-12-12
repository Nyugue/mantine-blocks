import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatDuration } from "../../core/format";
import type { FilterStylesNames } from "../../shared/filterShell";
import { type NumberFilterBaseProps, NumberLikeFilter, numberFilterDefaults } from "../../shared/numberFilter";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DurationInput, type DurationUnit } from "../DurationInput/DurationInput";

export interface DurationFilterProps
	extends NumberFilterBaseProps,
		Omit<StylesApiProps<DurationFilterFactory>, "variant"> {
	/** Units in the input's menu, as in `DurationInput` @default ["minute", "hour", "day"] */
	units?: DurationUnit[];
}

export type DurationFilterFactory = Factory<{
	props: DurationFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const DurationFilter = factory<DurationFilterFactory>((_props) => {
	"use memo";

	const props = useProps("DurationFilter", numberFilterDefaults, _props);
	const { units, classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<DurationFilterFactory>({
		name: "DurationFilter",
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
			format={(value) => formatDuration(value, locale)}
			input={({ value, onChange, label, placeholder, props, chip }) => (
				<DurationInput
					aria-label={label}
					placeholder={placeholder}
					units={units}
					value={value}
					onChange={onChange}
					flex={1}
					miw={0}
					{...props}
					{...(chip && { w: `calc(${(props as { w: string }).w} + var(--input-height) * 3)` })}
				/>
			)}
		/>
	);
});

DurationFilter.displayName = "mantine-blocks/DurationFilter";
