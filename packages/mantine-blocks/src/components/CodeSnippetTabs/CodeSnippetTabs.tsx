import { CodeHighlightTabs, type CodeHighlightTabsProps } from "@mantine/code-highlight";
import { type Factory, factory, useProps } from "@mantine/core";
import { usePreference } from "../../shared/stores";

export interface CodeSnippet {
	/** Names the language across snippets, such as "python", and is what the tabs remember */
	value: string;
	/** On the tab, such as "Python" */
	label: string;
	/** Highlights the code, such as "python" */
	language: string;
	code: string;
}

export interface CodeSnippetTabsProps
	extends Omit<CodeHighlightTabsProps, "code" | "defaultActiveTab" | "activeTab" | "onTabChange"> {
	/** The same code in each language, a tab each */
	snippets: CodeSnippet[];
	/** Keeps the picked `value` in the preferences under this key, shared by every `CodeSnippetTabs` with the same one @default "code-snippets" */
	storageKey?: string;
}

export type CodeSnippetTabsFactory = Factory<{
	props: CodeSnippetTabsProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	storageKey: "code-snippets",
} satisfies Partial<CodeSnippetTabsProps>;

export const CodeSnippetTabs = factory<CodeSnippetTabsFactory>((_props) => {
	"use memo";

	const { snippets, storageKey, ...others } = useProps("CodeSnippetTabs", defaultProps, _props);

	const [picked, setPicked] = usePreference<string | undefined>(`language:${storageKey}`, undefined);
	const active = snippets.findIndex((snippet) => snippet.value === picked);

	return (
		<CodeHighlightTabs
			code={snippets.map(({ label, language, code }) => ({ fileName: label, language, code }))}
			activeTab={Math.max(active, 0)}
			onTabChange={(tab) => setPicked(snippets[tab]?.value)}
			{...others}
		/>
	);
});

CodeSnippetTabs.displayName = "mantine-blocks/CodeSnippetTabs";
