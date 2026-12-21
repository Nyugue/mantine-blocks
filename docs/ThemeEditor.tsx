import {
	ActionIcon,
	ColorSwatch,
	Group,
	HoverCard,
	Input,
	SegmentedControl,
	Select,
	type SelectProps,
	SimpleGrid,
	Stack,
	Text,
	useMantineTheme,
} from "@mantine/core";
import { upperFirst } from "@mantine/hooks";
import { IconPalette } from "@tabler/icons-react";
import { type ThemeOptions, useBlocksTheme, useFormatSettings } from "mantine-blocks";
import { locales } from "./demoCode";

function FormatsEditor() {
	const [formats, setFormats] = useFormatSettings();

	const set = (change: Partial<typeof formats>) => setFormats((current) => ({ ...current, ...change }));

	return (
		<Stack gap="sm">
			<Text fw={600} size="sm">
				Formats
			</Text>
			<Select
				comboboxProps={{ withinPortal: false }}
				label="Locale"
				data={locales}
				value={formats.locale ?? null}
				placeholder="Browser"
				clearable
				onChange={(locale) => set({ locale: locale ?? undefined })}
			/>
			<Select
				comboboxProps={{ withinPortal: false }}
				label="Time zone"
				data={[
					...new Set([formats.timeZone, "UTC", "Europe/Paris", "America/New_York", "Asia/Tokyo", "Australia/Sydney"]),
				]}
				value={formats.timeZone}
				allowDeselect={false}
				onChange={(timeZone) => timeZone && set({ timeZone })}
			/>
			<Select
				comboboxProps={{ withinPortal: false }}
				label="Currency"
				data={["USD", "EUR", "GBP", "JPY"]}
				value={formats.currency}
				allowDeselect={false}
				onChange={(currency) => currency && set({ currency })}
			/>
			<Input.Wrapper label="Dates">
				<SegmentedControl
					fullWidth
					size="xs"
					data={["long", "medium", "numeric", "iso"]}
					value={formats.dateFormat ?? "medium"}
					onChange={(dateFormat) => set({ dateFormat: dateFormat as typeof formats.dateFormat })}
				/>
			</Input.Wrapper>
			<Input.Wrapper label="Hours">
				<SegmentedControl
					fullWidth
					size="xs"
					data={[
						{ value: "auto", label: "Locale" },
						{ value: "h12", label: "12h" },
						{ value: "h23", label: "24h" },
					]}
					value={formats.hourCycle ?? "auto"}
					onChange={(cycle) => set({ hourCycle: cycle === "auto" ? undefined : (cycle as "h12" | "h23") })}
				/>
			</Input.Wrapper>
		</Stack>
	);
}

const themeColors = ["primary", "accent", "dark", "neutral", "info", "success", "warning", "danger"];

export function ThemeEditor() {
	const [theme, setTheme] = useBlocksTheme<Record<string, string>>();
	const { colors } = useMantineTheme();

	const hues = Object.keys(colors).filter((name) => !themeColors.includes(name));
	const swatch = (hue: string | undefined) => <ColorSwatch color={(hue && colors[hue]?.[7]) || ""} size={14} />;

	const hueSelect = (
		label: string,
		key: "primaryColor" | "neutralColor" | "accentColor",
		fallback: string | undefined,
	): SelectProps => ({
		label,
		data: hues.map((value) => ({ value, label: upperFirst(value) })),
		value: theme[key] ?? null,
		placeholder: fallback && upperFirst(fallback),
		leftSection: swatch(theme[key] ?? fallback),
		onChange: (value) => setTheme((current) => ({ ...current, [key]: value ?? undefined })),
		renderOption: ({ option }) => (
			<Group gap="xs">
				{swatch(option.value)}
				{option.label}
			</Group>
		),
		comboboxProps: { withinPortal: false },
		searchable: true,
	});

	return (
		<HoverCard width="min(540px, calc(100vw - 2rem))" position="bottom-end" shadow="md">
			<HoverCard.Target>
				<ActionIcon aria-label="Theme">
					<IconPalette size={18} />
				</ActionIcon>
			</HoverCard.Target>
			<HoverCard.Dropdown>
				<SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xl">
					<Stack gap="sm">
						<Text fw={600} size="sm">
							Theme
						</Text>
						<Select {...hueSelect("Primary", "primaryColor", "blue")} />
						<Select {...hueSelect("Neutral", "neutralColor", "gray")} />
						<Select {...hueSelect("Accent", "accentColor", theme.primaryColor ?? "blue")} clearable />
						<Input.Wrapper label="Density">
							<SegmentedControl
								fullWidth
								size="xs"
								data={["compact", "default", "comfortable"]}
								value={theme.density ?? "default"}
								onChange={(density) =>
									setTheme((current) => ({ ...current, density: density as ThemeOptions["density"] }))
								}
							/>
						</Input.Wrapper>
						<Input.Wrapper label="Corner radius">
							<SegmentedControl
								fullWidth
								size="xs"
								data={["0", "xs", "sm", "md", "lg", "xl"]}
								value={String(theme.cornerRadius ?? "md")}
								onChange={(radius) =>
									setTheme((current) => ({ ...current, cornerRadius: radius === "0" ? 0 : radius }))
								}
							/>
						</Input.Wrapper>
					</Stack>
					<FormatsEditor />
				</SimpleGrid>
			</HoverCard.Dropdown>
		</HoverCard>
	);
}
