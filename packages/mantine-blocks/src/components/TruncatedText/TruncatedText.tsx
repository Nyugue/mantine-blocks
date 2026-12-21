import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type MantineColor,
	type MantineSize,
	Text,
	Tooltip,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { useElementSize, useMergedRef } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { emptyValue } from "../../core/format";
import classes from "./TruncatedText.module.css";

export interface TruncatedTextProps extends BoxProps, ElementProps<"div", "color"> {
	/** A dash without one */
	value: string | number | null | undefined;
	/** Where the text is cut when it doesn't fit. `middle` keeps both ends, for IDs and hashes. @default "end" */
	mode?: "end" | "middle";
	/** In middle mode, the characters kept before the cut for every `tail` after it, as many as fit @default 8 */
	head?: number;
	/** In middle mode, the characters kept after the cut for every `head` before it @default 4 */
	tail?: number;
	/** @default "sm" */
	size?: MantineSize;
	/** @default true in middle mode */
	monospace?: boolean;
	color?: MantineColor;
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
} satisfies Partial<TruncatedTextProps>;

export const TruncatedText = factory<TruncatedTextFactory>((_props) => {
	"use memo";

	const {
		value: given,
		mode,
		head,
		tail,
		size,
		monospace,
		color,
		style,
		...others
	} = useProps("TruncatedText", defaultProps, _props);

	const value = given == null || given === "" ? emptyValue : String(given);

	const [element, setElement] = useState<HTMLParagraphElement | null>(null);
	const [{ overflowing, fits }, setMeasure] = useState({ overflowing: false, fits: Number.POSITIVE_INFINITY });

	const { ref: sizeRef, width } = useElementSize<HTMLParagraphElement>();
	const ref = useMergedRef(sizeRef, setElement);

	const shortened = mode === "middle" && overflowing && value.length > 3;

	const visible = Math.max(3, fits - 1);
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

	const textProps = { size, c: color, ff: (monospace ?? mode === "middle") ? "monospace" : undefined, miw: 0 } as const;

	return (
		<Tooltip label={value} disabled={!overflowing} multiline maw={360} withArrow style={{ wordBreak: "break-word" }}>
			<Box
				miw={0}
				display="inline-grid"
				style={[{ verticalAlign: "top", textDecoration: "inherit" }, style]}
				{...others}
			>
				<Text
					ref={ref}
					{...textProps}
					truncate="end"
					aria-hidden={shortened || undefined}
					style={{ gridArea: "1 / 1", visibility: shortened ? "hidden" : undefined }}
				>
					{value}
				</Text>
				{mode === "end" && (
					<Text {...textProps} miw="auto" className={classes.floor} aria-hidden>
						{value.slice(0, 20)}
					</Text>
				)}
				{shortened && (
					<>
						<Text {...textProps} aria-hidden style={{ gridArea: "1 / 1", whiteSpace: "nowrap", overflow: "hidden" }}>
							{`${value.slice(0, headCount)}…${value.slice(-tailCount)}`}
						</Text>
						<VisuallyHidden>{value}</VisuallyHidden>
					</>
				)}
			</Box>
		</Tooltip>
	);
});

TruncatedText.displayName = "mantine-blocks/TruncatedText";
