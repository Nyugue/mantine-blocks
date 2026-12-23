import { breakpoints, lengthsIn, sizeRoles } from "./local-design.mjs";

// Style props that take a length, which the theme's spacing tokens or a keyword fill instead
const lengthProps = new Set([
	"w",
	"h",
	"miw",
	"maw",
	"mih",
	"mah",
	"width",
	"height",
	"maxHeight",
	"lh",
	"p",
	"px",
	"py",
	"pt",
	"pb",
	"pl",
	"pr",
	"ps",
	"pe",
	"m",
	"mx",
	"my",
	"mt",
	"mb",
	"ml",
	"mr",
	"ms",
	"me",
	"gap",
	"rowGap",
	"columnGap",
	"spacing",
	"verticalSpacing",
	"horizontalSpacing",
	"offset",
	"top",
	"left",
	"right",
	"bottom",
	"inset",
	"bd",
	"bdrs",
	"lts",
	"gutter",
	"bulletSize",
	"lineWidth",
	"thickness",
	"minWidth",
	"maxWidth",
	"minHeight",
]);

// CSS properties in `style` and `styles` objects that take a length
const lengthKeys =
	/^(width|height|min[A-Z]\w*|max[A-Z]\w*|fontSize|lineHeight|letterSpacing|padding\w*|margin\w*|gap|rowGap|columnGap|top|left|right|bottom|inset\w*|flexBasis|borderRadius|border\w*Width|gridTemplate\w*|gridAuto\w*|transform|translate)$/;

// Props whose bare number 1 is a hairline, as `1px` is
const hairlines = new Set(["lineWidth", "thickness", "bd"]);

const tokens = new Set(["xs", "sm", "md", "lg", "xl"]);

// A dialog's size is its width, a layout token like a gap
const dialogs = new Set(["Modal", "Drawer", "DialogFrame", "SecretDialog"]);
const keywords = /^(0|auto|none|inherit|initial|unset|fit-content|max-content|min-content|\d+(\.\d+)?%)$/;

// The value under TypeScript's `as` and `satisfies`
const unwrap = (node) =>
	node && (node.type === "TSAsExpression" || node.type === "TSSatisfiesExpression") ? unwrap(node.expression) : node;

// The literals a value may end in, through a ternary, a logical expression, a constant of the same file, `rem()` and a template's text
function literalsOf(node, context) {
	const value = unwrap(node);

	if (!value) {
		return [];
	}

	if (value.type === "JSXExpressionContainer") {
		return literalsOf(value.expression, context);
	}

	if (value.type === "ConditionalExpression") {
		return [...literalsOf(value.consequent, context), ...literalsOf(value.alternate, context)];
	}

	if (value.type === "LogicalExpression") {
		return literalsOf(value.right, context);
	}

	if (value.type === "Literal" || value.type === "StringLiteral" || value.type === "NumericLiteral") {
		return [value];
	}

	if (value.type === "UnaryExpression" && value.operator === "-") {
		return literalsOf(value.argument, context).map((literal) =>
			typeof literal.value === "number" ? { ...literal, value: -literal.value } : literal,
		);
	}

	// Mantine's `rem(80)` and `em(80)` are lengths whatever their number
	if (value.type === "CallExpression" && ["rem", "em"].includes(value.callee.name) && value.arguments.length > 0) {
		return [{ ...value, value: `${value.callee.name}(…)`, length: true }];
	}

	// A template's text with each expression read as 1, so `${n}px` is a length and `${n}` alone isn't
	if (value.type === "TemplateLiteral") {
		return [{ ...value, value: value.quasis.map((quasi) => quasi.value.cooked).join("1") }];
	}

	if (value.type === "Identifier" && context) {
		const definition = constantOf(value, context);

		return definition ? literalsOf(definition, context).map((literal) => ({ ...literal, node: value })) : [];
	}

	return [];
}

// The value a constant of the same file was declared with
function constantOf(identifier, context) {
	let scope = context.sourceCode.getScope(identifier);

	while (scope) {
		const variable = scope.set.get(identifier.name);

		if (variable) {
			const [definition] = variable.defs;

			return definition?.type === "Variable" && definition.parent.kind === "const" ? definition.node.init : undefined;
		}

		scope = scope.upper;
	}

	return undefined;
}

const isLength = (value) =>
	typeof value === "number" ? value !== 0 : !tokens.has(value) && !keywords.test(value) && lengthsIn(value).length > 0;

const isBareNumber = (value) => typeof value === "number" && value !== 0;

const lengthy = (literal) => literal.length === true || isLength(literal.value);

const lengthyIn = (name, literal) => {
	if (hairlines.has(name) && literal.value === 1) {
		return false;
	}

	return lengthy(literal);
};

