import {
	Alert,
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Loader,
	Select,
	Stack,
	type StylesApiProps,
	Switch,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { ListRow, useAsyncAction } from "mantine-blocks";
import { type ReactNode, useOptimistic } from "react";
import type { GeneralAccess } from "../ShareDialog/ShareDialog";

export interface ShareSettingsValue {
	/** Who can share a record: every member, or admins only */
	sharers: "members" | "admins";
	/** Whether a record can be opened by anyone with its link */
	publicLinks: boolean;
	/** Who can open a new record besides the people it's shared with. Turning `publicLinks` off moves it from "link" to "workspace". */
	defaultAccess: GeneralAccess;
}

export type ShareSettingsStylesNames = "root" | "sharers" | "publicLinks" | "defaultAccess" | "error";

export interface ShareSettingsProps
	extends BoxProps,
		StylesApiProps<ShareSettingsFactory>,
		ElementProps<"div", "onChange" | "defaultValue" | "value"> {
	value?: ShareSettingsValue;
	defaultValue?: ShareSettingsValue;
	/** Saves the settings after each change. It may be async: the field shows its new value and stays pending, and goes back and shows the error if it throws. */
	onChange?: (value: ShareSettingsValue) => unknown;
	readOnly?: boolean;
	/** @default "Who can share" */
	sharersLabel?: string;
	/** @default { members: "Every member", admins: "Admins only" } */
	sharersLabels?: Record<ShareSettingsValue["sharers"], string>;
	/** @default "Public links" */
	publicLinksLabel?: string;
	/** @default "Anyone on the internet with the link can open a record shared this way." */
	publicLinksDescription?: ReactNode;
	/** @default "Access to new records" */
	defaultAccessLabel?: string;
	/** @default "Who can open a new record until someone shares it further." */
	defaultAccessDescription?: ReactNode;
	/** @default { restricted: "Only people with access", workspace: "Anyone in the workspace", link: "Anyone with the link" } */
	defaultAccessLabels?: Record<GeneralAccess, string>;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ShareSettingsFactory = Factory<{
	props: ShareSettingsProps;
	ref: HTMLDivElement;
	stylesNames: ShareSettingsStylesNames;
}>;

const defaultProps = {
	sharersLabel: "Who can share",
	sharersLabels: { members: "Every member", admins: "Admins only" },
	publicLinksLabel: "Public links",
	publicLinksDescription: "Anyone on the internet with the link can open a record shared this way.",
	defaultAccessLabel: "Access to new records",
	defaultAccessDescription: "Who can open a new record until someone shares it further.",
	defaultAccessLabels: {
		restricted: "Only people with access",
		workspace: "Anyone in the workspace",
		link: "Anyone with the link",
	},
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ShareSettingsProps>;

const strictest: ShareSettingsValue = { sharers: "admins", publicLinks: false, defaultAccess: "restricted" };

const withPublicLinks = (settings: ShareSettingsValue, publicLinks: boolean): ShareSettingsValue => ({
	...settings,
	publicLinks,
	defaultAccess: !publicLinks && settings.defaultAccess === "link" ? "workspace" : settings.defaultAccess,
});

export const ShareSettings = factory<ShareSettingsFactory>((_props) => {
	"use memo";

	const props = useProps("ShareSettings", defaultProps, _props);
	const {
		value,
		defaultValue,
		onChange,
		readOnly,
		sharersLabel,
		sharersLabels,
		publicLinksLabel,
		publicLinksDescription,
		defaultAccessLabel,
		defaultAccessDescription,
		defaultAccessLabels,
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

	const getStyles = useStyles<ShareSettingsFactory>({
		name: "ShareSettings",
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

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: strictest });
	const [shown, setShown] = useOptimistic(current);

	const saving = useAsyncAction<keyof ShareSettingsValue>(errorMessage);

	const locked = readOnly || saving.pending;
	const accessChoices: GeneralAccess[] = shown.publicLinks
		? ["restricted", "workspace", "link"]
		: ["restricted", "workspace"];

	const save = (field: keyof ShareSettingsValue, next: ShareSettingsValue) => {
		saving.run(async () => {
			setShown(next);
			await onChange?.(next);
			setCurrent(next);
		}, field);
	};

	const pending = (field: keyof ShareSettingsValue) =>
		saving.pending && saving.key === field ? <Loader size="xs" /> : undefined;

	const failure = (field: keyof ShareSettingsValue) => saving.key === field && saving.failure;

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<Select
					label={sharersLabel}
					data={[
						{ value: "members" as const, label: sharersLabels.members },
						{ value: "admins" as const, label: sharersLabels.admins },
					]}
					value={shown.sharers}
					allowDeselect={false}
					readOnly={locked}
					rightSection={pending("sharers")}
					error={failure("sharers")}
					onChange={(sharers) => sharers && save("sharers", { ...shown, sharers })}
					{...getStyles("sharers")}
				/>

				<ListRow label={publicLinksLabel} description={publicLinksDescription} {...getStyles("publicLinks")}>
					<Switch
						checked={shown.publicLinks}
						readOnly={locked}
						onChange={(event) => save("publicLinks", withPublicLinks(shown, event.currentTarget.checked))}
					/>
				</ListRow>

				{failure("publicLinks") && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{failure("publicLinks")}
					</Alert>
				)}

				<Select
					label={defaultAccessLabel}
					description={defaultAccessDescription}
					data={accessChoices.map((access) => ({ value: access, label: defaultAccessLabels[access] }))}
					value={shown.defaultAccess}
					allowDeselect={false}
					readOnly={locked}
					rightSection={pending("defaultAccess")}
					error={failure("defaultAccess")}
					onChange={(defaultAccess) => defaultAccess && save("defaultAccess", { ...shown, defaultAccess })}
					{...getStyles("defaultAccess")}
				/>
			</Stack>
		</Box>
	);
});

ShareSettings.displayName = "mantine-saas-kit/ShareSettings";
