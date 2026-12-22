import { type ComboboxItem, Input, Select, type SelectProps } from "@mantine/core";
import classes from "./RowSelect.module.css";

export type RowSelectProps = Omit<SelectProps, "data"> & { data: ComboboxItem[] };

/** A row's select, such as a member's role: as wide as its longest option, so a longer translation isn't cut, and never wider than its cell, where its value ends in an ellipsis */
export function RowSelect({ data, comboboxProps, ...props }: RowSelectProps) {
	return (
		<div className={classes.root}>
			<Input component="div" aria-hidden rightSection={<span />} classNames={{ wrapper: classes.sizer }}>
				<span className={classes.labels}>
					{data.map((option) => (
						<span key={option.value}>{option.label}</span>
					))}
				</span>
			</Input>
			<Select
				className={classes.select}
				data={data}
				allowDeselect={false}
				comboboxProps={{ width: "max-content", position: "bottom-end", ...comboboxProps }}
				{...props}
			/>
		</div>
	);
}
