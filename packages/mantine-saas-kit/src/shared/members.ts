import type { DateLike, UserChipUser } from "mantine-blocks";
import type { ReactNode } from "react";

/** A role, as members, invites and the permission matrix take it */
export interface Role {
	value: string;
	label: string;
	/** Locks the role, such as the owner's, and says why: it can't be given, changed or have its permissions edited */
	disabledReason?: ReactNode;
}

export type MemberStatus = "active" | "invited" | "suspended";

export interface WorkspaceMember {
	id: string | number;
	user: UserChipUser;
	/** The `value` of one of the roles */
	role: string;
	/** Invites come through `MembersTable`'s `invites` @default "active" */
	status?: Exclude<MemberStatus, "invited">;
	/** Adds the two-factor column to `MembersTable` */
	mfa?: boolean;
	/** Adds the last active column to `MembersTable` */
	lastActiveAt?: DateLike | null;
}

export interface WorkspaceInvite {
	id: string | number;
	/** Where the invite went, which its row shows */
	email: string;
	/** The `value` of one of the roles */
	role: string;
}
