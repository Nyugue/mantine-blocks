import {
	Avatar,
	type AvatarGroupProps,
	type ElementProps,
	type Factory,
	factory,
	type MantineSize,
	Tooltip,
	useProps,
} from "@mantine/core";
import { useFormatSettings } from "../../theme/BlocksProvider";
import type { UserChipUser } from "../UserChip/UserChip";

export interface UserStackProps extends Omit<AvatarGroupProps, "children">, ElementProps<"div"> {
	users: UserChipUser[];
	/** Avatars shown before "+N" @default 3 */
	max?: number;
	/** @default "sm" */
	size?: MantineSize;
}

export type UserStackFactory = Factory<{
	props: UserStackProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	max: 3,
	size: "sm",
	spacing: "xs",
} satisfies Partial<UserStackProps>;

export const UserStack = factory<UserStackFactory>((_props) => {
	"use memo";

	const { users, max, size, ...others } = useProps("UserStack", defaultProps, _props);
	const [{ locale }] = useFormatSettings();

	const hidden = users.slice(max);
	const hiddenNames = new Intl.ListFormat(locale, { type: "conjunction" }).format(hidden.map((user) => user.name));

	return (
		<Avatar.Group {...others}>
			{users.slice(0, max).map((user, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: two users can share a name
				<Tooltip key={index} label={user.name} withArrow>
					<Avatar
						src={user.avatarUrl}
						name={user.name}
						color={user.color ?? "initials"}
						size={size}
						role="img"
						aria-label={user.name}
					/>
				</Tooltip>
			))}
			{hidden.length > 0 && (
				<Tooltip label={hiddenNames} withArrow multiline maw={240}>
					<Avatar size={size} role="img" aria-label={hiddenNames}>
						+{hidden.length}
					</Avatar>
				</Tooltip>
			)}
		</Avatar.Group>
	);
});

UserStack.displayName = "mantine-blocks/UserStack";
