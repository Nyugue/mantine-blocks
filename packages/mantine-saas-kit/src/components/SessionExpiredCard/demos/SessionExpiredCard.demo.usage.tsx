import type { MantineDemo } from "@mantinex/demo";
import { SessionExpiredCard } from "../SessionExpiredCard";

function Demo() {
	return <SessionExpiredCard maw={380} mx="auto" email="ada@northwind.dev" signInHref="#sign-in" />;
}

const code = `
import { SessionExpiredCard } from "mantine-saas-kit";

function Demo() {
  return <SessionExpiredCard maw={380} mx="auto" email="ada@northwind.dev" signInHref="#sign-in" />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
