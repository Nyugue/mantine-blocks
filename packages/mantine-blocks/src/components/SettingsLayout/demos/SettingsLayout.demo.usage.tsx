import { Box, SegmentedControl, Stack, Text, Title } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconCreditCard, IconUser, IconUsers } from "@tabler/icons-react";
import { useState } from "react";
import { SettingsLayout } from "../SettingsLayout";

const pages: Record<string, { title: string; description: string }> = {
	"#profile": { title: "Profile", description: "Your name, photo and email." },
	"#members": { title: "Members", description: "Who's in the workspace and what they can do." },
	"#billing": { title: "Billing", description: "Your plan, payment method and invoices." },
};

const sections = [
	{ label: "Account", items: [{ href: "#profile", label: "Profile", icon: <IconUser size={18} /> }] },
	{
		label: "Workspace",
		items: [
			{ href: "#members", label: "Members", icon: <IconUsers size={18} /> },
			{ href: "#billing", label: "Billing", icon: <IconCreditCard size={18} /> },
		],
	},
];

function Demo() {
	const [path, setPath] = useState("#profile");
	const [width, setWidth] = useState("wide");
	const page = pages[path];

	return (
		<Stack>
			<SegmentedControl data={["wide", "narrow"]} value={width} onChange={setWidth} w="fit-content" />
			<Box maw={width === "narrow" ? 360 : undefined}>
				<SettingsLayout
					sections={sections}
					currentPath={path}
					backHref="#settings"
					onNavigate={(item, event) => {
						event.preventDefault();
						setPath(item.href ?? "");
					}}
				>
					{page && (
						<>
							<Title order={3}>{page.title}</Title>
							<Text c="dimmed" mt={4}>
								{page.description}
							</Text>
						</>
					)}
				</SettingsLayout>
			</Box>
		</Stack>
	);
}

const code = `
import { Box, SegmentedControl, Stack, Text, Title } from "@mantine/core";
import { IconCreditCard, IconUser, IconUsers } from "@tabler/icons-react";
import { SettingsLayout } from "mantine-blocks";
import { useState } from "react";

const pages: Record<string, { title: string; description: string }> = {
  "#profile": { title: "Profile", description: "Your name, photo and email." },
  "#members": { title: "Members", description: "Who's in the workspace and what they can do." },
  "#billing": { title: "Billing", description: "Your plan, payment method and invoices." },
};

const sections = [
  { label: "Account", items: [{ href: "#profile", label: "Profile", icon: <IconUser size={18} /> }] },
  {
    label: "Workspace",
    items: [
      { href: "#members", label: "Members", icon: <IconUsers size={18} /> },
      { href: "#billing", label: "Billing", icon: <IconCreditCard size={18} /> },
    ],
  },
];

function Demo() {
  const [path, setPath] = useState("#profile");
  const [width, setWidth] = useState("wide");
  const page = pages[path];

  return (
    <Stack>
      <SegmentedControl data={["wide", "narrow"]} value={width} onChange={setWidth} w="fit-content" />
      <Box maw={width === "narrow" ? 360 : undefined}>
        <SettingsLayout
          sections={sections}
          currentPath={path}
          backHref="#settings"
          onNavigate={(item, event) => {
            event.preventDefault();
            setPath(item.href ?? "");
          }}
        >
          {page && (
            <>
              <Title order={3}>{page.title}</Title>
              <Text c="dimmed" mt={4}>
                {page.description}
              </Text>
            </>
          )}
        </SettingsLayout>
      </Box>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
