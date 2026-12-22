import {
	Button,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	useProps,
	useResolvedStylesApi,
	useStyles,
} from "@mantine/core";
import {
	createCloseToolbarItem,
	createDownloadToolbarItem,
	createFullscreenToolbarItem,
	createThumbnailsToolbarItem,
	Lightbox,
	type LightboxLabels,
	type LightboxProps,
	type LightboxSlideData,
	type LightboxStylesNames,
	type ToolbarItems,
} from "@mantine/lightbox";
import { IconDownload, IconFile, IconFileTypePdf, IconMovie, IconMusic, IconPhoto } from "@tabler/icons-react";
import { formatFileSize } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";
import classes from "./FilePreview.module.css";

export interface PreviewedFile {
	name: string;
	/** Where the file loads from, such as a signed URL */
	url: string;
	/** Its MIME type. Without it, the name's extension tells the kinds apart. */
	type?: string;
	/** In bytes, shown under the file */
	size?: number;
}

export type FilePreviewStylesNames = LightboxStylesNames | "frame" | "file";

export interface FilePreviewProps
	extends Omit<LightboxProps, "slides" | "classNames" | "styles" | "vars" | "unstyled" | "attributes">,
		StylesApiProps<FilePreviewFactory> {
	/** Images and videos show as Lightbox shows them, PDFs in a frame, sounds with a player and other files with a download */
	files: PreviewedFile[];
	/** Lightbox's own texts, such as its close, previous and next buttons @default DEFAULT_LABELS */
	labels?: Partial<LightboxLabels>;
	/** @default "Open in a new tab" */
	openLabel?: string;
	/** Labels the toolbar's download and the button under a file with no preview @default "Download" */
	downloadLabel?: string;
	/** Shown for a file that is not an image, a PDF, a video or a sound @default "This file has no preview" */
	unsupportedLabel?: string;
}

export type FilePreviewFactory = Factory<{
	props: FilePreviewProps;
	ref: HTMLDivElement;
	stylesNames: FilePreviewStylesNames;
}>;

const defaultProps = {
	withZoom: true,
	openLabel: "Open in a new tab",
	downloadLabel: "Download",
	unsupportedLabel: "This file has no preview",
} satisfies Partial<FilePreviewProps>;

const extensions = {
	image: /\.(png|jpe?g|gif|webp|avif|svg)$/i,
	pdf: /\.pdf$/i,
	video: /\.(mp4|webm|mov)$/i,
	audio: /\.(mp3|wav|ogg|m4a)$/i,
};

export function fileKind({ name, type }: Pick<PreviewedFile, "name" | "type">) {
	if (type === "application/pdf") {
		return "pdf";
	}

	if (type?.startsWith("image/")) {
		return "image";
	}

	if (type?.startsWith("video/")) {
		return "video";
	}

	if (type?.startsWith("audio/")) {
		return "audio";
	}

	if (type) {
		return "other";
	}

	return (["image", "pdf", "video", "audio"] as const).find((kind) => extensions[kind].test(name)) ?? "other";
}

export const fileIcons = {
	image: IconPhoto,
	pdf: IconFileTypePdf,
	video: IconMovie,
	audio: IconMusic,
	other: IconFile,
};

function IconOpen() {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
			<path d="M5 5h6v2H7v10h10v-4h2v6H5zm8 0h6v6h-2V8.4l-6.3 6.3-1.4-1.4L15.6 7H13z" />
		</svg>
	);
}

function clickLink(url: string, attributes: { download?: string }) {
	const link = Object.assign(
		document.createElement("a"),
		{ href: url, target: "_blank", rel: "noreferrer" },
		attributes,
	);

	document.body.append(link);
	link.click();
	link.remove();
}

export const FilePreview = factory<FilePreviewFactory>((_props) => {
	"use memo";

	const props = useProps("FilePreview", defaultProps, _props);
	const {
		files,
		openLabel,
		downloadLabel,
		unsupportedLabel,
		labels,
		toolbarItems,
		withThumbnails,
		withFullscreen,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<FilePreviewFactory>({
		name: "FilePreview",
		classes,
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});
	const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<FilePreviewFactory>({
		classNames,
		styles,
		props,
	});

	const [{ locale }] = useFormatSettings();

	const slides = files.map((file): LightboxSlideData => {
		const kind = fileKind(file);
		const Icon = fileIcons[kind];
		const caption = file.size === undefined ? file.name : `${file.name} · ${formatFileSize(file.size, locale)}`;

		if (kind === "image") {
			return { src: file.url, alt: file.name, caption };
		}

		if (kind === "video") {
			return { type: "video", src: file.url, label: file.name, caption };
		}

		return {
			type: "custom",
			caption,
			renderThumb: () => <Icon stroke={1.5} aria-hidden />,
			render: ({ active }) =>
				kind === "pdf" ? (
					active && <iframe src={file.url} title={file.name} {...getStyles("frame")} />
				) : (
					<div {...getStyles("file")}>
						{/* eslint-disable-next-line blocks/no-local-design -- a file the viewer can't show stands for itself as its kind's icon, drawn large on the dark viewer */}
						<Icon size={48} stroke={1.5} aria-hidden />
						{kind === "audio" ? (
							active && (
								// biome-ignore lint/a11y/useMediaCaption: the app's file, with no captions to offer
								<audio src={file.url} controls aria-label={file.name} />
							)
						) : (
							<>
								<Text>{unsupportedLabel}</Text>
								<Button
									component="a"
									href={file.url}
									download={file.name}
									target="_blank"
									rel="noreferrer"
									variant="white"
									leftSection={<IconDownload size="1em" aria-hidden />}
								>
									{downloadLabel}
								</Button>
							</>
						)}
					</div>
				),
		};
	});

	const fileToolbar: ToolbarItems = (state) => {
		const file = files[state.currentIndex];

		return [
			...(withThumbnails
				? [createThumbnailsToolbarItem(state.toggleThumbnails, state.thumbnailsVisible, state.labels)]
				: []),
			...(withFullscreen
				? [createFullscreenToolbarItem(state.toggleFullscreen, state.isFullscreen, state.labels)]
				: []),
			...(file
				? [
						{ key: "open", icon: <IconOpen />, label: openLabel, onClick: () => clickLink(file.url, {}) },
						{
							...createDownloadToolbarItem(file.url, state.labels),
							label: downloadLabel,
							onClick: () => clickLink(file.url, { download: file.name }),
						},
					]
				: []),
			createCloseToolbarItem(state.close, state.labels),
		];
	};

	return (
		<Lightbox
			slides={slides}
			labels={labels}
			toolbarItems={toolbarItems ?? fileToolbar}
			withThumbnails={withThumbnails}
			withFullscreen={withFullscreen}
			classNames={{
				...resolvedClassNames,
				slideImage: [classes.slideImage, resolvedClassNames?.slideImage].filter(Boolean).join(" "),
			}}
			styles={resolvedStyles}
			unstyled={unstyled}
			attributes={attributes}
			{...others}
		/>
	);
});

FilePreview.classes = classes;
FilePreview.displayName = "mantine-blocks/FilePreview";
