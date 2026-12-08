import { Alert, type AlertProps, Anchor, type Factory, factory, List, useProps } from "@mantine/core";
import { useMergedRef } from "@mantine/hooks";
import { IconAlertCircle } from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef } from "react";
import { formatNumber } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface FormErrorSummaryProps
	extends Omit<AlertProps, "title" | "children" | "withCloseButton" | "onClose" | "closeButtonLabel"> {
	/** A message per field path, such as `form.errors`. Each message names its field, since the summary shows it without the label. */
	errors: Record<string, ReactNode>;
	/** @default (count, formatted) => count === 1 ? "There's 1 problem" : `There are ${formatted} problems` */
	titleLabel?: (count: number, formatted: string) => string;
}

export type FormErrorSummaryFactory = Factory<{
	props: FormErrorSummaryProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	titleLabel: (count: number, formatted: string) =>
		count === 1 ? "There's 1 problem" : `There are ${formatted} problems`,
} satisfies Partial<FormErrorSummaryProps>;

const focusable = "input:not([type='hidden']), select, textarea, button, [tabindex]";

function findField(scope: ParentNode, path: string) {
	const escaped = CSS.escape(path);
	const target =
		scope.querySelector<HTMLElement>(`[data-path="${escaped}"], [data-path$="-${escaped}"]`) ??
		scope.querySelector<HTMLElement>(`[name="${escaped}"]:not([type='hidden'])`) ??
		scope.querySelector<HTMLElement>(`#${escaped}`);

	return target?.matches(focusable) ? target : target?.querySelector<HTMLElement>(focusable);
}

export const FormErrorSummary = factory<FormErrorSummaryFactory>((_props) => {
	"use memo";

	const { errors, titleLabel, ref, ...others } = useProps("FormErrorSummary", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const rootRef = useRef<HTMLDivElement>(null);
	const mergedRef = useMergedRef(ref, rootRef);

	const entries = Object.entries(errors).filter(([, message]) => Boolean(message));
	const shown = entries.length > 0;

	const wasShown = useRef(shown);

	useEffect(() => {
		const root = rootRef.current;
		const appeared = shown && !wasShown.current;
		wasShown.current = shown;
		if (!shown || !root) return;

		if (appeared) root.focus();

		const form = root.closest("form");
		let frame = 0;
		const refocus = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				if (root.isConnected) root.focus();
			});
		};

		form?.addEventListener("submit", refocus);
		return () => {
			cancelAnimationFrame(frame);
			form?.removeEventListener("submit", refocus);
		};
	}, [shown]);

	if (!shown) return null;

	const focusField = (path: string) => {
		const field = findField(rootRef.current?.closest("form") ?? document, path);
		if (!field) return;

		field.scrollIntoView({ block: "center" });
		field.focus({ preventScroll: true });
	};

	return (
		<Alert
			ref={mergedRef}
			tabIndex={-1}
			color="danger"
			icon={<IconAlertCircle aria-hidden />}
			title={titleLabel(entries.length, formatNumber(entries.length, { locale }))}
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
							{message}
						</Anchor>
					</List.Item>
				))}
			</List>
		</Alert>
	);
});

FormErrorSummary.displayName = "mantine-blocks/FormErrorSummary";
