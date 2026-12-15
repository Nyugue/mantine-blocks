import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { WorkspaceSettings } from "../WorkspaceSettings";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [logo, setLogo] = useState<string | null>(null);

	return (
		<WorkspaceSettings
			maw={480}
			defaultValues={{ name: "Northwind", slug: "northwind" }}
			logo={logo}
			withSlug
			slugDescription={(slug) => `acme.com/${slug}. Try "acme" to see an error.`}
			onLogoChange={async (file) => {
				await wait();
				setLogo(file && URL.createObjectURL(file));
			}}
			onSubmit={async (values) => {
				await wait();

				if (values.slug === "acme") {
					throw new Error("That URL is taken.");
				}
			}}
			onDelete={wait}
		/>
	);
}

const code = `
import { WorkspaceSettings } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  const [logo, setLogo] = useState<string | null>(null);

  return (
    <WorkspaceSettings
      maw={480}
      defaultValues={{ name: "Northwind", slug: "northwind" }}
      logo={logo}
      withSlug
      slugDescription={(slug) => \`acme.com/\${slug}\`}
      onLogoChange={async (file) => {
        await wait();
        setLogo(file && URL.createObjectURL(file));
      }}
      onSubmit={async (values) => {
        await wait();

        if (values.slug === "acme") {
          throw new Error("That URL is taken.");
        }
      }}
      onDelete={wait}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
