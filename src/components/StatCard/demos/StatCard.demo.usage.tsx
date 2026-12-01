import { SimpleGrid } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import type { FilterNode } from "../../../core/filters";
import { percentChange } from "../../../core/format";
import { filtersHref } from "../../../nuqs/filtersHref";
import { MoneyText } from "../../MoneyText/MoneyText";
import { NumberText } from "../../NumberText/NumberText";
import { StatCard } from "../StatCard";

const code = `
import { SimpleGrid } from "@mantine/core";
import { MoneyText, NumberText, StatCard } from "mantine-blocks";
import { type FilterNode, percentChange } from "mantine-blocks/core";
import { filtersHref } from "mantine-blocks/nuqs";

const northLastThirtyDays: FilterNode = {
  and: [
    { field: "period", operator: "within", value: { last: 30, unit: "day" } },
    { field: "region", operator: "isAnyOf", value: ["north"] },
  ],
};

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2 }}>
      <StatCard
        label="Revenue in the North"
        value={<MoneyText amount={174000} currency="EUR" />}
        delta={percentChange(174000, 99000)}
        deltaLabel="vs previous 30 days"
        href={filtersHref("/Dashboard", "overview", { where: northLastThirtyDays })}
      />
      <StatCard
        label="Refunds"
        value={<NumberText value={14} />}
        delta={percentChange(14, 9)}
        goodWhen="down"
        deltaLabel="vs previous 30 days"
        ignored={["region"]}
      />
    </SimpleGrid>
  );
}
`;

const northLastThirtyDays: FilterNode = {
	and: [
		{ field: "period", operator: "within", value: { last: 30, unit: "day" } },
		{ field: "region", operator: "isAnyOf", value: ["north"] },
	],
};

function Demo() {
	return (
		<SimpleGrid cols={{ base: 1, xs: 2 }}>
			<StatCard
				label="Revenue in the North"
				value={<MoneyText amount={174000} currency="EUR" />}
				delta={percentChange(174000, 99000)}
				deltaLabel="vs previous 30 days"
				href={filtersHref("/Dashboard", "overview", { where: northLastThirtyDays })}
			/>
			<StatCard
				label="Refunds"
				value={<NumberText value={14} />}
				delta={percentChange(14, 9)}
				goodWhen="down"
				deltaLabel="vs previous 30 days"
				ignored={["region"]}
			/>
		</SimpleGrid>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
