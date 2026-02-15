"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import { TDSLoader } from "three/examples/jsm/loaders/TDSLoader.js";
import { ColladaLoader } from "three/examples/jsm/loaders/ColladaLoader.js";
import { useViewer } from "@/context/ViewerContext";
import { useModelInfo } from "@/hooks/useModelInfo";

type OnLoadedFn = (obj: THREE.Object3D) => void;
const OnLoadedContext = createContext<OnLoadedFn>(() => {});
function useOnLoaded() {
  return useContext(OnLoadedContext);
}

interface ModelLoaderProps {
  url: string;
  fileType: string;
}

function getExtension(fileType: string): string {
  return fileType.toLowerCase().replace(/^\./, "");
}

/* ---------- individual format sub-components ---------- */

function GltfModel({ url }: { url: string }) {
  const gltf = useLoader(GLTFLoader, url);
  const onLoaded = useOnLoaded();
  useEffect(() => {
    onLoaded(gltf.scene);
  }, [gltf, onLoaded]);
  return <primitive object={gltf.scene} />;
}

function FbxModel({ url }: { url: string }) {
  const fbx = useLoader(FBXLoader, url);
  const onLoaded = useOnLoaded();
  useEffect(() => {
    onLoaded(fbx);
  }, [fbx, onLoaded]);
  return <primitive object={fbx} />;
}

function ObjModel({ url }: { url: string }) {
  const obj = useLoader(OBJLoader, url);
  const onLoaded = useOnLoaded();
  useEffect(() => {
    onLoaded(obj);
  }, [obj, onLoaded]);
  return <primitive object={obj} />;
}

function StlModel({ url }: { url: string }) {
  const geometry = useLoader(STLLoader, url);
  const onLoaded = useOnLoaded();
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (meshRef.current) onLoaded(meshRef.current);
  }, [geometry, onLoaded]);

  return (
    <mesh ref={meshRef}>
      <primitive object={geometry} attach="geometry" />
      <meshStandardMaterial color="#8899aa" roughness={0.4} metalness={0.3} />
    </mesh>
  );
}

function PlyModel({ url }: { url: string }) {
  const geometry = useLoader(PLYLoader, url);
  const onLoaded = useOnLoaded();
  const hasColors = !!geometry.attributes.color;
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (meshRef.current) onLoaded(meshRef.current);
  }, [geometry, onLoaded]);

  return (
    <mesh ref={meshRef}>
      <primitive object={geometry} attach="geometry" />
      <meshStandardMaterial
        color={hasColors ? undefined : "#8899aa"}
        vertexColors={hasColors}
        roughness={0.4}
        metalness={0.3}
      />
    </mesh>
  );
}

function TdsModel({ url }: { url: string }) {
  const tds = useLoader(TDSLoader, url);
  const onLoaded = useOnLoaded();
  useEffect(() => {
    onLoaded(tds);
  }, [tds, onLoaded]);
  return <primitive object={tds} />;
}

function ColladaModel({ url }: { url: string }) {
  const collada = useLoader(ColladaLoader, url);
  const onLoaded = useOnLoaded();
  useEffect(() => {
    onLoaded(collada.scene);
  }, [collada, onLoaded]);
  return <primitive object={collada.scene} />;
}

/* ---------- wrapper that auto-centers + scales + wireframe ---------- */

function ModelWrapper({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const { wireframe, setModelInfo } = useViewer();
  const { computeModelInfo } = useModelInfo();
  const { camera, controls } = useThree();

  // Use a ref-forwarding pattern so the stable callback doesn't close over refs directly
  const implRef = useRef<OnLoadedFn>(() => {});
  useEffect(() => {
    implRef.current = () => {
      if (!groupRef.current) return;
      const group = groupRef.current;

      // Reset any previous transforms
      group.position.set(0, 0, 0);
      group.scale.set(1, 1, 1);

      // Force matrix update so bounding box is correct
      group.updateMatrixWorld(true);

      // Compute bounding box of the loaded object
      const box = new THREE.Box3().setFromObject(group);

      // Guard: if bounding box is empty, nothing to show
      if (box.isEmpty()) return;

      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      // Auto-scale so the model fits in a ~3 unit sphere
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = maxDim > 0 ? 3 / maxDim : 1;

      group.scale.setScalar(scale);

      // Position = -scale * center, so the model is centered at origin
      // (group.position is in parent space, not affected by group.scale)
      group.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      );

      // Position camera to see the model
      const dist = 5;
      camera.position.set(dist, dist * 0.7, dist);
      camera.lookAt(0, 0, 0);

      // Reset OrbitControls target to origin
      if (controls && "target" in controls) {
        const orbitControls = controls as THREE.EventDispatcher & {
          target: THREE.Vector3;
          update: () => void;
        };
        orbitControls.target.set(0, 0, 0);
        orbitControls.update();
      }

      // Compute and set model info
      const info = computeModelInfo(group);
      setModelInfo(info);
    };
  }, [camera, controls, computeModelInfo, setModelInfo]);

  const handleLoaded = useCallback<OnLoadedFn>(
    (...args) => implRef.current(...args),
    [],
  );

  // Apply wireframe toggle
  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];
        materials.forEach((mat) => {
          mat.wireframe = wireframe;
        });
      }
    });
  }, [wireframe]);

  return (
    <OnLoadedContext.Provider value={handleLoaded}>
      <group ref={groupRef}>{children}</group>
    </OnLoadedContext.Provider>
  );
}

/* ---------- main ModelLoader ---------- */

export function ModelLoader({ url, fileType }: ModelLoaderProps) {
  const ext = getExtension(fileType);

  let child: React.ReactNode;
  switch (ext) {
    case "gltf":
    case "glb":
      child = <GltfModel url={url} />;
      break;
    case "fbx":
      child = <FbxModel url={url} />;
      break;
    case "obj":
      child = <ObjModel url={url} />;
      break;
    case "stl":
      child = <StlModel url={url} />;
      break;
    case "ply":
      child = <PlyModel url={url} />;
      break;
    case "3ds":
      child = <TdsModel url={url} />;
      break;
    case "dae":
      child = <ColladaModel url={url} />;
      break;
    default:
      return null;
  }

  return <ModelWrapper>{child}</ModelWrapper>;
}
