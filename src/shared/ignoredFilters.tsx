import { Text } from "@mantine/core";
import { IconFilterOff } from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";
import { useFormatSettings } from "../theme/BlocksProvider";
import { type Scope, useFilterScope } from "./filterScope";

function labelOf(scope: Scope | null, name: string): string {
	if (!scope) return name;

	return scope.fields.find((field) => field.name === name)?.label ?? labelOf(scope.parent, name);
}

export const ignoredLabelDefault = (fields: string) => <>Not filtered by {fields}</>;

export function IgnoredFilters({
	fields,
	label,
	className,
	style,
}: {
	fields: string[] | undefined;
	label: (fields: string) => ReactNode;
	className?: string;
	style?: CSSProperties;
}) {
	const scope = useFilterScope();
	const [{ locale }] = useFormatSettings();

	if (!fields?.length) return null;

	const labels = new Intl.ListFormat(locale, { type: "conjunction" }).format(
		fields.map((name) => labelOf(scope, name)),
	);

	return (
		<Text size="xs" c="dimmed" className={className} style={style}>
			<IconFilterOff size="1em" aria-hidden style={{ verticalAlign: "-0.125em", marginInlineEnd: 4 }} />
			{label(labels)}
		</Text>
	);
}
