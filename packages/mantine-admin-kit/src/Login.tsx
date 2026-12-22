import { Center, Stack, Text } from "@mantine/core";
import { SignInCard, type SignInCardProps } from "mantine-saas-kit";
import { useAuthProvider, useDefaultTitle, useLogin, useTranslate } from "ra-core";

export type LoginProps = Partial<SignInCardProps>;

function messageOf(error: unknown) {
	if (typeof error === "string") {
		return error;
	}

	return error instanceof Error && error.message ? error.message : "ra.auth.sign_in_error";
}

export function Login(props: LoginProps) {
	const login = useLogin();
	const authProvider = useAuthProvider();
	const translate = useTranslate();
	const title = useDefaultTitle();

	const signIn = async (params: Record<string, unknown>) => {
		// A sign-in link opens no session yet, so `useLogin`'s redirect would leave the "check your email" step
		const viaProvider = params.method === "link" && authProvider;
		const send = viaProvider ? () => viaProvider.login(params) : () => login(params);

		try {
			await send();
		} catch (error) {
			const message = messageOf(error);

			throw new Error(translate(message, { _: message }));
		}
	};

	return (
		<Center component="main" mih="100dvh" p="md">
			<Stack w="100%" maw={400} gap="lg">
				<Text fw={600} size="lg" ta="center">
					{title}
				</Text>
				<SignInCard
					title={translate("ra.auth.sign_in")}
					emailLabel={translate("ra.auth.email")}
					passwordLabel={translate("ra.auth.password")}
					submitLabel={translate("ra.auth.sign_in")}
					invalidEmailMessage={translate("ra.validation.email")}
					errorMessage={translate("ra.auth.sign_in_error")}
					onSubmit={({ method, email, password }) => signIn({ method, email, username: email, password })}
					onProvider={(provider) => signIn({ provider })}
					{...props}
				/>
			</Stack>
		</Center>
	);
}
