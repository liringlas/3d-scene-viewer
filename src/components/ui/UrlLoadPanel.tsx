"use client";

import React, { useState, useCallback } from "react";
import { TextInput, Button, Text, Stack, Group } from "@mantine/core";
import { IconLink, IconDownload, IconCube } from "@tabler/icons-react";
import { useViewer } from "@/context/ViewerContext";

const ACCEPTED_EXTENSIONS = [
  ".gltf",
  ".glb",
  ".fbx",
  ".obj",
  ".stl",
  ".ply",
  ".3ds",
  ".dae",
];

const DEMO_MODEL_URL = "/models/WaltHead.obj";
const DEMO_MODEL_EXT = ".obj";

function extractExtension(url: string): string | null {
  try {
    // Handle both absolute and relative URLs
    const pathname = url.startsWith("http")
      ? new URL(url).pathname
      : url.split("?")[0];
    const dotIndex = pathname.lastIndexOf(".");
    if (dotIndex >= 0) {
      const ext = pathname.slice(dotIndex).toLowerCase();
      if (ACCEPTED_EXTENSIONS.includes(ext)) return ext;
    }
  } catch {
    // Not a valid URL
  }
  return null;
}

export function UrlLoadPanel() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { setModelUrl, clearModel } = useViewer();

  const handleLoad = useCallback(() => {
    if (!url.trim()) {
      setError("Please enter a URL");
      return;
    }

    const ext = extractExtension(url.trim());
    if (!ext) {
      setError(
        "Could not detect a supported format. URL should end with: " +
          ACCEPTED_EXTENSIONS.join(", "),
      );
      return;
    }

    setError(null);
    clearModel();
    setModelUrl(url.trim(), ext);
  }, [url, setModelUrl, clearModel]);

  const handleLoadDemo = useCallback(() => {
    setError(null);
    clearModel();
    setModelUrl(DEMO_MODEL_URL, DEMO_MODEL_EXT);
  }, [setModelUrl, clearModel]);

  return (
    <Stack gap="xs">
      <Text size="sm" fw={600} c="dimmed" tt="uppercase" lts={1}>
        Load from URL
      </Text>
      <Group gap="xs" align="flex-start">
        <TextInput
          placeholder="https://example.com/model.glb"
          leftSection={<IconLink size={16} />}
          value={url}
          onChange={(e) => {
            setUrl(e.currentTarget.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleLoad();
          }}
          error={error}
          style={{ flex: 1 }}
          size="sm"
        />
        <Button
          size="sm"
          variant="light"
          leftSection={<IconDownload size={16} />}
          onClick={handleLoad}
        >
          Load
        </Button>
      </Group>
      <Button
        size="sm"
        variant="subtle"
        color="accent"
        leftSection={<IconCube size={16} />}
        onClick={handleLoadDemo}
        fullWidth
      >
        Load Demo Model
      </Button>
    </Stack>
  );
}
