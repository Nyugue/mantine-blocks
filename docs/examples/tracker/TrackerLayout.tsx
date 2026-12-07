import { Center, Loader } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invalidateResource, ResourceProvider } from "mantine-blocks";
import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { auth, backend, can } from "./backend";
import { resources } from "./resources";

export function meta() {
	return [{ title: "Tracker example | Mantine blocks" }];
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

export default function TrackerLayout() {
	const [queryClient] = useState(() => new QueryClient());

	useEffect(() => {
		const refetch = () => void invalidateResource(queryClient);
		const stops = [backend.subscribe(refetch), auth.subscribe(refetch)];

		return () => stops.forEach((stop) => void stop());
	}, [queryClient]);

	return (
		<QueryClientProvider client={queryClient}>
			<ResourceProvider resources={resources} can={can}>
				<Outlet />
			</ResourceProvider>
		</QueryClientProvider>
	);
}
