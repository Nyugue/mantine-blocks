import { createContext, type ReactNode } from "react";

export interface AccessRequest {
	/** The resource's name */
	resource?: string;
	/** What the user wants to do, such as `"delete"`, or the name of one of the resource's `actions` */
	action: string;
	/** The record it's done to, when there is one */
	record?: unknown;
	/** What the check was given beyond the record */
	params?: Record<string, unknown>;
}

/** Whether it's allowed. A refusal with a `reason` shows the action disabled with it; one without hides the action. */
export type AccessAnswer = boolean | { can: boolean; reason?: ReactNode };

export type Can = (request: AccessRequest) => AccessAnswer | Promise<AccessAnswer>;

export const AccessContext = createContext<Can | undefined>(undefined);
