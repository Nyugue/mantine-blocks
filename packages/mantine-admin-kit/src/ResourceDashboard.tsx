import { Stack } from "@mantine/core";
import {
	conditionOf,
	currencyFractionDigits,
	Dashboard,
	type DashboardMetric,
	type DashboardProps,
	type FilterNode,
	type FilterState,
	PageHeader,
	useFormatSettings,
} from "mantine-blocks";
import {
	type DataProvider,
	type RaRecord,
	useCreatePath,
	useDataProvider,
	useResourceDefinitions,
	useStore,
	useTranslate,
} from "ra-core";
import { type ReactNode, use } from "react";
import { DefinitionsContext } from "./defineResource";
import { dayAfter, type FilterValues } from "./filterValues";
import { valueAt } from "./record";

export interface ResourceMetric
	extends Omit<DashboardMetric, "name" | "query" | "map" | "href" | "format" | "currency" | "dataKey" | "series"> {
	/** The resource whose records it counts */
	resource: string;
	/** Sums this field of the records instead of counting them, in the field's format, such as money */
	sum?: string;
	/** The records' date field that the dashboard's period filters, and a chart spreads over its days. Without it, the metric counts records of any date. */
	period?: string;
	/** Which records count, as the data provider takes filters, such as `{ status_neq: "cancelled" }` */
	filter?: FilterValues;
}

export type ResourceDashboardProps = Omit<DashboardProps, "metrics" | "fields" | "map"> & {
	/** A card each: a number, linked to the resource's list on the same filters, or with a chart `type` such as `"area"`, a chart of each day of the period */
	metrics?: ResourceMetric[];
	/** @default "Dashboard", from the i18nProvider */
	title?: ReactNode;
};

const perPage = 500;

const lastThirtyDays: FilterState = {
	search: "",
	where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

async function recordsOf(dataProvider: DataProvider, resource: string, filter: FilterValues) {
	const records: RaRecord[] = [];

	for (let page = 1; ; page++) {
		const { data, total, pageInfo } = await dataProvider.getList(resource, {
			filter,
			pagination: { page, perPage },
			sort: { field: "id", order: "ASC" },
		});

		records.push(...data);

		const done =
			total !== undefined ? records.length >= total : pageInfo ? !pageInfo.hasNextPage : data.length < perPage;

		if (done || data.length === 0) return records;
	}
}

interface Days {
	from?: string;
	to?: string;
}

function daysOf({ from, to }: Days) {
	const days: string[] = [];

	for (let day = from; day && to && day <= to; day = dayAfter(day)) days.push(day);

	return days;
}

export function ResourceDashboard({ metrics = [], title, children, ...props }: ResourceDashboardProps) {
	const definitions = use(DefinitionsContext);
	const resources = useResourceDefinitions();
	const dataProvider = useDataProvider();
	const createPath = useCreatePath();
	const translate = useTranslate();
	const [{ currency, locale, timeZone }] = useFormatSettings();
	const [value, setValue] = useStore<FilterState>("mantine-admin-kit.dashboard", props.defaultValue ?? lastThirtyDays);

	const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
	const dayLabel = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });

	const toMetric = ({ resource, sum, period, filter = {}, ...card }: ResourceMetric): DashboardMetric => {
		const field = definitions.find(({ name }) => name === resource)?.fields.find(({ name }) => name === sum);
		const money = field?.type === "money";
		const units = money ? 10 ** currencyFractionDigits(field.currency ?? currency, locale) : 1;
		const chart = (card.type ?? "number") !== "number";
		const byDay = period !== undefined && (sum !== undefined || chart || Boolean(card.sparkline));
		const filterOf = (where: FilterNode | undefined) => {
			const range = period === undefined ? undefined : conditionOf(where, period)?.value;

			return range ? { ...filter, [`${period}_within`]: range } : filter;
		};

		return {
			...card,
			name: JSON.stringify([resource, sum, period, filter, byDay]),
			map: { period: period ?? null },
			format: money ? "money" : "number",
			currency: field?.currency,
			aggregate: card.aggregate ?? "sum",
			dataKey: "day",
			query: async (where) => {
				if (sum === undefined && !byDay) {
					const { total } = await dataProvider.getList(resource, {
						filter: filterOf(where),
						pagination: { page: 1, perPage: 1 },
						sort: { field: "id", order: "ASC" },
					});

					return total;
				}

				const records = await recordsOf(dataProvider, resource, filterOf(where));
				const amount = (record: RaRecord) => (sum === undefined ? 1 : Number(valueAt(record, sum)) || 0);

				if (!byDay) return Math.round(records.reduce((total, record) => total + amount(record), 0) * units);

				const range = period === undefined ? undefined : (conditionOf(where, period)?.value as Days | undefined);
				const days = new Map(daysOf(range ?? {}).map((day) => [day, 0]));

				for (const record of records) {
					const value = String(valueAt(record, period));
					const day = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : dayOf.format(new Date(value));

					if (!range || days.has(day)) days.set(day, (days.get(day) ?? 0) + amount(record));
				}

				return [...days]
					.sort(([first], [second]) => first.localeCompare(second))
					.map(([day, total]) => ({
						day: dayLabel.format(new Date(`${day}T00:00:00Z`)),
						value: Math.round(total * units),
					}));
			},
			href: resources[resource]?.hasList
				? (where) =>
						`${createPath({ resource, type: "list" })}?${new URLSearchParams({ filter: JSON.stringify(filterOf(where)) })}`
				: undefined,
		};
	};

	return (
		<Stack>
			<PageHeader title={title ?? translate("ra.page.dashboard")} />
			<Dashboard
				fields={[
					{
						name: "period",
						label: translate("mantine-admin-kit.dashboard.period", { _: "Period" }),
						type: "date",
						filterable: true,
					},
				]}
				defaultValue={lastThirtyDays}
				value={value}
				onChange={setValue}
				metrics={metrics.map(toMetric)}
				refreshLabel={translate("ra.action.refresh")}
				resetLabel={translate("ra.action.reset")}
				updatedLabel={translate("mantine-admin-kit.dashboard.updated", { _: "Updated" })}
				errorMessage={translate("mantine-admin-kit.dashboard.refresh_error", { _: "Couldn't refresh. Try again." })}
				{...props}
			>
				{children}
			</Dashboard>
		</Stack>
	);
}
