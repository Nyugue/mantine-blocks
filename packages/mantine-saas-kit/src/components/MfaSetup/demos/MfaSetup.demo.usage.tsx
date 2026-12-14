import type { MantineDemo } from "@mantinex/demo";
import { MfaSetup } from "../MfaSetup";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const secret = "JBSWY3DPEHPK3PXP";
const uri = `otpauth://totp/Acme:ada@acme.com?secret=${secret}&issuer=Acme`;

function Demo() {
	return (
		<MfaSetup
			maw={560}
			uri={uri}
			secret={secret}
			onVerify={async (code) => {
				await wait();
				if (code === "000000") throw new Error("That code didn't work. Check the time on your phone and try again.");
			}}
		/>
	);
}

const code = `
import { MfaSetup } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const secret = "JBSWY3DPEHPK3PXP";
const uri = \`otpauth://totp/Acme:ada@acme.com?secret=\${secret}&issuer=Acme\`;

function Demo() {
  return (
    <MfaSetup
      maw={560}
      uri={uri}
      secret={secret}
      onVerify={async (code) => {
        await wait();
        if (code === "000000") throw new Error("That code didn't work. Check the time on your phone and try again.");
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
