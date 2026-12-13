import { Button, Group, Text } from "@mantine/core";
import { hideNotification, type NotificationsStore, showNotification } from "@mantine/notifications";
import type { Tone } from "mantine-blocks";
import { type NotificationType, useNotificationContext, useTakeUndoableMutation, useTranslate } from "ra-core";
import { useEffect, useRef } from "react";

const tones: Record<NotificationType, Tone> = { success: "success", info: "info", warning: "warning", error: "danger" };

const warnBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

export function AdminNotifications({ store }: { store: NotificationsStore }) {
	const { notifications, takeNotification } = useNotificationContext();
	const takeMutation = useTakeUndoableMutation();
	const translate = useTranslate();
	const pending = useRef(0);

	useEffect(() => {
		if (notifications.length === 0) return;

		const notification = takeNotification();
		if (!notification) return;

		const { message, type, notificationOptions: { messageArgs, autoHideDuration, undoable } = {} } = notification;
		const text = typeof message === "string" ? translate(message, { _: message, ...messageArgs }) : message;
		const mutation = undoable ? takeMutation() : undefined;
		const autoClose = autoHideDuration === undefined ? {} : { autoClose: autoHideDuration ?? false };

		if (!mutation) {
			showNotification({ message: text, color: tones[type], ...autoClose }, store);
			return;
		}

		let settled = false;
		const settle = (isUndo: boolean) => {
			if (settled) return;
			settled = true;
			mutation({ isUndo });
			if (--pending.current === 0) window.removeEventListener("beforeunload", warnBeforeUnload);
		};

		if (pending.current++ === 0) window.addEventListener("beforeunload", warnBeforeUnload);

		const id = showNotification(
			{
				message: (
					<Group justify="space-between" wrap="nowrap" gap="xs">
						<Text inherit>{text}</Text>
						<Button
							size="compact-sm"
							variant="subtle"
							onClick={() => {
								settle(true);
								hideNotification(id, store);
							}}
						>
							{translate("ra.action.undo")}
						</Button>
					</Group>
				),
				color: tones[type],
				withAutoCloseProgress: true,
				onClose: () => settle(false),
				...autoClose,
			},
			store,
		);
	}, [notifications, takeNotification, takeMutation, translate, store]);

	return null;
}
