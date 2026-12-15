import { type ActionAccess, accessTo, type RowAction } from "mantine-blocks";

export const gatedAction = <Action, Row>(
	access: ActionAccess | ((action: Action, row: Row) => ActionAccess) | undefined,
	action: Action,
	row: Row,
	entry: RowAction,
) => {
	const { allowed, disabledReason } = accessTo(access, action, row);

	return allowed && { ...entry, disabledReason };
};
