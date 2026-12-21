import { Alert, Button, Stack } from "@mantine/core";
import { CopyField, type Trigger } from "mantine-blocks";
import { type CSSProperties, type ReactNode, useState } from "react";
import { DialogFrame } from "./DialogFrame";

interface SecretDialogProps {
	trigger: Trigger | undefined;
	withDefaultTrigger: boolean;
	triggerIcon?: ReactNode;
	disabledReason: ReactNode;
	opened: boolean;
	onChange: (opened: boolean) => void;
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
	canCreate?: boolean;
	onCreate: () => void;
	getStyles: (selector: "body" | "error" | "warning" | "actions") => { className: string; style: CSSProperties };
	children: ReactNode;
}

export function SecretDialog({
	trigger,
	withDefaultTrigger,
	triggerIcon,
	disabledReason,
	opened,
	onChange,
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
	canCreate = true,
	onCreate,
	getStyles,
	children,
}: SecretDialogProps) {
	const [copied, setCopied] = useState(false);
	const locked = secret !== null && !copied;

	return (
		<DialogFrame
			trigger={trigger}
			withDefaultTrigger={withDefaultTrigger}
			triggerIcon={triggerIcon}
			disabledReason={disabledReason}
			opened={opened}
			onChange={onChange}
			onExitTransitionEnd={() => {
				setCopied(false);
				onExitTransitionEnd();
			}}
			size="lg"
			closeOnClickOutside={!locked}
			closeOnEscape={!locked}
			withCloseButton={!locked}
			pending={pending}
			title={secret === null ? title : createdTitle}
			triggerLabel={title}
			closeLabel={closeLabel}
			cancelLabel={secret === null ? cancelLabel : undefined}
			actions={
				secret === null && (
					<Button variant="filled" loading={pending} disabled={!canCreate} onClick={onCreate}>
						{createLabel}
					</Button>
				)
			}
			doneLabel={secret === null ? undefined : doneLabel}
			getStyles={getStyles}
		>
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
		</DialogFrame>
	);
}
