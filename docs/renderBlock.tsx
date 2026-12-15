import { CodeHighlight } from "@mantine/code-highlight";
import { Alert, Typography } from "@mantine/core";
import { Demo } from "@mantinex/demo";
import type { MouseEvent } from "react";
import { useNavigate } from "react-router";
import type { Block } from "./pages";

function Prose({ html }: { html: string }) {
	const navigate = useNavigate();

	const followLink = (event: MouseEvent) => {
		const link = (event.target as HTMLElement).closest("a");
		const internal =
			link?.origin === window.location.origin && !link.target && link.pathname !== window.location.pathname;

		if (!link || !internal || event.metaKey || event.ctrlKey || event.shiftKey) {
			return;
		}

		event.preventDefault();
		navigate(link.pathname.slice(import.meta.env.BASE_URL.length - 1) + link.search + link.hash);
	};

	// biome-ignore lint/security/noDangerouslySetInnerHtml: renders this repository's own docs pages, never user input
	return <Typography dangerouslySetInnerHTML={{ __html: html }} onClick={followLink} />;
}

export function renderBlock(block: Block, key: number) {
	switch (block.type) {
		case "html":
			return <Prose key={key} html={block.html} />;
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
