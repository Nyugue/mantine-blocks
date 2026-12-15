import { Avatar, type AvatarProps, Button, FileButton, Group, Stack, Text } from "@mantine/core";
import { useAsyncAction } from "mantine-blocks";
import { type ReactNode, useRef } from "react";

type PartProps = { className?: string; style?: React.CSSProperties };

interface PictureFieldProps {
	src?: string | null;
	/** Gives the initials shown without a picture */
	name: string;
	radius?: AvatarProps["radius"];
	accept: string;
	/** Adds the buttons: gets the file to upload, or `null` to remove the picture */
	onChange?: (file: File | null) => unknown;
	uploadLabel: string;
	removeLabel: string;
	errorMessage: ReactNode;
	parts: Record<"root" | "avatar" | "actions" | "error", PartProps>;
}

/** A picture with buttons to upload and remove it, each pending while it runs */
export function PictureField({
	src,
	name,
	radius,
	accept,
	onChange,
	uploadLabel,
	removeLabel,
	errorMessage,
	parts,
}: PictureFieldProps) {
	const resetPicker = useRef<() => void>(null);

	const picture = useAsyncAction<"upload" | "remove">(errorMessage);
	const uploading = picture.pending && picture.key === "upload";
	const removing = picture.pending && picture.key === "remove";

	return (
		<Group gap="md" wrap="nowrap" {...parts.root}>
			<Avatar src={src} name={name} alt={name} color="initials" size="xl" radius={radius} {...parts.avatar} />

			{onChange && (
				<Stack gap="xs" align="flex-start">
					<Group gap="xs" {...parts.actions}>
						<FileButton
							accept={accept}
							resetRef={resetPicker}
							onChange={(file) => {
								resetPicker.current?.();

								if (file) {
									picture.run(() => onChange(file), "upload");
								}
							}}
						>
							{(button) => (
								<Button variant="default" loading={uploading} disabled={removing} {...button}>
									{uploadLabel}
								</Button>
							)}
						</FileButton>
						{src && (
							<Button
								variant="default"
								loading={removing}
								disabled={uploading}
								onClick={() => picture.run(() => onChange(null), "remove")}
							>
								{removeLabel}
							</Button>
						)}
					</Group>
					{picture.failure && (
						<Text size="sm" c="danger" role="alert" {...parts.error}>
							{picture.failure}
						</Text>
					)}
				</Stack>
			)}
		</Group>
	);
}
