import {
	Alert,
	Badge,
	Box,
	type BoxProps,
	type ElementProps,
	EmptyState,
	type Factory,
	factory,
	Stack,
	type StylesApiProps,
	ThemeIcon,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	IconCircleCheck,
	IconCircleX,
	IconKey,
	IconShieldLock,
	IconUserShield,
	IconUsersGroup,
} from "@tabler/icons-react";
import { ListRow } from "mantine-blocks";
import type { ReactNode } from "react";
import { RowList } from "../../shared/RowList";

/** Where access comes from: a role the person has, a group they're in, a grant made to them directly, or a policy of the workspace */
export type AccessSourceKind = "role" | "group" | "grant" | "policy";

export type AccessSourceEffect = "allow" | "deny";

export interface AccessSource {
	kind: AccessSourceKind;
	/** The name of the role, group, grant or policy, such as "Admin" */
	label: string;
	effect: AccessSourceEffect;
	/** How it applies, such as "Through the Finance group" */
	description?: ReactNode;
}

export type AccessExplainerStylesNames = "root" | "verdict" | "list" | "source" | "effect" | "empty";

export interface AccessExplainerProps
	extends BoxProps,
		StylesApiProps<AccessExplainerFactory>,
		ElementProps<"div", "title"> {
	/** The verdict, as the server decided it from the sources */
	allowed: boolean;
	/** What allows or denies it, in the order to read them */
	sources: AccessSource[];
	/** Replaces the verdict's label, such as "Ines Moreau can't refund payments" */
	title?: ReactNode;
	/** Under the verdict, such as which source decided */
	description?: ReactNode;
	/** Frames the list @default true */
	withBorder?: boolean;
	/** @default "Allowed" */
	allowedLabel?: string;
	/** @default "Not allowed" */
	deniedLabel?: string;
	/** Under each source's name, by kind @default { role: "Role", group: "Group", grant: "Direct grant", policy: "Policy" } */
	kindLabels?: Record<AccessSourceKind, string>;
	/** Shown in each source's badge, by effect @default { allow: "Allows", deny: "Denies" } */
	effectLabels?: Record<AccessSourceEffect, string>;
	/** Shown while there's no source @default "No role, group, grant or policy gives this access" */
	emptyLabel?: ReactNode;
}

export type AccessExplainerFactory = Factory<{
	props: AccessExplainerProps;
	ref: HTMLDivElement;
	stylesNames: AccessExplainerStylesNames;
}>;

const defaultProps = {
	withBorder: true,
	allowedLabel: "Allowed",
	deniedLabel: "Not allowed",
	kindLabels: { role: "Role", group: "Group", grant: "Direct grant", policy: "Policy" },
	effectLabels: { allow: "Allows", deny: "Denies" },
	emptyLabel: "No role, group, grant or policy gives this access",
} satisfies Partial<AccessExplainerProps>;

const kindIcons = { role: IconUserShield, group: IconUsersGroup, grant: IconKey, policy: IconShieldLock };

const effectColors = { allow: "success", deny: "danger" };

export const AccessExplainer = factory<AccessExplainerFactory>((_props) => {
	"use memo";

	const props = useProps("AccessExplainer", defaultProps, _props);
	const {
		allowed,
		sources,
		title,
		description,
		withBorder,
		allowedLabel,
		deniedLabel,
		kindLabels,
		effectLabels,
		emptyLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<AccessExplainerFactory>({
		name: "AccessExplainer",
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

	const VerdictIcon = allowed ? IconCircleCheck : IconCircleX;

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<Alert
					color={allowed ? "success" : "danger"}
					variant="light"
					icon={<VerdictIcon aria-hidden />}
					title={title ?? (allowed ? allowedLabel : deniedLabel)}
					{...getStyles("verdict")}
				>
					{description}
				</Alert>

				<RowList
					withBorder={withBorder}
					empty={sources.length === 0 && <EmptyState size="sm" description={emptyLabel} {...getStyles("empty")} />}
					{...getStyles("list")}
				>
					{sources.map((source) => {
						const KindIcon = kindIcons[source.kind];

						return (
							<ListRow
								key={`${source.kind}:${source.label}`}
								role="listitem"
								px="md"
								py="sm"
								label={source.label}
								description={
									<>
										{kindLabels[source.kind]}
										{source.description && <> · {source.description}</>}
									</>
								}
								leftSection={
									<ThemeIcon variant="light" color="neutral" size="lg" radius="md">
										<KindIcon size="1.25em" aria-hidden />
									</ThemeIcon>
								}
								rightSection={
									<Badge variant="light" color={effectColors[source.effect]} {...getStyles("effect")}>
										{effectLabels[source.effect]}
									</Badge>
								}
								{...getStyles("source")}
							/>
						);
					})}
				</RowList>
			</Stack>
		</Box>
	);
});

AccessExplainer.displayName = "mantine-saas-kit/AccessExplainer";
