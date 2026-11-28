import {
	ActionIcon,
	ColorSwatch,
	Group,
	HoverCard,
	Input,
	SegmentedControl,
	Select,
	type SelectProps,
	Stack,
} from "@mantine/core";
import { upperFirst } from "@mantine/hooks";
import { IconPalette } from "@tabler/icons-react";
import {
	CATPPUCCIN_HUES,
	DRACULA_HUES,
	GRUVBOX_HUES,
	NORD_HUES,
	SHADCN_HUES,
	type ThemeOptions,
	useBlocksTheme,
} from "mantine-blocks";

const palettes: Record<string, Record<string, string>> = {
	Shadcn: SHADCN_HUES,
	Catppuccin: CATPPUCCIN_HUES,
	Nord: NORD_HUES,
	Dracula: DRACULA_HUES,
	Gruvbox: GRUVBOX_HUES,
};

const preview = ["red", "orange", "green", "blue", "grape"];

type HueKey = "primaryColor" | "neutralColor" | "accentColor";

export function ThemeEditor() {
	const [theme, setTheme] = useBlocksTheme<Record<string, string>>();
	const hues: Record<string, string> = theme.hues ?? SHADCN_HUES;
	const palette = Object.keys(palettes).find((name) => palettes[name] === hues);

	const swatch = (hue: string | undefined) => <ColorSwatch color={(hue && hues[hue]) || ""} size={14} />;

	const hueSelect = (label: string, key: HueKey, fallback: string | undefined): SelectProps => ({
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
		<HoverCard width={260} position="bottom-end" shadow="md">
			<HoverCard.Target>
				<ActionIcon aria-label="Theme">
					<IconPalette size={18} />
				</ActionIcon>
			</HoverCard.Target>
			<HoverCard.Dropdown>
				<Stack gap="sm">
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
									{preview.map((hue) => (
										<ColorSwatch key={hue} color={palettes[option.value]?.[hue] ?? ""} size={12} />
									))}
								</Group>
							</Group>
						)}
						onChange={(value) =>
							setTheme((current) => {
								const next = palettes[value ?? ""] ?? SHADCN_HUES;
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
							onChange={(radius) => setTheme((current) => ({ ...current, cornerRadius: radius === "0" ? 0 : radius }))}
						/>
					</Input.Wrapper>
				</Stack>
			</HoverCard.Dropdown>
		</HoverCard>
	);
}
