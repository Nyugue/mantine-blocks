import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, useMemo, useState } from "react";
import { useUrlViewState } from "../../nuqs/useUrlViewState";
import { defaultViewState, ViewContext, type ViewState, viewControls } from "../../shared/viewState";
import { FilterScope, type FilterScopeProps } from "../FilterScope/FilterScope";

export type ViewScopeProps = Pick<FilterScopeProps, "fields" | "resource"> & {
	/** Keeps the view in the URL under this name, such as `issues` for `?issues.sort=-createdAt` @default the resource's name */
	urlKey?: string;
	/** Controlled state, in place of the URL */
	value?: ViewState;
	/** The filters, sort and page size it starts with, and goes back to on reset */
	defaultValue?: Partial<ViewState>;
	onChange?: (state: ViewState) => void;
	children?: ReactNode;
};

type StatefulProps = Omit<ViewScopeProps, "urlKey">;

function StatefulViewScope({ value, defaultValue, onChange, children, ...source }: StatefulProps) {
	const [initial] = useState<ViewState>(() => ({ ...defaultViewState, ...defaultValue }));
	const [state, setState] = useUncontrolled({ value, defaultValue: initial, finalValue: initial, onChange });

	const view = useMemo(
		() =>
			viewControls(
				state,
				(change) => setState({ ...state, ...change }),
				() => setState(initial),
			),
		[state, setState, initial],
	);

	return (
		<ViewContext value={view}>
			<FilterScope {...source} {...view.scope}>
				{children}
			</FilterScope>
		</ViewContext>
	);
}

function UrlViewScope({ urlKey, ...others }: StatefulProps & { urlKey: string }) {
	const view = useUrlViewState(urlKey, others.defaultValue);

	return <StatefulViewScope {...others} value={view.state} onChange={view.update} />;
}

export function ViewScope({ urlKey, ...others }: ViewScopeProps) {
	const { resource, value } = others;
	const key = value === undefined ? (urlKey ?? resource) : undefined;

	return key === undefined ? <StatefulViewScope {...others} /> : <UrlViewScope urlKey={key} {...others} />;
}
