import type { ReactNode } from "react";

export interface ActionAccess {
	allowed: boolean;
	disabledReason?: ReactNode;
}

const allowed: ActionAccess = { allowed: true };

export const accessTo = <Action, Row>(
	access: ActionAccess | ((action: Action, row: Row) => ActionAccess) | undefined,
	action: Action,
	row: Row,
): ActionAccess => (typeof access === "function" ? access(action, row) : (access ?? allowed));
