import type { MantineDemo } from "@mantinex/demo";
import { CreateWorkspaceCard } from "../CreateWorkspaceCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<CreateWorkspaceCard
			maw={380}
			mx="auto"
			description="Your team shares its projects and billing here."
			workspacesHref="#workspaces"
			onSubmit={async ({ name }) => {
				await wait();

				if (name === "Acme") {
					throw new Error("Another workspace has this name. Pick another one.");
				}
			}}
		/>
	);
}

const code = `
import { CreateWorkspaceCard } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  return (
    <CreateWorkspaceCard
      maw={380}
      mx="auto"
      description="Your team shares its projects and billing here."
      workspacesHref="#workspaces"
      onSubmit={async ({ name }) => {
        await wait();

        if (name === "Acme") {
          throw new Error("Another workspace has this name. Pick another one.");
        }
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
