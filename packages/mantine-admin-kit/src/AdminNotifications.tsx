import { type NotificationsStore, showNotification } from "@mantine/notifications";
import type { Tone } from "mantine-blocks";
import { type NotificationType, useNotificationContext, useTranslate } from "ra-core";
import { useEffect } from "react";

const tones: Record<NotificationType, Tone> = { success: "success", info: "info", warning: "warning", error: "danger" };

export function AdminNotifications({ store }: { store: NotificationsStore }) {
	const { notifications, takeNotification } = useNotificationContext();
	const translate = useTranslate();

	useEffect(() => {
		if (notifications.length === 0) return;

		const notification = takeNotification();
		if (!notification) return;

		const { message, type, notificationOptions: { messageArgs, autoHideDuration } = {} } = notification;

		showNotification(
			{
				message: typeof message === "string" ? translate(message, { _: message, ...messageArgs }) : message,
				color: tones[type],
				...(autoHideDuration !== undefined && { autoClose: autoHideDuration ?? false }),
			},
			store,
		);
	}, [notifications, takeNotification, translate, store]);

	return null;
}
