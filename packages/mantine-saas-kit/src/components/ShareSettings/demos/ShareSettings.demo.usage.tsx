import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { ShareSettings, type ShareSettingsValue } from "../ShareSettings";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
	const [settings, setSettings] = useState<ShareSettingsValue>({
		sharers: "members",
		publicLinks: true,
		defaultAccess: "workspace",
	});

	return (
		<ShareSettings
			maw={480}
			value={settings}
			onChange={async (next) => {
				await wait();
				setSettings(next);
			}}
		/>
	);
}

const code = `
import { ShareSettings, type ShareSettingsValue } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
  const [settings, setSettings] = useState<ShareSettingsValue>({
    sharers: "members",
    publicLinks: true,
    defaultAccess: "workspace",
  });

  return (
    <ShareSettings
      maw={480}
      value={settings}
      onChange={async (next) => {
        await wait();
        setSettings(next);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
