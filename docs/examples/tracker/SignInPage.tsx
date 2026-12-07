import { Center } from "@mantine/core";
import { SignInCard } from "mantine-blocks";
import { Navigate } from "react-router";
import { auth, demoPassword } from "./backend";
import { useUserId } from "./resources";

export function meta() {
	return [{ title: "Sign in | Tracker example | Mantine blocks" }];
}

export default function SignInPage() {
	if (useUserId()) return <Navigate to="/examples/tracker/issues" replace />;

	return (
		<Center mih="100dvh" p="md">
			<SignInCard
				w="100%"
				maw={400}
				title="Sign in to the tracker"
				description={`Sign in as any teammate, such as ada@example.com, with the password ${demoPassword}.`}
				defaultEmail="ada@example.com"
				onSubmit={auth.signIn}
			/>
		</Center>
	);
}
