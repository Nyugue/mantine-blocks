import { Group, Text, Tooltip, VisuallyHidden } from "@mantine/core";
import { IconLock } from "@tabler/icons-react";
import { type ReactNode, useId } from "react";

/** A value the user can't change, with a lock and the reason in a tooltip */
export function Locked({ label, reason }: { label: ReactNode; reason: ReactNode }) {
	const id = useId();

	return (
		<Tooltip label={reason} withArrow events={{ hover: true, focus: true, touch: true }}>
			<Group gap={6} wrap="nowrap" w="fit-content" tabIndex={0} aria-describedby={id}>
				<IconLock size="1em" color="var(--mantine-color-dimmed)" aria-hidden />
				<Text size="sm" inherit>
					{label}
				</Text>
				<VisuallyHidden id={id}>{reason}</VisuallyHidden>
			</Group>
		</Tooltip>
	);
}
