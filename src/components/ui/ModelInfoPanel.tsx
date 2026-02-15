"use client";

import React from "react";
import { Stack, Text, Table, Badge, Group } from "@mantine/core";
import { useViewer } from "@/context/ViewerContext";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

export function ModelInfoPanel() {
  const { modelInfo, modelUrl, fileType } = useViewer();

  if (!modelUrl) {
    return (
      <Stack gap="xs">
        <Text size="sm" fw={600} c="dimmed" tt="uppercase" lts={1}>
          Model Info
        </Text>
        <Text size="sm" c="dimmed" fs="italic">
          No model loaded
        </Text>
      </Stack>
    );
  }

  return (
    <Stack gap="xs">
      <Text size="sm" fw={600} c="dimmed" tt="uppercase" lts={1}>
        Model Info
      </Text>

      {fileType && (
        <Badge variant="light" size="sm" radius="sm" mb={4}>
          {fileType.toUpperCase().replace(".", "")}
        </Badge>
      )}

      {modelInfo ? (
        <Table
          horizontalSpacing="xs"
          verticalSpacing={4}
          withRowBorders={false}
          fz="xs"
        >
          <Table.Tbody>
            <Table.Tr>
              <Table.Td c="dimmed" fw={500}>
                Vertices
              </Table.Td>
              <Table.Td ta="right">{formatNumber(modelInfo.vertices)}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td c="dimmed" fw={500}>
                Faces
              </Table.Td>
              <Table.Td ta="right">{formatNumber(modelInfo.faces)}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td c="dimmed" fw={500}>
                Materials
              </Table.Td>
              <Table.Td ta="right">{modelInfo.materials.length}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td c="dimmed" fw={500}>
                Textures
              </Table.Td>
              <Table.Td ta="right">{modelInfo.textures}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td c="dimmed" fw={500}>
                Bounding Box
              </Table.Td>
              <Table.Td ta="right">
                {modelInfo.boundingBox.width} × {modelInfo.boundingBox.height} ×{" "}
                {modelInfo.boundingBox.depth}
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      ) : (
        <Text size="xs" c="dimmed">
          Computing...
        </Text>
      )}

      {modelInfo && modelInfo.materials.length > 0 && (
        <Stack gap={4}>
          <Text size="xs" c="dimmed" fw={500}>
            Materials:
          </Text>
          <Group gap={4}>
            {modelInfo.materials.slice(0, 8).map((name, i) => (
              <Badge key={i} variant="dot" size="xs">
                {name}
              </Badge>
            ))}
            {modelInfo.materials.length > 8 && (
              <Text size="xs" c="dimmed">
                +{modelInfo.materials.length - 8} more
              </Text>
            )}
          </Group>
        </Stack>
      )}
    </Stack>
  );
}
