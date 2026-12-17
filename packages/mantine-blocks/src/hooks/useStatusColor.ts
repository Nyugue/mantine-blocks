import type { MantineColor } from "@mantine/core";
import { useCallback } from "react";
import { useBlocksSettings } from "../theme/BlocksProvider.js";

/** The colour of a status, from `BlocksProvider`'s `statuses` under this namespace, or else from `own` */
export function useStatusColor(namespace: string | undefined, own?: Partial<Record<string, MantineColor>>) {
	const { statuses } = useBlocksSettings();
	const colours = namespace === undefined ? undefined : statuses[namespace];

	return useCallback(
		(status: string | number): MantineColor | undefined =>
			(typeof colours === "function" ? colours(status) : colours?.[status]) ?? own?.[String(status)],
		[colours, own],
	);
}
