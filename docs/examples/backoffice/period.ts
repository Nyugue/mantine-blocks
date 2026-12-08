import { conditionOf, type FilterNode, withCondition } from "mantine-blocks/core";

export const anyTime = (where: FilterNode | undefined) => withCondition(where, "period", undefined);

const datedBy = (field: string) => (where: FilterNode | undefined) => {
	const period = conditionOf(where, "period");

	return withCondition(anyTime(where), field, period && { ...period, field });
};

export const signedUp = datedBy("createdAt");
export const issued = datedBy("issuedAt");
