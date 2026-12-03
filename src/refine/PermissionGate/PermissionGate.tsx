import type { CanParams } from "@refinedev/core";
import {
	PermissionGate as BasePermissionGate,
	type PermissionGateProps as BasePermissionGateProps,
} from "../../components/PermissionGate/PermissionGate";
import { useCheck } from "../useAccess";

export interface PermissionGateProps extends BasePermissionGateProps {
	/** The Refine resource, passed to access control's `can` */
	resource?: string;
	/** The action to check with access control, such as `"delete"`. Hidden while the check loads, disabled with access control's reason when it refuses with one, and hidden when it refuses without one. */
	action?: string;
	/** Passed to access control's `can`, such as the record's `id` */
	params?: CanParams["params"];
}

export function PermissionGate({
	resource,
	action,
	params,
	allowed = true,
	disabledReason,
	...others
}: PermissionGateProps) {
	const access = useCheck({ resource, action, params });

	return (
		<BasePermissionGate
			{...others}
			allowed={allowed && access.allowed}
			disabledReason={access.disabledReason ?? disabledReason}
		/>
	);
}

PermissionGate.displayName = "mantine-blocks/refine/PermissionGate";
