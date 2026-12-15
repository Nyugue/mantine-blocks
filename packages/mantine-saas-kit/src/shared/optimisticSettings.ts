import { useAsyncAction } from "mantine-blocks";
import { type ReactNode, useCallback, useOptimistic } from "react";

type FieldOf<Value> = Extract<keyof Value, string>;

interface OptimisticSettingsOptions<Value> {
	value: Value | undefined;
	applied: Value;
	onChange: ((value: Value) => unknown) | undefined;
	apply: (field: FieldOf<Value>, settings: Value) => void;
	errorMessage: ReactNode;
}

export function useOptimisticSettings<Value extends object>({
	value,
	applied,
	onChange,
	apply,
	errorMessage,
}: OptimisticSettingsOptions<Value>) {
	const [shown, setShown] = useOptimistic(value ?? applied);

	const saving = useAsyncAction<FieldOf<Value>>(errorMessage);
	const { run, key, failure: error } = saving;

	const change = useCallback(
		<Field extends FieldOf<Value>>(field: Field, next: Value[Field]) => {
			if (next === shown[field]) {
				return;
			}

			const settings = { ...shown, [field]: next };

			run(async () => {
				setShown(settings);
				await onChange?.(settings);

				if (value === undefined) {
					apply(field, settings);
				}
			}, field);
		},
		[shown, run, setShown, onChange, value, apply],
	);
	const failure = useCallback((field: FieldOf<Value>) => key === field && error, [key, error]);

	return { shown, change, failure, saving };
}
