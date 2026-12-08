import {
	Avatar,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type MantineColor,
	type MantineSize,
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
	/** Of the avatar and the name @default "sm" */
	size?: MantineSize;
	/** Accessible name of a system job's icon @default "System" */
	systemLabel?: string;
	/** Accessible name of an API key's icon @default "API key" */
	apiKeyLabel?: string;
}

export type ActorChipFactory = Factory<{
	props: ActorChipProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	size: "sm",
	systemLabel: "System",
	apiKeyLabel: "API key",
} satisfies Partial<ActorChipProps>;

export const ActorChip = factory<ActorChipFactory>((_props) => {
	"use memo";

	const { actor, children, size, systemLabel, apiKeyLabel, ...others } = useProps("ActorChip", defaultProps, _props);

	return (
		<Group gap="xs" wrap="nowrap" miw={0} {...others}>
			{actor.type === "user" ? (
				<Avatar name={actor.name} color={actor.color ?? "initials"} size={size} />
			) : (
				<Avatar
					size={size}
					radius="sm"
					color="neutral"
					role="img"
					aria-label={actor.type === "system" ? systemLabel : apiKeyLabel}
				>
					{actor.type === "system" ? <IconRobot size="1em" /> : <IconKey size="1em" />}
				</Avatar>
			)}
			<Text size={size} truncate>
				<Text component="span" inherit fw={500} ff={actor.type === "system" ? "monospace" : undefined}>
					{actor.name}
				</Text>
				{children && <> {children}</>}
			</Text>
		</Group>
	);
});

ActorChip.displayName = "mantine-blocks/ActorChip";
