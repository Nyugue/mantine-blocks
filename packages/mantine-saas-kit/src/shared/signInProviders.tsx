import { Button, Stack } from "@mantine/core";
import { type ReactNode, useState } from "react";

/** A service to sign in with, such as Google, GitHub or a company's single sign-on */
export interface SignInProvider {
	value: string;
	label: string;
	icon?: ReactNode;
}

interface ProviderButtonsProps {
	providers: SignInProvider[];
	label: (label: string) => string;
	pending: boolean;
	disabled: boolean;
	onPick: (provider: string) => void;
}

export function ProviderButtons({ providers, label, pending, disabled, onPick }: ProviderButtonsProps) {
	const [picked, setPicked] = useState<string | null>(null);

	return (
		<Stack gap="xs">
			{providers.map((provider) => (
				<Button
					key={provider.value}
					variant="default"
					fullWidth
					leftSection={provider.icon}
					loading={pending && picked === provider.value}
					disabled={disabled || (pending && picked !== provider.value)}
					onClick={() => {
						setPicked(provider.value);
						onPick(provider.value);
					}}
				>
					{label(provider.label)}
				</Button>
			))}
		</Stack>
	);
}
