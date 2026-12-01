import { Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { StatusMenu, type StatusMenuOption } from "../StatusMenu";

const code = `
import { Group, Text } from "@mantine/core";
import { StatusMenu, type StatusMenuOption } from "mantine-blocks";
import { useState } from "react";

type InvoiceStatus = "draft" | "sent" | "overdue" | "paid" | "void";

const options: StatusMenuOption<InvoiceStatus>[] = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "overdue", label: "Overdue" },
  { value: "paid", label: "Paid" },
  {
    value: "void",
    label: "Void",
    consequence: "The invoice number stays used, and the customer is told the invoice was cancelled.",
    reason: "required",
    tone: "danger",
  },
];

const moves = {
  draft: ["sent", "void"],
  sent: ["paid", "overdue", "void"],
  overdue: ["paid", "void"],
  void: ["draft"],
} satisfies Partial<Record<InvoiceStatus, InvoiceStatus[]>>;

function Demo() {
  const [status, setStatus] = useState<InvoiceStatus>("sent");
  const [reason, setReason] = useState<string>();

  return (
    <Group justify="space-between">
      <StatusMenu
        namespace="invoice"
        value={status}
        options={options}
        moves={moves}
        onChange={async (next, details) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setStatus(next);
          setReason(details.reason);
        }}
      />
      {reason && (
        <Text size="sm" c="dimmed">
          Voided because: {reason}
        </Text>
      )}
    </Group>
  );
}
`;

type InvoiceStatus = "draft" | "sent" | "overdue" | "paid" | "void";

const options: StatusMenuOption<InvoiceStatus>[] = [
	{ value: "draft", label: "Draft" },
	{ value: "sent", label: "Sent" },
	{ value: "overdue", label: "Overdue" },
	{ value: "paid", label: "Paid" },
	{
		value: "void",
		label: "Void",
		consequence: "The invoice number stays used, and the customer is told the invoice was cancelled.",
		reason: "required",
		tone: "danger",
	},
];

const moves = {
	draft: ["sent", "void"],
	sent: ["paid", "overdue", "void"],
	overdue: ["paid", "void"],
	void: ["draft"],
} satisfies Partial<Record<InvoiceStatus, InvoiceStatus[]>>;

function Demo() {
	const [status, setStatus] = useState<InvoiceStatus>("sent");
	const [reason, setReason] = useState<string>();

	return (
		<Group justify="space-between">
			<StatusMenu
				namespace="invoice"
				value={status}
				options={options}
				moves={moves}
				onChange={async (next, details) => {
					await new Promise((resolve) => setTimeout(resolve, 600));
					setStatus(next);
					setReason(details.reason);
				}}
			/>
			{reason && (
				<Text size="sm" c="dimmed">
					Voided because: {reason}
				</Text>
			)}
		</Group>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
