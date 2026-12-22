import { lengthsIn, sizeRoles } from "./local-design.mjs";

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
]);

// CSS properties in `style` and `styles` objects that take a length
const lengthKeys =
	/^(width|height|min[A-Z]\w*|max[A-Z]\w*|fontSize|lineHeight|padding\w*|margin\w*|gap|rowGap|columnGap|top|left|right|bottom|inset\w*|flexBasis|borderRadius)$/;

const tokens = new Set(["xs", "sm", "md", "lg", "xl"]);

// A dialog's size is its width, a layout token like a gap
const dialogs = new Set(["Modal", "Drawer", "DialogFrame", "SecretDialog"]);
const keywords = /^(0|auto|none|inherit|initial|unset|fit-content|max-content|min-content|\d+(\.\d+)?%)$/;

// The literals an attribute's value may end in, through a ternary or a logical expression
function literalsOf(node) {
	if (!node) {
		return [];
	}

	if (node.type === "JSXExpressionContainer") {
		return literalsOf(node.expression);
	}

	if (node.type === "ConditionalExpression") {
		return [...literalsOf(node.consequent), ...literalsOf(node.alternate)];
	}

	if (node.type === "LogicalExpression") {
		return literalsOf(node.right);
	}

	if (node.type === "Literal" || node.type === "StringLiteral" || node.type === "NumericLiteral") {
		return [node];
	}

	if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
		return [{ ...node, value: node.quasis[0].value.cooked }];
	}

	return [];
}

const isLength = (value) =>
	typeof value === "number" ? value !== 0 : !tokens.has(value) && !keywords.test(value) && lengthsIn(value).length > 0;

const isBareNumber = (value) => typeof value === "number" && value !== 0;

export default {
	meta: {
		type: "problem",
		docs: { description: "A block takes its sizes from the theme: no size, no icon size but 1em, and no length" },
		messages: {
			size: "`size={{value}}` is the theme's to set, through the component's default props: a block names a role (`detail`, `section-label`, `display`, `compact`) and an icon takes `1em` or `1lh`",
			length: "`{{name}}={{value}}` is a length: take a spacing token or a keyword, or set it in the theme",
			fz: "`fz` sets a font size the theme's component defaults should set",
			style: "`{{key}}: {{value}}` is a length the theme should set",
		},
		schema: [],
	},
	create(context) {
		const checkObject = (object) => {
			for (const property of object.properties) {
				if (property.type !== "Property" && property.type !== "ObjectProperty") {
					continue;
				}

				if (property.value.type === "ObjectExpression") {
					checkObject(property.value);
					continue;
				}

				const key = property.key.name ?? property.key.value;

				if (typeof key !== "string" || !lengthKeys.test(key)) {
					continue;
				}

				for (const literal of literalsOf(property.value)) {
					const unitless = key === "lineHeight" && typeof literal.value === "number";

					if (
						!unitless &&
						(isBareNumber(literal.value) || (typeof literal.value === "string" && isLength(literal.value)))
					) {
						context.report({ node: literal, messageId: "style", data: { key, value: String(literal.value) } });
					}
				}
			}
		};

		return {
			JSXAttribute(node) {
				const name = node.name.name;

				if (name === "size") {
					const dialog = dialogs.has(node.parent.name?.name);

					for (const literal of literalsOf(node.value)) {
						const allowed =
							literal.value === "1em" ||
							literal.value === "1lh" ||
							sizeRoles.includes(literal.value) ||
							(dialog && tokens.has(literal.value));

						if (!allowed) {
							context.report({ node: literal, messageId: "size", data: { value: JSON.stringify(literal.value) } });
						}
					}

					return;
				}

				if (name === "fz") {
					context.report({ node, messageId: "fz" });

					return;
				}

				if (lengthProps.has(name)) {
					for (const literal of literalsOf(node.value)) {
						if (isLength(literal.value)) {
							context.report({
								node: literal,
								messageId: "length",
								data: { name, value: JSON.stringify(literal.value) },
							});
						}
					}

					return;
				}

				if (
					(name === "style" || name === "styles" || name === "vars") &&
					node.value?.type === "JSXExpressionContainer" &&
					node.value.expression.type === "ObjectExpression"
				) {
					checkObject(node.value.expression);
				}
			},
		};
	},
};
