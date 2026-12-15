import type { MantineDemo } from "@mantinex/demo";
import { SsoSetup } from "../SsoSetup";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<SsoSetup
			maw={620}
			serviceProvider={{
				entityId: "https://app.northwind.dev/sso/ws_42",
				acsUrl: "https://app.northwind.dev/sso/ws_42/acs",
				redirectUri: "https://app.northwind.dev/sso/ws_42/callback",
			}}
			defaultValues={{ protocol: "saml", metadataUrl: "https://login.northwind.dev/saml/metadata", enforced: false }}
			domains={["northwind.dev"]}
			onSubmit={async (config) => {
				await wait();

				if (config.protocol === "saml" && config.metadataUrl?.includes("example.com")) {
					throw new Error("We couldn't read the metadata at this address.");
				}
			}}
			onTest={async () => {
				await wait();
			}}
		/>
	);
}

const code = `
import { SsoSetup } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  return (
    <SsoSetup
      maw={620}
      serviceProvider={{
        entityId: "https://app.northwind.dev/sso/ws_42",
        acsUrl: "https://app.northwind.dev/sso/ws_42/acs",
        redirectUri: "https://app.northwind.dev/sso/ws_42/callback",
      }}
      defaultValues={{ protocol: "saml", metadataUrl: "https://login.northwind.dev/saml/metadata", enforced: false }}
      domains={["northwind.dev"]}
      onSubmit={async (config) => {
        await wait();
        if (config.protocol === "saml" && config.metadataUrl?.includes("example.com"))
          throw new Error("We couldn't read the metadata at this address.");
      }}
      onTest={async () => {
        await wait();
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
