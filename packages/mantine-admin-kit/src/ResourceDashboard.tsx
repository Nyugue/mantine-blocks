import { type Factory, factory, Stack, useProps } from "@mantine/core";
import {
	conditionOf,
	currencyFractionDigits,
	Dashboard,
	type DashboardMetric,
	type DashboardProps,
	type DashboardStylesNames,
	type FilterNode,
	type FilterState,
	PageHeader,
	useFormatSettings,
	usePreference,
} from "mantine-blocks";
import {
	type DataProvider,
	type RaRecord,
	useCanAccessResources,
	useDataProvider,
	useLocation,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { type ReactNode, use } from "react";
import { DefinitionsContext, definedField } from "./defineResource";
import { PageFavorite } from "./favorites";
import { dayAfter, type FilterValues } from "./filterValues";
import { valueAt } from "./record";
import { useCreatePath } from "./routes";

export interface ResourceMetric
	extends Omit<DashboardMetric, "name" | "query" | "map" | "href" | "format" | "currency" | "dataKey" | "series"> {
	/** The resource whose records it counts */
	resource: string;
	/** Beside the label @default the resource's icon */
	icon?: ReactNode;
	/** Sums this field of the records instead of counting them, in the field's format, such as money */
	sum?: string;
	/** The records' date field that the dashboard's period filters, and a chart spreads over its days, or its weeks past two months and its months past a year. Without it, the metric counts records of any date. */
	period?: string;
	/** Which records count, as the data provider takes filters, such as `{ status_neq: "cancelled" }` */
	filter?: FilterValues;
}

export type ResourceDashboardProps = Omit<DashboardProps, "metrics" | "fields" | "map"> & {
	/** A card each: a number, linked to the resource's list on the same filters, or with a chart `type` such as `"area"`, a chart of each day, week or month of the period */
	metrics?: ResourceMetric[];
	/** @default "Dashboard", from the i18nProvider */
	title?: ReactNode;
	/** Keeps the period in the preferences under this key, unless `urlKey` keeps it in the URL @default "mantine-admin-kit.dashboard" */
	storageKey?: string;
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

		const lastPage = pageInfo ? !pageInfo.hasNextPage : data.length < perPage;
		const done = total !== undefined ? records.length >= total : lastPage;

		if (done || data.length === 0) {
			return records;
		}
	}
}

interface Days {
	from?: string;
	to?: string;
}

function daysOf({ from, to }: Days) {
	const days: string[] = [];

	for (let day = from; day && to && day <= to; day = dayAfter(day)) {
		days.push(day);
	}

	return days;
}

type Bucket = "day" | "week" | "month";

// A chart keeps a few dozen points: a day each up to two months, then a week each up to a year, then a month each
const bucketFor = (dayCount: number): Bucket => {
	if (dayCount <= 62) {
		return "day";
	}

	return dayCount <= 366 ? "week" : "month";
};

function bucketStart(day: string, bucket: Bucket) {
	if (bucket === "day") {
		return day;
	}

	if (bucket === "month") {
		return `${day.slice(0, 8)}01`;
	}

	const date = new Date(`${day}T00:00:00Z`);

	date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));

	return date.toISOString().slice(0, 10);
}

export type ResourceDashboardFactory = Factory<{ props: ResourceDashboardProps; stylesNames: DashboardStylesNames }>;

export const ResourceDashboard = factory<ResourceDashboardFactory>((_props) => {
	"use memo";

	const {
		metrics = [],
		title,
		storageKey = "mantine-admin-kit.dashboard",
		children,
		...props
	} = useProps("ResourceDashboard", {}, _props);
	const definitions = use(DefinitionsContext);
	const resources = useResourceDefinitions();
	const dataProvider = useDataProvider();
	const createPath = useCreatePath();
	const translate = useTranslate();
	const { pathname } = useLocation();
	const [{ currency, locale, timeZone }] = useFormatSettings();
	const [value, setValue] = usePreference<FilterState>(storageKey, props.defaultValue ?? lastThirtyDays);
	const { canAccess } = useCanAccessResources({
		action: "list",
		resources: [...new Set(metrics.map(({ resource }) => resource))],
	});

	const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
	const dayLabel = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
	const monthLabel = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });

	const toMetric = ({ resource, sum, period, filter = {}, ...card }: ResourceMetric): DashboardMetric => {
		const definition = definitions.find(({ name }) => name === resource);
		const field = definition && sum !== undefined ? definedField(definition, sum, "ResourceDashboard") : undefined;

		if (definition && period !== undefined) {
			definedField(definition, period, "ResourceDashboard");
		}

		const money = field?.type === "money";
		const units = money ? 10 ** currencyFractionDigits(field.currency ?? currency, locale) : 1;
		const chart = (card.type ?? "number") !== "number";
		const byDay = period !== undefined && (sum !== undefined || chart || Boolean(card.withSparkline));
		const filterOf = (where: FilterNode | undefined) => {
			const range = period === undefined ? undefined : conditionOf(where, "period")?.value;
			const within = `${period}_within`;

			return range ? { ...filter, [within]: range } : filter;
		};

		return {
			...card,
			icon: card.icon ?? definition?.icon,
			name: JSON.stringify([resource, sum, period, filter, byDay]),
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

				if (!byDay) {
					return Math.round(records.reduce((total, record) => total + amount(record), 0) * units);
				}

				const range = period === undefined ? undefined : (conditionOf(where, "period")?.value as Days | undefined);
				const rangeDays = daysOf(range ?? {});
				const dated = records.map((record) => {
					const value = String(valueAt(record, period));

					return { record, day: /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : dayOf.format(new Date(value)) };
				});
				const recordDays = dated.map(({ day }) => day).toSorted();
				const bucket = bucketFor(
					range ? rangeDays.length : daysOf({ from: recordDays[0], to: recordDays.at(-1) }).length,
				);
				const totals = new Map(rangeDays.map((day) => [bucketStart(day, bucket), 0]));

				for (const { record, day } of dated) {
					const start = bucketStart(day, bucket);

					if (!range || totals.has(start)) {
						totals.set(start, (totals.get(start) ?? 0) + amount(record));
					}
				}

				return [...totals]
					.sort(([first], [second]) => first.localeCompare(second))
					.map(([start, total]) => ({
						day: (bucket === "month" ? monthLabel : dayLabel).format(new Date(`${start}T00:00:00Z`)),
						value: Math.round(total * units),
					}));
			},
			href: resources[resource]?.hasList
				? (where) =>
						`${createPath({ resource, type: "list" })}?${new URLSearchParams({ filter: JSON.stringify(filterOf(where)) })}`
				: undefined,
		};
	};

	const dashboardLabel = translate("ra.page.dashboard");
	const heading = title ?? dashboardLabel;

	return (
		<Stack>
			<PageHeader
				title={heading}
				status={<PageFavorite label={typeof heading === "string" ? heading : dashboardLabel} href={pathname} />}
			/>
			<Dashboard
				__staticSelector="ResourceDashboard"
				fields={[
					{
						name: "period",
						label: translate("mantine-admin-kit.dashboard.period", { _: "Period" }),
						type: "date",
						filterable: true,
					},
				]}
				defaultValue={lastThirtyDays}
				{...(props.urlKey === undefined && { value, onChange: setValue })}
				metrics={metrics.filter(({ resource }) => canAccess?.[resource]).map(toMetric)}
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
});

ResourceDashboard.displayName = "mantine-admin-kit/ResourceDashboard";
