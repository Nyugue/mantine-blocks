import { Box, Button, Group } from "@mantine/core";
import type { useAsyncAction } from "mantine-blocks";
import { type ChangeEvent, type FormEvent, type ReactNode, useRef, useState } from "react";

export function useAddInput<Key extends string | number>(
	action: ReturnType<typeof useAsyncAction<Key>>,
	isValid: (value: string) => boolean,
	invalidMessage: ReactNode,
	key?: Key,
) {
	const [draft, setDraft] = useState("");
	const [submitted, setSubmitted] = useState(false);

	const input = useRef<HTMLInputElement>(null);
	const value = draft.trim().toLowerCase();
	const invalid = !isValid(value);
	const own = action.key === key;

	const onSubmit = (add: (value: string) => unknown) => (event: FormEvent) => {
		event.preventDefault();
		setSubmitted(true);

		if (invalid) {
			return input.current?.focus();
		}

		action.run(async () => {
			await add(value);
			setDraft("");
			setSubmitted(false);
		}, key);
	};

	const inputContainer = (addLabel: ReactNode) => (children: ReactNode) => (
		<Group gap="sm" wrap="nowrap">
			<Box flex={1} miw={0}>
				{children}
			</Box>
			<Button type="submit" variant="default" loading={action.pending && own} disabled={action.pending && !own}>
				{addLabel}
			</Button>
		</Group>
	);

	return {
		inputProps: {
			ref: input,
			autoComplete: "off",
			spellCheck: false,
			value: draft,
			onChange: (event: ChangeEvent<HTMLInputElement>) => {
				setDraft(event.currentTarget.value);
				action.clearFailure();
			},
			error: (own && action.failure) || (submitted && invalid && invalidMessage),
			readOnly: action.pending,
		},
		onSubmit,
		inputContainer,
	};
}
