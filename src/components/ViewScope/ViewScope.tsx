import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, useMemo, useState } from "react";
import type { FieldDefinition } from "../../core/filters";
import { defaultViewState, ViewContext, type ViewState, viewControls } from "../../shared/viewState";
import { FilterScope } from "../FilterScope/FilterScope";

export interface ViewScopeProps {
	/** The fields its filters and columns can target */
	fields: FieldDefinition[];
	/** Controlled state, such as through `UrlViewScope` from `mantine-blocks/nuqs` to keep it in the URL */
	value?: ViewState;
	/** The filters, sort and page size it starts with, and goes back to on reset */
	defaultValue?: Partial<ViewState>;
	onChange?: (state: ViewState) => void;
	children?: ReactNode;
}

export function ViewScope({ fields, value, defaultValue, onChange, children }: ViewScopeProps) {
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
			<FilterScope fields={fields} {...view.scope}>
				{children}
			</FilterScope>
		</ViewContext>
	);
}
