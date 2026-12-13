import { Button } from "@mantine/core";
import { ConfirmAction, type FieldDefinition, PermissionGate, type Tone } from "mantine-blocks";
import { useNotify } from "ra-core";
import { type ReactNode, useTransition } from "react";

export interface BulkButtonProps {
	label: string;
	icon?: ReactNode;
	tone?: Tone;
	/** Disables it and shows why */
	disabledReason?: ReactNode;
	/** Asks first, with this consequence */
	confirm?: ReactNode;
	/** The confirmation's title @default the label */
	title?: ReactNode;
	fields?: FieldDefinition[];
	defaultValues?: Record<string, unknown>;
	loading?: boolean;
	/** May be async: the button, or the confirmation, stays pending until it settles */
	run: (values: Record<string, unknown>) => unknown;
}

export function BulkButton({
	label,
	icon,
	tone,
	disabledReason,
	confirm,
	title,
	fields,
	defaultValues,
	loading,
	run,
}: BulkButtonProps) {
	const notify = useNotify();
	const [pending, startTransition] = useTransition();

	const button = (onClick?: () => void) => (
		<Button variant="subtle" size="xs" color={tone} leftSection={icon} loading={loading || pending} onClick={onClick}>
			{label}
		</Button>
	);

	if (confirm !== undefined || fields)
		return (
			<ConfirmAction
				label={label}
				title={title}
				consequence={confirm}
				fields={fields}
				defaultValues={defaultValues}
				tone={tone}
				disabledReason={disabledReason}
				onConfirm={async ({ values }) => {
					await run(values);
				}}
			>
				{button()}
			</ConfirmAction>
		);

	if (disabledReason) return <PermissionGate disabledReason={disabledReason}>{button()}</PermissionGate>;

	return button(() =>
		startTransition(async () => {
			try {
				await run({});
			} catch (error) {
				const message = typeof error === "string" ? error : (error as Error | undefined)?.message;
				notify(message || "ra.notification.http_error", { type: "error" });
			}
		}),
	);
}
