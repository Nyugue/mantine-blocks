import { Input, type InputWrapperProps, SegmentedControl, type SegmentedControlProps } from "@mantine/core";
import { useId } from "react";

interface SegmentedFieldProps<Value extends string>
	extends Omit<InputWrapperProps, "children" | "onChange">,
		Pick<SegmentedControlProps<Value>, "data" | "value" | "readOnly" | "onChange"> {}

export function SegmentedField<Value extends string>({
	data,
	value,
	readOnly,
	onChange,
	...others
}: SegmentedFieldProps<Value>) {
	const id = useId();

	return (
		<Input.Wrapper labelElement="div" labelProps={{ id }} withBlockChildren {...others}>
			<SegmentedControl
				fullWidth
				aria-labelledby={id}
				data={data}
				value={value}
				readOnly={readOnly}
				onChange={onChange}
			/>
		</Input.Wrapper>
	);
}
