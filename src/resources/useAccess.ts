import { useQuery } from "@tanstack/react-query";
import { type ReactNode, use } from "react";
import { type AccessAnswer, AccessContext, type AccessRequest, type Can } from "../shared/access.js";

export type UseAccessOptions = AccessRequest;

export interface UseAccessResult {
	/** Whether the provider's `can` allows it, false until it answers */
	can: boolean;
	/** False while the check loads and when `can` refuses without a reason */
	allowed: boolean;
	/** The reason `can` gave for refusing, for a block's `disabledReason` */
	disabledReason?: ReactNode;
}

const granted: UseAccessResult = { can: true, allowed: true };
const hidden: UseAccessResult = { can: false, allowed: false };

export const accessQuery = (can: Can | undefined, { resource, action, record, params }: Partial<AccessRequest>) => ({
	queryKey: [
		"mantine-blocks",
		resource ?? null,
		"access",
		action,
		(record as { id?: unknown } | undefined)?.id ?? record,
		params,
	],
	queryFn: async (): Promise<AccessAnswer> => can?.({ resource, action: action ?? "", record, params }) ?? true,
	enabled: can !== undefined && action !== undefined,
});

export function accessOf(checked: boolean, answer: AccessAnswer | undefined): UseAccessResult {
	if (!checked || answer === true) return granted;
	if (answer === undefined || answer === false) return hidden;
	if (answer.can) return granted;

	return answer.reason ? { can: false, allowed: true, disabledReason: answer.reason } : hidden;
}

export function useCheck(request: Partial<AccessRequest>): UseAccessResult {
	const can = use(AccessContext);
	const query = accessQuery(can, request);
	const { data } = useQuery(query);

	return accessOf(query.enabled, data);
}

/** Asks the provider's `can`, for what isn't an element, such as a `readOnly` or a callback given only when allowed */
export function useAccess(options: UseAccessOptions): UseAccessResult {
	return useCheck(options);
}
