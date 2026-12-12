import { type Factory, factory, SegmentedControl, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { use } from "react";
import { useFieldCondition } from "../../shared/filterScope";
import {
	AddedChipContext,
	booleanLabelDefaults,
	type FilterProps,
	FilterShell,
	type FilterStylesNames,
	filterDefaults,
	OperatorMenu,
} from "../../shared/filterShell";

export interface BooleanFilterProps
	extends Omit<FilterProps, "operatorLabel">,
		Omit<StylesApiProps<BooleanFilterFactory>, "variant"> {
	/** @default "Any" */
	anyLabel?: string;
	/** @default "Yes" */
	yesLabel?: string;
	/** @default "No" */
	noLabel?: string;
}

export type BooleanFilterFactory = Factory<{
	props: BooleanFilterProps;
	stylesNames: FilterStylesNames;
}>;

const defaultProps = {
	...filterDefaults,
	...booleanLabelDefaults,
} satisfies Partial<BooleanFilterProps>;

export const BooleanFilter = factory<BooleanFilterFactory>((_props) => {
	"use memo";

	const props = useProps("BooleanFilter", defaultProps, _props);
	const {
		field,
		label,
		variant,
		clearLabel,
		anyLabel,
		yesLabel,
		noLabel,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<BooleanFilterFactory>({
		name: "BooleanFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [condition, setCondition] = useFieldCondition(field);
	const operator = condition?.operator === "isTrue" || condition?.operator === "isFalse" ? condition.operator : "";

	const added = use(AddedChipContext) !== null;

	const labels = { "": anyLabel, isTrue: yesLabel, isFalse: noLabel };

	const choose = (next: string) =>
		setCondition(next === "isTrue" || next === "isFalse" ? { field, operator: next } : undefined);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			chipValue={
				<OperatorMenu
					label={label}
					operators={Object.keys(labels)}
					labels={labels}
					value={operator}
					onChange={choose}
					place="chipValue"
					size="xs"
					w="auto"
					autoFocus={added}
					{...getStyles("value")}
				/>
			}
			getStyles={getStyles}
		>
			<div>
				<SegmentedControl
					aria-label={label}
					data={Object.entries(labels).map(([value, label]) => ({ value, label }))}
					value={operator}
					onChange={choose}
					{...getStyles("value")}
				/>
			</div>
		</FilterShell>
	);
});

BooleanFilter.displayName = "mantine-blocks/BooleanFilter";
