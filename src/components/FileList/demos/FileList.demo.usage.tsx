import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { FileList, type FileListItem } from "../FileList";

const code = `
import { FileList, type FileListItem, StatusBadge } from "mantine-blocks";
import { useState } from "react";

function Demo() {
  const [files, setFiles] = useState<FileListItem[]>(contractFiles);

  return (
    <FileList
      files={files}
      accept="application/pdf,image/*"
      onUpload={async (picked) => {
        const added = await api.files.upload(picked);
        setFiles((current) => [...current, ...added]);
      }}
      onRemove={async (file) => {
        await api.files.remove(file.id);
        setFiles((current) => current.filter(({ id }) => id !== file.id));
      }}
    />
  );
}

const contractFiles: FileListItem[] = [
  {
    id: 1,
    name: "signature.svg",
    url: "/files/signature.svg",
    size: 412,
    date: "2026-11-28",
    badge: <StatusBadge namespace="invoice" value="paid" size="xs">Signed</StatusBadge>,
  },
  { id: 2, name: "terms.csv", url: "/files/terms.csv", size: 26, date: "2026-11-30" },
  { id: 3, name: "scan-pending.pdf", size: 1_240_000 },
];
`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const picture = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><rect width="320" height="120" fill="#f1f3f5"/><path d="M30 80 C60 20 90 100 120 60 S180 30 210 70 250 90 290 40" fill="none" stroke="#364fc7" stroke-width="4" stroke-linecap="round"/></svg>',
)}`;

const contractFiles: FileListItem[] = [
	{
		id: 1,
		name: "signature.svg",
		url: picture,
		size: 412,
		date: "2026-11-28",
		badge: (
			<StatusBadge namespace="invoice" value="paid" size="xs">
				Signed
			</StatusBadge>
		),
	},
	{
		id: 2,
		name: "terms.csv",
		url: `data:text/csv,${encodeURIComponent("term,value\nnotice,30 days\n")}`,
		size: 26,
		date: "2026-11-30",
	},
	{ id: 3, name: "scan-pending.pdf", size: 1_240_000 },
];

function Demo() {
	const [files, setFiles] = useState<FileListItem[]>(contractFiles);

	return (
		<FileList
			maw={480}
			files={files}
			accept="application/pdf,image/*"
			onUpload={async (picked) => {
				await wait(800);
				setFiles((current) => [
					...current,
					...picked.map((file) => ({
						id: `${file.name}-${file.lastModified}`,
						name: file.name,
						url: URL.createObjectURL(file),
						type: file.type,
						size: file.size,
						date: new Date(file.lastModified),
					})),
				]);
			}}
			onRemove={async (file) => {
				await wait(500);
				setFiles((current) => current.filter(({ id }) => id !== file.id));
			}}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
