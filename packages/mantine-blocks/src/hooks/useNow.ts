import { useInterval } from "@mantine/hooks";
import { useEffect, useState } from "react";

/** The current time in milliseconds, read again every `interval` when there is one. `null` on the server and on the first render, so a page hydrates as it was rendered. */
export function useNow(interval?: number) {
	const [now, setNow] = useState<number | null>(null);

	useEffect(() => setNow(Date.now()), []);
	useInterval(() => setNow(Date.now()), interval ?? 0, { autoInvoke: interval !== undefined });

	return now;
}
