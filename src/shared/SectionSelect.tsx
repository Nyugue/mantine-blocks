import { NativeSelect, type NativeSelectProps } from "@mantine/core";

export function SectionSelect(props: NativeSelectProps) {
	return (
		<NativeSelect
			variant="unstyled"
			w="100%"
			rightSectionWidth="calc(var(--input-height) * 2 / 3)"
			// Its chevron would inherit the position of the section it sits in
			style={{ "--section-start": "initial", "--section-end": "initial" }}
			{...props}
		/>
	);
}
