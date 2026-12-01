import { useLocalStorage } from "@mantine/hooks";
import type { Issue } from "./data";

type RecentIssue = Pick<Issue, "id" | "title" | "status">;

export function useRecentIssues() {
	const [recent, setRecent] = useLocalStorage<RecentIssue[]>({
		key: "mantine-blocks:tracker-recent-issues",
		defaultValue: [],
	});

	const remember = ({ id, title, status }: RecentIssue) =>
		setRecent((current) => [{ id, title, status }, ...current.filter((issue) => issue.id !== id)].slice(0, 5));

	return [recent, remember] as const;
}
