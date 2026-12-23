import { Graph, layout } from "@dagrejs/dagre";
import {
	ActionIcon,
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	getThemeColor,
	type MantineColor,
	type StylesApiProps,
	Tooltip,
	UnstyledButton,
	useMantineTheme,
	useProps,
	useStyles,
	VisuallyHidden,
} from "@mantine/core";
import { IconMaximize, IconMinus, IconPlus } from "@tabler/icons-react";
import {
	BaseEdge,
	type Edge,
	type EdgeProps,
	Handle,
	MarkerType,
	type Node,
	type NodeProps,
	Panel,
	Position,
	ReactFlow,
	useNodesStore,
	useReactFlow,
} from "@xyflow/react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { humanize } from "../../core/filters";
import { useStatusColor } from "../../hooks/useStatusColor";
import classes from "./StepGraph.module.css";

export type StepGraphNodeType = "step" | "start" | "condition" | "wait" | "end";

export interface StepGraphNode {
	id: string;
	label: ReactNode;
	/** What the step is, which draws it: a start has a double border, a condition is a diamond, a wait a hexagon and an end is rounded @default "step" */
	type?: StepGraphNodeType;
	/** Colours the step through `statusNamespace`. Without it, the step is neutral, as one not reached yet. */
	status?: string | number;
}

export interface StepGraphEdge {
	from: string;
	to: string;
	/** Text only, so the layout can leave room for it */
	label?: string;
	/** `false` draws it dashed, as a path not taken */
	traversed?: boolean;
	color?: MantineColor;
}

export type StepGraphStylesNames = "root" | "flow" | "node" | "shape" | "controls";

export interface StepGraphProps extends BoxProps, StylesApiProps<StepGraphFactory>, ElementProps<"div", "children"> {
	nodes: StepGraphNode[];
	edges: StepGraphEdge[];
	/** Group of statuses in `BlocksProvider`'s `statuses` that colours each step by its `status` */
	statusNamespace?: string;
	/** Which way the steps flow @default "down" */
	direction?: "down" | "right";
	/** A step's size in pixels @default { width: 180, height: 56 } */
	nodeSize?: { width: number; height: number };
	/** Makes each step a button */
	onNodeClick?: (node: StepGraphNode) => void;
	/** Buttons to zoom and to fit the graph in view, with dragging to pan and pinching to zoom. Without them the graph stays still and shows whole. @default true */
	withControls?: boolean;
	/** @default "Zoom in" */
	zoomInLabel?: string;
	/** @default "Zoom out" */
	zoomOutLabel?: string;
	/** @default "Fit in view" */
	fitLabel?: string;
}

export type StepGraphFactory = Factory<{
	props: StepGraphProps;
	ref: HTMLDivElement;
	stylesNames: StepGraphStylesNames;
}>;

const defaultProps = {
	direction: "down",
	// eslint-disable-next-line blocks/no-local-design -- React Flow lays its nodes out in pixels
	nodeSize: { width: 180, height: 56 },
	// eslint-disable-next-line blocks/no-local-design -- React Flow draws in a box of a set height
	h: 420,
	withControls: true,
	zoomInLabel: "Zoom in",
	zoomOutLabel: "Zoom out",
	fitLabel: "Fit in view",
} satisfies Partial<StepGraphProps>;

interface Point {
	x: number;
	y: number;
}

function outline(type: StepGraphNodeType, width: number, height: number) {
	if (type === "condition") {
		return `${width / 2},1 ${width - 1},${height / 2} ${width / 2},${height - 1} 1,${height / 2}`;
	}

	const inset = Math.min(height / 2, width / 4);

	return `${inset},1 ${width - inset},1 ${width - 1},${height / 2} ${width - inset},${height - 1} ${inset},${height - 1} 1,${height / 2}`;
}

const middle = (first: Point, second: Point) => ({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });

