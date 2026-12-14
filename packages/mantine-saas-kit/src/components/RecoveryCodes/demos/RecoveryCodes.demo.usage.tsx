import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { RecoveryCodes } from "../RecoveryCodes";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstCodes = [
	"7KQ2-M9XD",
	"P4TR-8HNW",
	"C3ZB-L6VE",
	"Y9FJ-2SQA",
	"H5WM-K7RU",
	"N8DG-4XPC",
	"B2VL-Q6TJ",
	"E7RS-9MZH",
];

const shuffle = (codes: string[]) => codes.map((code) => code.split("").reverse().join("")).reverse();

function Demo() {
	const [codes, setCodes] = useState(firstCodes);

	return (
		<RecoveryCodes
			maw={460}
			codes={codes}
			fileName="acme-recovery-codes.txt"
			onRegenerate={async () => {
				await wait();
				setCodes(shuffle);
			}}
		/>
	);
}

const code = `
import { RecoveryCodes } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstCodes = ["7KQ2-M9XD", "P4TR-8HNW", "C3ZB-L6VE", "Y9FJ-2SQA", "H5WM-K7RU", "N8DG-4XPC", "B2VL-Q6TJ", "E7RS-9MZH"];

const shuffle = (codes: string[]) => codes.map((code) => code.split("").reverse().join("")).reverse();

function Demo() {
  const [codes, setCodes] = useState(firstCodes);

  return (
    <RecoveryCodes
      maw={460}
      codes={codes}
      fileName="acme-recovery-codes.txt"
      onRegenerate={async () => {
        await wait();
        setCodes(shuffle);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
