import { type RaRecord, RecordContextProvider } from "ra-core";
import {
	RecordTabButton,
	RecordTabPanel,
	type RecordTabProps,
	RecordTabs,
	type RecordTabsProps,
	useTabPart,
} from "./RecordTabs";

export interface TabbedShowLayoutProps extends RecordTabsProps {
	/** @default the record in context */
	record?: RaRecord;
}

export type TabbedShowLayoutTabProps = RecordTabProps;

/** A record page's fields in tabs, each a `TabbedShowLayout.Tab`, rendered only while open */
export function TabbedShowLayout({ record, ...props }: TabbedShowLayoutProps) {
	const tabs = <RecordTabs keepMounted={false} {...props} />;

	return record ? <RecordContextProvider value={record}>{tabs}</RecordContextProvider> : tabs;
}

export function TabbedShowLayoutTab({ children, ...props }: TabbedShowLayoutTabProps) {
	return useTabPart() === "tab" ? <RecordTabButton {...props} /> : <RecordTabPanel>{children}</RecordTabPanel>;
}

TabbedShowLayout.Tab = TabbedShowLayoutTab;
