"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export interface ModelInfo {
  vertices: number;
  faces: number;
  materials: string[];
  textures: number;
  boundingBox: {
    width: number;
    height: number;
    depth: number;
  };
}

export type EnvironmentPreset =
  | "studio"
  | "forest"
  | "city"
  | "sunset"
  | "night"
  | "none";

interface ViewerState {
  // Model
  modelUrl: string | null;
  fileType: string | null;
  modelInfo: ModelInfo | null;

  // Environment
  environmentPreset: EnvironmentPreset;
  backgroundColor: string;

  // Display toggles
  showGrid: boolean;
  showAxes: boolean;
  wireframe: boolean;
  showStats: boolean;
  autoRotate: boolean;

  // Actions
  setModelUrl: (url: string | null, fileType?: string | null) => void;
  setModelInfo: (info: ModelInfo | null) => void;
  setEnvironmentPreset: (preset: EnvironmentPreset) => void;
  setBackgroundColor: (color: string) => void;
  setShowGrid: (v: boolean) => void;
  setShowAxes: (v: boolean) => void;
  setWireframe: (v: boolean) => void;
  setShowStats: (v: boolean) => void;
  setAutoRotate: (v: boolean) => void;
  clearModel: () => void;
}

const ViewerContext = createContext<ViewerState | null>(null);

export function ViewerProvider({ children }: { children: React.ReactNode }) {
  const [modelUrl, setModelUrlState] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [environmentPreset, setEnvironmentPreset] =
    useState<EnvironmentPreset>("night");
  const [backgroundColor, setBackgroundColor] = useState("#1a1b1e");
  const [showGrid, setShowGrid] = useState(false);
  const [showAxes, setShowAxes] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  const setModelUrl = useCallback(
    (url: string | null, type?: string | null) => {
      setModelUrlState(url);
      setFileType(type ?? null);
      setModelInfo(null);
    },
    [],
  );

  const clearModel = useCallback(() => {
    if (modelUrl && modelUrl.startsWith("blob:")) {
      URL.revokeObjectURL(modelUrl);
    }
    setModelUrlState(null);
    setFileType(null);
    setModelInfo(null);
  }, [modelUrl]);

  return (
    <ViewerContext.Provider
      value={{
        modelUrl,
        fileType,
        modelInfo,
        environmentPreset,
        backgroundColor,
        showGrid,
        showAxes,
        wireframe,
        showStats,
        autoRotate,
        setModelUrl,
        setModelInfo,
        setEnvironmentPreset,
        setBackgroundColor,
        setShowGrid,
        setShowAxes,
        setWireframe,
        setShowStats,
        setAutoRotate,
        clearModel,
      }}
    >
      {children}
    </ViewerContext.Provider>
  );
}

export function useViewer(): ViewerState {
  const ctx = useContext(ViewerContext);
  if (!ctx) throw new Error("useViewer must be used within ViewerProvider");
  return ctx;
}