function curve([start, ...rest]: Point[]) {
	const end = rest.at(-1);

	if (!start || !end) {
		return "";
	}

	const bends = rest
		.slice(0, -1)
		.map((point, index) => {
			const next = middle(point, rest[index + 1] ?? point);

			return `Q ${point.x} ${point.y} ${next.x} ${next.y}`;
		})
		.join(" ");

	return `M ${start.x} ${start.y} ${bends} L ${end.x} ${end.y}`;
}

function onDiamond(center: Point, toward: Point | undefined, size: Point) {
	const x = (toward?.x ?? center.x) - center.x;
	const y = (toward?.y ?? center.y) - center.y;
	const reach = Math.abs(x) / (size.x / 2) + Math.abs(y) / (size.y / 2);

	return reach === 0 ? center : { x: center.x + x / reach, y: center.y + y / reach };
}

function arrange(nodes: StepGraphNode[], edges: StepGraphEdge[], direction: "down" | "right", size: Point) {
	const graph = new Graph({ multigraph: true });

	graph.setGraph({ rankdir: direction === "down" ? "TB" : "LR", nodesep: 32, ranksep: 48 });

	for (const { id } of nodes) {
		graph.setNode(id, { width: size.x, height: size.y });
	}

	const known = edges.filter(({ from, to }) => graph.hasNode(from) && graph.hasNode(to));

	known.forEach(({ from, to, label }, index) => {
		graph.setEdge(
			from,
			to,
			{ width: label ? label.length * 6.5 + 8 : 0, height: label ? 18 : 0, labelpos: "c" },
			`${index}`,
		);
	});

	layout(graph);

	const diamonds = new Set(nodes.filter(({ type }) => type === "condition").map(({ id }) => id));

	return {
		positions: new Map(nodes.map(({ id }) => [id, graph.node(id) as Point])),
		routes: known.map((edge, index) => {
			const { points, x, y } = graph.edge({ v: edge.from, w: edge.to, name: `${index}` }) as {
				points: Point[];
				x: number;
				y: number;
			};

			const ends = points.slice(1, -1);
			const start = diamonds.has(edge.from)
				? onDiamond(graph.node(edge.from), ends[0] ?? points.at(-1), size)
				: points[0];
			const end = diamonds.has(edge.to)
				? onDiamond(graph.node(edge.to), ends.at(-1) ?? points[0], size)
				: points.at(-1);

			return { edge, path: curve([start, ...ends, end].filter((point) => point !== undefined)), at: { x, y } };
		}),
	};
}

type RouteData = { path: string; at: Point };

function Route({
	data,
	label,
	labelStyle,
	labelBgStyle,
	labelBgPadding,
	markerEnd,
	style,
}: EdgeProps<Edge<RouteData>>) {
	if (!data) {
		return null;
	}

	return (
		<BaseEdge
			path={data.path}
			labelX={data.at.x}
			labelY={data.at.y}
			label={label}
			labelStyle={labelStyle}
			labelBgStyle={labelBgStyle}
			labelBgPadding={labelBgPadding}
			markerEnd={markerEnd}
			style={style}
		/>
	);
}

type StepData = {
	node: StepGraphNode;
	color: string | undefined;
	direction: "down" | "right";
	width: number;
	height: number;
	shapeProps: Record<string, unknown>;
	labelProps: { className?: string };
	onClick: (() => void) | undefined;
};

const hidden = { opacity: 0, pointerEvents: "none" } as const;
const lineHeight = 18;

/** How many lines of a label its shape holds: a diamond narrows away from its middle */
const lines = (type: StepGraphNodeType, height: number) =>
	Math.max(1, type === "condition" ? Math.floor(height / 2 / lineHeight) : Math.round((height - 20) / lineHeight));

