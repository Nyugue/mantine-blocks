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
} from "@mantine/core";
import { upperFirst } from "@mantine/hooks";
import { IconPalette } from "@tabler/icons-react";
import {
	CATPPUCCIN_HUES,
	DRACULA_HUES,
	GRUVBOX_HUES,
	MANTINE_HUES,
	NORD_HUES,
	SHADCN_HUES,
	type ThemeOptions,
	useBlocksTheme,
	useFormatSettings,
} from "mantine-blocks";
import { locales } from "./demoCode";

const palettes: Record<string, Record<string, string>> = {
	Mantine: MANTINE_HUES,
	Shadcn: SHADCN_HUES,
	Catppuccin: CATPPUCCIN_HUES,
	Nord: NORD_HUES,
	Dracula: DRACULA_HUES,
	Gruvbox: GRUVBOX_HUES,
};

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

export function ThemeEditor() {
	const [theme, setTheme] = useBlocksTheme<Record<string, string>>();

	const hues: Record<string, string> = theme.hues ?? MANTINE_HUES;
	const palette = Object.keys(palettes).find((name) => palettes[name] === hues);

	const swatch = (hue: string | undefined) => <ColorSwatch color={(hue && hues[hue]) || ""} size={14} />;

	const hueSelect = (
		label: string,
		key: "primaryColor" | "neutralColor" | "accentColor",
		fallback: string | undefined,
	): SelectProps => ({
		label,
		data: Object.keys(hues).map((value) => ({ value, label: upperFirst(value) })),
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
						<Select
							label="Palette"
							data={Object.keys(palettes)}
							value={palette ?? null}
							allowDeselect={false}
							comboboxProps={{ withinPortal: false }}
							renderOption={({ option }) => (
								<Group justify="space-between" wrap="nowrap" w="100%">
									{option.value}
									<Group gap={2} wrap="nowrap">
										{["red", "orange", "green", "blue", "grape"].map((hue) => (
											<ColorSwatch key={hue} color={palettes[option.value]?.[hue] ?? ""} size={12} />
										))}
									</Group>
								</Group>
							)}
							onChange={(value) =>
								setTheme((current) => {
									const next = palettes[value ?? ""] ?? MANTINE_HUES;
									const keep = (hue: string | undefined) => (hue && hue in next ? hue : undefined);

									return {
										...current,
										hues: next,
										primaryColor: keep(current.primaryColor),
										neutralColor: keep(current.neutralColor),
										accentColor: keep(current.accentColor),
									};
								})
							}
						/>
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
