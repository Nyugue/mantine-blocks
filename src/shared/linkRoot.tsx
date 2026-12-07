import type { ElementType, ReactNode } from "react";

/** Makes a control the app's link to its `href`, unless it has none or is disabled */
export const linkRoot = (
	Link: ElementType,
	{ href, target, disabledReason }: { href?: string; target?: string; disabledReason?: ReactNode },
) =>
	href === undefined || disabledReason
		? undefined
		: (root: object) => (
				<Link {...root} href={href} target={target} rel={target === "_blank" ? "noreferrer" : undefined} />
			);