function Step({ data }: NodeProps<Node<StepData>>) {
	const { node, color, direction, width, height, shapeProps, labelProps, onClick } = data;
	const { type = "step" } = node;
	const [text, setText] = useState<HTMLSpanElement | null>(null);
	const [clamped, setClamped] = useState(false);

	const status = node.status !== undefined && <VisuallyHidden>, {humanize(String(node.status))}</VisuallyHidden>;
	const frame = { position: "absolute", inset: 0, overflow: "visible", "--step-color": color } as CSSProperties;

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new label is measured again
	useEffect(() => {
		if (!text) {
			return;
		}

		const observer = new ResizeObserver(() => setClamped(text.scrollHeight > text.clientHeight));

		observer.observe(text);

		return () => observer.disconnect();
	}, [text, node.label]);

	const label = (
		<>
			<span ref={setText} className={classes.text} style={{ WebkitLineClamp: lines(type, height) }}>
				{node.label}
			</span>
			{status}
		</>
	);

	return (
		<>
			<Handle type="target" position={direction === "down" ? Position.Top : Position.Left} style={hidden} />

			<svg width={width} height={height} style={frame} aria-hidden>
				{type === "condition" || type === "wait" ? (
					<polygon points={outline(type, width, height)} {...shapeProps} />
				) : (
					<>
						<rect
							x={1}
							y={1}
							width={width - 2}
							height={height - 2}
							rx={type === "end" ? height / 2 : 6}
							{...shapeProps}
						/>
						{type === "start" && <rect x={5} y={5} width={width - 10} height={height - 10} rx={3} {...shapeProps} />}
					</>
				)}
			</svg>

			<Tooltip label={node.label} disabled={!clamped} multiline withArrow>
				{onClick ? (
					<UnstyledButton
						data-type={type}
						onClick={onClick}
						{...labelProps}
						className={`${labelProps.className} nodrag nopan`}
					>
						{label}
					</UnstyledButton>
				) : (
					<div data-type={type} {...labelProps}>
						{label}
					</div>
				)}
			</Tooltip>

			<Handle type="source" position={direction === "down" ? Position.Bottom : Position.Right} style={hidden} />
		</>
	);
}

const nodeTypes = { step: Step };
const edgeTypes = { route: Route };
const fitOptions = { padding: 0.08, maxZoom: 1 };
const readableZoom = 0.6;
const edgeSpace = 16;

function OpenAtStart({ direction, whole }: { direction: "down" | "right"; whole: boolean }) {
	const marker = useRef<HTMLSpanElement>(null);

	const { getNodes, getNodesBounds, setViewport, viewportInitialized } = useReactFlow();
	const nodeCount = useNodesStore((state) => state.nodes.length);

	useEffect(() => {
		const pane = marker.current?.closest(".react-flow");

		if (!viewportInitialized || nodeCount === 0 || !pane) {
			return;
		}

		const { clientWidth: width, clientHeight: height } = pane;
		const nodes = getNodes();
		const bounds = getNodesBounds(nodes);
		const down = direction === "down";
		const first = getNodesBounds(
			nodes.filter(({ position }) => (down ? position.y === bounds.y : position.x === bounds.x)),
		);
		const fit = Math.min(width / bounds.width, height / bounds.height) * (1 - 2 * fitOptions.padding);
		const zoom = Math.min(fitOptions.maxZoom, whole ? fit : Math.max(readableZoom, fit));
		const center = (size: number, start: number, length: number) => (size - length * zoom) / 2 - start * zoom;
		// Too big to show whole, it opens on its first steps
		const along = (
			size: number,
			start: number,
			length: number,
			leads: boolean,
			firstStart: number,
			firstLength: number,
		) => {
			if (length * zoom <= size) {
				return center(size, start, length);
			}

			return leads ? edgeSpace - start * zoom : center(size, firstStart, firstLength);
		};

		void setViewport({
			x: along(width, bounds.x, bounds.width, !down, first.x, first.width),
			y: along(height, bounds.y, bounds.height, down, first.y, first.height),
			zoom,
		});
	}, [viewportInitialized, nodeCount, direction, whole, getNodes, getNodesBounds, setViewport]);

	return <span ref={marker} hidden />;
}

