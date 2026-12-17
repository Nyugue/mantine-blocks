import { IconStar, IconStarOff } from "@tabler/icons-react";
import { type Favorite, FavoriteToggle, type SidebarNavAction, useFavorites } from "mantine-blocks";
import { useTranslate } from "ra-core";

function useFavoriteLabels() {
	const translate = useTranslate();

	return {
		addLabel: translate("mantine-admin-kit.favorites.add", { _: "Add to favorites" }),
		removeLabel: translate("mantine-admin-kit.favorites.remove", { _: "Remove from favorites" }),
	};
}

export function PageFavorite({ label, href }: Favorite) {
	const labels = useFavoriteLabels();

	return <FavoriteToggle favoriteLabel={label} href={href} {...labels} />;
}

export function useFavoriteAction() {
	const [favorites, toggle] = useFavorites();
	const { addLabel, removeLabel } = useFavoriteLabels();

	return (favorite: Favorite): SidebarNavAction =>
		favorites.some((other) => other.href === favorite.href)
			? { label: removeLabel, icon: <IconStarOff size="1em" />, run: () => toggle(favorite) }
			: { label: addLabel, icon: <IconStar size="1em" />, run: () => toggle(favorite) };
}
