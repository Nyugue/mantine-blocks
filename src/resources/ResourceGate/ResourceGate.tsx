import { PermissionGate, type PermissionGateProps } from "../../components/PermissionGate/PermissionGate";
import { useCheck } from "../useAccess";

export interface ResourceGateProps extends PermissionGateProps {
	/** The resource's name, passed to the provider's `can` */
	resource?: string;
	/** The action to ask the provider's `can` about, such as `"delete"`. Hidden while the check loads, disabled with the reason when `can` refuses with one, and hidden when it refuses without one. */
	action?: string;
	/** The record the action is done to, passed to `can` */
	record?: unknown;
	/** Passed to `can`, for what it needs beyond the record */
	params?: Record<string, unknown>;
}

export function ResourceGate({
	resource,
	action,
	record,
	params,
	allowed = true,
	disabledReason,
	...others
}: ResourceGateProps) {
	const access = useCheck({ resource, action, record, params });

	return (
		<PermissionGate
			{...others}
			allowed={allowed && access.allowed}
			disabledReason={access.disabledReason ?? disabledReason}
		/>
	);
}

ResourceGate.displayName = "mantine-blocks/ResourceGate";
