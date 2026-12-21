import { Alert, Button, Group, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState, useTransition } from "react";
import { SeatsInput } from "../SeatsInput";

const save = (seats: number) =>
	new Promise<void>((resolve, reject) =>
		setTimeout(
			() => (seats > 20 ? reject(new Error("Over 20 seats, the Business plan fits better.")) : resolve()),
			800,
		),
	);

function Demo() {
	const [seats, setSeats] = useState<number | string>(8);
	const [failure, setFailure] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	return (
		<Stack gap="md" maw={360}>
			<SeatsInput
				value={seats}
				onChange={setSeats}
				used={6}
				max={50}
				pricePerSeat={1200}
				interval="month"
				description="Try more than 20 to see an error"
			/>
			{failure && (
				<Alert color="danger" variant="light">
					{failure}
				</Alert>
			)}
			<Group>
				<Button
					variant="filled"
					loading={pending}
					disabled={typeof seats !== "number"}
					onClick={() =>
						startTransition(async () => {
							setFailure(null);

							try {
								await save(Number(seats));
							} catch (error) {
								setFailure((error as Error).message);
							}
						})
					}
				>
					Update seats
				</Button>
			</Group>
		</Stack>
	);
}

const code = `
import { Alert, Button, Group, Stack } from "@mantine/core";
import { SeatsInput } from "mantine-saas-kit";
import { useState, useTransition } from "react";

const save = (seats: number) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (seats > 20 ? reject(new Error("Over 20 seats, the Business plan fits better.")) : resolve()), 800),
  );

function Demo() {
  const [seats, setSeats] = useState<number | string>(8);
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Stack gap="md" maw={360}>
      <SeatsInput value={seats} onChange={setSeats} used={6} max={50} pricePerSeat={1200} interval="month" />
      {failure && (
        <Alert color="danger" variant="light">
          {failure}
        </Alert>
      )}
      <Group>
        <Button variant="filled"
          loading={pending}
          disabled={typeof seats !== "number"}
          onClick={() =>
            startTransition(async () => {
              setFailure(null);
              try {
                await save(Number(seats));
              } catch (error) {
                setFailure((error as Error).message);
              }
            })
          }
        >
          Update seats
        </Button>
      </Group>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
