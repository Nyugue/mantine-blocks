import { Button, Tooltip, VisuallyHidden } from "@mantine/core";
import { ConfirmAction, type FieldDefinition, PermissionGate, type Tone, useAsyncAction } from "mantine-blocks";
import { useTranslate } from "ra-core";
import type { ReactNode } from "react";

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
	const translate = useTranslate();
	const action = useAsyncAction(translate("ra.notification.http_error"));

	const button = (onClick?: () => void) => (
		<Button
			variant="subtle"
			size="xs"
			color={action.failure ? "danger" : tone}
			leftSection={icon}
			loading={loading || action.pending}
			onClick={onClick}
		>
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

	return (
		<>
			<Tooltip label={action.failure} color="danger" disabled={!action.failure}>
				{button(() => action.run(() => run({})))}
			</Tooltip>
			{action.failure && <VisuallyHidden role="alert">{action.failure}</VisuallyHidden>}
		</>
	);
}
