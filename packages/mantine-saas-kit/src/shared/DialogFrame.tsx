import { Button, Group, type GroupProps, Modal, type ModalRootProps } from "@mantine/core";
import { PermissionGate, type Trigger, withTrigger } from "mantine-blocks";
import type { CSSProperties, ReactNode } from "react";

interface DialogFrameProps
	extends Pick<ModalRootProps, "opened" | "onExitTransitionEnd" | "size" | "closeOnClickOutside" | "closeOnEscape"> {
	trigger: Trigger | undefined;
	/** With no `trigger`, a small button opens it, unless the app opens it from its own state */
	withDefaultTrigger?: boolean;
	/** The default trigger's icon */
	triggerIcon?: ReactNode;
	/** The default trigger's label @default the title */
	triggerLabel?: ReactNode;
	disabledReason?: ReactNode;
	onChange: (opened: boolean) => void;
	pending: boolean;
	title: ReactNode;
	closeLabel: string;
	withCloseButton?: boolean;
	cancelLabel?: string;
	actions?: ReactNode;
	doneLabel?: string;
	justify?: GroupProps["justify"];
	getStyles: (selector: "actions") => { className: string; style: CSSProperties };
	children: ReactNode;
}

export function DialogFrame({
	trigger: ownTrigger,
	withDefaultTrigger = false,
	triggerIcon,
	triggerLabel,
	disabledReason,
	onChange,
	pending,
	title,
	closeLabel,
	withCloseButton = true,
	cancelLabel,
	actions,
	doneLabel,
	justify = "flex-end",
	getStyles,
	children,
	...others
}: DialogFrameProps) {
	const trigger =
		ownTrigger ??
		(withDefaultTrigger ? (
			<Button variant="default" size="xs" leftSection={triggerIcon}>
				{triggerLabel ?? title}
			</Button>
		) : undefined);

	const close = () => {
		if (!pending) {
			onChange(false);
		}
	};

	return (
		<>
			{disabledReason
				? trigger && <PermissionGate disabledReason={disabledReason}>{trigger}</PermissionGate>
				: withTrigger(trigger, () => onChange(true))}
			<Modal.Root {...others} onClose={close}>
				<Modal.Overlay />
				<Modal.Content>
					<Modal.Header>
						<Modal.Title>{title}</Modal.Title>
						{withCloseButton && <Modal.CloseButton aria-label={closeLabel} />}
					</Modal.Header>
					<Modal.Body>{children}</Modal.Body>
					{(cancelLabel !== undefined || actions || doneLabel !== undefined) && (
						<Modal.Footer>
							<Group justify={justify} gap="sm" flex={1} {...getStyles("actions")}>
								{cancelLabel !== undefined && (
									<Button variant="default" disabled={pending} onClick={close}>
										{cancelLabel}
									</Button>
								)}
								{actions}
								{doneLabel !== undefined && (
									<Button disabled={pending} onClick={close}>
										{doneLabel}
									</Button>
								)}
							</Group>
						</Modal.Footer>
					)}
				</Modal.Content>
			</Modal.Root>
		</>
	);
}
