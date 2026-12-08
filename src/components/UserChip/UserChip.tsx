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

export interface UserChipUser {
	name: string;
	email?: string;
	avatarUrl?: string;
	/** The avatar's colour, picked from the name without it */
	color?: MantineColor;
}

export interface UserChipProps extends BoxProps, ElementProps<"div"> {
	user: UserChipUser;
	/** Size of the avatar @default "sm" */
	size?: MantineSize;
	/** Shows the email under the name */
	withEmail?: boolean;
}

export type UserChipFactory = Factory<{
	props: UserChipProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	size: "sm",
} satisfies Partial<UserChipProps>;

export const UserChip = factory<UserChipFactory>((_props) => {
	"use memo";

	const { user, size, withEmail, ...others } = useProps("UserChip", defaultProps, _props);

	return (
		<Persona
			name={user.name}
			secondaryText={withEmail ? user.email : undefined}
			avatar={{ src: user.avatarUrl, color: user.color ?? "initials" }}
			size={size}
			miw={0}
			{...others}
		/>
	);
});

UserChip.displayName = "mantine-blocks/UserChip";
