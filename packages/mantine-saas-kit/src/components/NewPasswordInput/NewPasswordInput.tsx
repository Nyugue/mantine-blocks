import { type Factory, factory, PasswordInput, type PasswordInputProps, useProps, VisuallyHidden } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconCheck, IconPoint, IconX } from "@tabler/icons-react";
import { useFormatSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import type { PasswordRule } from "../../shared/passwordRules";
import classes from "./NewPasswordInput.module.css";

export interface NewPasswordInputProps extends Omit<PasswordInputProps, "value" | "defaultValue"> {
	value?: string;
	defaultValue?: string;
	/** Listed under the field, such as `passwordRules.minLength(12)` or your own `{ label, test }` */
	rules: PasswordRule[];
	/** Read after a rule the password meets @default "done" */
	passedLabel?: string;
	/** Read after a rule it doesn't meet yet @default "not yet" */
	pendingLabel?: string;
}

export type NewPasswordInputFactory = Factory<{
	props: NewPasswordInputProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	autoComplete: "new-password",
	passedLabel: "done",
	pendingLabel: "not yet",
} satisfies Partial<NewPasswordInputProps>;

const asIs = (children: ReactNode) => children;

export const NewPasswordInput = factory<NewPasswordInputFactory>((_props) => {
	"use memo";

	const {
		value,
		defaultValue,
		onChange,
		rules,
		passedLabel,
		pendingLabel,
		inputContainer = asIs,
		...others
	} = useProps("NewPasswordInput", defaultProps, _props);

	const [password, setPassword] = useUncontrolled({ value, defaultValue, finalValue: "" });

	const [{ locale }] = useFormatSettings();

	const icon = (passed: boolean) => {
		if (passed) {
			return <IconCheck size="1em" aria-hidden />;
		}

		if (password === "") {
			return <IconPoint size="1em" aria-hidden />;
		}

		return <IconX size="1em" aria-hidden />;
	};

	const list = (
		<ul className={classes.rules} aria-live="polite">
			{rules.map((rule) => {
				const passed = password !== "" && rule.test(password);
				const label = typeof rule.label === "string" ? rule.label : rule.label(locale);

				return (
					<li key={label} className={classes.rule} data-passed={passed || undefined}>
						{icon(passed)}
						<span>
							{label}
							<VisuallyHidden>, {passed ? passedLabel : pendingLabel}</VisuallyHidden>
						</span>
					</li>
				);
			})}
		</ul>
	);

	return (
		<PasswordInput
			value={password}
			onChange={(event) => {
				setPassword(event.currentTarget.value);
				onChange?.(event);
			}}
			inputContainer={(children) =>
				inputContainer(
					<>
						{children}
						{list}
					</>,
				)
			}
			{...others}
		/>
	);
});

NewPasswordInput.displayName = "mantine-saas-kit/NewPasswordInput";
