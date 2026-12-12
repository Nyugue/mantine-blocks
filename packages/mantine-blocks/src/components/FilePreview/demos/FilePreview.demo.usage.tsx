import { Button, Group } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { FilePreview, type PreviewedFile } from "../FilePreview";

const code = `
import { Button, Group } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { FilePreview, type PreviewedFile } from "mantine-blocks";
import { useState } from "react";

const files: PreviewedFile[] = [
  { name: "signature.svg", url: "/files/signature.svg", size: 412 },
  { name: "export.csv", url: "/files/export.csv", size: 27 },
];

function Demo() {
  const [opened, { open, close }] = useDisclosure();
  const [index, setIndex] = useState(0);

  return (
    <>
      <Group>
        {files.map((file, fileIndex) => (
          <Button
            key={file.name}
            variant="default"
            onClick={() => {
              setIndex(fileIndex);
              open();
            }}
          >
            {file.name}
          </Button>
        ))}
      </Group>
      <FilePreview files={files} opened={opened} onClose={close} currentIndex={index} onIndexChange={setIndex} />
    </>
  );
}
`;

const picture = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><rect width="320" height="120" fill="#f1f3f5"/><path d="M30 80 C60 20 90 100 120 60 S180 30 210 70 250 90 290 40" fill="none" stroke="#364fc7" stroke-width="4" stroke-linecap="round"/></svg>',
)}`;

const files: PreviewedFile[] = [
	{ name: "signature.svg", url: picture, size: 412 },
	{ name: "export.csv", url: `data:text/csv,${encodeURIComponent("customer,amount\nAcme,1200\n")}`, size: 27 },
];

function Demo() {
	const [opened, { open, close }] = useDisclosure();
	const [index, setIndex] = useState(0);

	return (
		<>
			<Group>
				{files.map((file, fileIndex) => (
					<Button
						key={file.name}
						variant="default"
						onClick={() => {
							setIndex(fileIndex);
							open();
						}}
					>
						{file.name}
					</Button>
				))}
			</Group>
			<FilePreview files={files} opened={opened} onClose={close} currentIndex={index} onIndexChange={setIndex} />
		</>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
