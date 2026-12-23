import {
	ActionIcon,
	Avatar,
	type AvatarProps,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	FileButton,
	factory,
	type GetStylesApi,
	Group,
	ImageCropper,
	Menu,
	Modal,
	Slider,
	Stack,
	type StylesApiProps,
	Text,
	Tooltip,
	useImageCropper,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconPencil, IconTrash, IconUpload } from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useAsyncAction } from "../../shared/asyncAction";

export type PictureInputStylesNames = "root" | "avatar" | "control" | "error" | "cropper";

export interface PictureInputProps
	extends BoxProps,
		StylesApiProps<PictureInputFactory>,
		ElementProps<"div", "onChange"> {
	/** The current picture */
	src?: string | null;
	/** Gives the initials shown without a picture, and the picture's alt */
	name?: string;
	/** Adds a pen button on the avatar, which picks a file, or opens a menu to replace or remove the picture once there is one. Gets the file to upload, or `null` to remove the picture, and the button is pending while it runs. */
	onChange?: (file: File | null) => unknown;
	/** Opens the picked file in a cropper, which hands over a square picture @default true */
	withCrop?: boolean;
	/** Shape of the crop area and of the avatar @default "rect" */
	cropShape?: "rect" | "circle";
	/** Radius of the avatar, in place of the one its `cropShape` gives */
	radius?: AvatarProps["radius"];
	/** Size of the avatar @default "xl" */
	size?: AvatarProps["size"];
	/** File types the picker offers @default "image/png,image/jpeg,image/webp" */
	accept?: string;
	/** Largest file accepted, in bytes */
	maxFileSize?: number;
	disabled?: boolean;
	/** Names the pen button without a picture, and the menu's first item @default "Upload a picture" */
	uploadLabel?: string;
	/** Names the pen button once there is a picture @default "Change the picture" */
	editLabel?: string;
	/** @default "Remove" */
	removeLabel?: string;
	/** Title of the cropper's dialog @default "Crop the picture" */
	cropTitle?: ReactNode;
	/** Accessible name of the cropper's zoom slider @default "Zoom" */
	zoomLabel?: string;
	/** @default "Save" */
	saveLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Accessible name of the dialog's close button @default "Close" */
	closeLabel?: string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	/** Shown when the picked file is over `maxFileSize` @default "That picture is too large." */
	tooLargeMessage?: ReactNode;
}

export type PictureInputFactory = Factory<{
	props: PictureInputProps;
	ref: HTMLDivElement;
	stylesNames: PictureInputStylesNames;
}>;

const defaultProps = {
	withCrop: true,
	cropShape: "rect",
	size: "xl",
	accept: "image/png,image/jpeg,image/webp",
	uploadLabel: "Upload a picture",
	editLabel: "Change the picture",
	removeLabel: "Remove",
	cropTitle: "Crop the picture",
	zoomLabel: "Zoom",
	saveLabel: "Save",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
	tooLargeMessage: "That picture is too large.",
} satisfies Partial<PictureInputProps>;

const cropTypes = ["image/png", "image/jpeg", "image/webp"] as const;

interface Picked {
	file: File;
	url: string;
}

function croppedFile(blob: Blob, picked: File) {
	if (blob.type === picked.type) {
		return new File([blob], picked.name, { type: blob.type });
	}

	const extension = blob.type.replace("image/", "");

	return new File([blob], `${picked.name.replace(/\.[^.]+$/, "")}.${extension}`, { type: blob.type });
}

type PictureCropperProps = Required<Pick<PictureInputProps, "cropShape" | "zoomLabel" | "saveLabel" | "cancelLabel">> &
	Pick<PictureInputProps, "cropTitle"> & {
		picked: Picked;
		pending: boolean;
		failure: ReactNode;
		onSave: (crop: () => Promise<File>) => void;
		onCancel: () => void;
		getStyles: GetStylesApi<PictureInputFactory>;
	};

function PictureCropper({
	picked,
	cropShape,
	cropTitle,
	zoomLabel,
	saveLabel,
	cancelLabel,
	pending,
	failure,
	onSave,
	onCancel,
	getStyles,
}: PictureCropperProps) {
	const cropper = useImageCropper({ aspectRatio: 1 });

	const crop = async () => {
		const type = cropTypes.find((known) => known === picked.file.type) ?? "image/png";
		const blob = await cropper.getCroppedImage({ type });

		return croppedFile(blob as Blob, picked.file);
	};

	return (
		<Stack gap="md">
			<ImageCropper
				controller={cropper}
				src={picked.url}
				disabled={pending}
				styles={cropShape === "circle" ? { overlay: { borderRadius: "50%" } } : undefined}
				{...getStyles("cropper")}
			>
				<ImageCropper.Viewport aria-label={typeof cropTitle === "string" ? cropTitle : undefined}>
					<ImageCropper.Image />
				</ImageCropper.Viewport>
				<Slider
					value={cropper.zoom}
					min={cropper.minZoom}
					max={cropper.maxZoom}
					step={cropper.zoomStep}
					label={null}
					thumbLabel={zoomLabel}
					disabled={pending}
					onChange={cropper.setZoom}
				/>
			</ImageCropper>
			{failure && (
				<Text c="danger" role="alert" {...getStyles("error")}>
					{failure}
				</Text>
			)}
			<Group justify="flex-end" gap="sm">
				<Button disabled={pending} onClick={onCancel}>
					{cancelLabel}
				</Button>
				<Button variant="filled" loading={pending} onClick={() => onSave(crop)}>
					{saveLabel}
				</Button>
			</Group>
		</Stack>
	);
}

