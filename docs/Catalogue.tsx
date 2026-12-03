import { Anchor, Box, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useElementSize } from "@mantine/hooks";
import { Link, useHref } from "react-router";
import classes from "./Catalogue.module.css";
import { examples } from "./navigation";
import type { DocsPage } from "./pages";
import { previews } from "./previews";

const frame = { width: 1280, height: 800 };

function ExampleShowcase({ name, description, to }: (typeof examples)[number]) {
	const { ref, width } = useElementSize({ box: "content-box" });

	const src = useHref(to);

	return (
		<div className={classes.example}>
			<Box ref={ref} className={classes.frame}>
				<iframe
					src={src}
					title={`${name} example`}
					inert
					scrolling="no"
					className={classes.iframe}
					style={{
						width: frame.width,
						height: frame.height,
						...(width > 0 && { transform: `scale(${width / frame.width})`, visibility: "visible" }),
					}}
				/>
				<Link to={to} className={classes.overlay} aria-hidden tabIndex={-1} />
			</Box>

			<Text size="sm" c="dimmed">
				{description}
			</Text>
		</div>
	);
}

export function Examples() {
	return (
		<div className={classes.grid}>
			<SimpleGrid type="container" cols={{ base: 1, "640px": 2 }} spacing="lg">
				{examples.map((example) => (
					<ExampleShowcase key={example.to} {...example} />
				))}
			</SimpleGrid>
		</div>
	);
}

export function Catalogue({ groups }: { groups: { label: string; pages: DocsPage[] }[] }) {
	return groups.map(({ label, pages }) => (
		<Stack key={label} gap="md">
			<Title order={2} id={label.toLowerCase()} data-toc>
				{label}
			</Title>
			<div className={classes.grid}>
				<SimpleGrid type="container" cols={{ base: 1, "500px": 2, "760px": 3 }} spacing="md">
					{pages.map(({ name, path, description }) => (
						<div key={path} className={classes.card}>
							{previews[path] && (
								<div className={classes.preview} inert>
									{previews[path]}
								</div>
							)}
							<div className={classes.body}>
								<Anchor component={Link} to={`/${path}`} className={classes.link} fw={600} c="bright" underline="never">
									{name}
								</Anchor>
								<Text size="sm" c="dimmed" mt={2}>
									{description}
								</Text>
							</div>
						</div>
					))}
				</SimpleGrid>
			</div>
		</Stack>
	));
}
