import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { useAsyncAction, useWithBorder } from "mantine-blocks";

import { type ReactNode, useOptimistic } from "react";
import { CheckMatrix, cellKey, toggleIn } from "../../shared/CheckMatrix";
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

export type NotificationPreferencesStylesNames = "root" | "table" | "group" | "label" | "description" | "error";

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
	/** Saves a change. It may be async: the checkbox shows its new value and stays pending, and goes back and shows the error if it throws. */
	onChange?: (value: NotificationPreferencesValue) => unknown;
	readOnly?: boolean;
	/** Frames the table @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** Heads the notifications' column @default "Notification" */
	typeLabel?: string;
	/** Labels the select that shows one channel at a time in a narrow container @default "Channel" */
	channelLabel?: string;
	/** Read in place of a channel a notification can't go to @default "Not available" */
	unavailableLabel?: string;
	/** Accessible name of a checkbox @default (channel, type) => `${type}, ${channel}` */
	checkboxLabel?: (channel: string, type: string) => string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type NotificationPreferencesFactory = Factory<{
	props: NotificationPreferencesProps;
	ref: HTMLDivElement;
	stylesNames: NotificationPreferencesStylesNames;
}>;

const defaultProps = {
	typeLabel: "Notification",
	channelLabel: "Channel",
	unavailableLabel: "Not available",
	checkboxLabel: (channel: string, type: string) => `${type}, ${channel}`,
	errorMessage: "That didn't work. Try again.",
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
		withBorder: withBorderProp,
		typeLabel,
		channelLabel,
		unavailableLabel,
		checkboxLabel,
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

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noPreferences });
	const [shown, setShown] = useOptimistic(current);

	const withBorder = useWithBorder(withBorderProp);
	const { pending, failure, key, run } = useAsyncAction<string>(errorMessage);

	const toggle = (type: string, channel: string) => {
		const next = toggleIn(shown, type, channel);

		run(
			async () => {
				setShown(next);
				await onChange?.(next);
				setCurrent(next);
			},
			cellKey(type, channel),
		);
	};

	return (
		<Box mod={{ "with-border": withBorder }} {...getStyles("root")} {...others}>
			<CheckMatrix
				rows={types}
				columns={channels}
				rowsLabel={typeLabel}
				columnLabel={channelLabel}
				readOnly={readOnly}
				saving={pending ? key : undefined}
				checked={(type, channel) => shown[type.value]?.includes(channel.value) ?? false}
				onToggle={(type, channel) => toggle(type.value, channel.value)}
				shown={(type, channel) => type.channels?.includes(channel.value) ?? true}
				unavailableLabel={unavailableLabel}
				checkboxLabel={(type, channel) => checkboxLabel(channel.label, type.label)}
				getStyles={getStyles}
			/>
			{failure && (
				<Text size="sm" c="danger" role="alert" p="xs" {...getStyles("error")}>
					{failure}
				</Text>
			)}
		</Box>
	);
});

NotificationPreferences.classes = classes;
NotificationPreferences.displayName = "mantine-saas-kit/NotificationPreferences";
