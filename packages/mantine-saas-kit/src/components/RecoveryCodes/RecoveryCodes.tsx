import {
	Box,
	type BoxProps,
	Button,
	CopyButton,
	DownloadTrigger,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Paper,
	SimpleGrid,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconCheck, IconCopy, IconDownload, IconRefresh } from "@tabler/icons-react";
import { ConfirmAction } from "mantine-blocks";
import type { ReactNode } from "react";

export type RecoveryCodesStylesNames = "root" | "description" | "codes" | "code" | "actions";

export interface RecoveryCodesProps extends BoxProps, StylesApiProps<RecoveryCodesFactory>, ElementProps<"div"> {
	/** Each signs in once in place of the authenticator app */
	codes: string[];
	/** Name of the downloaded file @default "recovery-codes.txt" */
	fileName?: string;
	/** Adds a confirmed action that replaces the codes. It may be async: the confirmation stays open and shows the error if it throws. */
	onRegenerate?: () => unknown;
	/** @default "Each code signs you in once if you lose your authenticator app. Keep them somewhere safe, such as a password manager." */
	description?: ReactNode;
	/** @default "Copy all" */
	copyLabel?: string;
	/** @default "Copied" */
	copiedLabel?: string;
	/** @default "Download" */
	downloadLabel?: string;
	/** The button and the confirmation's title @default "Regenerate codes" */
	regenerateLabel?: string;
	/** @default "Your current codes stop working. Save the new ones before you leave this page." */
	regenerateConsequence?: ReactNode;
}

export type RecoveryCodesFactory = Factory<{
	props: RecoveryCodesProps;
	ref: HTMLDivElement;
	stylesNames: RecoveryCodesStylesNames;
}>;

const defaultProps = {
	fileName: "recovery-codes.txt",
	description:
		"Each code signs you in once if you lose your authenticator app. Keep them somewhere safe, such as a password manager.",
	copyLabel: "Copy all",
	copiedLabel: "Copied",
	downloadLabel: "Download",
	regenerateLabel: "Regenerate codes",
	regenerateConsequence: "Your current codes stop working. Save the new ones before you leave this page.",
} satisfies Partial<RecoveryCodesProps>;

export const RecoveryCodes = factory<RecoveryCodesFactory>((_props) => {
	"use memo";

	const props = useProps("RecoveryCodes", defaultProps, _props);
	const {
		codes,
		fileName,
		onRegenerate,
		description,
		copyLabel,
		copiedLabel,
		downloadLabel,
		regenerateLabel,
		regenerateConsequence,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<RecoveryCodesFactory>({
		name: "RecoveryCodes",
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

	const text = `${codes.join("\n")}\n`;

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				{description && (
					<Text size="sm" c="dimmed" {...getStyles("description")}>
						{description}
					</Text>
				)}

				<Paper withBorder p="md" {...getStyles("codes")}>
					<SimpleGrid
						component="ol"
						cols={2}
						spacing="xs"
						verticalSpacing="xs"
						m={0}
						p={0}
						style={{ listStyle: "none" }}
					>
						{codes.map((code) => (
							<Text component="li" key={code} ff="monospace" ta="center" {...getStyles("code")}>
								{code}
							</Text>
						))}
					</SimpleGrid>
				</Paper>

				<Group gap="sm" {...getStyles("actions")}>
					<CopyButton value={text}>
						{({ copied, copy }) => (
							<Button
								variant="default"
								leftSection={copied ? <IconCheck size="1em" aria-hidden /> : <IconCopy size="1em" aria-hidden />}
								onClick={copy}
							>
								{copied ? copiedLabel : copyLabel}
							</Button>
						)}
					</CopyButton>

					<DownloadTrigger data={text} mimeType="text/plain" fileName={fileName}>
						{({ download, loading }) => (
							<Button
								variant="default"
								leftSection={<IconDownload size="1em" aria-hidden />}
								loading={loading}
								onClick={download}
							>
								{downloadLabel}
							</Button>
						)}
					</DownloadTrigger>

					{onRegenerate && (
						<ConfirmAction
							label={regenerateLabel}
							consequence={regenerateConsequence}
							tone="warning"
							onConfirm={async () => {
								await onRegenerate();
							}}
						>
							<Button variant="default" leftSection={<IconRefresh size="1em" aria-hidden />}>
								{regenerateLabel}
							</Button>
						</ConfirmAction>
					)}
				</Group>
			</Stack>
		</Box>
	);
});

RecoveryCodes.displayName = "mantine-saas-kit/RecoveryCodes";
