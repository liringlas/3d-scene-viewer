"use client";

import { useCallback } from "react";
import * as THREE from "three";
import { ModelInfo } from "@/context/ViewerContext";

export function useModelInfo() {
  const computeModelInfo = useCallback((object: THREE.Object3D): ModelInfo => {
    let vertices = 0;
    let faces = 0;
    let textures = 0;
    const materialNames = new Set<string>();
    const textureSet = new Set<string>();

    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const geometry = child.geometry;
        if (geometry.index) {
          faces += geometry.index.count / 3;
        } else if (geometry.attributes.position) {
          faces += geometry.attributes.position.count / 3;
        }
        if (geometry.attributes.position) {
          vertices += geometry.attributes.position.count;
        }

        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        for (const mat of materials) {
          if (mat.name) materialNames.add(mat.name);
          else materialNames.add(mat.type);

          // Count textures
          if (mat instanceof THREE.MeshStandardMaterial) {
            if (mat.map) textureSet.add(mat.map.uuid);
            if (mat.normalMap) textureSet.add(mat.normalMap.uuid);
            if (mat.roughnessMap) textureSet.add(mat.roughnessMap.uuid);
            if (mat.metalnessMap) textureSet.add(mat.metalnessMap.uuid);
            if (mat.aoMap) textureSet.add(mat.aoMap.uuid);
            if (mat.emissiveMap) textureSet.add(mat.emissiveMap.uuid);
          }
        }
      }
    });

    textures = textureSet.size;

    const box = new THREE.Box3().setFromObject(object);
    const size = new THREE.Vector3();
    box.getSize(size);

    return {
      vertices,
      faces: Math.round(faces),
      materials: Array.from(materialNames),
      textures,
      boundingBox: {
        width: parseFloat(size.x.toFixed(3)),
        height: parseFloat(size.y.toFixed(3)),
        depth: parseFloat(size.z.toFixed(3)),
      },
    };
  }, []);

  return { computeModelInfo };
}
