import {
	ActionIcon,
	Button,
	CloseButton,
	type Factory,
	factory,
	Loader,
	Modal,
	type ModalRootProps,
	Stack,
	Text,
	ThemeIcon,
	Tooltip,
	useProps,
} from "@mantine/core";
import { useHotkeys } from "@mantine/hooks";
import {
	IconChevronLeft,
	IconChevronRight,
	IconDownload,
	IconExternalLink,
	IconFile,
	IconFileTypePdf,
	IconMovie,
	IconMusic,
	IconPhoto,
} from "@tabler/icons-react";
import { useState } from "react";
import { formatFileSize } from "../../core/format";
import { defaultPositionLabel, formatPosition, type PositionLabel } from "../../shared/positionLabel";
import { useFormatSettings } from "../../theme/BlocksProvider";
import classes from "./FilePreview.module.css";

export interface PreviewedFile {
	name: string;
	/** Where the file loads from, such as a signed URL */
	url: string;
	/** Its MIME type. Without it, the name's extension tells the kinds apart. */
	type?: string;
	/** In bytes, shown under the name */
	size?: number;
}

export interface FilePreviewProps extends Omit<ModalRootProps, "children" | "opened"> {
	/** The file to show. Without one, the modal is closed. */
	file: PreviewedFile | null | undefined;
	/** Shows an arrow to the file before, also reached with the left arrow key */
	onPrevious?: () => void;
	/** Shows an arrow to the file after, also reached with the right arrow key */
	onNext?: () => void;
	/** Where the file sits among its siblings, from 0, shown under the name */
	position?: { index: number; total: number };
	/** @default (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` */
	positionLabel?: PositionLabel;
	/** @default "Download" */
	downloadLabel?: string;
	/** @default "Open in a new tab" */
	openLabel?: string;
	/** @default "Close" */
	closeLabel?: string;
	/** @default "Previous file" */
	previousLabel?: string;
	/** @default "Next file" */
	nextLabel?: string;
	/** Shown for a file that is not an image, a PDF, a video or a sound @default "This file has no preview" */
	unsupportedLabel?: string;
	/** Shown when the file doesn't load, such as from a link that expired @default "This file didn't load" */
	failedLabel?: string;
}

export type FilePreviewFactory = Factory<{
	props: FilePreviewProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	size: "min(72rem, 96vw)",
	padding: 0,
	downloadLabel: "Download",
	openLabel: "Open in a new tab",
	closeLabel: "Close",
	positionLabel: defaultPositionLabel,
	previousLabel: "Previous file",
	nextLabel: "Next file",
	unsupportedLabel: "This file has no preview",
	failedLabel: "This file didn't load",
} satisfies Partial<FilePreviewProps>;

const extensions = {
	image: /\.(png|jpe?g|gif|webp|avif|svg)$/i,
	pdf: /\.pdf$/i,
	video: /\.(mp4|webm|mov)$/i,
	audio: /\.(mp3|wav|ogg|m4a)$/i,
};

export function fileKind({ name, type }: Pick<PreviewedFile, "name" | "type">) {
	if (type === "application/pdf") return "pdf";
	if (type?.startsWith("image/")) return "image";
	if (type?.startsWith("video/")) return "video";
	if (type?.startsWith("audio/")) return "audio";
	if (type) return "other";

	return (["image", "pdf", "video", "audio"] as const).find((kind) => extensions[kind].test(name)) ?? "other";
}

export const fileIcons = {
	image: IconPhoto,
	pdf: IconFileTypePdf,
	video: IconMovie,
	audio: IconMusic,
	other: IconFile,
};