export const PictureInput = factory<PictureInputFactory>((_props) => {
	"use memo";

	const props = useProps("PictureInput", defaultProps, _props);
	const {
		src,
		name,
		onChange,
		withCrop,
		cropShape,
		radius,
		size,
		accept,
		maxFileSize,
		disabled,
		uploadLabel,
		editLabel,
		removeLabel,
		cropTitle,
		zoomLabel,
		saveLabel,
		cancelLabel,
		closeLabel,
		errorMessage,
		tooLargeMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<PictureInputFactory>({
		name: "PictureInput",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [picked, setPicked] = useState<Picked | null>(null);
	const [cropping, setCropping] = useState(false);
	const [tooLarge, setTooLarge] = useState(false);

	const resetPicker = useRef<() => void>(null);

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const url = picked?.url;

	useEffect(
		() => () => {
			if (url) {
				URL.revokeObjectURL(url);
			}
		},
		[url],
	);

	const avatar = (
		<Avatar
			src={src}
			name={name}
			alt={name}
			color="initials"
			size={size}
			radius={radius ?? (cropShape === "circle" ? undefined : "md")}
			{...getStyles("avatar")}
		/>
	);

	if (!onChange) {
		return (
			<Group gap="md" wrap="nowrap" {...getStyles("root")} {...others}>
				{avatar}
			</Group>
		);
	}

	const pick = (file: File | null) => {
		resetPicker.current?.();

		if (!file) {
			return;
		}

		const refused = maxFileSize !== undefined && file.size > maxFileSize;

		clearFailure();
		setTooLarge(refused);

		if (refused) {
			return;
		}

		if (!withCrop) {
			run(() => onChange(file));

			return;
		}

		setPicked({ file, url: URL.createObjectURL(file) });
		setCropping(true);
	};

	const save = (crop: () => Promise<File>) =>
		run(async () => {
			await onChange(await crop());
			setCropping(false);
		});

	const remove = () => {
		setTooLarge(false);
		run(() => onChange(null));
	};

	const close = () => {
		if (!pending) {
			setCropping(false);
		}
	};

	const error = tooLarge ? tooLargeMessage : failure;
	// Centres the pen on a round avatar's edge, where it meets the diagonal
	const corner =
		cropShape === "circle" && radius === undefined
			? "calc(14.6% - var(--ai-size) / 2)"
			: "calc(var(--mantine-spacing-xs) / -2)";

	return (
		<Group gap="md" wrap="nowrap" {...getStyles("root")} {...others}>
			<Box pos="relative" display="inline-flex">
				{avatar}
				<FileButton accept={accept} resetRef={resetPicker} disabled={disabled} onChange={pick}>
					{(picker) => {
						const control = (label: string, onClick?: () => void) => (
							<Tooltip label={label}>
								<ActionIcon
									variant="default"
									size="compact"
									radius="xl"
									pos="absolute"
									bottom={corner}
									right={corner}
									aria-label={label}
									loading={pending}
									disabled={disabled}
									{...(onClick && { onClick })}
									{...getStyles("control")}
								>
									<IconPencil aria-hidden />
								</ActionIcon>
							</Tooltip>
						);

						if (!src) {
							return control(uploadLabel, picker.onClick);
						}

						return (
							<Menu position="bottom-start">
								<Menu.Target>{control(editLabel)}</Menu.Target>
								<Menu.Dropdown>
									<Menu.Item leftSection={<IconUpload size="1em" aria-hidden />} onClick={picker.onClick}>
										{uploadLabel}
									</Menu.Item>
									<Menu.Item leftSection={<IconTrash size="1em" aria-hidden />} color="danger" onClick={remove}>
										{removeLabel}
									</Menu.Item>
								</Menu.Dropdown>
							</Menu>
						);
					}}
				</FileButton>
			</Box>

			{error && !cropping && (
				<Text c="danger" role="alert" {...getStyles("error")}>
					{error}
				</Text>
			)}

			<Modal
				opened={cropping}
				onClose={close}
				onExitTransitionEnd={() => {
					setPicked(null);
					clearFailure();
				}}
				centered
				size="sm"
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				closeButtonProps={{ "aria-label": closeLabel, disabled: pending }}
				title={cropTitle}
			>
				{picked && (
					<PictureCropper
						key={picked.url}
						picked={picked}
						cropShape={cropShape}
						cropTitle={cropTitle}
						zoomLabel={zoomLabel}
						saveLabel={saveLabel}
						cancelLabel={cancelLabel}
						pending={pending}
						failure={failure}
						onSave={save}
						onCancel={close}
						getStyles={getStyles}
					/>
				)}
			</Modal>
		</Group>
	);
});

PictureInput.displayName = "mantine-blocks/PictureInput";
