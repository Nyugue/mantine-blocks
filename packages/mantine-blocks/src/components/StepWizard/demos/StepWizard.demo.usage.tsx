import { Button, Checkbox, DataList, Select, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { formatSiret, isValidSiret } from "../../../core/identifiers";
import { SiretInput } from "../../SiretInput/SiretInput";
import { StepWizard } from "../StepWizard";

const code = `
import { Button, Checkbox, DataList, Select, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { formatSiret, isValidSiret, SiretInput, StepWizard } from "mantine-blocks";

const plans = [
  { value: "free", label: "Free" },
  { value: "team", label: "Team" },
  { value: "business", label: "Business" },
];

const empty = { name: "", siret: "", email: "", plan: "team" };

type Workspace = typeof empty;

function Demo() {
  const [failing, setFailing] = useState(false);
  const [active, setActive] = useState(0);

  const form = useForm({
    initialValues: empty,
    validate: {
      name: (value) => (value.trim() ? null : "Enter the company name"),
      siret: (value) => (isValidSiret(value) ? null : "Enter a SIRET of 14 digits"),
      email: (value) => (/^\\S+@\\S+\\.\\S+$/.test(value) ? null : "Enter a billing email, such as billing@acme.com"),
    },
  });

  const valid = (...paths: (keyof Workspace)[]) =>
    paths.map((path) => form.validateField(path)).every((result) => !result.hasError);

  const server = (message: string) =>
    new Promise<void>((resolve, reject) => setTimeout(() => (failing ? reject(new Error(message)) : resolve()), 800));

  const values = form.getValues();

  return (
    <Stack>
      <Checkbox label="Make the server fail" checked={failing} onChange={(event) => setFailing(event.currentTarget.checked)} />

      <StepWizard
        active={active}
        onActiveChange={setActive}
        onFinish={() => server("Couldn't create the workspace. Try again.")}
        finishLabel="Create workspace"
      >
        <StepWizard.Step
          label="Company"
          description="Checked in the company register"
          onNext={async () => {
            if (!valid("name", "siret")) {
              return false;
            }

            await server("The company register didn't answer. Try again.");
          }}
        >
          <Stack>
            <TextInput label="Name" {...form.getInputProps("name")} />
            <SiretInput label="SIRET" {...form.getInputProps("siret")} />
          </Stack>
        </StepWizard.Step>

        <StepWizard.Step label="Billing" description="Plan and invoices" onNext={() => valid("email")}>
          <Stack>
            <TextInput label="Billing email" type="email" {...form.getInputProps("email")} />
            <Select label="Plan" data={plans} allowDeselect={false} {...form.getInputProps("plan")} />
          </Stack>
        </StepWizard.Step>

        <StepWizard.Step label="Review">
          <DataList>
            <DataList.Item>
              <DataList.ItemLabel>Company</DataList.ItemLabel>
              <DataList.ItemValue>{values.name}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>SIRET</DataList.ItemLabel>
              <DataList.ItemValue>{formatSiret(values.siret)}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Billing email</DataList.ItemLabel>
              <DataList.ItemValue>{values.email}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Plan</DataList.ItemLabel>
              <DataList.ItemValue>{plans.find((plan) => plan.value === values.plan)?.label}</DataList.ItemValue>
            </DataList.Item>
          </DataList>
        </StepWizard.Step>

        <StepWizard.Completed>
          <Stack align="flex-start">
            <Text>{values.name} is ready.</Text>
            <Button
              variant="default"
              onClick={() => {
                form.reset();
                setActive(0);
              }}
            >
              Set up another workspace
            </Button>
          </Stack>
        </StepWizard.Completed>
      </StepWizard>
    </Stack>
  );
}
`;

const plans = [
	{ value: "free", label: "Free" },
	{ value: "team", label: "Team" },
	{ value: "business", label: "Business" },
];

const empty = { name: "", siret: "", email: "", plan: "team" };

type Workspace = typeof empty;

function Demo() {
	const [failing, setFailing] = useState(false);
	const [active, setActive] = useState(0);
	const form = useForm({
		initialValues: empty,
		validate: {
			name: (value) => (value.trim() ? null : "Enter the company name"),
			siret: (value) => (isValidSiret(value) ? null : "Enter a SIRET of 14 digits"),
			email: (value) => (/^\S+@\S+\.\S+$/.test(value) ? null : "Enter a billing email, such as billing@acme.com"),
		},
	});

	const valid = (...paths: (keyof Workspace)[]) =>
		paths.map((path) => form.validateField(path)).every((result) => !result.hasError);

	const server = (message: string) =>
		new Promise<void>((resolve, reject) => setTimeout(() => (failing ? reject(new Error(message)) : resolve()), 800));

	const values = form.getValues();

	return (
		<Stack>
			<Checkbox
				label="Make the server fail"
				checked={failing}
				onChange={(event) => setFailing(event.currentTarget.checked)}
			/>

			<StepWizard
				active={active}
				onActiveChange={setActive}
				onFinish={() => server("Couldn't create the workspace. Try again.")}
				finishLabel="Create workspace"
			>
				<StepWizard.Step
					label="Company"
					description="Checked in the company register"
					onNext={async () => {
						if (!valid("name", "siret")) {
							return false;
						}

						await server("The company register didn't answer. Try again.");
					}}
				>
					<Stack>
						<TextInput label="Name" {...form.getInputProps("name")} />
						<SiretInput label="SIRET" {...form.getInputProps("siret")} />
					</Stack>
				</StepWizard.Step>

				<StepWizard.Step label="Billing" description="Plan and invoices" onNext={() => valid("email")}>
					<Stack>
						<TextInput label="Billing email" type="email" {...form.getInputProps("email")} />
						<Select label="Plan" data={plans} allowDeselect={false} {...form.getInputProps("plan")} />
					</Stack>
				</StepWizard.Step>

				<StepWizard.Step label="Review">
					<DataList>
						<DataList.Item>
							<DataList.ItemLabel>Company</DataList.ItemLabel>
							<DataList.ItemValue>{values.name}</DataList.ItemValue>
						</DataList.Item>
						<DataList.Item>
							<DataList.ItemLabel>SIRET</DataList.ItemLabel>
							<DataList.ItemValue>{formatSiret(values.siret)}</DataList.ItemValue>
						</DataList.Item>
						<DataList.Item>
							<DataList.ItemLabel>Billing email</DataList.ItemLabel>
							<DataList.ItemValue>{values.email}</DataList.ItemValue>
						</DataList.Item>
						<DataList.Item>
							<DataList.ItemLabel>Plan</DataList.ItemLabel>
							<DataList.ItemValue>{plans.find((plan) => plan.value === values.plan)?.label}</DataList.ItemValue>
						</DataList.Item>
					</DataList>
				</StepWizard.Step>

				<StepWizard.Completed>
					<Stack align="flex-start">
						<Text>{values.name} is ready.</Text>
						<Button
							variant="default"
							onClick={() => {
								form.reset();
								setActive(0);
							}}
						>
							Set up another workspace
						</Button>
					</Stack>
				</StepWizard.Completed>
			</StepWizard>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
