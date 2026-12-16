import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { PictureInput, type PictureInputProps } from "../PictureInput";

const code = `
import { PictureInput } from "mantine-blocks";
import { useState } from "react";

function Demo() {
  const [src, setSrc] = useState<string | null>(null);

  return (
    <PictureInput
      src={src}
      name="Ada Moreau"{{props}}
      onChange={(file) => setSrc(file ? URL.createObjectURL(file) : null)}
    />
  );
}
`;

function Demo(props: Partial<PictureInputProps>) {
	const [src, setSrc] = useState<string | null>(null);

	return (
		<PictureInput
			src={src}
			name="Ada Moreau"
			{...props}
			onChange={(file) => {
				if (src) {
					URL.revokeObjectURL(src);
				}

				setSrc(file ? URL.createObjectURL(file) : null);
			}}
		/>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "cropShape", type: "segmented", initialValue: "circle", libraryValue: "rect", data: ["rect", "circle"] },
		{ prop: "withCrop", type: "boolean", initialValue: true, libraryValue: true },
		{ prop: "disabled", type: "boolean", initialValue: false, libraryValue: false },
	],
};
