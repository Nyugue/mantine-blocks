import {
	Avatar,
	Box,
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
		<Group gap="xs" wrap="nowrap" miw={0} {...others}>
			<Avatar src={user.avatarUrl} name={user.name} color={user.color ?? "initials"} size={size} />
			<Box miw={0}>
				<Text size="sm" fw={500} truncate>
					{user.name}
				</Text>
				{withEmail && user.email && (
					<Text size="xs" c="dimmed" truncate>
						{user.email}
					</Text>
				)}
			</Box>
		</Group>
	);
});

UserChip.displayName = "mantine-blocks/UserChip";
