import { CodeHighlight } from "@mantine/code-highlight";
import { Alert, Typography } from "@mantine/core";
import { Demo } from "@mantinex/demo";
import type { Block } from "./pages";

export function renderBlock(block: Block, key: number) {
	switch (block.type) {
		case "html":
			// biome-ignore lint/security/noDangerouslySetInnerHtml: renders this repository's own docs pages, never user input
			return <Typography key={key} dangerouslySetInnerHTML={{ __html: block.html }} />;
		case "code":
			return <CodeHighlight key={key} code={block.code} language={block.language} withBorder radius="md" />;
		case "demo":
			return block.data ? (
				<Demo key={key} data={block.data} />
			) : (
				<Alert key={key} color="red" title={`No demo named "${block.name}"`}>
					Export it from this component's demos/index.ts.
				</Alert>
			);
	}
}
