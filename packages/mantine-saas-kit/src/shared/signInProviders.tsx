import { Button, Stack } from "@mantine/core";
import type { ReactNode } from "react";

/** A service to sign in with, such as Google, GitHub or a company's single sign-on */
export interface SignInProvider {
	value: string;
	label: string;
	icon?: ReactNode;
}

interface ProviderButtonsProps {
	providers: SignInProvider[];
	label: (label: string) => string;
	pending: string | undefined;
	disabled: boolean;
	onPick: (provider: string) => void;
}

export function ProviderButtons({ providers, label, pending, disabled, onPick }: ProviderButtonsProps) {
	return (
		<Stack gap="xs">
			{providers.map((provider) => (
				<Button
					key={provider.value}
					variant="default"
					fullWidth
					leftSection={provider.icon}
					loading={pending === provider.value}
					disabled={disabled || (pending !== undefined && pending !== provider.value)}
					onClick={() => onPick(provider.value)}
				>
					{label(provider.label)}
				</Button>
			))}
		</Stack>
	);
}
