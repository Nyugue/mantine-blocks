import type { MantineDemo } from "@mantinex/demo";
import { StatusBadge, type StatusBadgeProps } from "../StatusBadge";

const code = `
import { BlocksProvider, StatusBadge } from "mantine-blocks";

const statuses = {
  invoice: { draft: "neutral", sent: "info", paid: "success", due: "warning", overdue: "danger" },
};

function Demo() {
  return (
    <BlocksProvider statuses={statuses}>
      <StatusBadge namespace="invoice"{{props}} />
    </BlocksProvider>
  );
}
`;

function Demo(props: Partial<StatusBadgeProps>) {
	return <StatusBadge namespace="invoice" value="paid" {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{
			prop: "value",
			type: "select",
			initialValue: "paid",
			libraryValue: null,
			data: ["draft", "sent", "paid", "due", "overdue"],
		},
		{
			prop: "variant",
			type: "select",
			initialValue: "light",
			libraryValue: "light",
			data: ["light", "filled", "outline", "dot"],
		},
		{ prop: "size", type: "size", initialValue: "md", libraryValue: "md" },
	],
};
