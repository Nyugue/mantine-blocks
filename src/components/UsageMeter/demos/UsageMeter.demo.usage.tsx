import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DateText } from "../../DateText/DateText";
import { UsageMeter } from "../UsageMeter";

const resetsAt = new Date(Date.now() + 12 * 86_400_000);

function Demo() {
	return (
		<Stack gap="lg" maw={420}>
			<UsageMeter label="Seats" used={7} limit={10} />
			<UsageMeter
				label="API calls this month"
				used={9_240}
				limit={10_000}
				compact
				description={
					<>
						Resets <DateText value={resetsAt} />
					</>
				}
			/>
			<UsageMeter label="Storage, in GB" used={54} limit={50} description="Uploads stop until you free space" />
			<UsageMeter label="Projects" used={23} />
		</Stack>
	);
}

const code = `
import { Stack } from "@mantine/core";
import { DateText, UsageMeter } from "mantine-blocks";

const resetsAt = new Date(Date.now() + 12 * 86_400_000);

function Demo() {
  return (
    <Stack gap="lg" maw={420}>
      <UsageMeter label="Seats" used={7} limit={10} />
      <UsageMeter
        label="API calls this month"
        used={9_240}
        limit={10_000}
        compact
        description={
          <>
            Resets <DateText value={resetsAt} />
          </>
        }
      />
      <UsageMeter label="Storage, in GB" used={54} limit={50} description="Uploads stop until you free space" />
      <UsageMeter label="Projects" used={23} />
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
