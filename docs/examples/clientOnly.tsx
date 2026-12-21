import { Center, Loader } from "@mantine/core";
import { BlocksProvider } from "mantine-blocks";

// The examples run on made-up data in the browser: a prerendered page holds this loader until the browser takes over
export function clientLoader() {
	return null;
}

clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<BlocksProvider defaultColorScheme="auto">
			<Center h="100dvh">
				<Loader />
			</Center>
		</BlocksProvider>
	);
}
