import {
	Avatar,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type MantineColor,
	Text,
	useProps,
} from "@mantine/core";
import { IconKey, IconRobot } from "@tabler/icons-react";
import type { ReactNode } from "react";

export interface Actor {
	type: "user" | "system" | "api_key";
	name: string;
	/** The avatar's colour, picked from the name without it */
	color?: MantineColor;
}

export interface ActorChipProps extends BoxProps, ElementProps<"div"> {
	/** Who did it: a person, a system job or an API key */
	actor: Actor;
	/** Shown after the name, such as who the actor acted for */
	children?: ReactNode;
}

export type ActorChipFactory = Factory<{
	props: ActorChipProps;
	ref: HTMLDivElement;
}>;

export const ActorChip = factory<ActorChipFactory>((_props) => {
	const { actor, children, ...others } = useProps("ActorChip", null, _props);

	return (
		<Group gap="xs" wrap="nowrap" miw={0} {...others}>
			{actor.type === "user" ? (
				<Avatar name={actor.name} color={actor.color ?? "initials"} size="sm" />
			) : (
				<Avatar size="sm" radius="sm" color="gray">
					{actor.type === "system" ? <IconRobot size={16} /> : <IconKey size={16} />}
				</Avatar>
			)}
			<Text size="sm" truncate>
				<Text component="span" inherit fw={500} ff={actor.type === "system" ? "monospace" : undefined}>
					{actor.name}
				</Text>
				{children && <> {children}</>}
			</Text>
		</Group>
	);
});

ActorChip.displayName = "mantine-blocks/ActorChip";
