"use client";

import React from "react";
import { Stack, Text, Switch, Group, Divider } from "@mantine/core";
import {
  IconGrid3x3,
  IconAxisY,
  IconTopologyComplex,
  IconChartDots,
  IconRotate360,
} from "@tabler/icons-react";
import { useViewer } from "@/context/ViewerContext";

export function SceneControlsPanel() {
  const {
    showGrid,
    setShowGrid,
    showAxes,
    setShowAxes,
    wireframe,
    setWireframe,
    showStats,
    setShowStats,
    autoRotate,
    setAutoRotate,
  } = useViewer();

  return (
    <Stack gap="xs">
      <Text size="sm" fw={600} c="dimmed" tt="uppercase" lts={1}>
        Scene Controls
      </Text>

      <Stack gap={8}>
        <Group justify="space-between">
          <Group gap="xs">
            <IconGrid3x3 size={16} opacity={0.7} />
            <Text size="sm">Grid</Text>
          </Group>
          <Switch
            checked={showGrid}
            onChange={(e) => setShowGrid(e.currentTarget.checked)}
            size="sm"
          />
        </Group>

        <Group justify="space-between">
          <Group gap="xs">
            <IconAxisY size={16} opacity={0.7} />
            <Text size="sm">Axes</Text>
          </Group>
          <Switch
            checked={showAxes}
            onChange={(e) => setShowAxes(e.currentTarget.checked)}
            size="sm"
          />
        </Group>

        <Group justify="space-between">
          <Group gap="xs">
            <IconTopologyComplex size={16} opacity={0.7} />
            <Text size="sm">Wireframe</Text>
          </Group>
          <Switch
            checked={wireframe}
            onChange={(e) => setWireframe(e.currentTarget.checked)}
            size="sm"
          />
        </Group>

        <Group justify="space-between">
          <Group gap="xs">
            <IconRotate360 size={16} opacity={0.7} />
            <Text size="sm">Auto Rotate</Text>
          </Group>
          <Switch
            checked={autoRotate}
            onChange={(e) => setAutoRotate(e.currentTarget.checked)}
            size="sm"
          />
        </Group>

        <Divider my={2} />

        <Group justify="space-between">
          <Group gap="xs">
            <IconChartDots size={16} opacity={0.7} />
            <Text size="sm">Stats</Text>
          </Group>
          <Switch
            checked={showStats}
            onChange={(e) => setShowStats(e.currentTarget.checked)}
            size="sm"
          />
        </Group>
      </Stack>
    </Stack>
  );
}
