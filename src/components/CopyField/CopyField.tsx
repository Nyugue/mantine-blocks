import { type Factory, factory, TextInput, type TextInputProps, useProps } from "@mantine/core";
import { CopyActionIcon } from "../CopyableId/CopyActionIcon";

export interface CopyFieldProps
	extends Omit<TextInputProps, "value" | "readOnly" | "rightSection" | "styles" | "onCopy"> {
	value: string;
	/** @default true */
	monospace?: boolean;
	/** @default "Copy" */
	copyLabel?: string;
	/** @default "Copied" */
	copiedLabel?: string;
	/** @default "Couldn't copy" */
	failedLabel?: string;
	/** How long the copied state lasts, in milliseconds @default 2000 */
	timeout?: number;
	/** Called once the value is on the clipboard */
	onCopy?: (value: string) => void;
}

export type CopyFieldFactory = Factory<{
	props: CopyFieldProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	monospace: true,
	copyLabel: "Copy",
	copiedLabel: "Copied",
	failedLabel: "Couldn't copy",
	timeout: 2000,
} satisfies Partial<CopyFieldProps>;

export const CopyField = factory<CopyFieldFactory>((_props) => {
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
