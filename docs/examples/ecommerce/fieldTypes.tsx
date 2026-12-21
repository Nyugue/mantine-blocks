import { Image, Rating, Stack } from "@mantine/core";
import {
	builtInFieldTypes,
	emptyValue,
	type FieldDisplayProps,
	type FieldTypeDefinition,
	type FieldTypeInputProps,
	NumberText,
} from "mantine-blocks";
import type { ComponentType } from "react";

const url = (value: unknown) => (typeof value === "string" ? value : "");

function ImageDisplay({ value }: FieldDisplayProps) {
	return url(value) ? <Image src={url(value)} alt="" radius="sm" maw={240} /> : emptyValue;
}

function ThumbnailDisplay({ value }: FieldDisplayProps) {
	return url(value) ? <Image src={url(value)} alt="" radius="sm" w={40} h={40} fit="cover" /> : emptyValue;
}

function ImageInput(props: FieldTypeInputProps) {
	const src = url(props.value);

	return (
		<Stack gap="xs">
			<UrlInput {...props} />
			{src && <Image src={src} alt="" radius="sm" maw={240} />}
		</Stack>
	);
}

function RatingDisplay({ value }: FieldDisplayProps) {
	return typeof value === "number" ? (
		<Rating value={value} readOnly getSymbolLabel={(rating) => `${rating} out of 5`} />
	) : (
		emptyValue
	);
}

function DimensionDisplay({ value }: FieldDisplayProps) {
	return <NumberText value={typeof value === "number" ? value : null} decimals={1} size="sm" />;
}

const number = builtInFieldTypes.number as FieldTypeDefinition;
const urlType = builtInFieldTypes.url as FieldTypeDefinition;
const UrlInput = urlType.input as ComponentType<FieldTypeInputProps>;

export const fieldTypes: Record<string, FieldTypeDefinition> = {
	image: { ...urlType, display: ImageDisplay, input: ImageInput },
	thumbnail: { ...urlType, display: ThumbnailDisplay },
	rating: { ...number, display: RatingDisplay, textAlign: "left" },
	dimension: { ...number, display: DimensionDisplay },
};
