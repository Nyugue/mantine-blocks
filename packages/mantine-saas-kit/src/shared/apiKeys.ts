import type { DateLike } from "mantine-blocks";
import type { ReactNode } from "react";

export type ApiScopeAccess = "none" | "read" | "write";

export interface ApiScope {
	value: string;
	label: string;
	/** Heads the scopes that share it */
	group?: string;
	/** Offers read access only */
	readOnly?: boolean;
	/** Keeps its access as it is, and says why */
	disabledReason?: ReactNode;
}

export type ApiScopesValue = Record<string, ApiScopeAccess>;

export interface ApiKey {
	id: string | number;
	name: string;
	/** Enough of the key to recognise it, such as "trk_live_…a1b2" */
	hint: string;
	scopes: ApiScopesValue;
	/** Adds the created column to `ApiKeysTable` */
	createdAt?: DateLike;
	/** Adds the last used column to `ApiKeysTable` */
	lastUsedAt?: DateLike | null;
}