export const FilePreview = factory<FilePreviewFactory>((_props) => {
	"use memo";

	const {
		file,
		onPrevious,
		onNext,
		position,
		positionLabel,
		downloadLabel,
		openLabel,
		closeLabel,
		previousLabel,
		nextLabel,
		unsupportedLabel,
		failedLabel,
		...others
	} = useProps("FilePreview", defaultProps, _props);

	const [{ locale }] = useFormatSettings();

	useHotkeys([
		["ArrowLeft", () => file && onPrevious?.()],
		["ArrowRight", () => file && onNext?.()],
	]);

	const [status, setStatus] = useState<{ url: string; state: "loaded" | "failed" }>();
	const state = status && status.url === file?.url ? status.state : "loading";
	const settle = (next: "loaded" | "failed") => file && setStatus({ url: file.url, state: next });
	const media = { onLoad: () => settle("loaded"), onError: () => settle("failed") };
	const hidden = state === "loading" ? { display: "none" } : undefined;

	const kind = file ? (state === "failed" ? "other" : fileKind(file)) : "other";
	const Icon = fileIcons[kind];
	const details =
		file &&
		[
			file.size !== undefined && formatFileSize(file.size, locale),
			position && formatPosition(position, positionLabel, locale),
		].filter(Boolean);

	return (
		<Modal.Root opened={!!file} {...others}>
			<Modal.Overlay />
			<Modal.Content aria-label={file?.name}>
				{file && (
					<>
						<div className={classes.header}>
							<Icon size={20} color="var(--mantine-color-dimmed)" aria-hidden />

							<Stack gap={0} flex={1} miw={0}>
								<Text size="sm" fw={500} truncate>
									{file.name}
								</Text>
								{details && details.length > 0 && (
									<Text size="xs" c="dimmed">
										{details.map((detail, index) => (
											// biome-ignore lint/suspicious/noArrayIndexKey: a fixed list
											<span key={index}>
												{index > 0 && " · "}
												{detail}
											</span>
										))}
									</Text>
								)}
							</Stack>

							<Tooltip label={openLabel}>
								<ActionIcon
									component="a"
									href={file.url}
									target="_blank"
									rel="noreferrer"
									variant="subtle"
									color="gray"
									aria-label={openLabel}
								>
									<IconExternalLink size="1.1em" aria-hidden />
								</ActionIcon>
							</Tooltip>
							<Tooltip label={downloadLabel}>
								<ActionIcon
									component="a"
									href={file.url}
									download={file.name}
									variant="subtle"
									color="gray"
									aria-label={downloadLabel}
								>
									<IconDownload size="1.1em" aria-hidden />
								</ActionIcon>
							</Tooltip>
							<CloseButton aria-label={closeLabel} onClick={others.onClose} />
						</div>

						<div className={classes.stage}>
							{state === "loading" && (kind === "image" || kind === "pdf") && <Loader />}
							{kind === "image" && (
								<img
									key={file.url}
									src={file.url}
									alt={file.name}
									className={classes.image}
									style={hidden}
									{...media}
								/>
							)}
							{kind === "pdf" && (
								<iframe
									key={file.url}
									src={file.url}
									title={file.name}
									className={classes.frame}
									style={hidden}
									onLoad={media.onLoad}
								/>
							)}
							{kind === "video" && (
								// biome-ignore lint/a11y/useMediaCaption: the app's file, with no captions to offer
								<video key={file.url} src={file.url} controls className={classes.video} onError={media.onError} />
							)}
							{kind === "audio" && (
								// biome-ignore lint/a11y/useMediaCaption: the app's file, with no captions to offer
								<audio key={file.url} src={file.url} controls onError={media.onError} />
							)}
							{kind === "other" && (
								<Stack align="center" gap="sm">
									<ThemeIcon size={64} radius="md" variant="default">
										<IconFile size={32} stroke={1.5} aria-hidden />
									</ThemeIcon>
									<Text c="dimmed">{state === "failed" ? failedLabel : unsupportedLabel}</Text>
									{state !== "failed" && (
										<Button
											component="a"
											href={file.url}
											download={file.name}
											leftSection={<IconDownload size="1em" aria-hidden />}
										>
											{downloadLabel}
										</Button>
									)}
								</Stack>
							)}

							{onPrevious && (
								<ActionIcon
									variant="default"
									radius="xl"
									size="lg"
									aria-label={previousLabel}
									onClick={onPrevious}
									className={classes.step}
									data-side="previous"
								>
									<IconChevronLeft size="1.1em" aria-hidden />
								</ActionIcon>
							)}
							{onNext && (
								<ActionIcon
									variant="default"
									radius="xl"
									size="lg"
									aria-label={nextLabel}
									onClick={onNext}
									className={classes.step}
									data-side="next"
								>
									<IconChevronRight size="1.1em" aria-hidden />
								</ActionIcon>
							)}
						</div>
					</>
				)}
			</Modal.Content>
		</Modal.Root>
	);
});

FilePreview.displayName = "mantine-blocks/FilePreview";
