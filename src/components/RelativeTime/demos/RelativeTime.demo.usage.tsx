import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { attributes, localeControl } from "../../../../docs/demoCode";
import { RelativeTime, type RelativeTimeProps } from "../RelativeTime";

const code = (props: Record<string, unknown>) => `
import { Stack } from "@mantine/core";
import { RelativeTime } from "mantine-blocks";

const minutes = (count: number) => new Date(Date.now() + count * 60_000);

function Demo() {
  return (
    <Stack gap="xs" align="center">
      <RelativeTime value={minutes(-5)}${attributes(props)} />
      <RelativeTime value={minutes(-3 * 24 * 60)}${attributes(props)} />
      <RelativeTime value={minutes(2 * 60)}${attributes(props)} />
      <RelativeTime value={minutes(-40 * 24 * 60)}${attributes(props)} />
    </Stack>
  );
}
`;

const minutes = (count: number) => new Date(Date.now() + count * 60_000);

function Demo(props: Partial<RelativeTimeProps>) {
	return (
		<Stack gap="xs" align="center">
			<RelativeTime value={minutes(-5)} {...props} locale={props.locale || undefined} />
			<RelativeTime value={minutes(-3 * 24 * 60)} {...props} locale={props.locale || undefined} />
			<RelativeTime value={minutes(2 * 60)} {...props} locale={props.locale || undefined} />
			<RelativeTime value={minutes(-40 * 24 * 60)} {...props} locale={props.locale || undefined} />
		</Stack>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [{ prop: "capitalize", type: "boolean", initialValue: false, libraryValue: false }, localeControl],
};
