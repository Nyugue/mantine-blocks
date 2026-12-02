import { Anchor, Box, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useElementSize } from "@mantine/hooks";
import { Link, useHref } from "react-router";
import guideSource from "../getting-started.md?raw";
import { examples } from "../navigation";
import { groups, markdownBlocks } from "../pages";
import { previews } from "../previews";
import { renderBlock } from "../renderBlock";
import { TableOfContents } from "../TableOfContents";
import classes from "./home.module.css";

const description = "Ready-made React 19 and Mantine 9 components to quickly bootstrap your next internal app";

const guide = markdownBlocks(guideSource);

const frame = { width: 1280, height: 800 };

export function meta() {
	return [{ title: "Mantine blocks" }, { name: "description", content: description }];
}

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
			<div>
				<Anchor component={Link} to={to} fw={600} c="bright">
					{name}
				</Anchor>
				<Text size="sm" c="dimmed">
					{description}
				</Text>
			</div>
		</div>
	);
}

export default function Home() {
	return (
		<div className={classes.layout}>
			<Stack className={classes.root} gap={48}>
				<div>
					<Title>Mantine blocks</Title>
					<Text size="lg" c="dimmed" mt="xs">
						{description}
					</Text>
				</div>

				<div className={classes.grid}>
					<SimpleGrid type="container" cols={{ base: 1, "640px": 2 }} spacing="lg">
						{examples.map((example) => (
							<ExampleShowcase key={example.to} {...example} />
						))}
					</SimpleGrid>
				</div>

				<Stack gap="lg">{guide.map(renderBlock)}</Stack>

				{groups.map(({ label, pages }) => (
					<Stack key={label} gap="md">
						<Title order={2} id={label.toLowerCase()} data-toc>
							{label}
						</Title>
						<div className={classes.grid}>
							<SimpleGrid type="container" cols={{ base: 1, "500px": 2, "760px": 3 }} spacing="md">
								{pages.map(({ name, description }) => (
									<div key={name} className={classes.card}>
										{previews[name] && (
											<div className={classes.preview} inert>
												{previews[name]}
											</div>
										)}
										<div className={classes.body}>
											<Anchor
												component={Link}
												to={`/${name}`}
												className={classes.link}
												fw={600}
												c="bright"
												underline="never"
											>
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
				))}
			</Stack>
			<TableOfContents selector={`.${classes.root} [data-toc]`} />
		</div>
	);
}
