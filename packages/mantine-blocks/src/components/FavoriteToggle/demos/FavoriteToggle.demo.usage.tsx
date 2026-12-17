import { Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useFavorites } from "../../../shared/stores";
import { FavoriteToggle } from "../FavoriteToggle";

const code = `
import { Group, Text } from "@mantine/core";
import { FavoriteToggle, useFavorites } from "mantine-blocks";

function Demo() {
  const [favorites] = useFavorites();

  return (
    <>
      <Group gap="xs">
        <Text fw={600}>Acme Logistics</Text>
        <FavoriteToggle favoriteLabel="Acme Logistics" href="/customers/acme" />
      </Group>
      <Text size="sm" c="dimmed">
        {favorites.length} favorites
      </Text>
    </>
  );
}
`;

function Demo() {
	const [favorites] = useFavorites();

	return (
		<>
			<Group gap="xs">
				<Text fw={600}>Acme Logistics</Text>
				<FavoriteToggle favoriteLabel="Acme Logistics" href="/customers/acme" />
			</Group>
			<Text size="sm" c="dimmed">
				{favorites.length} favorites
			</Text>
		</>
	);
}

export const usage: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
};
