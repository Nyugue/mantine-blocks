import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import type { ReactNode } from "react";
import { CheckMatrix, toggleIn } from "../../shared/CheckMatrix";
import classes from "../../shared/CheckMatrix.module.css";

export interface NotificationChannel {
	value: string;
	label: string;
}

export interface NotificationType {
	value: string;
	label: string;
	/** Heads the notifications that share it */
	group?: string;
	description?: ReactNode;
	/** The channels it can go to, the others showing no checkbox @default every channel */
	channels?: string[];
	/** Keeps its channels as they are, such as security alerts, and says why */
	disabledReason?: ReactNode;
}

/** The channels each notification goes to, by notification `value` */
export type NotificationPreferencesValue = Record<string, string[]>;

export type NotificationPreferencesStylesNames = "root" | "table" | "group" | "label" | "description";

export interface NotificationPreferencesProps
	extends BoxProps,
		StylesApiProps<NotificationPreferencesFactory>,
		ElementProps<"div", "onChange" | "defaultValue" | "value"> {
	/** The columns, such as email, in-app and push */
	channels: NotificationChannel[];
	/** The rows, grouped by `group` in the order the groups first appear */
	types: NotificationType[];
	value?: NotificationPreferencesValue;
	defaultValue?: NotificationPreferencesValue;
	onChange?: (value: NotificationPreferencesValue) => void;
	readOnly?: boolean;
	/** Frames the table @default true */
	withBorder?: boolean;
	/** Heads the notifications' column @default "Notification" */
	typeLabel?: string;
	/** Read in place of a channel a notification can't go to @default "Not available" */
	unavailableLabel?: string;
	/** Accessible name of a checkbox @default (channel, type) => `${type}, ${channel}` */
	checkboxLabel?: (channel: string, type: string) => string;
}

export type NotificationPreferencesFactory = Factory<{
	props: NotificationPreferencesProps;
	ref: HTMLDivElement;
	stylesNames: NotificationPreferencesStylesNames;
}>;

const defaultProps = {
	withBorder: true,
	typeLabel: "Notification",
	unavailableLabel: "Not available",
	checkboxLabel: (channel: string, type: string) => `${type}, ${channel}`,
} satisfies Partial<NotificationPreferencesProps>;

const noPreferences: NotificationPreferencesValue = {};

export const NotificationPreferences = factory<NotificationPreferencesFactory>((_props) => {
	"use memo";

	const props = useProps("NotificationPreferences", defaultProps, _props);
	const {
		channels,
		types,
		value,
		defaultValue,
		onChange,
		readOnly,
		withBorder,
		typeLabel,
		unavailableLabel,
		checkboxLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<NotificationPreferencesFactory>({
		name: "NotificationPreferences",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noPreferences, onChange });

	return (
		<Box mod={{ "with-border": withBorder }} {...getStyles("root")} {...others}>
			<CheckMatrix
				rows={types}
				columns={channels}
				rowsLabel={typeLabel}
				readOnly={readOnly}
				checked={(type, channel) => current[type.value]?.includes(channel.value) ?? false}
				onToggle={(type, channel) => setCurrent(toggleIn(current, type.value, channel.value))}
				shown={(type, channel) => type.channels?.includes(channel.value) ?? true}
				unavailableLabel={unavailableLabel}
				checkboxLabel={(type, channel) => checkboxLabel(channel.label, type.label)}
				getStyles={getStyles}
			/>
		</Box>
	);
});

NotificationPreferences.classes = classes;
NotificationPreferences.displayName = "mantine-saas-kit/NotificationPreferences";
