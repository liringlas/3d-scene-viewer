# 3D Scene Viewer — Development Summary

## What Was Built

A full-featured 3D model viewer built with **Next.js 16**, **React Three Fiber**, and **Mantine v8**. The app supports drag-and-drop or URL-based loading of 7 3D file formats (glTF/GLB, FBX, OBJ, STL, PLY, 3DS, Collada) with HDRI environment backgrounds, interactive orbit controls, and a polished dark-mode UI.

## Architecture

### Component Tree

```mermaid
graph TD
    subgraph Next.js App Router
        Layout["layout.tsx<br/><small>MantineProvider · ColorScheme · Fonts</small>"]
        Page["page.tsx"]
    end

    Layout --> Page
    Page --> VP["ViewerProvider<br/><small>React Context</small>"]
    VP --> Shell["AppShell<br/><small>Mantine AppShell</small>"]

    subgraph Shell ["AppShell Layout"]
        Header["Header<br/><small>Logo · Theme toggle · Fullscreen · Sidebar toggles</small>"]
        LeftSidebar["Left Sidebar"]
        Canvas["Main Area"]
        RightSidebar["Right Sidebar"]
    end

    subgraph LeftSidebar
        FUP["FileUploadPanel<br/><small>Mantine Dropzone</small>"]
        ULP["UrlLoadPanel<br/><small>URL input + Demo button</small>"]
        ENV["EnvironmentSelector<br/><small>HDRI presets + color picker</small>"]
    end

    subgraph RightSidebar
        SCP["SceneControlsPanel<br/><small>Grid · Axes · Wireframe · Rotate · Stats</small>"]
        MIP["ModelInfoPanel<br/><small>Vertices · Faces · Materials · BBox</small>"]
    end

    subgraph Canvas ["SceneCanvas (R3F Canvas)"]
        SL["SceneLighting"]
        EM["EnvironmentMap"]
        SH["SceneHelpers<br/><small>Grid + Axes</small>"]
        ML["ModelLoader"]
        OC["OrbitControls"]
        GH["GizmoHelper"]
    end

    ML --> MW["ModelWrapper<br/><small>auto-center · auto-scale · wireframe</small>"]
    MW --> FormatLoaders

    subgraph FormatLoaders ["Format Loaders (useLoader)"]
        GL["GltfModel"]
        FB["FbxModel"]
        OB["ObjModel"]
        ST["StlModel"]
        PL["PlyModel"]
        TD["TdsModel"]
        CO["ColladaModel"]
    end
```

### Data Flow — Loading a Model

```mermaid
sequenceDiagram
    actor User
    participant FUP as FileUploadPanel<br/>/ UrlLoadPanel
    participant CTX as ViewerContext
    participant SC as SceneCanvas
    participant ML as ModelLoader
    participant MW as ModelWrapper
    participant FMT as Format Loader<br/>(e.g. ObjModel)
    participant R3F as React Three Fiber

    User->>FUP: Drop file / Enter URL / Click "Demo"
    FUP->>FUP: Validate extension
    FUP->>CTX: setModelUrl(blobUrl | url, ext)
    CTX->>SC: modelUrl + fileType (re-render)
    SC->>ML: <ModelLoader url fileType>
    ML->>MW: <ModelWrapper>
    MW->>FMT: <ObjModel url> (via OnLoadedContext)
    FMT->>R3F: useLoader(OBJLoader, url)
    R3F-->>FMT: THREE.Group (loaded)
    FMT->>FMT: <primitive object={obj}>
    FMT->>MW: onLoaded(obj) via context
    MW->>MW: computeBoundingBox()
    MW->>MW: position = -scale × center
    MW->>MW: scale = 3 / maxDim
    MW->>CTX: setModelInfo(stats)
    CTX-->>MIP: Re-render with vertex/face counts
```

### File Structure

```
src/
├── app/                    # Next.js App Router (layout + page)
├── context/ViewerContext   # Global state: model URL, display toggles, environment
├── hooks/useModelInfo      # Traverses Three.js scene graph → vertex/face/material stats
├── components/
│   ├── layout/AppShell     # Mantine AppShell with collapsible sidebars
│   ├── viewer/
│   │   ├── SceneCanvas     # R3F Canvas, OrbitControls, GizmoHelper
│   │   ├── ModelLoader     # Format-specific loaders + auto-center/scale
│   │   ├── SceneLighting   # Ambient + directional lights with shadows
│   │   ├── SceneHelpers    # Toggleable grid + axes
│   │   └── EnvironmentMap  # HDRI preset selector or solid color
│   └── ui/                 # FileUploadPanel, UrlLoadPanel, SceneControlsPanel, etc.
└── theme/                  # Mantine theme with custom accent palette
```

## Key Features

- **Multi-format loading** — GLTFLoader, FBXLoader, OBJLoader, STLLoader, PLYLoader, TDSLoader, ColladaLoader
- **Auto center + scale** — Models are automatically centered at origin and scaled to fit a 3-unit sphere
- **HDRI environments** — Studio, Forest, City, Sunset, Night presets via `@react-three/drei`
- **Scene controls** — Grid, axes, wireframe, auto-rotate, and performance stats toggles
- **Model info panel** — Live vertex count, face count, materials list, bounding box
- **Demo model** — Bundled `WaltHead.obj` with one-click loading
- **Docker deployment** — Multi-stage Dockerfile + docker-compose.yml
- **Makefile** — `make dev`, `make build`, `make docker-up`, etc.

## Bugs Fixed

### Model not rendering (critical)

The loaded 3D model was invisible despite model info computing correctly. **Root cause:** centering math error. After computing the bounding box center and a uniform scale factor `s`, the code set `group.position = -center`. But `group.position` is in parent space (unaffected by `group.scale`), so the world position of a vertex at the center became `center × (s − 1)` instead of `0`. **Fix:** `group.position = -s × center`, giving `world = -s·center + s·v = s·(v − center)` — properly centered.

### Canvas height too small

The `<main>` area used `flex: 1` but the parent wasn't a flex column. Changed to `height: 100%` on both `.main` and `.canvasArea`.

### Hydration warning (button-inside-button)

`<ActionIcon>` wrapping `<Burger>` produced nested `<button>` elements. Replaced `Burger` with `IconLayoutSidebar` / `IconLayoutSidebarRight`.

### Invalid icon import

`IconAxis` doesn't exist in `@tabler/icons-react` — changed to `IconAxisY`.

### Next.js 16 Turbopack conflict

The custom `webpack` config in `next.config.ts` conflicted with Next.js 16's default Turbopack. Added `turbopack: {}` to resolve.

### URL loading for relative paths

`extractExtension` used `new URL(url)` which fails for relative paths like `/models/WaltHead.obj`. Added fallback parsing.

## Tech Stack

| Layer      | Technology                            |
| ---------- | ------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)    |
| 3D Engine  | Three.js + React Three Fiber + Drei   |
| UI         | Mantine v8 + Tabler Icons             |
| Styling    | CSS Modules + CSS Variables           |
| Deployment | Docker (multi-stage) + docker-compose |
