import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type MantineColor,
	type MantineSize,
	Text,
	Tooltip,
	useProps,
} from "@mantine/core";
import { useElementSize, useMergedRef } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { CopyActionIcon } from "../CopyableId/CopyActionIcon";

export interface TruncatedTextProps extends BoxProps, ElementProps<"div", "color"> {
	value: string;
	/** Where the text is cut when it doesn't fit. `middle` keeps both ends, for IDs and hashes. @default "end" */
	mode?: "end" | "middle";
	/** Adds a copy button */
	copyable?: boolean;
	/** Characters kept before the cut, in middle mode @default 8 */
	head?: number;
	/** Characters kept after the cut, in middle mode @default 4 */
	tail?: number;
	/** @default "sm" */
	size?: MantineSize;
	/** @default true in middle mode */
	monospace?: boolean;
	color?: MantineColor;
	/** @default "Copy" */
	copyLabel?: string;
	/** @default "Copied" */
	copiedLabel?: string;
	/** @default "Couldn't copy" */
	failedLabel?: string;
}

export type TruncatedTextFactory = Factory<{
	props: TruncatedTextProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	mode: "end",
	head: 8,
	tail: 4,
	size: "sm",
	copyLabel: "Copy",
	copiedLabel: "Copied",
	failedLabel: "Couldn't copy",
} satisfies Partial<TruncatedTextProps>;

export const TruncatedText = factory<TruncatedTextFactory>((_props) => {
	const {
		value,
		mode,
		copyable,
		head,
		tail,
		size,
		monospace = mode === "middle",
		color,
		copyLabel,
		copiedLabel,
		failedLabel,
		style,
		...others
	} = useProps("TruncatedText", defaultProps, _props);

	const { ref: sizeRef, width } = useElementSize<HTMLParagraphElement>();
	const [element, setElement] = useState<HTMLParagraphElement | null>(null);

	const ref = useMergedRef(sizeRef, setElement);

	const [measure, setMeasure] = useState({ overflowing: false, fits: Number.POSITIVE_INFINITY });

	const overflowing = measure.overflowing;

	const shortened = mode === "middle" && overflowing && value.length > head + tail + 1;

	const visible = Math.max(3, Math.min(head + tail + 1, measure.fits));
	const tailCount = Math.max(1, Math.round(((visible - 1) * tail) / (head + tail)));
	const headCount = Math.max(1, visible - 1 - tailCount);

	useEffect(() => {
		const fullWidth = element?.scrollWidth ?? 0;
		const characterWidth = value.length > 0 ? fullWidth / value.length : 0;

		setMeasure({
			overflowing: width > 0 && fullWidth > Math.ceil(width),
			fits: characterWidth > 0 ? Math.floor(width / characterWidth) : Number.POSITIVE_INFINITY,
		});
	}, [width, element, value]);

	const textProps = { size, c: color, ff: monospace ? "monospace" : undefined, miw: 0 } as const;

	return (
		<Group gap={2} wrap="nowrap" miw={0} display="inline-flex" style={[{ verticalAlign: "middle" }, style]} {...others}>
			<Tooltip label={value} disabled={!overflowing} multiline maw={360} withArrow style={{ wordBreak: "break-word" }}>
				<Box miw={0} style={{ display: "grid" }}>
					<Text
						ref={ref}
						{...textProps}
						truncate="end"
						aria-hidden={shortened || undefined}
						style={{ gridArea: "1 / 1", visibility: shortened ? "hidden" : undefined }}
					>
						{value}
					</Text>
					{shortened && (
						<Text {...textProps} style={{ gridArea: "1 / 1", whiteSpace: "nowrap", overflow: "hidden" }}>
							{`${value.slice(0, headCount)}…${value.slice(-tailCount)}`}
						</Text>
					)}
				</Box>
			</Tooltip>
			{copyable && (
				<CopyActionIcon
					size="sm"
					value={value}
					copyLabel={copyLabel}
					copiedLabel={copiedLabel}
					failedLabel={failedLabel}
					timeout={2000}
				/>
			)}
		</Group>
	);
});

TruncatedText.displayName = "mantine-blocks/TruncatedText";
