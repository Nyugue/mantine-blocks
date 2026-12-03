import { AccessControlContext, type CanParams, useCan } from "@refinedev/core";
import { useContext } from "react";

export type UseAccessOptions = CanParams;

export interface UseAccessResult {
	/** Whether Refine's access control allows it, false until it answers */
	can: boolean;
	/** False while the check loads, when access control refuses without a reason, or refuses with `hideIfUnauthorized` */
	allowed: boolean;
	/** Access control's reason for refusing, for a block's `disabledReason` */
	disabledReason?: string;
}

export function useCheck({ resource, action, params }: Partial<CanParams>): UseAccessResult {
	const { options } = useContext(AccessControlContext);
	const { data } = useCan({
		resource,
		action: action ?? "",
		params,
		queryOptions: { enabled: action !== undefined },
	});

	if (action === undefined || data?.can) return { can: true, allowed: true };
	if (data?.reason && !options.buttons.hideIfUnauthorized)
		return { can: false, allowed: true, disabledReason: data.reason };

	return { can: false, allowed: false };
}

export function useAccess(options: UseAccessOptions): UseAccessResult {
	return useCheck(options);
}
