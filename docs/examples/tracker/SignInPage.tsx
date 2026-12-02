import { Center } from "@mantine/core";
import { Authenticated, useLogin } from "@refinedev/core";
import { SignInCard } from "mantine-blocks";
import { Navigate } from "react-router";
import { demoPassword } from "./backend";

export function meta() {
	return [{ title: "Sign in | Tracker example | Mantine blocks" }];
}

export default function SignInPage() {
	const { mutateAsync: login } = useLogin<{ email: string; password?: string }>();

	return (
		<Authenticated
			key="sign-in"
			fallback={
				<Center mih="100dvh" p="md">
					<SignInCard
						w="100%"
						maw={400}
						title="Sign in to the tracker"
						description={`Sign in as any teammate, such as ada@example.com, with the password ${demoPassword}.`}
						defaultEmail="ada@example.com"
						onSubmit={async ({ email, password }) => {
							const { success, error } = await login({ email, password });

							if (!success) throw error;
						}}
					/>
				</Center>
			}
		>
			<Navigate to="/examples/tracker/issues" replace />
		</Authenticated>
	);
}