export default {
	meta: {
		type: "problem",
		docs: { description: "A block takes its sizes from the theme: no size, no icon size but 1em, and no length" },
		messages: {
			size: "`size={{value}}` is the theme's to set, through the component's default props: a block names a role (`detail`, `section-label`, `display`, `compact`) and an icon takes `1em` or `1lh`",
			length: "`{{name}}={{value}}` is a length: take a spacing token or a keyword, or set it in the theme",
			fz: "`fz` sets a font size the theme's component defaults should set",
			style: "`{{key}}: {{value}}` is a length the theme should set",
			breakpoint: "`{{value}}` is a breakpoint of its own: a container query takes the theme's breakpoints",
		},
		schema: [],
	},
	create(context) {
		const report = (literal, messageId, data) => context.report({ node: literal.node ?? literal, messageId, data });

		// A `style`, `styles` or `vars` object, whose CSS properties and custom properties take lengths
		const checkObject = (object) => {
			for (const property of object.properties) {
				if (property.type !== "Property" && property.type !== "ObjectProperty") {
					continue;
				}

				const value = unwrap(property.value);

				if (value.type === "ObjectExpression") {
					checkObject(value);
					continue;
				}

				const key = property.key.name ?? property.key.value;

				if (typeof key !== "string" || !(lengthKeys.test(key) || key.startsWith("--"))) {
					continue;
				}

				for (const literal of literalsOf(value, context)) {
					const unitless = key === "lineHeight" && typeof literal.value === "number";
					const bare = isBareNumber(literal.value) && !key.startsWith("--");

					if (!unitless && (bare || (typeof literal.value === "string" && lengthy(literal)) || literal.length)) {
						report(literal, "style", { key, value: String(literal.value) });
					}
				}
			}
		};

		const checkSize = (literal, dialog) => {
			const allowed =
				literal.value === "1em" ||
				literal.value === "1lh" ||
				sizeRoles.includes(literal.value) ||
				(dialog && tokens.has(literal.value));

			if (!allowed) {
				report(literal, "size", { value: JSON.stringify(literal.value) });
			}
		};

		const checkLength = (name, value) => {
			for (const literal of literalsOf(value, context)) {
				if (lengthyIn(name, literal)) {
					report(literal, "length", { name, value: JSON.stringify(literal.value) });
				}
			}
		};

		// Props given as an object, such as `defaultProps` or an inner component's `xxxProps`: the same rules as on an element, but for a block's own `size`, which its theme sets through `.extend` as Mantine's components do
		const checkProps = (object, { own = false } = {}) => {
			for (const property of object.properties) {
				if (property.type !== "Property" && property.type !== "ObjectProperty") {
					continue;
				}

				const key = property.key.name ?? property.key.value;
				const value = unwrap(property.value);

				if (typeof key !== "string") {
					continue;
				}

				if (key === "size") {
					for (const literal of own ? [] : literalsOf(value, context)) {
						checkSize(literal, false);
					}
				} else if (key === "style" || key === "styles" || key === "vars") {
					if (value.type === "ObjectExpression") {
						checkObject(value);
					}
				} else if (value.type === "ObjectExpression") {
					checkProps(value);
				} else if (lengthProps.has(key)) {
					checkLength(key, value);
				}
			}
		};

		// A responsive value's keys, such as `cols={{ base: 1, "30rem": 2 }}`, are breakpoints
		const checkBreakpoints = (object) => {
			for (const property of object.properties) {
				const key = property.key?.value;

				if (typeof key === "string" && lengthsIn(key).length > 0 && !breakpoints.includes(key)) {
					context.report({ node: property.key, messageId: "breakpoint", data: { value: key } });
				}
			}
		};

		return {
			JSXAttribute(node) {
				const name = node.name.name;

				const expression = node.value?.type === "JSXExpressionContainer" ? unwrap(node.value.expression) : undefined;

				if (expression?.type === "ObjectExpression" && !["style", "styles", "vars"].includes(name)) {
					checkBreakpoints(expression);
				}

				if (name === "size") {
					const dialog = dialogs.has(node.parent.name?.name);

					for (const literal of literalsOf(node.value, context)) {
						checkSize(literal, dialog);
					}

					return;
				}

				if (name === "fz") {
					context.report({ node, messageId: "fz" });

					return;
				}

				if (lengthProps.has(name)) {
					checkLength(name, node.value);

					return;
				}

				if ((name === "style" || name === "styles" || name === "vars") && expression?.type === "ObjectExpression") {
					checkObject(expression);

					return;
				}

				if (/Props$/.test(name) && expression?.type === "ObjectExpression") {
					checkProps(expression);
				}
			},
			// A block's `defaultProps`, which pass the same props as its elements do
			VariableDeclarator(node) {
				const init = unwrap(node.init);

				if (node.id.name === "defaultProps" && init?.type === "ObjectExpression") {
					checkProps(init, { own: true });
				}
			},
		};
	},
};
