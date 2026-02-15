"use client";

import React from "react";
import {
  Stack,
  Text,
  SegmentedControl,
  ColorInput,
  Group,
  Image,
} from "@mantine/core";
import { useViewer, EnvironmentPreset } from "@/context/ViewerContext";

interface PresetOption {
  value: EnvironmentPreset;
  label: string;
  emoji: string;
}

const PRESET_OPTIONS: PresetOption[] = [
  { value: "studio", label: "Studio", emoji: "💡" },
  { value: "forest", label: "Forest", emoji: "🌲" },
  { value: "city", label: "City", emoji: "🏙️" },
  { value: "sunset", label: "Sunset", emoji: "🌅" },
  { value: "night", label: "Night", emoji: "🌙" },
  { value: "none", label: "None", emoji: "⬛" },
];

export function EnvironmentSelector() {
  const {
    environmentPreset,
    setEnvironmentPreset,
    backgroundColor,
    setBackgroundColor,
  } = useViewer();

  return (
    <Stack gap="xs">
      <Text size="sm" fw={600} c="dimmed" tt="uppercase" lts={1}>
        Environment
      </Text>

      <SegmentedControl
        value={environmentPreset}
        onChange={(val) => setEnvironmentPreset(val as EnvironmentPreset)}
        data={PRESET_OPTIONS.map((opt) => ({
          value: opt.value,
          label: (
            <Group gap={4} wrap="nowrap">
              <span>{opt.emoji}</span>
              <Text size="xs">{opt.label}</Text>
            </Group>
          ),
        }))}
        size="xs"
        fullWidth
        orientation="vertical"
      />

      {environmentPreset === "none" && (
        <ColorInput
          label="Background Color"
          value={backgroundColor}
          onChange={setBackgroundColor}
          size="xs"
          format="hex"
          swatches={[
            "#1a1b1e",
            "#25262b",
            "#2c2e33",
            "#141517",
            "#0d1117",
            "#1e3a5f",
            "#2d1b69",
            "#1a3c34",
          ]}
        />
      )}
    </Stack>
  );
}
