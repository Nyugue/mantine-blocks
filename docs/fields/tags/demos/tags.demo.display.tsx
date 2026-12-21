import { Box } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { Box } from "@mantine/core";
import { FieldValue } from "mantine-blocks";

function Demo() {
  return (
    <Box w={220}>
      <FieldValue type="tags" value={["priority", "export", "wholesale", "returns", "gift"]} />
    </Box>
  );
}
`;

function Demo() {
	return (
		<Box w={220}>
			<FieldValue type="tags" value={["priority", "export", "wholesale", "returns", "gift"]} />
		</Box>
	);
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
