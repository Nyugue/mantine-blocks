import { Input, PinInput, type PinInputProps } from "@mantine/core";
import { type ReactNode, useState } from "react";

export const focusFirstDigit = (index: number) => (index === 0 ? { "data-autofocus": true } : {});

export function useOneTimeCode(length: number) {
	const [value, setValue] = useState("");
	const [attempt, setAttempt] = useState(0);

	return {
		length,
		value,
		setValue,
		attempt,
		complete: value.replace(/\s/g, "").length === length,
		retry: () => {
			setValue("");
			setAttempt((current) => current + 1);
		},
		reset: () => {
			setValue("");
			setAttempt(0);
		},
	};
}

interface OneTimeCodeInputProps extends Omit<PinInputProps, "length" | "value" | "onChange"> {
	code: ReturnType<typeof useOneTimeCode>;
	digitLabel?: (position: number, length: number) => string;
	/** Under the digits while the code is refused */
	message?: ReactNode;
}

export function OneTimeCodeInput({
	code,
	autoFocus,
	digitLabel,
	message,
	getInputProps,
	...others
}: OneTimeCodeInputProps) {
	return (
		<>
			<PinInput
				key={code.attempt}
				autoFocus={autoFocus || code.attempt > 0}
				length={code.length}
				value={code.value}
				onChange={code.setValue}
				type="number"
				oneTimeCode
				placeholder=""
				getInputProps={(index) => ({
					...(digitLabel && { "aria-label": digitLabel(index + 1, code.length) }),
					...getInputProps?.(index),
				})}
				{...others}
			/>
			{message && <Input.Error role="alert">{message}</Input.Error>}
		</>
	);
}
