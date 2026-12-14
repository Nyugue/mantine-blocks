import { useUncontrolled } from "@mantine/hooks";

export interface DialogStateProps {
	/** Opens it from the app's own state, such as a menu item */
	opened?: boolean;
	/** Runs when the trigger asks to open it */
	onOpen?: () => void;
	onClose?: () => void;
}

/** Whether a dialog is open, from its own trigger or from `opened` */
export function useDialogState({ opened, onOpen, onClose }: DialogStateProps) {
	return useUncontrolled({
		value: opened,
		finalValue: false,
		onChange: (next) => (next ? onOpen : onClose)?.(),
	});
}
