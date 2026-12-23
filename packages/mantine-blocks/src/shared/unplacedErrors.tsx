import type { ReactNode } from "react";
import { fieldLabel } from "../core/filters";

export function unplacedErrors(errors: Record<string, ReactNode>, shown: { name: string }[]): ReactNode {
	const unplaced = Object.entries(errors).filter(
		([path, message]) => message && !shown.some((field) => field.name === path),
	);

	if (unplaced.length === 0) {
		return null;
	}

	return unplaced.map(([path, message]) => (
		<div key={path}>
			{path && `${fieldLabel({ name: path })}: `}
			{message}
		</div>
	));
}
