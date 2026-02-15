# React Three Fiber Architecture

How this project uses `@react-three/fiber`, `@react-three/drei`, and `three.js`.

## Package Roles

| Package              | Role                                                                                  | Used In                                   |
| -------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------- |
| `three`              | Core 3D engine — scene graph, geometries, materials, loaders, math                    | ModelLoader, SceneLighting, useModelInfo  |
| `@react-three/fiber` | React renderer for Three.js — `<Canvas>`, hooks (`useLoader`, `useThree`, `useFrame`) | SceneCanvas, ModelLoader                  |
| `@react-three/drei`  | Pre-built R3F components — OrbitControls, Environment, Grid, GizmoHelper, Stats       | SceneCanvas, SceneHelpers, EnvironmentMap |

## Scene Graph

Everything inside `<Canvas>` is a Three.js scene managed by R3F. Components return Three.js objects, not DOM elements.

```mermaid
graph TD
    subgraph DOM ["DOM (React DOM)"]
        DIV["div.canvasWrapper"]
    end

    subgraph R3F ["R3F Canvas (React Three Fiber renderer)"]
        Scene["THREE.Scene (implicit)"]
        Scene --> AL["ambientLight"]
        Scene --> DL1["directionalLight (main, shadows)"]
        Scene --> DL2["directionalLight (fill)"]
        Scene --> ENV["Environment (drei) → HDRI skybox"]
        Scene --> GRID["Grid (drei) → infinite ground grid"]
        Scene --> AXES["Line (drei) → X/Y/Z axis lines"]
        Scene --> SUS["Suspense boundary"]
        Scene --> OC["OrbitControls (drei) → camera interaction"]
        Scene --> GH["GizmoHelper (drei) → orientation widget"]
        Scene --> STATS["Stats (drei) → FPS counter"]
    end

    SUS --> GRP["THREE.Group (ModelWrapper)"]
    GRP --> PRIM["primitive → loaded THREE.Object3D"]

    DIV --> R3F

    style DOM fill:#1a1b2e,stroke:#555,color:#ccc
    style R3F fill:#0d1117,stroke:#444,color:#ccc
```

## Hooks & APIs Used

### From `@react-three/fiber`

```mermaid
graph LR
    subgraph fiber ["@react-three/fiber"]
        Canvas["<Canvas>"]
        useLoader["useLoader()"]
        useThree["useThree()"]
    end

    Canvas -->|"creates"| Renderer["WebGLRenderer"]
    Canvas -->|"creates"| SceneObj["THREE.Scene"]
    Canvas -->|"creates"| Camera["PerspectiveCamera"]

    useLoader -->|"async load via Suspense"| Loaders
    subgraph Loaders ["Three.js Loaders"]
        GLTFLoader
        FBXLoader
        OBJLoader
        STLLoader
        PLYLoader
        TDSLoader
        ColladaLoader
    end

    useThree -->|"returns"| camera["camera ref"]
    useThree -->|"returns"| controls["OrbitControls ref"]
```

**`<Canvas>`** — Entry point. Creates the WebGL renderer, scene, camera, and R3F fiber reconciler. Config:

```tsx
<Canvas
  camera={{ position: [3, 3, 3], fov: 50, near: 0.01, far: 1000 }}
  shadows
  gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
/>
```

**`useLoader(Loader, url)`** — Suspense-integrated loader. The component suspends until the asset is ready. No loading state management needed — React Suspense handles it.

**`useThree()`** — Access the R3F internal store: `camera`, `controls`, `gl`, `scene`, `size`. Used in `ModelWrapper` to reposition camera and reset OrbitControls target after loading.

### From `@react-three/drei`

