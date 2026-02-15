"use client";

import React, { useCallback } from "react";
import { Text, Stack, Group, ThemeIcon, rem } from "@mantine/core";
import { Dropzone, FileWithPath } from "@mantine/dropzone";
import { IconUpload, IconFileImport, IconX } from "@tabler/icons-react";
import { useViewer } from "@/context/ViewerContext";
import styles from "./FileUploadPanel.module.css";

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

const MIME_MAP: Record<string, string[]> = {
  "model/gltf-binary": [".glb"],
  "model/gltf+json": [".gltf"],
  "application/octet-stream": ACCEPTED_EXTENSIONS,
};

function getFileExtension(file: FileWithPath): string {
  const name = file.name || file.path || "";
  const dotIndex = name.lastIndexOf(".");
  return dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : "";
}

export function FileUploadPanel() {
  const { setModelUrl, clearModel } = useViewer();

  const onDrop = useCallback(
    (files: FileWithPath[]) => {
      if (files.length === 0) return;
      const file = files[0];
      const ext = getFileExtension(file);

      if (!ACCEPTED_EXTENSIONS.includes(ext)) return;

      clearModel();
      const objectUrl = URL.createObjectURL(file);
      setModelUrl(objectUrl, ext);
    },
    [setModelUrl, clearModel],
  );

  return (
    <Stack gap="xs">
      <Text size="sm" fw={600} c="dimmed" tt="uppercase" lts={1}>
        Load from file
      </Text>
      <Dropzone
        onDrop={onDrop}
        accept={MIME_MAP}
        maxFiles={1}
        className={styles.dropzone}
      >
        <Group
          justify="center"
          gap="md"
          mih={100}
          style={{ pointerEvents: "none" }}
        >
          <Dropzone.Accept>
            <ThemeIcon size={44} variant="light" color="accent" radius="xl">
              <IconUpload style={{ width: rem(22), height: rem(22) }} />
            </ThemeIcon>
          </Dropzone.Accept>
          <Dropzone.Reject>
            <ThemeIcon size={44} variant="light" color="red" radius="xl">
              <IconX style={{ width: rem(22), height: rem(22) }} />
            </ThemeIcon>
          </Dropzone.Reject>
          <Dropzone.Idle>
            <ThemeIcon size={44} variant="light" color="gray" radius="xl">
              <IconFileImport style={{ width: rem(22), height: rem(22) }} />
            </ThemeIcon>
          </Dropzone.Idle>

          <div>
            <Text size="sm" inline>
              Drag a 3D file here or click to select
            </Text>
            <Text size="xs" c="dimmed" inline mt={4}>
              glTF, GLB, FBX, OBJ, STL, PLY, 3DS, DAE
            </Text>
          </div>
        </Group>
      </Dropzone>
    </Stack>
  );
}
