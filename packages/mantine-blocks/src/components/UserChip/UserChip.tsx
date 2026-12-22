import {
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type MantineColor,
	type MantineSize,
	Persona,
	useProps,
} from "@mantine/core";
import { IconKey, IconRobot } from "@tabler/icons-react";
import clsx from "clsx";
import type { ReactNode } from "react";
import classes from "./UserChip.module.css";

export interface UserChipUser {
	name: string;
	email?: string;
	avatarUrl?: string;
	/** The avatar's colour, picked from the name without it */
	color?: MantineColor;
	/** A system job or an API key shows an icon in place of the avatar @default "user" */
	type?: "user" | "system" | "api_key";
}

export interface UserChipProps extends BoxProps, ElementProps<"div"> {
	/** Who it is: a person, a system job or an API key */
	user: UserChipUser;
	/** Shown under the name in place of the email, such as who a job acted for */
	children?: ReactNode;
	/** Size of the avatar @default "sm" */
	size?: MantineSize;
	/** Shows the email under the name */
	withEmail?: boolean;
	/** Accessible name of a system job's icon @default "System" */
	systemLabel?: string;
	/** Accessible name of an API key's icon @default "API key" */
	apiKeyLabel?: string;
}

export type UserChipFactory = Factory<{
	props: UserChipProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	size: "sm",
	systemLabel: "System",
	apiKeyLabel: "API key",
} satisfies Partial<UserChipProps>;

export const UserChip = factory<UserChipFactory>((_props) => {
	"use memo";

	const { user, children, size, withEmail, systemLabel, apiKeyLabel, className, ...others } = useProps(
		"UserChip",
		defaultProps,
		_props,
	);
	const system = user.type === "system";

	return (
		<Persona
			name={user.name}
			secondaryText={children ?? (withEmail ? user.email : undefined)}
			avatar={
				system || user.type === "api_key"
					? {
							radius: "sm",
							color: "neutral",
							alt: system ? systemLabel : apiKeyLabel,
							children: system ? <IconRobot size="1em" /> : <IconKey size="1em" />,
						}
					: { src: user.avatarUrl, color: user.color ?? "initials" }
			}
			size={size}
			miw={0}
			className={clsx(classes.root, className)}
			{...others}
		/>
	);
});

UserChip.displayName = "mantine-blocks/UserChip";