| Component                       | Purpose                                                                                                      | Location       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------- |
| `OrbitControls`                 | Mouse/touch camera orbit, pan, zoom. `makeDefault` registers it in R3F store so `useThree().controls` works. | SceneCanvas    |
| `Environment`                   | Loads `.hdr` files as equirectangular skybox + IBL lighting                                                  | EnvironmentMap |
| `Grid`                          | Infinite ground plane with configurable cell/section lines and fade                                          | SceneHelpers   |
| `Line`                          | GPU-accelerated line rendering for axis indicators                                                           | SceneHelpers   |
| `GizmoHelper` + `GizmoViewport` | 3D orientation cube in corner showing X/Y/Z axes                                                             | SceneCanvas    |
| `Stats`                         | FPS/MS/MB performance overlay                                                                                | SceneCanvas    |

## Model Loading Flow

The loading pipeline bridges React state (ViewerContext) with the Three.js scene graph:

```mermaid
sequenceDiagram
    participant UI as React DOM<br/>(FileUploadPanel)
    participant CTX as ViewerContext
    participant R3F as R3F Reconciler
    participant SUS as Suspense
    participant UL as useLoader
    participant MW as ModelWrapper
    participant T3 as Three.js

    UI->>CTX: setModelUrl(url, ".obj")
    CTX->>R3F: re-render: modelUrl is truthy
    R3F->>SUS: mount <ModelLoader>
    SUS->>UL: useLoader(OBJLoader, url)
    UL->>T3: new OBJLoader().load(url)
    Note over SUS: Component is suspended<br/>while loading
    T3-->>UL: THREE.Group
    UL-->>SUS: Suspense resolves
    SUS->>R3F: render <primitive object={obj}>
    R3F->>T3: attach obj to parent THREE.Group
    Note over MW: useEffect fires → onLoaded()
    MW->>T3: Box3.setFromObject(group)
    MW->>T3: group.scale.setScalar(3/maxDim)
    MW->>T3: group.position = -scale × center
    MW->>CTX: setModelInfo(stats)
```

## Key Patterns

### `<primitive>` Bridge

R3F's `<primitive object={...}>` attaches a pre-existing Three.js object into the React-managed scene graph. This is how loaded models (which are raw `THREE.Group`/`THREE.Mesh` instances from loaders) get rendered:

```tsx
const obj = useLoader(OBJLoader, url); // THREE.Group
return <primitive object={obj} />; // attach to scene
```

### OnLoadedContext (Callback via Context)

Format loaders notify `ModelWrapper` when data is ready using a React Context instead of props. This avoids `React.cloneElement` and keeps the sub-components decoupled:

```tsx
// ModelWrapper provides the callback
<OnLoadedContext.Provider value={handleLoaded}>
  <group ref={groupRef}>{children}</group>
</OnLoadedContext.Provider>;

// Format loader consumes it
function ObjModel({ url }) {
  const obj = useLoader(OBJLoader, url);
  const onLoaded = useOnLoaded(); // from context
  useEffect(() => {
    onLoaded(obj);
  }, [obj, onLoaded]);
  return <primitive object={obj} />;
}
```

### Stable Callback via Ref

`ModelWrapper.handleLoaded` must be referentially stable (for the context value) but needs access to latest `camera`, `controls`, etc. Solved with a ref-forwarding pattern:

```tsx
const implRef = useRef<OnLoadedFn>(() => {});

useEffect(() => {
  implRef.current = () => { /* uses camera, controls, etc. */ };
}, [camera, controls, ...]);

const handleLoaded = useCallback<OnLoadedFn>(
  (...args) => implRef.current(...args),
  [],  // stable forever
);
```

### Suspense-Based Loading

`useLoader` throws a Promise while loading, which React Suspense catches. No manual loading states. The `<Suspense fallback={null}>` in `SceneCanvas` means the rest of the scene (grid, environment, controls) stays interactive while the model loads:

```tsx
<Suspense fallback={null}>
  {modelUrl && fileType && <ModelLoader url={modelUrl} fileType={fileType} />}
</Suspense>
```

## Coordinate Spaces

When auto-centering a loaded model, the math must account for Three.js transform hierarchy:

```
World position of vertex v:
  world(v) = group.position + group.scale × v

To center at origin:
  world(center) = 0
  group.position + group.scale × center = 0
  group.position = -scale × center    ← correct

Common mistake:
  group.position = -center             ← wrong when scale ≠ 1
```
