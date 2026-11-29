import { type Factory, factory, TextInput, type TextInputProps, useProps } from "@mantine/core";
import { CopyActionIcon, type CopyProps, copyDefaults } from "../../shared/CopyActionIcon";

export interface CopyFieldProps
	extends Omit<TextInputProps, "value" | "readOnly" | "rightSection" | "styles" | "onCopy">,
		CopyProps {
	value: string;
	/** @default true */
	monospace?: boolean;
}

export type CopyFieldFactory = Factory<{
	props: CopyFieldProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	...copyDefaults,
	monospace: true,
} satisfies Partial<CopyFieldProps>;

export const CopyField = factory<CopyFieldFactory>((_props) => {
	"use memo";

	const { value, monospace, copyLabel, copiedLabel, failedLabel, timeout, onCopy, onFocus, ...others } = useProps(
		"CopyField",
		defaultProps,
		_props,
	);

	return (
		<TextInput
			{...others}
			value={value}
			readOnly
			onFocus={(event) => {
				event.currentTarget.select();
				onFocus?.(event);
			}}
			styles={monospace ? { input: { fontFamily: "var(--mantine-font-family-monospace)" } } : undefined}
			rightSectionPointerEvents="all"
			rightSection={
				<CopyActionIcon
					size="sm"
					value={value}
					copyLabel={copyLabel}
					copiedLabel={copiedLabel}
					failedLabel={failedLabel}
					timeout={timeout}
					onCopy={onCopy}
				/>
			}
		/>
	);
});

CopyField.displayName = "mantine-blocks/CopyField";
