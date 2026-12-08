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
	Text,
	Tooltip,
	useProps,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { IconDownload, IconTrash, IconUpload } from "@tabler/icons-react";
import { type ReactNode, useRef, useState } from "react";
import { type DateLike, formatFileSize } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DateText } from "../DateText/DateText";
import { FilePreview, fileIcons, fileKind } from "../FilePreview/FilePreview";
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

export interface FileListProps extends StackProps, ElementProps<"div", "children"> {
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
	/** Shown when an upload or a removal throws something other than an `Error` @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type FileListFactory = Factory<{
	props: FileListProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	gap: "xs",
	multiple: true,
	uploadLabel: "Add files",
	rejectLabel: (names: string) => `Can't add ${names}`,
	emptyLabel: "No files yet",
	downloadLabel: "Download",
	removeLabel: (name: string) => `Remove ${name}`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<FileListProps>;

export const FileList = factory<FileListFactory>((_props) => {
	"use memo";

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
		errorMessage,
		...others
	} = useProps("FileList", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const [previewedId, setPreviewedId] = useState<FileListItem["id"] | null>(null);
	const [removingId, setRemovingId] = useState<FileListItem["id"] | null>(null);
	const [rejected, setRejected] = useState<string[]>([]);
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const openRef = useRef<() => void>(null);
	const uploading = pending && removingId === null;

	const shown = files.filter(({ url }) => url !== undefined);
	const at = shown.findIndex(({ id }) => id === previewedId);
	const previewed = shown[at];
	const before = shown[at - 1];
	const after = at < 0 ? undefined : shown[at + 1];

	const withSize = files.some(({ size }) => size !== undefined);
	const withDate = files.some(({ date }) => date !== undefined);
	const withActions = files.some(({ actions }) => actions !== undefined);
	const extras = [withSize, withDate, withActions, shown.length > 0, onRemove].filter(Boolean).length;

	const list = (
		<Stack {...(onUpload ? { gap: others.gap } : others)}>
			{files.length === 0 && (
				<Text size="sm" c="dimmed">
					{emptyLabel}
				</Text>
			)}

			{files.length > 0 && (
				<div
					className={classes.files}
					style={{
						rowGap: getSpacing(others.gap),
						gridTemplateColumns: `auto minmax(0, 1fr)${" auto".repeat(extras)}`,
					}}
				>
					{files.map((file) => {
						const Icon = fileIcons[fileKind(file)];

						return (
							<div key={file.id} className={classes.file}>
								<Icon size={18} color="var(--mantine-color-dimmed)" aria-hidden />

								<Group gap="xs" miw={0} wrap="nowrap">
									{file.url === undefined ? (
										<Text size="sm" truncate>
											{file.name}
										</Text>
									) : (
										<Anchor component="button" type="button" size="sm" truncate onClick={() => setPreviewedId(file.id)}>
											{file.name}
										</Anchor>
									)}
									{file.badge}
								</Group>

								{(withSize || withDate) && (
									<div className={classes.meta}>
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
													variant="subtle"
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
											variant="subtle"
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
					variant="default"
					size="xs"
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
				file={previewed?.url === undefined ? null : { ...previewed, url: previewed.url }}
				onClose={() => setPreviewedId(null)}
				onPrevious={before && (() => setPreviewedId(before.id))}
				onNext={after && (() => setPreviewedId(after.id))}
				position={shown.length > 1 ? { index: at, total: shown.length } : undefined}
				downloadLabel={downloadLabel}
			/>
		</Stack>
	);

	if (!onUpload) return list;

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
			className={classes.dropzone}
			onDrop={(dropped) => {
				setRejected([]);
				setRemovingId(null);
				run(() => onUpload(dropped));
			}}
			onReject={(refused) => setRejected(refused.map(({ file }) => file.name))}
			{...(others as object)}
		>
			{list}
		</Dropzone>
	);
});

FileList.displayName = "mantine-blocks/FileList";
