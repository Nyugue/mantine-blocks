import {
	Box,
	Burger,
	Button,
	Container,
	Drawer,
	Group,
	type MantineColorScheme,
	NavLink,
	ScrollArea,
	SegmentedControl,
	Stack,
	Text,
	useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Spotlight, spotlight } from "@mantine/spotlight";
import { IconSearch } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { findPage, groups } from "./pages";
import classes from "./Shell.module.css";

const containerSize = "90rem";

function Navigation({ activeName, onNavigate }: { activeName: string | undefined; onNavigate: () => void }) {
	return (
		<Stack component="nav" aria-label="Components" gap="xl">
			{groups.map((group) => (
				<div key={group.label}>
					<Text size="sm" fw={600} c="bright" pl="sm" mb={5}>
						{group.label}
					</Text>
					{group.pages.map(({ name }) => (
						<NavLink
							key={name}
							component={Link}
							to={`/${name}`}
							label={name}
							active={name === activeName}
							aria-current={name === activeName ? "page" : undefined}
							onClick={onNavigate}
							p={4}
							pl="xs"
							styles={{ root: { borderRadius: "var(--mantine-radius-md)", cursor: "pointer" } }}
						/>
					))}
				</div>
			))}
		</Stack>
	);
}

export function Shell({ children }: { children: ReactNode }) {
	const page = findPage(useParams().name);

	const navigate = useNavigate();

	const { colorScheme, setColorScheme } = useMantineColorScheme();

	const [navigationOpened, { toggle: toggleNavigation, close: closeNavigation }] = useDisclosure();

	return (
		<div className={classes.root}>
			<header className={classes.header}>
				<Container size={containerSize} h="100%">
					<Group h="100%" justify="space-between" wrap="nowrap">
						<Group gap="sm" wrap="nowrap">
							<Burger
								opened={navigationOpened}
								onClick={toggleNavigation}
								hiddenFrom="sm"
								size="sm"
								aria-label="Toggle navigation"
							/>
							<Text fw={700}>Mantine blocks</Text>
						</Group>
						<Group>
							<Button onClick={spotlight.open}>Open spotlight</Button>
							<SegmentedControl
								size="xs"
								value={colorScheme}
								onChange={(value) => setColorScheme(value as MantineColorScheme)}
								data={[
									{ value: "light", label: "Light" },
									{ value: "dark", label: "Dark" },
									{ value: "auto", label: "System" },
								]}
							/>
						</Group>
					</Group>
				</Container>
			</header>

			<Container size={containerSize}>
				<div className={classes.inner}>
					<Box className={classes.navbar} visibleFrom="sm">
						<ScrollArea h="100%">
							<Box pt="xl" pb={80} pr="md">
								<Navigation activeName={page?.name} onNavigate={closeNavigation} />
							</Box>
						</ScrollArea>
					</Box>

					<main className={classes.content}>{children}</main>
				</div>
			</Container>

			<Drawer opened={navigationOpened} onClose={closeNavigation} hiddenFrom="sm" size="xs" title="Mantine blocks">
				<Navigation activeName={page?.name} onNavigate={closeNavigation} />
			</Drawer>

			<Spotlight
				actions={groups.map((group) => ({
					group: group.label,
					actions: group.pages.map(({ name, description }) => ({
						id: name,
						label: name,
						description,
						onClick: () => navigate(`/${name}`),
					})),
				}))}
				nothingFound="Nothing found..."
				highlightQuery
				searchProps={{
					leftSection: <IconSearch size={20} />,
					placeholder: "Search...",
				}}
			/>
		</div>
	);
}
