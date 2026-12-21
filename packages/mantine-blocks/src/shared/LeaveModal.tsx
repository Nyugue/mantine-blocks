import { Button, Group, Modal } from "@mantine/core";
import type { BlockerProps } from "../theme/BlocksProvider";

interface LeaveModalProps extends BlockerProps {
	opened: boolean;
	onLeave: () => void;
	onStay: () => void;
}

export function LeaveModal({ opened, message, leaveLabel, stayLabel, onLeave, onStay }: LeaveModalProps) {
	return (
		<Modal.Root opened={opened} onClose={onStay} centered>
			<Modal.Overlay />
			<Modal.Content>
				<Modal.Header>
					<Modal.Title>{message}</Modal.Title>
				</Modal.Header>
				<Modal.Footer>
					<Group justify="flex-end" gap="sm" flex={1}>
						<Button onClick={onStay}>{stayLabel}</Button>
						<Button variant="filled" color="danger" onClick={onLeave}>
							{leaveLabel}
						</Button>
					</Group>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	);
}
