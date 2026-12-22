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

interface Cut {
	head: number;
	tail: number;
}

let canvas: HTMLCanvasElement | undefined;

/** The characters kept on each side of the cut, as many as fit in the element's font, in the ratio of `head` to `tail` */
function middleCut(value: string, width: number, element: HTMLElement, ratio: Cut): Cut {
	const font = getComputedStyle(element);

	canvas ??= document.createElement("canvas");
	const context = canvas.getContext("2d");

	const cut = (visible: number) => {
		const tail = Math.max(1, Math.round((visible * ratio.tail) / (ratio.head + ratio.tail)));

		return { head: Math.max(1, visible - tail), tail };
	};

	const fits = (visible: number) => {
		const { head, tail } = cut(visible);

		return (context?.measureText(`${value.slice(0, head)}…${value.slice(-tail)}`).width ?? 0) <= width;
	};

	if (context) {
		context.font = `${font.fontStyle} ${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
		context.letterSpacing = font.letterSpacing;
	}

	let low = 2;
	let high = value.length - 1;

	while (low < high) {
		const middle = Math.ceil((low + high) / 2);

		if (fits(middle)) {
			low = middle;
		} else {
			high = middle - 1;
		}
	}

	return cut(low);
}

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
	const [{ overflowing, cut }, setMeasure] = useState<{ overflowing: boolean; cut?: Cut }>({ overflowing: false });

	const { ref: sizeRef, width } = useElementSize<HTMLParagraphElement>();
	const ref = useMergedRef(sizeRef, setElement);

	const shortened = mode === "middle" && overflowing && cut !== undefined && value.length > 3;

	useEffect(() => {
		const fullWidth = element?.scrollWidth ?? 0;
		const fitsNot = width > 0 && fullWidth > Math.ceil(width);

		setMeasure({
			overflowing: fitsNot,
			cut: element && fitsNot && mode === "middle" ? middleCut(value, width, element, { head, tail }) : undefined,
		});
	}, [width, element, value, mode, head, tail]);

	// The weight comes from around it, such as a list row's label
	const textProps = {
		size,
		c: color,
		fw: "inherit",
		ff: (monospace ?? mode === "middle") ? "monospace" : undefined,
		miw: 0,
	} as const;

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
					className={classes.text}
					style={{ gridArea: "1 / 1", visibility: shortened ? "hidden" : undefined }}
				>
					{value}
				</Text>
				<Text {...textProps} miw="auto" className={classes.floor} aria-hidden>
					<span className={classes.start}>{value.slice(0, mode === "end" ? 20 : 0)}</span>
					{value.slice(mode === "end" ? 20 : 0)}
				</Text>
				{shortened && (
					<>
						<Text {...textProps} aria-hidden style={{ gridArea: "1 / 1", whiteSpace: "nowrap", overflow: "hidden" }}>
							{`${value.slice(0, cut.head)}…${value.slice(-cut.tail)}`}
						</Text>
						<VisuallyHidden>{value}</VisuallyHidden>
					</>
				)}
			</Box>
		</Tooltip>
	);
});

TruncatedText.displayName = "mantine-blocks/TruncatedText";
