"use client";

import React, { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Stats,
  GizmoHelper,
  GizmoViewport,
} from "@react-three/drei";
import { useViewer } from "@/context/ViewerContext";
import { ModelLoader } from "./ModelLoader";
import { SceneLighting } from "./SceneLighting";
import { SceneHelpers } from "./SceneHelpers";
import { EnvironmentMap } from "./EnvironmentMap";
import styles from "./SceneCanvas.module.css";

export function SceneCanvas() {
  const { modelUrl, fileType, showStats, autoRotate } = useViewer();
  const controlsRef = useRef(null);

  return (
    <div className={styles.canvasWrapper}>
      <Canvas
        camera={{ position: [3, 3, 3], fov: 50, near: 0.01, far: 1000 }}
        shadows
        gl={{ antialias: true, toneMapping: 3 }}
        className={styles.canvas}
      >
        <SceneLighting />
        <EnvironmentMap />
        <SceneHelpers />

        <Suspense fallback={null}>
          {modelUrl && fileType && (
            <ModelLoader url={modelUrl} fileType={fileType} />
          )}
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          autoRotate={autoRotate}
          autoRotateSpeed={1.5}
          minDistance={0.1}
          maxDistance={100}
        />

        <GizmoHelper alignment="bottom-right" margin={[70, 70]}>
          <GizmoViewport
            axisColors={["#f55", "#5f5", "#55f"]}
            labelColor="white"
          />
        </GizmoHelper>

        {showStats && <Stats />}
      </Canvas>
    </div>
  );
}
