import { Box, ScrollArea, Text } from "@mantine/core";
import { useScrollSpy } from "@mantine/hooks";
import classes from "./TableOfContents.module.css";

export function TableOfContents({ selector }: { selector: string }) {
	const { data, active } = useScrollSpy({ selector, offset: 72 });

	return (
		<Box className={classes.root} visibleFrom="lg">
			{data.length > 0 && (
				<nav className={classes.wrapper} aria-labelledby="table-of-contents">
					<Text id="table-of-contents" fz={15} fw={600} c="bright" mb="md">
						Table of contents
					</Text>
					<ScrollArea.Autosize mah="calc(100vh - var(--docs-scroll-offset) - 100px)" type="never">
						<div className={classes.items}>
							{data.map((heading, index) => (
								<a
									key={heading.id}
									href={`#${heading.id}`}
									className={classes.link}
									data-active={index === active || undefined}
									style={{ paddingLeft: `calc(${heading.depth - 1} * var(--mantine-spacing-lg))` }}
								>
									{heading.value}
								</a>
							))}
						</div>
					</ScrollArea.Autosize>
				</nav>
			)}
		</Box>
	);
}
