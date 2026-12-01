import { ActionIcon, Button, type Factory, factory, Group, Stack, Text, Tooltip, useProps } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import { createContext, type ReactNode, use, useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { useAsyncAction } from "../../shared/asyncAction";
import { emptyState, type FilterState, sameState, useFilterScope } from "../../shared/filterScope";
import { FilterScope, type FilterScopeProps } from "../FilterScope/FilterScope";
import { RelativeTime } from "../RelativeTime/RelativeTime";

export interface DashboardProps extends FilterScopeProps {
	/** Where the filters start, and what Reset goes back to */
	defaultValue?: FilterState;
	/** Refreshes every block that calls `useDashboardRefresh` this often, in milliseconds */
	refreshInterval?: number;
	/** Tooltip and accessible name of the refresh button @default "Refresh" */
	refreshLabel?: string;
	/** @default "Reset" */
	resetLabel?: string;
	/** When the blocks last refreshed @default (time) => <>Updated {time}</> */
	updatedLabel?: (time: ReactNode) => ReactNode;
	/** Shown when a refresh throws something other than an Error @default "Couldn't refresh. Try again." */
	errorMessage?: ReactNode;
}

export type DashboardFactory = Factory<{
	props: DashboardProps;
	staticComponents: { Toolbar: typeof DashboardToolbar };
}>;

export interface DashboardToolbarProps {
	/** Filters, such as `DateFilter` and `EnumFilter` */
	children?: ReactNode;
}

export type DashboardToolbarFactory = Factory<{
	props: DashboardToolbarProps;
}>;

interface DashboardContextValue {
	register: (refetch: () => unknown) => () => void;
	refresh: () => void;
	pending: boolean;
	failure: ReactNode;
	updatedAt: number | null;
	resetValue: FilterState;
	labels: Required<Pick<DashboardProps, "refreshLabel" | "resetLabel" | "updatedLabel">>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const defaultProps = {
	refreshLabel: "Refresh",
	resetLabel: "Reset",
	updatedLabel: (time: ReactNode) => <>Updated {time}</>,
	errorMessage: "Couldn't refresh. Try again.",
} satisfies Partial<DashboardProps>;

export const Dashboard = factory<DashboardFactory>((_props) => {
	"use memo";

	const {
		fields,
		map,
		value,
		defaultValue,
		onChange,
		refreshInterval,
		refreshLabel,
		resetLabel,
		updatedLabel,
		errorMessage,
		children,
	} = useProps("Dashboard", defaultProps, _props);

	const blocks = useRef(new Set<() => unknown>());
	const [updatedAt, setUpdatedAt] = useState<number | null>(null);
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const register = useCallback((refetch: () => unknown) => {
		blocks.current.add(refetch);

		return () => {
			blocks.current.delete(refetch);
		};
	}, []);

	const refresh = () =>
		run(async () => {
			const results = await Promise.allSettled([...blocks.current].map(async (refetch) => refetch()));
			const failed = results.find((result): result is PromiseRejectedResult => result.status === "rejected");

			if (failed) throw failed.reason;

			setUpdatedAt(Date.now());
		});

	const tick = useEffectEvent(() => {
		if (!pending && document.visibilityState === "visible") refresh();
	});

	useEffect(() => setUpdatedAt(Date.now()), []);

	useEffect(() => {
		if (!refreshInterval) return;

		const interval = window.setInterval(tick, refreshInterval);

		return () => window.clearInterval(interval);
	}, [refreshInterval]);

	return (
		<FilterScope fields={fields} map={map} value={value} defaultValue={defaultValue} onChange={onChange}>
			<DashboardContext
				value={{
					register,
					refresh,
					pending,
					failure,
					updatedAt,
					resetValue: defaultValue ?? emptyState,
					labels: { refreshLabel, resetLabel, updatedLabel },
				}}
			>
				<Stack>{children}</Stack>
			</DashboardContext>
		</FilterScope>
	);
});

const DashboardToolbar = factory<DashboardToolbarFactory>((_props) => {
	"use memo";

	const { children } = useProps("DashboardToolbar", null, _props);
	const dashboard = use(DashboardContext);
	const scope = useFilterScope();

	if (!dashboard || !scope) throw new Error("Dashboard.Toolbar must be inside a Dashboard");

	const { refresh, pending, failure, updatedAt, resetValue, labels } = dashboard;

	return (
		<Group align="flex-end">
			<Group align="flex-end">
				{children}

				{!sameState(scope.state, resetValue) && (
					<Button variant="subtle" onClick={() => scope.setState(resetValue)}>
						{labels.resetLabel}
					</Button>
				)}
			</Group>

			<Group gap="xs" ml="auto" justify="flex-end">
				{failure ? (
					<Text size="sm" c="danger" role="alert">
						{failure}
					</Text>
				) : (
					updatedAt !== null && (
						<Text size="sm" c="dimmed">
							{labels.updatedLabel(<RelativeTime value={updatedAt} />)}
						</Text>
					)
				)}

				<Tooltip label={labels.refreshLabel} withArrow>
					<ActionIcon
						variant="subtle"
						color="neutral"
						aria-label={labels.refreshLabel}
						loading={pending}
						onClick={refresh}
					>
						<IconRefresh size="1em" aria-hidden />
					</ActionIcon>
				</Tooltip>
			</Group>
		</Group>
	);
});

export function useDashboardRefresh(refetch: () => unknown) {
	const register = use(DashboardContext)?.register;

	useEffect(() => register?.(() => refetch()), [register, refetch]);
}

DashboardToolbar.displayName = "mantine-blocks/DashboardToolbar";

Dashboard.displayName = "mantine-blocks/Dashboard";
Dashboard.Toolbar = DashboardToolbar;
