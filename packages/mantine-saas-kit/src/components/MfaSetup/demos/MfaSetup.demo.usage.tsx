import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { MfaSetup } from "../MfaSetup";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const secret = "JBSWY3DPEHPK3PXP";
const uri = `otpauth://totp/Acme:ada@acme.com?secret=${secret}&issuer=Acme`;

function Demo() {
	return (
		<MfaSetup
			uri={uri}
			secret={secret}
			onVerify={async (code) => {
				await wait();

				if (code === "000000") {
					throw new Error("That code didn't work. Check the time on your phone and try again.");
				}
			}}
		>
			<Button variant="filled">Set up two-factor authentication</Button>
		</MfaSetup>
	);
}

const code = `
import { Button } from "@mantine/core";
import { MfaSetup } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const secret = "JBSWY3DPEHPK3PXP";
const uri = \`otpauth://totp/Acme:ada@acme.com?secret=\${secret}&issuer=Acme\`;

function Demo() {
  return (
    <MfaSetup
      uri={uri}
      secret={secret}
      onVerify={async (code) => {
        await wait();

        if (code === "000000") {
          throw new Error("That code didn't work. Check the time on your phone and try again.");
        }
      }}
    >
      <Button variant="filled">Set up two-factor authentication</Button>
    </MfaSetup>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
