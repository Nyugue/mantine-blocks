import type { MantineColor } from "@mantine/core";
import { useCallback } from "react";
import { useBlocksSettings } from "../theme/BlocksProvider.js";

/** The colour of a status, from `BlocksProvider`'s `statuses` under this namespace */
export function useStatusColor(namespace: string | undefined) {
	const { statuses } = useBlocksSettings();
	const colours = namespace === undefined ? undefined : statuses[namespace];

	return useCallback(
		(status: string | number): MantineColor | undefined =>
			typeof colours === "function" ? colours(status) : colours?.[status],
		[colours],
	);
}
