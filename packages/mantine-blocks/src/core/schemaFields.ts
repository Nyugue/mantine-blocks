import { type FieldDefinition, humanize } from "./filters";

interface JsonSchema {
	$ref?: string;
	$defs?: Record<string, JsonSchema>;
	type?: string | string[];
	format?: string;
	title?: string;
	const?: unknown;
	enum?: unknown[];
	anyOf?: JsonSchema[];
	items?: JsonSchema;
	properties?: Record<string, JsonSchema>;
	required?: string[];
	minimum?: number;
	maximum?: number;
}

export interface SchemaField extends FieldDefinition {
	/** Takes `null` for no value */
	nullable?: boolean;
	/** Can be left out */
	optional?: boolean;
}

const typeOfFormat: Record<string, FieldDefinition["type"]> = {
	email: "email",
	uri: "url",
	e164: "phone",
	date: "date",
	"date-time": "datetime",
	time: "time",
	binary: "file",
};

export function jsonSchemaOf(schema: unknown): JsonSchema | undefined {
	const { jsonSchema } = (schema as { "~standard": { jsonSchema?: { input: (options: object) => unknown } } })[
		"~standard"
	];

	try {
		return jsonSchema?.input({
			target: "draft-2020-12",
			libraryOptions: { unrepresentable: "any" },
		}) as JsonSchema;
	} catch {
		return undefined;
	}
}

function resolve(node: JsonSchema | undefined, root: JsonSchema): { node?: JsonSchema; nullable: boolean } {
	if (node?.$ref) {
		return resolve(node.$ref === "#" ? root : root.$defs?.[node.$ref.replace("#/$defs/", "")], root);
	}

	if (node?.anyOf) {
		const options = node.anyOf.filter((option) => option.type !== "null");
		const nullable = options.length < node.anyOf.length;
		const [only] = options;

		if (options.length !== 1 || !only) {
			return { nullable };
		}

		return { node: { ...resolve(only, root).node, ...(node.title && { title: node.title }) }, nullable };
	}

	if (Array.isArray(node?.type)) {
		const types = node.type.filter((type) => type !== "null");

		return {
			node: { ...node, type: types.length === 1 ? types[0] : undefined },
			nullable: types.length < node.type.length,
		};
	}

	return { node, nullable: false };
}

const optionsOf = (values: unknown[]) =>
	values
		.filter((value) => typeof value === "string" || typeof value === "number")
		.map((value) => ({ value, label: humanize(String(value)) }));

const bound = (value: number | undefined) =>
	value === undefined || Math.abs(value) === Number.MAX_SAFE_INTEGER ? undefined : value;

function inputOf(node: JsonSchema, root: JsonSchema): Partial<FieldDefinition> {
	if (node.enum) {
		return { type: "enum", options: optionsOf(node.enum) };
	}

	if (node.const === true) {
		return { type: "checkbox" };
	}

	switch (node.type) {
		case "string":
			return { type: typeOfFormat[node.format ?? ""] ?? "text" };

		case "number":
		case "integer":
			return { type: "number", min: bound(node.minimum), max: bound(node.maximum) };

		case "boolean":
			return { type: "boolean" };

		case "array": {
			const items = resolve(node.items, root).node;

			if (items?.enum) {
				return { type: "multienum", options: optionsOf(items.enum) };
			}

			return items?.type === "string" ? { type: "tags" } : {};
		}

		default:
			return {};
	}
}

export function schemaField(root: JsonSchema, path: string): Partial<SchemaField> | undefined {
	let current: ReturnType<typeof resolve> = { node: root, nullable: false };
	let optional = false;

	for (const key of path.split(".")) {
		const parent = current.node;

		current = resolve(parent?.properties?.[key], root);
		optional = !parent?.required?.includes(key);
	}

	const { node, nullable } = current;

	if (!node) {
		return undefined;
	}

	return {
		...inputOf(node, root),
		...(node.title && { label: node.title }),
		required: !optional && !nullable,
		nullable,
		optional,
	};
}
