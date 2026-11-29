import { type Factory, factory, NumberInput, useProps } from "@mantine/core";
import { formatNumber } from "../../core/format";
import { type NumberFilterBaseProps, NumberLikeFilter, numberFilterDefaults } from "../../shared/numberFilter";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface NumberFilterProps extends NumberFilterBaseProps {}

export type NumberFilterFactory = Factory<{
	props: NumberFilterProps;
}>;

export const NumberFilter = factory<NumberFilterFactory>((_props) => {
	"use memo";

	const props = useProps("NumberFilter", numberFilterDefaults, _props);
	const [{ locale }] = useFormatSettings();

	return (
		<NumberLikeFilter
			{...props}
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
