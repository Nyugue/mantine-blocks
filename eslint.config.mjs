import parser from "@babel/eslint-parser";
import stylistic from "@stylistic/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import hookOrder from "./scripts/eslint-hook-order.mjs";

const blocks = ["if", "for", "while", "do", "switch", "try", "block-like"];
const declarations = ["const", "let"];

export default [
	{ ignores: ["**/build/**", "**/dist/**", ".react-router/**"] },
	{
		files: ["**/*.{ts,tsx}"],
		languageOptions: {
			parser,
			parserOptions: { requireConfigFile: false, babelOptions: { parserOpts: { plugins: ["typescript", "jsx"] } } },
		},
		linterOptions: { reportUnusedDisableDirectives: "off" },
		plugins: { "@stylistic": stylistic, "react-hooks": reactHooks, blocks: { rules: { "hook-order": hookOrder } } },
		rules: {
			...reactHooks.configs.flat["recommended-latest"].rules,
			"@stylistic/padding-line-between-statements": [
				"error",
				{ blankLine: "always", prev: "*", next: blocks },
				{ blankLine: "always", prev: blocks, next: "*" },
				{ blankLine: "always", prev: "*", next: "return" },
				{ blankLine: "always", prev: declarations, next: "*" },
				{ blankLine: "any", prev: declarations, next: declarations },
				{ blankLine: "always", prev: "directive", next: "*" },
			],
			"blocks/hook-order": "error",
		},
	},
];
