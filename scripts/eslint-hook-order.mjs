const defaultGroups = [
	{ name: "props", hooks: ["useProps"] },
	{ name: "styles", hooks: ["useStyles", "useResolvedStylesApi"] },
	{
		name: "state",
		hooks: [
			"useState",
			"useReducer",
			"useUncontrolled",
			"useDialogState",
			"useOptimistic",
			"useTransition",
			"useDisclosure",
			"useForm",
			"useField",
			"useOneTimeCode",
		],
	},
	{ name: "refs and ids", hooks: ["useRef", "useId"] },
	{ name: "memoized values", hooks: ["useMemo", "useCallback"] },
	{ name: "custom hooks", hooks: ["*"] },
	{ name: "effects", hooks: ["useEffect", "useLayoutEffect", "useInsertionEffect", "useImperativeHandle"] },
];

const unranked = new Set(["useEffectEvent"]);

const unwrap = (node) => {
	let current = node;

	while (
		current &&
		(current.type === "TSAsExpression" ||
			current.type === "TSNonNullExpression" ||
			current.type === "TSSatisfiesExpression")
	) {
		current = current.expression;
	}

	return current;
};

function expressionOf(statement) {
	if (statement.type === "VariableDeclaration" && statement.declarations.length === 1) {
		return unwrap(statement.declarations[0].init);
	}

	return statement.type === "ExpressionStatement" ? unwrap(statement.expression) : null;
}

function hookOf(statement) {
	const expression = expressionOf(statement);

	if (expression?.type !== "CallExpression") {
		return null;
	}

	const callee = expression.callee.type === "MemberExpression" ? expression.callee.property : expression.callee;

	return callee.type === "Identifier" && /^use[A-Z]/.test(callee.name) ? callee.name : null;
}

function names(node, found = new Set()) {
	if (!node || typeof node.type !== "string") {
		return found;
	}

	if (node.type === "Identifier") {
		found.add(node.name);
	}

	for (const [key, value] of Object.entries(node)) {
		if (key === "parent") {
			continue;
		}

		for (const child of Array.isArray(value) ? value : [value]) {
			if (child && typeof child === "object") {
				names(child, found);
			}
		}
	}

	return found;
}

function declared(statement) {
	if (statement.type === "VariableDeclaration") {
		return names({ type: "Program", body: statement.declarations.map(({ id }) => id) });
	}

	return statement.type === "FunctionDeclaration" && statement.id ? new Set([statement.id.name]) : new Set();
}

export default {
	meta: {
		type: "layout",
		fixable: "code",
		schema: [
			{
				type: "object",
				properties: {
					groups: {
						type: "array",
						items: {
							type: "object",
							properties: { name: { type: "string" }, hooks: { type: "array", items: { type: "string" } } },
							required: ["name", "hooks"],
						},
					},
				},
			},
		],
		messages: {
			order: "`{{hook}}` ({{group}}) goes before `{{other}}` ({{otherGroup}}), on line {{line}}.",
			blank: "Leave a blank line between {{previousGroup}} and {{group}}.",
			together: "Keep {{group}} together, without a blank line.",
		},
	},
	create(context) {
		const groups = context.options[0]?.groups ?? defaultGroups;
		const source = context.sourceCode;
		const startOf = (statement) => (source.getCommentsBefore(statement)[0] ?? statement).range[0];
		const fallback = groups.findIndex(({ hooks }) => hooks.includes("*"));
		const rankOf = (hook) => {
			const rank = groups.findIndex(({ hooks }) => hooks.includes(hook));

			return rank === -1 ? fallback : rank;
		};

		return {
			BlockStatement(block) {
				if (!/Function/.test(block.parent?.type ?? "")) {
					return;
				}

				const hooks = block.body
					.map((statement, index) => ({ statement, index, hook: hookOf(statement) }))
					.filter(({ hook }) => hook && !unranked.has(hook))
					.map((entry) => ({ ...entry, rank: rankOf(entry.hook) }));

				hooks.forEach((current, position) => {
					const used = names(current.statement);
					const earlier = hooks
						.slice(0, position)
						.find(
							(candidate) =>
								candidate.rank > current.rank &&
								!block.body
									.slice(candidate.index, current.index)
									.some((between) => [...declared(between)].some((name) => used.has(name))),
						);

					if (earlier) {
						context.report({
							node: current.statement,
							messageId: "order",
							data: {
								hook: current.hook,
								group: groups[current.rank].name,
								other: earlier.hook,
								otherGroup: groups[earlier.rank].name,
								line: earlier.statement.loc.start.line,
							},
							// Safe to move: it uses nothing declared between the two
							fix: (fixer) => {
								const from = startOf(earlier.statement);
								const start = startOf(current.statement);
								const between = source.text.slice(from, start);
								const indent = between.slice(between.lastIndexOf("\n") + 1);
								const moved = source.text.slice(start, current.statement.range[1]);

								return fixer.replaceTextRange(
									[from, current.statement.range[1]],
									`${moved}\n${indent}${between.trimEnd()}`,
								);
							},
						});

						return;
					}

					const previous = hooks[position - 1];

					if (previous?.index !== current.index - 1) {
						return;
					}

					const gap = current.statement.loc.start.line - previous.statement.loc.end.line;

					if (
						previous.rank === current.rank &&
						previous.statement.type === current.statement.type &&
						gap > 1 &&
						source.getCommentsBefore(current.statement).length === 0
					) {
						const indent = source.text.slice(
							source.text.lastIndexOf("\n", current.statement.range[0]) + 1,
							current.statement.range[0],
						);

						context.report({
							node: current.statement,
							messageId: "together",
							data: { group: groups[current.rank].name },
							fix: (fixer) =>
								fixer.replaceTextRange([previous.statement.range[1], current.statement.range[0]], `\n${indent}`),
						});
					}

					if (previous.rank !== current.rank && gap < 2) {
						context.report({
							node: current.statement,
							messageId: "blank",
							data: { previousGroup: groups[previous.rank].name, group: groups[current.rank].name },
							fix: (fixer) => fixer.insertTextAfter(previous.statement, "\n"),
						});
					}
				});
			},
		};
	},
};
