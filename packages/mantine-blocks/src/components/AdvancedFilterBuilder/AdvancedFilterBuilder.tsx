import {
	Box,
	Button,
	CloseButton,
	type Factory,
	factory,
	type GetStylesApi,
	Group,
	Paper,
	Select,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import {
	type FieldDefinition,
	type FilterCondition,
	type FilterGroup,
	type FilterNode,
	fieldLabel,
} from "../../core/filters";
import { FieldFilter, filterOf, useFieldTypes } from "../../shared/fieldTypes";
import { ConditionSlotContext, useFilterScope } from "../../shared/filterScope";
import classes from "./AdvancedFilterBuilder.module.css";

export type AdvancedFilterBuilderStylesNames =
	| "root"
	| "row"
	| "connector"
	| "field"
	| "value"
	| "remove"
	| "group"
	| "actions";

export interface AdvancedFilterBuilderProps extends StylesApiProps<AdvancedFilterBuilderFactory> {
	/** Before the first condition @default "Where" */
	whereLabel?: string;
	/** @default "and" */
	andLabel?: string;
	/** @default "or" */
	orLabel?: string;
	/** Accessible name of the and/or menu @default "Match" */
	conjunctionLabel?: string;
	/** Accessible name of a condition's field menu @default "Field" */
	fieldLabel?: string;
	/** @default "Add condition" */
	addConditionLabel?: string;
	/** @default "Add group" */
	addGroupLabel?: string;
	/** Accessible name of a condition's remove button @default "Remove condition" */
	removeConditionLabel?: string;
	/** @default "Remove group" */
	removeGroupLabel?: string;
}

export type AdvancedFilterBuilderFactory = Factory<{
	props: AdvancedFilterBuilderProps;
	stylesNames: AdvancedFilterBuilderStylesNames;
}>;

const defaultProps = {
	whereLabel: "Where",
	andLabel: "and",
	orLabel: "or",
	conjunctionLabel: "Match",
	fieldLabel: "Field",
	addConditionLabel: "Add condition",
	addGroupLabel: "Add group",
	removeConditionLabel: "Remove condition",
	removeGroupLabel: "Remove group",
} satisfies AdvancedFilterBuilderProps;

type Labels = typeof defaultProps;

type Conjunction = "and" | "or";

const childrenOf = (group: FilterGroup) => ("and" in group ? group.and : group.or);

function rootOf(where: FilterNode | undefined): FilterGroup {
	if (!where) {
		return { and: [] };
	}

	return "field" in where ? { and: [where] } : where;
}

function whereOf(group: FilterGroup): FilterNode | undefined {
	const [first, ...others] = childrenOf(group);

	if (!first) {
		return undefined;
	}

	return others.length === 0 && "field" in first ? first : group;
}

const conjunctionOf = (group: FilterGroup): Conjunction => ("and" in group ? "and" : "or");

const groupOf = (conjunction: Conjunction, children: FilterNode[]): FilterGroup =>
	conjunction === "and" ? { and: children } : { or: children };

const append = (group: FilterGroup, node: FilterNode) => groupOf(conjunctionOf(group), [...childrenOf(group), node]);

interface RowsProps {
	group: FilterGroup;
	onChange: (group: FilterGroup) => void;
	nested: boolean;
	fields: FieldDefinition[];
	newCondition: (field: FieldDefinition) => FilterCondition;
	blank: () => FilterCondition;
	labels: Labels;
	getStyles: GetStylesApi<AdvancedFilterBuilderFactory>;
}

function Rows({ group, onChange, nested, fields, newCondition, blank, labels, getStyles }: RowsProps) {
	const children = childrenOf(group);
	const conjunction = conjunctionOf(group);

	const setChild = (index: number, node: FilterNode | undefined) =>
		onChange(
			groupOf(
				conjunction,
				node === undefined
					? children.filter((_, candidate) => candidate !== index)
					: children.map((child, candidate) => (candidate === index ? node : child)),
			),
		);

	const connector = (index: number) => {
		if (index === 1) {
			return (
				<Select
					aria-label={labels.conjunctionLabel}
					data={[
						{ value: "and", label: labels.andLabel },
						{ value: "or", label: labels.orLabel },
					]}
					value={conjunction}
					onChange={(next) => next && onChange(groupOf(next as Conjunction, children))}
					allowDeselect={false}
					comboboxProps={{ withinPortal: false }}
					// eslint-disable-next-line blocks/no-local-design -- the connector keeps one width from rule to rule, so the fields line up
					w="5rem"
					{...getStyles("connector")}
				/>
			);
		}

		return (
			<Text
				c="dimmed"
				// eslint-disable-next-line blocks/no-local-design -- the connector keeps one width from rule to rule, so the fields line up
				w="5rem"
				pl="xs"
				{...getStyles("connector", { style: { flexShrink: 0 } })}
			>
				{index === 0 ? !nested && labels.whereLabel : labels[`${conjunction}Label`]}
			</Text>
		);
	};

	return (
		<Stack gap="xs">
			{children.map((node, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: conditions have no identity beyond their position
				<Group key={index} gap="xs" {...getStyles("row")}>
					{connector(index)}

					{"field" in node ? (
						<ConditionRow
							condition={node}
							onChange={(next) => setChild(index, next)}
							fields={fields}
							newCondition={newCondition}
							labels={labels}
							getStyles={getStyles}
						/>
					) : (
						<Paper withBorder p="xs" flex="1 1 14rem" miw={0} {...getStyles("group")}>
							<Stack gap="xs">
								<Rows
									group={node}
									onChange={(next) => setChild(index, childrenOf(next).length > 0 ? next : undefined)}
									nested
									fields={fields}
									newCondition={newCondition}
									blank={blank}
									labels={labels}
									getStyles={getStyles}
								/>

								<Group justify="space-between" {...getStyles("actions")}>
									<Button
										variant="subtle"
										leftSection={<IconPlus size="1em" aria-hidden />}
										onClick={() => setChild(index, append(node, blank()))}
									>
										{labels.addConditionLabel}
									</Button>
									<Button variant="subtle" onClick={() => setChild(index, undefined)}>
										{labels.removeGroupLabel}
									</Button>
								</Group>
							</Stack>
						</Paper>
					)}
				</Group>
			))}
		</Stack>
	);
}

function ConditionRow({
	condition,
	onChange,
	fields,
	newCondition,
	labels,
	getStyles,
}: Pick<RowsProps, "fields" | "newCondition" | "labels" | "getStyles"> & {
	condition: FilterCondition;
	onChange: (condition: FilterCondition | undefined) => void;
}) {
	const field = fields.find((candidate) => candidate.name === condition.field);

	return (
		<>
			<Select
				aria-label={labels.fieldLabel}
				data={fields.map((field) => ({ value: field.name, label: fieldLabel(field) }))}
				value={condition.field}
				onChange={(next) => {
					const nextField = fields.find((candidate) => candidate.name === next);

					if (nextField) {
						onChange(newCondition(nextField));
					}
				}}
				allowDeselect={false}
				comboboxProps={{ withinPortal: false }}
				// eslint-disable-next-line blocks/no-local-design -- the field keeps one width from rule to rule, so the operators line up
				w="9rem"
				{...getStyles("field")}
			/>

			<Box flex="1 1 8rem" miw={0} {...getStyles("value")}>
				{field && (
					<ConditionSlotContext value={{ condition, setCondition: onChange }}>
						<FieldFilter field={field} variant="field" />
					</ConditionSlotContext>
				)}
			</Box>

			<CloseButton
				aria-label={labels.removeConditionLabel}
				onClick={() => onChange(undefined)}
				{...getStyles("remove")}
			/>
		</>
	);
}

export const AdvancedFilterBuilder = factory<AdvancedFilterBuilderFactory>((_props) => {
	"use memo";

	const props = useProps("AdvancedFilterBuilder", defaultProps, _props);
	const { classNames, styles, unstyled, vars, attributes, ...labels } = props;

	const getStyles = useStyles<AdvancedFilterBuilderFactory>({
		name: "AdvancedFilterBuilder",
		classes,
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const scope = useFilterScope();
	const fieldType = useFieldTypes();

	const fields = (scope?.fields ?? []).filter((field) => filterOf(field, fieldType(field.type)));
	const where = scope?.state.where;
	const root = rootOf(where);

	const newCondition = (field: FieldDefinition): FilterCondition => ({
		field: field.name,
		operator: fieldType(field.type)?.operators[0] ?? "is",
	});

	const setRoot = (group: FilterGroup) => {
		scope?.setState({ ...scope.state, where: whereOf(group) });
	};

	const [firstField] = fields;

	if (!firstField) {
		return null;
	}

	const blank = () => newCondition(firstField);

	return (
		<Stack gap="sm" {...getStyles("root")}>
			<Rows
				group={root}
				onChange={setRoot}
				nested={false}
				fields={fields}
				newCondition={newCondition}
				blank={blank}
				labels={labels}
				getStyles={getStyles}
			/>

			<Group gap="xs" {...getStyles("actions")}>
				<Button
					variant="subtle"
					leftSection={<IconPlus size="1em" aria-hidden />}
					onClick={() => setRoot(append(root, blank()))}
				>
					{labels.addConditionLabel}
				</Button>
				<Button
					variant="subtle"
					leftSection={<IconPlus size="1em" aria-hidden />}
					onClick={() => setRoot(append(root, { or: [blank()] }))}
				>
					{labels.addGroupLabel}
				</Button>
			</Group>
		</Stack>
	);
});

AdvancedFilterBuilder.classes = classes;
AdvancedFilterBuilder.displayName = "mantine-blocks/AdvancedFilterBuilder";
