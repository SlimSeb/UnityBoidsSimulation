# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository structure

This repo has two independent projects that together form one product: a Unity simulation compiled to WebGL, embedded in an Astro site that provides the UI chrome around it.

- `unity/` — Unity 6000.5.3f1 project. `Assets/Scripts/BoidsContainer.cs` is the simulation; `Assets/Scripts/OrbitCamera.cs` is the camera rig. Exporting a WebGL build from this project is what populates `web/public/Build/`.
- `web/` — Astro 5 + Tailwind 4 static site that loads the Unity WebGL build into a canvas and drives it via a typed JS↔Unity bridge. Deploys to Cloudflare Pages.

Only `web/` has package tooling (npm/Astro). The Unity project is edited in the Unity Editor; there is no CLI build/test flow for it in this repo.

## Working in `web/`

Commands (run from `web/`):
- `npm run dev` / `npm start` — Astro dev server (localhost:4321)
- `npm run build` — `astro check` (typecheck) then `astro build` to `dist/`
- `npm run preview` — serve the built `dist/` output
- `npm run deploy` — build, then `wrangler pages deploy dist`

There is no test suite or linter configured beyond `astro check`.

### Getting a Unity build running locally

The Unity WebGL export is not committed (`web/public/Build/*` and `TemplateData/*` are gitignored). To see the simulation running:
1. Build the `unity/` project for WebGL from the Unity Editor.
2. Drop the exported `Build/` and `TemplateData/` folders into `web/public/`.
3. Set `web/.env` (see `.env.example`) so `PUBLIC_UNITY_BUILD_NAME` matches the export's filename prefix and `PUBLIC_UNITY_COMPRESSION` matches Player Settings → Publishing Settings → Compression Format (`disabled` | `gzip` | `br`). Getting the compression setting wrong is the most common cause of the `.data`/`.framework.js`/`.wasm` requests 404ing.
4. Without a build present, the page shows a "Unity build not found" placeholder instead of failing — see `unity-missing` handling in `src/pages/index.astro`.

When deploying compressed builds to Cloudflare Pages, `web/public/_headers` sets `Content-Encoding` for `.br`/`.gz` build assets, since Pages doesn't infer it from the filename.

### JS ↔ Unity bridge architecture

All communication with the Unity instance is funneled through a small set of files in `web/src/lib/unity/`, by design — don't call `SendMessage` or reach into `window.createUnityInstance` from anywhere else:

- `types.ts` — shared types (`UnityInstance`, `UnityConfig`, `RuleName`, `ParamName`, `RuleState`).
- `instance.ts` — holds the single module-level `UnityInstance` once it boots. `sendMessage()` is the only way to call into Unity; it no-ops (with a dev-mode console warning) if the instance isn't ready yet, since Unity's own `SendMessage` fails silently on a call to a not-yet-loaded instance.
- `loader.ts` — `loadUnity()` injects the Unity loader script and boots the instance, reporting a `UnityLoadStatus` (`loading` / `ready` / `missing` / `error`) instead of throwing, so the page can show a placeholder on failure.
- `boids.ts` — the **only** file allowed to contain the actual Unity GameObject/method-name strings (`"BoidsContainer"`, `"RespawnInPlaceJs"`, `"SetRuleJson"`, etc.). Exposes typed `boids.*` and `camera.*` functions. If a Unity-side method is renamed, this is the one file that changes.
- `canvas.ts` — stops page scroll / right-click menu from fighting the in-canvas orbit camera.

The control panel (`ControlPanel.astro` + `control-panel.ts`) renders from a single config source, `web/src/lib/controls.config.ts` (`ruleControls`, `paramControls`) — add a rule or parameter there and it appears in the panel with no template changes. Slider/checkbox events are debounced (`debounce.ts`, `SLIDER_DEBOUNCE_MS = 50`) before calling into the bridge.

Hard bounds and wrap bounds are mutually exclusive edge behaviors (enabling one disables the other in the UI) — see `initBoundsControls` in `control-panel.ts`.

## Working in `unity/`

`BoidsContainer.cs` runs an O(n²) flocking loop per frame (separation/alignment/cohesion/bounds), each independently toggleable with an `enabled` + `weight` (`Rule` class). Bounds enforcement is either hard clamping (`hardBounds`) or wraparound teleport (`wrapBounds`); only one should be active at a time, mirroring the web UI's constraint.

The `#region JS calls` block in `BoidsContainer.cs` is the Unity-side counterpart of `boids.ts` — every public method there is called by name from JS via `SendMessage`, so renaming one means updating the matching call in `boids.ts`. JSON-taking methods (`SetRuleJson`, `SetParamJson`, `RestartWithCountJson`) exist because Unity's `SendMessage` only supports a single string/number argument.

`OrbitCamera.cs` (on `Main Camera`) supports mouse and touch orbit/pan/zoom, plus auto-orbit after a period of no input (`idleDelay`). `camera.resetView()` from the web bridge calls its `ResetView()` method.
