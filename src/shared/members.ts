import type { ReactNode } from "react";
import type { UserChipUser } from "../components/UserChip/UserChip";
import type { DateLike } from "../core/format";

export interface MemberRole {
	value: string;
	label: string;
	/** Keeps the role out of the choices, such as the owner's, and says why it can't be given or changed */
	disabledReason?: ReactNode;
}

export type MemberStatus = "active" | "invited" | "suspended";

export interface WorkspaceMember {
	id: string | number;
	user: UserChipUser;
	/** The `value` of one of the roles */
	role: string;
	status: MemberStatus;
	/** Adds the two-step column to `MembersTable` */
	twoStep?: boolean;
	/** Adds the last active column to `MembersTable` */
	lastActiveAt?: DateLike | null;
}
