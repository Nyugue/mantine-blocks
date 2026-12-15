import { MaskInput, type MaskInputProps } from "@mantine/core";
import { formatMask, useUncontrolled } from "@mantine/hooks";
import { useState } from "react";

export interface IdentifierInputProps
	extends Omit<MaskInputProps, "value" | "defaultValue" | "onChange" | "mask" | "modify" | "tokens" | "transform"> {
	/** Without spaces */
	value?: string;
	defaultValue?: string;
	onChange?: (value: string) => void;
}

const upperCase = (char: string) => char.toUpperCase();

export function IdentifierInput({
	value,
	defaultValue,
	onChange,
	mask,
	modify,
	...others
}: IdentifierInputProps & Pick<MaskInputProps, "mask" | "modify">) {
	const [raw, setRaw] = useUncontrolled({ value, defaultValue, finalValue: "", onChange });
	const [held, setHeld] = useState({ raw, key: 0 });

	if (held.raw !== raw) {
		setHeld({ raw, key: held.key + 1 });
	}

	return (
		<MaskInput
			key={held.key}
			mask={mask}
			modify={modify}
			transform={upperCase}
			slotChar={null}
			value={formatMask(raw, { mask, modify, transform: upperCase })}
			onChangeRaw={(next) => {
				if (next === raw) {
					return;
				}

				setHeld((current) => ({ ...current, raw: next }));
				setRaw(next);
			}}
			onChange={() => {}}
			{...others}
		/>
	);
}
