import { Alert, Button, Group, Modal, Stack } from "@mantine/core";
import { CopyField } from "mantine-blocks";
import { type CSSProperties, type ReactNode, useState } from "react";

interface SecretDialogProps {
	opened: boolean;
	onClose: () => void;
	onExitTransitionEnd: () => void;
	secret: string | null;
	title: ReactNode;
	createdTitle: ReactNode;
	closeLabel: string;
	secretLabel: string;
	secretWarning: ReactNode;
	cancelLabel: string;
	createLabel: string;
	doneLabel: string;
	pending: boolean;
	failure: ReactNode;
	canCreate: boolean;
	onCreate: () => void;
	getStyles: (selector: "body" | "error" | "warning" | "actions") => { className: string; style: CSSProperties };
	children: ReactNode;
}

export function SecretDialog({
	opened,
	onClose,
	onExitTransitionEnd,
	secret,
	title,
	createdTitle,
	closeLabel,
	secretLabel,
	secretWarning,
	cancelLabel,
	createLabel,
	doneLabel,
	pending,
	failure,
	canCreate,
	onCreate,
	getStyles,
	children,
}: SecretDialogProps) {
	const [copied, setCopied] = useState(false);
	const locked = secret !== null && !copied;
	const close = () => {
		if (!pending) onClose();
	};

	return (
		<Modal.Root
			opened={opened}
			onClose={close}
			onExitTransitionEnd={() => {
				setCopied(false);
				onExitTransitionEnd();
			}}
			size="lg"
			closeOnClickOutside={!locked}
			closeOnEscape={!locked}
		>
			<Modal.Overlay />
			<Modal.Content>
				<Modal.Header>
					<Modal.Title>{secret === null ? title : createdTitle}</Modal.Title>
					{!locked && <Modal.CloseButton aria-label={closeLabel} />}
				</Modal.Header>
				<Modal.Body>
					<Stack gap="md" {...getStyles("body")}>
						{secret === null ? (
							<>
								{children}
								{failure && (
									<Alert color="danger" variant="light" {...getStyles("error")}>
										{failure}
									</Alert>
								)}
							</>
						) : (
							<>
								<Alert color="warning" variant="light" {...getStyles("warning")}>
									{secretWarning}
								</Alert>
								<CopyField label={secretLabel} value={secret} onCopy={() => setCopied(true)} />
							</>
						)}
					</Stack>
				</Modal.Body>
				<Modal.Footer>
					<Group justify="flex-end" gap="sm" flex={1} {...getStyles("actions")}>
						{secret === null ? (
							<>
								<Button variant="default" disabled={pending} onClick={close}>
									{cancelLabel}
								</Button>
								<Button loading={pending} disabled={!canCreate} onClick={onCreate}>
									{createLabel}
								</Button>
							</>
						) : (
							<Button onClick={close}>{doneLabel}</Button>
						)}
					</Group>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	);
}
