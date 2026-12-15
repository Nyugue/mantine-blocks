import { useInterval } from "@mantine/hooks";
import { useEffect, useState } from "react";

/** The current time in milliseconds, read again every `interval` when there is one. `null` on the server and on the first render, so a page hydrates as it was rendered. */
export function useNow(interval?: number) {
	const [now, setNow] = useState<number | null>(null);

	useInterval(() => setNow(Date.now()), interval ?? 0, { autoInvoke: interval !== undefined });

	// eslint-disable-next-line react-hooks/set-state-in-effect -- reads the clock after mount, so the page hydrates as rendered
	useEffect(() => setNow(Date.now()), []);

	return now;
}
