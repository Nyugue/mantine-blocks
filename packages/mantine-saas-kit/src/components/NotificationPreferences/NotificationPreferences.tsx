import {
	Box,
	type BoxProps,
	Center,
	Checkbox,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	Table,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { byGroup, Locked } from "mantine-blocks";
import { Fragment, type ReactNode } from "react";
import classes from "./NotificationPreferences.module.css";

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
	/** Heads the notifications' column @default "Notification" */
	typeLabel?: string;
	/** Accessible name of a checkbox @default (channel, type) => `${type}, ${channel}` */
	checkboxLabel?: (channel: string, type: string) => string;
}

export type NotificationPreferencesFactory = Factory<{
	props: NotificationPreferencesProps;
	ref: HTMLDivElement;
	stylesNames: NotificationPreferencesStylesNames;
}>;

const defaultProps = {
	typeLabel: "Notification",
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
		typeLabel,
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

	const has = (type: string, channel: string) => current[type]?.includes(channel) ?? false;

	const toggle = (type: string, channel: string) =>
		setCurrent({
			...current,
			[type]: has(type, channel)
				? (current[type] ?? []).filter((candidate) => candidate !== channel)
				: [...(current[type] ?? []), channel],
		});

	return (
		<Box {...getStyles("root")} {...others}>
			<Table.ScrollContainer minWidth={`${14 + channels.length * 6}rem`}>
				<Table {...getStyles("table")}>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>{typeLabel}</Table.Th>
							{channels.map((channel) => (
								<Table.Th key={channel.value} ta="center">
									{channel.label}
								</Table.Th>
							))}
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{byGroup(types).map(([group, items]) => (
							<Fragment key={group ?? ""}>
								{group && (
									<Table.Tr {...getStyles("group")}>
										<Table.Th colSpan={channels.length + 1} scope="colgroup">
											{group}
										</Table.Th>
									</Table.Tr>
								)}
								{items.map((type) => (
									<Table.Tr key={type.value}>
										<Table.Th scope="row" fw="normal" {...getStyles("label")}>
											{type.disabledReason ? <Locked label={type.label} reason={type.disabledReason} /> : type.label}
											{type.description && (
												<Text size="xs" c="dimmed" {...getStyles("description")}>
													{type.description}
												</Text>
											)}
										</Table.Th>
										{channels.map((channel) => (
											<Table.Td key={channel.value}>
												{(type.channels?.includes(channel.value) ?? true) && (
													<Center>
														<Checkbox
															aria-label={checkboxLabel(channel.label, type.label)}
															checked={has(type.value, channel.value)}
															disabled={readOnly || Boolean(type.disabledReason)}
															onChange={() => toggle(type.value, channel.value)}
														/>
													</Center>
												)}
											</Table.Td>
										))}
									</Table.Tr>
								))}
							</Fragment>
						))}
					</Table.Tbody>
				</Table>
			</Table.ScrollContainer>
		</Box>
	);
});

NotificationPreferences.classes = classes;
NotificationPreferences.displayName = "mantine-saas-kit/NotificationPreferences";
