"use client";

import React from "react";
import { Environment } from "@react-three/drei";
import { useViewer, EnvironmentPreset } from "@/context/ViewerContext";

const HDRI_MAP: Record<Exclude<EnvironmentPreset, "none">, string> = {
  studio: "/hdri/studio.hdr",
  forest: "/hdri/forest.hdr",
  city: "/hdri/city.hdr",
  sunset: "/hdri/sunset.hdr",
  night: "/hdri/night.hdr",
};

export function EnvironmentMap() {
  const { environmentPreset, backgroundColor } = useViewer();

  if (environmentPreset === "none") {
    return <color attach="background" args={[backgroundColor]} />;
  }

  const hdriPath = HDRI_MAP[environmentPreset];

  return <Environment files={hdriPath} background />;
}
