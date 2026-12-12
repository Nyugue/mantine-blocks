import { NativeSelect, type NativeSelectProps } from "@mantine/core";

export function SectionSelect({ style, ...others }: NativeSelectProps) {
	return (
		<NativeSelect
			variant="unstyled"
			w="100%"
			rightSectionWidth="calc(var(--input-height) * 2 / 3)"
			style={[{ "--section-start": "initial", "--section-end": "initial" }, style]}
			{...others}
		/>
	);
}
