import {
	ActionIcon,
	Anchor,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	getSpacing,
	Stack,
	type StackProps,
	type StylesApiProps,
	Text,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { IconDownload, IconTrash, IconUpload } from "@tabler/icons-react";
import { type ReactNode, useRef, useState } from "react";
import { type DateLike, formatFileSize } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { LoadMore } from "../../shared/LoadMore";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DateText } from "../DateText/DateText";
import { FilePreview, fileIcons, fileKind } from "../FilePreview/FilePreview";
import { TruncatedText } from "../TruncatedText/TruncatedText";
import classes from "./FileList.module.css";

export interface FileListItem {
	id: string | number;
	name: string;
	/** Where the file loads from. With it, the name opens a preview and the row has a download. */
	url?: string;
	/** Its MIME type. Without it, the name's extension tells images and PDFs apart. */
	type?: string;
	/** In bytes */
	size?: number;
	/** Such as when it was added */
	date?: DateLike;
	/** After the name, such as a `StatusBadge` */
	badge?: ReactNode;
	/** Before the download, such as an `ActionIcon` that sends the file for signature */
	actions?: ReactNode;
}

export type FileListStylesNames = "root" | "files" | "file" | "meta";

export interface FileListProps
	extends Omit<StackProps, "classNames" | "styles" | "vars" | "unstyled" | "attributes">,
		StylesApiProps<FileListFactory>,
		ElementProps<"div", "children"> {
	files: FileListItem[];
	/** Lets files be dropped anywhere on the list and shows a button that picks them, pending while this runs. Throw to show the error. */
	onUpload?: (files: File[]) => unknown;
	/** MIME types the list takes, such as "application/pdf,image/*" */
	accept?: string;
	/** Largest file the list takes, in bytes */
	maxSize?: number;
	/** Lets the list take several files at once @default true */
	multiple?: boolean;
	/** Shows a remove button on each file, pending while this runs */
	onRemove?: (file: FileListItem) => unknown;
	/** @default "Add files" */
	uploadLabel?: string;
	/** For files the list refused, by type or size @default (names) => `Can't add ${names}` */
	rejectLabel?: (names: string) => string;
	/** @default "No files yet" */
	emptyLabel?: string;
	/** @default "Download" */
	downloadLabel?: string;
	/** @default (name) => `Remove ${name}` */
	removeLabel?: (name: string) => string;
	/** Shows the next files of a long list, which also come as its end scrolls into view @default "Load more" */
	loadMoreLabel?: string;
	/** @default "Loading" */
	loadingLabel?: string;
	/** Shown when an upload or a removal throws something other than an `Error` @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type FileListFactory = Factory<{
	props: FileListProps;
	ref: HTMLDivElement;
	stylesNames: FileListStylesNames;
}>;

const defaultProps = {
	gap: "xs",
	multiple: true,
	uploadLabel: "Add files",
	rejectLabel: (names: string) => `Can't add ${names}`,
	emptyLabel: "No files yet",
	downloadLabel: "Download",
	removeLabel: (name: string) => `Remove ${name}`,
	loadMoreLabel: "Load more",
	loadingLabel: "Loading",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<FileListProps>;

const pageSize = 50;

/** Cut in the middle, so the end of the name, with its version and extension, stays */
function FileName({ name }: { name: string }) {
	return <TruncatedText value={name} mode="middle" head={1} tail={1} monospace={false} />;
}

export const FileList = factory<FileListFactory>((_props) => {
	"use memo";

	const props = useProps("FileList", defaultProps, _props);
	const {
		files,
		onUpload,
		accept,
		maxSize,
		multiple,
		onRemove,
		uploadLabel,
		rejectLabel,
		emptyLabel,
		downloadLabel,
		removeLabel,
		loadMoreLabel,
		loadingLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<FileListFactory>({
		name: "FileList",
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

	const [previewedId, setPreviewedId] = useState<FileListItem["id"] | null>(null);
	const [previewOpened, setPreviewOpened] = useState(false);
	const [removingId, setRemovingId] = useState<FileListItem["id"] | null>(null);
	const [rejected, setRejected] = useState<string[]>([]);
	const [limit, setLimit] = useState(pageSize);
	const [beforeUploads, setBeforeUploads] = useState<Set<FileListItem["id"]>>();

	const openRef = useRef<() => void>(null);

	const [{ locale }] = useFormatSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const uploading = pending && removingId === null;

	const shown = files.filter((file): file is FileListItem & { url: string } => file.url !== undefined);
	const previewedIndex = shown.findIndex(({ id }) => id === previewedId);
	const listed = files.filter((file, index) => index < limit || (beforeUploads && !beforeUploads.has(file.id)));

	const withSize = files.some(({ size }) => size !== undefined);
	const withDate = files.some(({ date }) => date !== undefined);
	const withActions = files.some(({ actions }) => actions !== undefined);
	const extras = [withSize, withDate, withActions, shown.length > 0, onRemove].filter(Boolean).length;

	const list = (
		<Stack {...(onUpload ? { gap: others.gap } : { ...getStyles("root"), ...others })}>
			{files.length === 0 && (
				<Text size="sm" c="dimmed">
					{emptyLabel}
				</Text>
			)}

			{files.length > 0 && (
				<div
					{...getStyles("files", {
						style: {
							rowGap: getSpacing(others.gap),
							gridTemplateColumns: `auto minmax(0, 1fr)${" auto".repeat(extras)}`,
						},
					})}
				>
					{listed.map((file) => {
						const Icon = fileIcons[fileKind(file)];

						return (
							<div key={file.id} {...getStyles("file")}>
								<Icon size={18} color="var(--mantine-color-dimmed)" aria-hidden />

								<Group gap="xs" miw={0} wrap="nowrap">
									{file.url === undefined ? (
										<FileName name={file.name} />
									) : (
										<Anchor
											component="button"
											type="button"
											size="sm"
											miw={0}
											ta="start"
											onClick={() => {
												setPreviewedId(file.id);
												setPreviewOpened(true);
											}}
										>
											<FileName name={file.name} />
										</Anchor>
									)}
									{file.badge}
								</Group>

								{(withSize || withDate) && (
									<div {...getStyles("meta")}>
										{withSize && (
											<Text size="xs" c="dimmed" ta="end" style={{ whiteSpace: "nowrap" }}>
												{file.size !== undefined && formatFileSize(file.size, locale)}
											</Text>
										)}

										{withDate && (
											<div>{file.date !== undefined && <DateText value={file.date} size="xs" c="dimmed" />}</div>
										)}
									</div>
								)}

								{withActions && (
									<Group gap={4} wrap="nowrap" justify="flex-end">
										{file.actions}
									</Group>
								)}

								{shown.length > 0 && (
									<div>
										{file.url !== undefined && (
											<Tooltip label={downloadLabel}>
												<ActionIcon
													component="a"
													href={file.url}
													download={file.name}
													target="_blank"
													rel="noreferrer"
													color="gray"
													aria-label={`${downloadLabel} ${file.name}`}
												>
													<IconDownload size="1em" aria-hidden />
												</ActionIcon>
											</Tooltip>
										)}
									</div>
								)}

								{onRemove && (
									<Tooltip label={removeLabel(file.name)}>
										<ActionIcon
											color="gray"
											aria-label={removeLabel(file.name)}
											loading={pending && removingId === file.id}
											disabled={pending}
											onClick={() => {
												setRemovingId(file.id);
												run(() => onRemove(file));
											}}
										>
											<IconTrash size="1em" aria-hidden />
										</ActionIcon>
									</Tooltip>
								)}
							</div>
						);
					})}
				</div>
			)}

			{files.length > listed.length && (
				<LoadMore
					hasMore
					itemCount={limit}
					onLoadMore={() => setLimit((current) => current + pageSize)}
					loadMoreLabel={loadMoreLabel}
					loadingLabel={loadingLabel}
					errorMessage={errorMessage}
				/>
			)}

			{failure && (
				<Text size="sm" c="danger" role="alert">
					{failure}
				</Text>
			)}

			{rejected.length > 0 && (
				<Text size="sm" c="danger" role="alert">
					{rejectLabel(rejected.join(", "))}
				</Text>
			)}

			{onUpload && (
				<Button
					w="fit-content"
					loading={uploading}
					disabled={pending}
					leftSection={<IconUpload size="1em" aria-hidden />}
					onClick={() => openRef.current?.()}
				>
					{uploadLabel}
				</Button>
			)}

			<FilePreview
				files={shown}
				opened={previewOpened}
				onClose={() => setPreviewOpened(false)}
				currentIndex={Math.max(previewedIndex, 0)}
				onIndexChange={(index) => setPreviewedId(shown[index]?.id ?? null)}
				downloadLabel={downloadLabel}
			/>
		</Stack>
	);

	if (!onUpload) {
		return list;
	}

	return (
		<Dropzone
			openRef={openRef}
			activateOnClick={false}
			multiple={multiple}
			accept={accept?.split(",").map((type) => type.trim())}
			maxSize={maxSize}
			disabled={pending}
			p="xs"
			unstyled
			{...getStyles("root", { className: classes.dropzone })}
			onDrop={(dropped) => {
				setRejected([]);
				setRemovingId(null);
				setBeforeUploads((current) => current ?? new Set(files.map(({ id }) => id)));
				run(() => onUpload(dropped));
			}}
			onReject={(refused) => setRejected(refused.map(({ file }) => file.name))}
			{...(others as object)}
		>
			{list}
		</Dropzone>
	);
});

FileList.classes = classes;
FileList.displayName = "mantine-blocks/FileList";
