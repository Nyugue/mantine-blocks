import { type CanResponse, usePermissions } from "@refinedev/core";
import type { Access } from "./backend";

const unknown: CanResponse = { can: false };

export function useAccess(permission: string) {
	const { data } = usePermissions<Access>({});

	return data?.[permission] ?? unknown;
}
