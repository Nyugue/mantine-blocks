import { Anchor, PasswordInput, type PasswordInputProps } from "@mantine/core";
import { useBlocksSettings } from "mantine-blocks";
import type { Ref } from "react";

interface CurrentPasswordInputProps extends PasswordInputProps {
	ref?: Ref<HTMLInputElement>;
	/** Shows a link to reset the password, at the end of the label's line */
	forgotPasswordHref?: string;
	forgotPasswordLabel?: string;
}

export function CurrentPasswordInput({
	forgotPasswordHref,
	forgotPasswordLabel,
	...others
}: CurrentPasswordInputProps) {
	const { linkComponent: Link } = useBlocksSettings();

	if (!forgotPasswordHref) {
		return <PasswordInput autoComplete="current-password" {...others} />;
	}

	return (
		<PasswordInput
			autoComplete="current-password"
			styles={{
				root: { display: "grid", gridTemplateColumns: "1fr auto", alignItems: "baseline" },
				wrapper: { gridColumn: "1 / -1" },
				error: { gridColumn: "1 / -1" },
			}}
			inputContainer={(input) => (
				<>
					{input}
					<Anchor
						style={{ gridRow: 1, gridColumn: 2 }}
						renderRoot={(root) => <Link {...root} href={forgotPasswordHref} />}
					>
						{forgotPasswordLabel}
					</Anchor>
				</>
			)}
			{...others}
		/>
	);
}
