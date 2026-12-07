import { Center, Loader } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invalidateResource, ResourceProvider } from "mantine-blocks";
import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { backend } from "./backend";
import { resources } from "./resources";

export function meta() {
	return [{ title: "Back office example | Mantine blocks" }];
}

export async function clientLoader() {
	return null;
}

clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<Center h="100dvh">
			<Loader />
		</Center>
	);
}

export default function BackofficeLayout() {
	const [queryClient] = useState(() => new QueryClient());

	useEffect(() => backend.subscribe(() => void invalidateResource(queryClient)), [queryClient]);

	return (
		<QueryClientProvider client={queryClient}>
			<ResourceProvider resources={resources}>
				<Outlet />
			</ResourceProvider>
		</QueryClientProvider>
	);
}
