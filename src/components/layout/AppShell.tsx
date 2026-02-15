"use client";

import React from "react";
import {
  AppShell as MantineAppShell,
  Group,
  Text,
  ActionIcon,
  Tooltip,
  useMantineColorScheme,
  Burger,
  Badge,
} from "@mantine/core";
import { useDisclosure, useFullscreen } from "@mantine/hooks";
import {
  IconSun,
  IconMoon,
  IconMaximize,
  IconMinimize,
  Icon3dCubeSphere,
  IconTrash,
  IconLayoutSidebar,
  IconLayoutSidebarRight,
} from "@tabler/icons-react";
import { FileUploadPanel } from "@/components/ui/FileUploadPanel";
import { UrlLoadPanel } from "@/components/ui/UrlLoadPanel";
import { EnvironmentSelector } from "@/components/ui/EnvironmentSelector";
import { SceneControlsPanel } from "@/components/ui/SceneControlsPanel";
import { ModelInfoPanel } from "@/components/ui/ModelInfoPanel";
import { SceneCanvas } from "@/components/viewer/SceneCanvas";
import { useViewer } from "@/context/ViewerContext";
import styles from "./AppShell.module.css";

export function AppShell() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const { toggle: toggleFullscreen, fullscreen } = useFullscreen();
  const [leftOpened, { toggle: toggleLeft }] = useDisclosure(true);
  const [rightOpened, { toggle: toggleRight }] = useDisclosure(true);
  const { modelUrl, clearModel } = useViewer();

  return (
    <MantineAppShell
      header={{ height: 56 }}
      navbar={{
        width: 300,
        breakpoint: "sm",
        collapsed: { desktop: !leftOpened, mobile: !leftOpened },
      }}
      aside={{
        width: 280,
        breakpoint: "sm",
        collapsed: { desktop: !rightOpened, mobile: !rightOpened },
      }}
      padding={0}
      className={styles.shell}
    >
      {/* ---- Header ---- */}
      <MantineAppShell.Header className={styles.header}>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger
              opened={leftOpened}
              onClick={toggleLeft}
              size="sm"
              hiddenFrom="sm"
            />
            <Tooltip label="Toggle left panel" position="bottom">
              <ActionIcon
                variant="subtle"
                onClick={toggleLeft}
                visibleFrom="sm"
              >
                <IconLayoutSidebar size={18} />
              </ActionIcon>
            </Tooltip>
            <Icon3dCubeSphere size={28} className={styles.logo} />
            <Text fw={700} size="lg" className={styles.title}>
              3D Scene Viewer
            </Text>
            <Badge
              variant="light"
              size="xs"
              radius="sm"
              color="accent"
              visibleFrom="sm"
            >
              BETA
            </Badge>
          </Group>

          <Group gap="xs">
            {modelUrl && (
              <Tooltip label="Clear model">
                <ActionIcon
                  variant="subtle"
                  color="red"
                  onClick={clearModel}
                  size="lg"
                >
                  <IconTrash size={18} />
                </ActionIcon>
              </Tooltip>
            )}

            <Tooltip
              label={
                colorScheme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              <ActionIcon
                variant="subtle"
                onClick={toggleColorScheme}
                size="lg"
              >
                {colorScheme === "dark" ? (
                  <IconSun size={18} />
                ) : (
                  <IconMoon size={18} />
                )}
              </ActionIcon>
            </Tooltip>

            <Tooltip label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
              <ActionIcon variant="subtle" onClick={toggleFullscreen} size="lg">
                {fullscreen ? (
                  <IconMinimize size={18} />
                ) : (
                  <IconMaximize size={18} />
                )}
              </ActionIcon>
            </Tooltip>

            <Tooltip label="Toggle right panel" position="bottom">
              <ActionIcon
                variant="subtle"
                onClick={toggleRight}
                visibleFrom="sm"
              >
                <IconLayoutSidebarRight size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </MantineAppShell.Header>

      {/* ---- Left Sidebar ---- */}
      <MantineAppShell.Navbar className={styles.sidebar} p="md">
        <MantineAppShell.Section grow className={styles.sidebarContent}>
          <div className={styles.sidebarScroll}>
            <FileUploadPanel />
            <div className={styles.divider} />
            <UrlLoadPanel />
            <div className={styles.divider} />
            <EnvironmentSelector />
          </div>
        </MantineAppShell.Section>
      </MantineAppShell.Navbar>

      {/* ---- Right Sidebar ---- */}
      <MantineAppShell.Aside className={styles.sidebar} p="md">
        <MantineAppShell.Section grow className={styles.sidebarContent}>
          <div className={styles.sidebarScroll}>
            <SceneControlsPanel />
            <div className={styles.divider} />
            <ModelInfoPanel />
          </div>
        </MantineAppShell.Section>
      </MantineAppShell.Aside>

      {/* ---- Main Canvas ---- */}
      <MantineAppShell.Main className={styles.main}>
        <div className={styles.canvasArea}>
          <SceneCanvas />
        </div>
      </MantineAppShell.Main>
    </MantineAppShell>
  );
}
