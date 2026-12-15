import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type PersonalDataExport, PersonalDataSection } from "../PersonalDataSection";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const ready: PersonalDataExport = {
	status: "ready",
	href: "data:application/json,%7B%22name%22%3A%22Ada%20Lovelace%22%7D",
	size: 4_200_000,
	expiresAt: "2027-01-15",
};

function Demo() {
	const [dataExport, setDataExport] = useState<PersonalDataExport | null>(null);

	return (
		<PersonalDataSection
			maw={560}
			email="ada@northwind.dev"
			dataExport={dataExport}
			onExport={async () => {
				await wait();
				setDataExport({ status: "preparing" });
				setTimeout(() => setDataExport(ready), 3000);
			}}
			onDelete={wait}
		/>
	);
}

const code = `
import { type PersonalDataExport, PersonalDataSection } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const ready: PersonalDataExport = {
  status: "ready",
  href: "/exports/ada.zip",
  size: 4_200_000,
  expiresAt: "2027-01-15",
};

function Demo() {
  const [dataExport, setDataExport] = useState<PersonalDataExport | null>(null);

  return (
    <PersonalDataSection
      maw={560}
      email="ada@northwind.dev"
      dataExport={dataExport}
      onExport={async () => {
        await wait();
        setDataExport({ status: "preparing" });
        setTimeout(() => setDataExport(ready), 3000);
      }}
      onDelete={wait}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
