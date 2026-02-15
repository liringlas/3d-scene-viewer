"use client";

import React from "react";
import { Grid, Line } from "@react-three/drei";
import { useViewer } from "@/context/ViewerContext";

export function SceneHelpers() {
  const { showGrid, showAxes } = useViewer();

  return (
    <>
      {showGrid && (
        <Grid
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#404050"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#606070"
          fadeDistance={25}
          fadeStrength={1.5}
          followCamera={false}
          infiniteGrid
        />
      )}
      {showAxes && (
        <group>
          {/* X axis - red */}
          <Line
            points={[
              [0, 0, 0],
              [3, 0, 0],
            ]}
            color="#ff4444"
            lineWidth={2}
          />
          {/* Y axis - green */}
          <Line
            points={[
              [0, 0, 0],
              [0, 3, 0],
            ]}
            color="#44ff44"
            lineWidth={2}
          />
          {/* Z axis - blue */}
          <Line
            points={[
              [0, 0, 0],
              [0, 0, 3],
            ]}
            color="#4444ff"
            lineWidth={2}
          />
        </group>
      )}
    </>
  );
}
