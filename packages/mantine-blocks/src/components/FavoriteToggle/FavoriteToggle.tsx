import {
	ActionIcon,
	type ActionIconProps,
	type ElementProps,
	type Factory,
	factory,
	Tooltip,
	type TooltipProps,
	useProps,
} from "@mantine/core";
import { IconStar, IconStarFilled } from "@tabler/icons-react";
import { useFavorites } from "../../shared/stores";

export interface FavoriteToggleProps
	extends Omit<ActionIconProps, "children">,
		ElementProps<"button", "children" | "color"> {
	/** The page's name, as the sidebar's favorites list it */
	favoriteLabel: string;
	/** Where the favorite leads, which also tells it apart */
	href: string;
	/** @default "Add to favorites" */
	addLabel?: string;
	/** @default "Remove from favorites" */
	removeLabel?: string;
	/** Props passed to the Tooltip */
	tooltipProps?: Omit<TooltipProps, "label" | "children">;
}

export type FavoriteToggleFactory = Factory<{ props: FavoriteToggleProps; ref: HTMLButtonElement }>;

const defaultProps = {
	addLabel: "Add to favorites",
	removeLabel: "Remove from favorites",
} satisfies Partial<FavoriteToggleProps>;

/** A star that adds a page to the user's favorites, kept in `BlocksProvider`'s `favorites` store, or removes it */
export const FavoriteToggle = factory<FavoriteToggleFactory>((_props) => {
	"use memo";

	const { favoriteLabel, href, addLabel, removeLabel, tooltipProps, onClick, ...others } = useProps(
		"FavoriteToggle",
		defaultProps,
		_props,
	);

	const [favorites, toggle] = useFavorites();

	const starred = favorites.some((favorite) => favorite.href === href);
	const name = starred ? removeLabel : addLabel;

	return (
		<Tooltip label={name} {...tooltipProps}>
			<ActionIcon
				variant="transparent"
				color={starred ? "warning" : "neutral"}
				aria-label={name}
				{...others}
				onClick={(event) => {
					onClick?.(event);
					toggle({ label: favoriteLabel, href });
				}}
			>
				{starred ? <IconStarFilled size="1em" /> : <IconStar size="1em" />}
			</ActionIcon>
		</Tooltip>
	);
});

FavoriteToggle.displayName = "mantine-blocks/FavoriteToggle";
