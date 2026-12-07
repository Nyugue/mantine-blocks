import { type Factory, factory, useProps } from "@mantine/core";
import { formatDuration } from "../../core/format";
import { type NumberFilterBaseProps, NumberLikeFilter, numberFilterDefaults } from "../../shared/numberFilter";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DurationInput, type DurationUnit } from "../DurationInput/DurationInput";

export interface DurationFilterProps extends NumberFilterBaseProps {
	/** Units in the input's menu, as in `DurationInput` @default ["minute", "hour", "day"] */
	units?: DurationUnit[];
}

export type DurationFilterFactory = Factory<{
	props: DurationFilterProps;
}>;

export const DurationFilter = factory<DurationFilterFactory>((_props) => {
	"use memo";

	const { units, ...props } = useProps("DurationFilter", numberFilterDefaults, _props);
	const [{ locale }] = useFormatSettings();

	return (
		<NumberLikeFilter
			{...props}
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
