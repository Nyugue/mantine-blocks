import {
	Avatar,
	type AvatarGroupProps,
	type ElementProps,
	type Factory,
	factory,
	type MantineSize,
	type StylesApiProps,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { formatNumber } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";
import type { UserChipUser } from "../UserChip/UserChip";

export type UserStackStylesNames = "group" | "avatar";

export interface UserStackProps
	extends Omit<AvatarGroupProps, "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes">,
		StylesApiProps<UserStackFactory>,
		ElementProps<"div"> {
	users: UserChipUser[];
	/** Avatars shown before "+N" @default 3 */
	max?: number;
	/** @default "sm" */
	size?: MantineSize;
	/** Follows the names in the "+N" tooltip when more are hidden than it lists @default (count, formatted) => `And ${formatted} more` */
	moreLabel?: (count: number, formatted: string) => string;
}

export type UserStackFactory = Factory<{
	props: UserStackProps;
	ref: HTMLDivElement;
	stylesNames: UserStackStylesNames;
}>;

const defaultProps = {
	max: 3,
	size: "sm",
	// eslint-disable-next-line blocks/no-local-design -- the avatars overlap by a sliver, so each face shows
	spacing: 4,
	moreLabel: (_: number, formatted: string) => `And ${formatted} more`,
} satisfies Partial<UserStackProps>;

const listedNames = 10;

export const UserStack = factory<UserStackFactory>((_props) => {
	"use memo";

	const props = useProps("UserStack", defaultProps, _props);
	const { users, max, size, moreLabel, classNames, className, style, styles, unstyled, vars, attributes, ...others } =
		props;

	const getStyles = useStyles<UserStackFactory>({
		name: "UserStack",
		classes: {},
		rootSelector: "group",
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [{ locale }] = useFormatSettings();

	const hidden = users.slice(max);
	const unlisted = Math.max(0, hidden.length - listedNames);
	const names = new Intl.ListFormat(locale, { type: unlisted > 0 ? "unit" : "conjunction" }).format(
		hidden.slice(0, listedNames).map((user) => user.name),
	);
	const more = unlisted > 0 ? moreLabel(unlisted, formatNumber(unlisted, { locale })) : undefined;

	return (
		<Avatar.Group unstyled={unstyled} {...getStyles("group")} {...others}>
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
						{...getStyles("avatar")}
					/>
				</Tooltip>
			))}
			{hidden.length > 0 && (
				<Tooltip
					label={
						<>
							{names}
							{more && <div>{more}</div>}
						</>
					}
					withArrow
					multiline
				>
					<Avatar size={size} role="img" aria-label={more ? `${names}. ${more}` : names} {...getStyles("avatar")}>
						{/* Three digits overflow a small avatar, and the tooltip gives the count */}+{Math.min(hidden.length, 99)}
					</Avatar>
				</Tooltip>
			)}
		</Avatar.Group>
	);
});

UserStack.displayName = "mantine-blocks/UserStack";