function ZoomControls({ labels, ...others }: { labels: { in: string; out: string; fit: string } }) {
	const { zoomIn, zoomOut, fitView } = useReactFlow();

	return (
		<Panel position="top-right">
			<ActionIcon.Group {...others}>
				<ActionIcon variant="default" aria-label={labels.out} onClick={() => void zoomOut()}>
					<IconMinus size="1em" aria-hidden />
				</ActionIcon>
				<ActionIcon variant="default" aria-label={labels.in} onClick={() => void zoomIn()}>
					<IconPlus size="1em" aria-hidden />
				</ActionIcon>
				<ActionIcon variant="default" aria-label={labels.fit} onClick={() => void fitView(fitOptions)}>
					<IconMaximize size="1em" aria-hidden />
				</ActionIcon>
			</ActionIcon.Group>
		</Panel>
	);
}

export const StepGraph = factory<StepGraphFactory>((_props) => {
	"use memo";

	const props = useProps("StepGraph", defaultProps, _props);
	const {
		nodes,
		edges,
		statusNamespace,
		direction,
		nodeSize,
		onNodeClick,
		withControls,
		zoomInLabel,
		zoomOutLabel,
		fitLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<StepGraphFactory>({
		name: "StepGraph",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const theme = useMantineTheme();
	const statusColor = useStatusColor(statusNamespace);

	const colourOf = (status: StepGraphNode["status"]) => {
		const colour = status === undefined ? undefined : statusColor(status);

		return colour && getThemeColor(colour, theme);
	};

	const { width, height } = nodeSize;
	const graph = arrange(nodes, edges, direction, { x: width, y: height });

	const flowNodes: Node<StepData>[] = nodes.flatMap((node) => {
		const position = graph.positions.get(node.id);

		if (!position) {
			return [];
		}

		return {
			id: node.id,
			type: "step",
			position: { x: position.x - width / 2, y: position.y - height / 2 },
			width,
			height,
			data: {
				node,
				color: colourOf(node.status),
				direction,
				width,
				height,
				shapeProps: getStyles("shape"),
				labelProps: getStyles("node"),
				onClick: onNodeClick && (() => onNodeClick(node)),
			},
		};
	});

	const flowEdges: Edge<RouteData>[] = graph.routes.map(({ edge, path, at }, index) => {
		const stroke = edge.color ? getThemeColor(edge.color, theme) : "var(--mantine-color-dimmed)";
		const skipped = edge.traversed === false;

		return {
			id: `${index}`,
			source: edge.from,
			target: edge.to,
			type: "route",
			data: { path, at },
			label: edge.label,
			labelStyle: { fill: "var(--mantine-color-dimmed)", fontSize: 12 },
			labelBgStyle: { fill: "var(--mantine-color-body)" },
			labelBgPadding: [4, 2],
			markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
			style: { stroke, strokeWidth: 1.5, strokeDasharray: skipped ? "4 4" : undefined, opacity: skipped ? 0.6 : 1 },
		};
	});

	return (
		<Box {...getStyles("root")} {...others}>
			<ReactFlow
				nodes={flowNodes}
				edges={flowEdges}
				nodeTypes={nodeTypes}
				edgeTypes={edgeTypes}
				minZoom={0.2}
				maxZoom={2}
				nodesDraggable={false}
				nodesConnectable={false}
				nodesFocusable={false}
				edgesFocusable={false}
				elementsSelectable={false}
				panOnDrag={withControls}
				zoomOnPinch={withControls}
				zoomOnScroll={false}
				zoomOnDoubleClick={false}
				preventScrolling={false}
				{...getStyles("flow")}
			>
				<OpenAtStart direction={direction} whole={!withControls} />
				{withControls && (
					<ZoomControls labels={{ in: zoomInLabel, out: zoomOutLabel, fit: fitLabel }} {...getStyles("controls")} />
				)}
			</ReactFlow>
		</Box>
	);
});

StepGraph.classes = classes;
StepGraph.displayName = "mantine-blocks/StepGraph";
