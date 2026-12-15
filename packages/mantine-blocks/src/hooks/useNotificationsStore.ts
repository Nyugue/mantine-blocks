import { useContext } from "react";
import { NotificationsStoreContext } from "../shared/stores.js";

/** The store `BlocksProvider` renders toasts from: the one given in its `stores`, else Mantine's own. Pass it to `notifications.show` so a toast reaches it. */
export function useNotificationsStore() {
	return useContext(NotificationsStoreContext);
}
