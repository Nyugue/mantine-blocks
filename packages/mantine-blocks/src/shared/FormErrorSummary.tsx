import { Alert, type AlertProps, Anchor, List, Text } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef } from "react";

export interface FormErrorSummaryProps extends Omit<AlertProps, "title" | "children"> {
	errors: Record<string, ReactNode>;
	labels: Record<string, ReactNode>;
	title: (count: number) => ReactNode;
}

const focusable = "input:not([type='hidden']), select, textarea, button, [tabindex]";

function findField(scope: ParentNode, path: string) {
	const escaped = CSS.escape(path);
	const target =
		scope.querySelector<HTMLElement>(`[data-path="${escaped}"], [data-path$="-${escaped}"]`) ??
		scope.querySelector<HTMLElement>(`[name="${escaped}"]:not([type='hidden'])`) ??
		scope.querySelector<HTMLElement>(`#${escaped}`);

	return target?.matches(focusable) ? target : target?.querySelector<HTMLElement>(focusable);
}

export function FormErrorSummary({ errors, labels, title, ...others }: FormErrorSummaryProps) {
	const rootRef = useRef<HTMLDivElement>(null);

	const entries = Object.entries(errors).filter(([, message]) => Boolean(message));
	const shown = entries.length > 0;

	const wasShown = useRef(shown);

	useEffect(() => {
		const root = rootRef.current;
		const appeared = shown && !wasShown.current;

		wasShown.current = shown;

		if (!shown || !root) {
			return;
		}

		if (appeared) {
			root.focus();
		}

		const form = root.closest("form");
		let frame = 0;
		const refocus = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				if (root.isConnected) {
					root.focus();
				}
			});
		};

		form?.addEventListener("submit", refocus);

		return () => {
			cancelAnimationFrame(frame);
			form?.removeEventListener("submit", refocus);
		};
	}, [shown]);

	if (!shown) {
		return null;
	}

	const focusField = (path: string) => {
		const field = findField(rootRef.current?.closest("form") ?? document, path);

		if (!field) {
			return;
		}

		field.scrollIntoView({ block: "center" });
		field.focus({ preventScroll: true });
	};

	return (
		<Alert
			ref={rootRef}
			tabIndex={-1}
			color="danger"
			icon={<IconAlertCircle aria-hidden />}
			title={title(entries.length)}
			{...others}
		>
			<List listStyleType="none" spacing={4} size="sm">
				{entries.map(([path, message]) => (
					<List.Item key={path}>
						<Anchor
							component="button"
							type="button"
							inherit
							c="danger"
							underline="always"
							onClick={() => focusField(path)}
						>
							{labels[path] !== undefined && (
								<Text span inherit fw={600}>
									{labels[path]}{" "}
								</Text>
							)}
							{message}
						</Anchor>
					</List.Item>
				))}
			</List>
		</Alert>
	);
}
