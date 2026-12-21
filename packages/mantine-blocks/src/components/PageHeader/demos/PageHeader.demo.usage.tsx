import type { MantineDemo } from "@mantinex/demo";
import { IconCalendarPlus, IconSend, IconX } from "@tabler/icons-react";
import { useState } from "react";
import { CopyableText } from "../../CopyableText/CopyableText";
import { DateText } from "../../DateText/DateText";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { PageHeader } from "../PageHeader";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo() {
	const [status, setStatus] = useState("active");

	return (
		<PageHeader
			back={{ label: "Customers", href: "#customers" }}
			title="Acme Logistics"
			status={<StatusBadge namespace="customer" value={status} />}
			description={
				<>
					<CopyableText value="cus_8f2KqL" size="xs" monospace /> · Team plan · Customer since{" "}
					<DateText value="2025-03-04" />
				</>
			}
			actions={[
				{
					id: "cancel-subscription",
					label: "Cancel subscription",
					icon: <IconX size="1em" />,
					tone: "danger",
					confirm: "Acme Logistics keeps access until the end of the period, then loses it.",
					disabledReason: status === "canceled" ? "It's already canceled" : undefined,
					run: async () => {
						await wait(600);
						setStatus("canceled");
					},
				},
				{
					id: "extend-trial",
					label: "Extend trial",
					icon: <IconCalendarPlus size="1em" />,
					disabledReason: "Only trials can be extended",
					run: () => {},
				},
				{ id: "send-statement", label: "Send statement", icon: <IconSend size="1em" />, run: () => wait(1000) },
			]}
			tabs={[
				{ label: "Overview", href: "#acme" },
				{ label: "Invoices", href: "#acme/invoices", badge: 12 },
				{ label: "Activity", href: "#acme/activity" },
			]}
			currentPath="#acme"
			recordPosition={{ index: 11, total: 48 }}
			previousHref="#globex"
			nextHref="#initech"
		/>
	);
}

const code = `
import { IconCalendarPlus, IconSend, IconX } from "@tabler/icons-react";
import { useState } from "react";
import { CopyableText, DateText, PageHeader, StatusBadge } from "mantine-blocks";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo() {
  const [status, setStatus] = useState("active");

  return (
    <PageHeader
      back={{ label: "Customers", href: "/customers" }}
      title="Acme Logistics"
      status={<StatusBadge namespace="customer" value={status} />}
      description={
        <>
          <CopyableText value="cus_8f2KqL" size="xs" monospace /> · Team plan · Customer since{" "}
          <DateText value="2025-03-04" />
        </>
      }
      actions={[
        {
          id: "cancel-subscription",
          label: "Cancel subscription",
          icon: <IconX size="1em" />,
          tone: "danger",
          confirm: "Acme Logistics keeps access until the end of the period, then loses it.",
          disabledReason: status === "canceled" ? "It's already canceled" : undefined,
          run: async () => {
            await wait(600);
            setStatus("canceled");
          },
        },
        {
          id: "extend-trial",
          label: "Extend trial",
          icon: <IconCalendarPlus size="1em" />,
          disabledReason: "Only trials can be extended",
          run: () => {},
        },
        { id: "send-statement", label: "Send statement", icon: <IconSend size="1em" />, run: () => wait(1000) },
      ]}
      tabs={[
        { label: "Overview", href: "/customers/acme" },
        { label: "Invoices", href: "/customers/acme/invoices", badge: 12 },
        { label: "Activity", href: "/customers/acme/activity" },
      ]}
      currentPath={location.pathname}
      recordPosition={{ index: 11, total: 48 }}
      previousHref="/customers/globex"
      nextHref="/customers/initech"
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
