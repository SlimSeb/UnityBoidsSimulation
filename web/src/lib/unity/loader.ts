import { setUnityInstance } from "./instance";
import type { UnityConfig } from "./types";

export type UnityLoadStatus =
  | { phase: "loading"; progress: number }
  | { phase: "ready" }
  | { phase: "missing" }
  | { phase: "error"; message: string };

export type UnityCompression = "disabled" | "gzip" | "br";

export interface LoadUnityOptions {
  canvas: HTMLCanvasElement;
  /** Matches the filename prefix Unity gave the exported build, e.g. "BoidsWeb.loader.js". */
  buildName: string;
  /** Folder the loader/data/framework/wasm files live in. Defaults to "/Build". */
  buildUrl?: string;
  /**
   * Must match the Unity project's Publishing Settings → Compression Format.
   * "disabled" leaves filenames as-is (.data, .framework.js, .wasm); "gzip"/"br"
   * append .gz/.br, matching what Unity actually writes to disk when
   * compression is enabled (the default in modern Unity versions).
   */
  compression?: UnityCompression;
  streamingAssetsUrl?: string;
  onStatus: (status: UnityLoadStatus) => void;
}

/**
 * Loads the Unity WebGL loader script and boots the instance, reporting
 * progress via `onStatus`. Never throws: a missing build (loader script
 * 404s, or a mid-boot failure) is reported through `onStatus` so the caller
 * can render a placeholder instead of a crashed page.
 */
export async function loadUnity(options: LoadUnityOptions): Promise<void> {
  const { canvas, buildName, onStatus } = options;
  const buildUrl = options.buildUrl ?? "/Build";
  const loaderUrl = `${buildUrl}/${buildName}.loader.js`;

  onStatus({ phase: "loading", progress: 0 });

  const scriptLoaded = await loadScript(loaderUrl);
  if (!scriptLoaded || typeof window.createUnityInstance !== "function") {
    onStatus({ phase: "missing" });
    return;
  }

  const suffix = compressionSuffix(options.compression ?? "disabled");

  const config: UnityConfig = {
    dataUrl: `${buildUrl}/${buildName}.data${suffix}`,
    frameworkUrl: `${buildUrl}/${buildName}.framework.js${suffix}`,
    codeUrl: `${buildUrl}/${buildName}.wasm${suffix}`,
    streamingAssetsUrl: options.streamingAssetsUrl ?? "StreamingAssets",
    companyName: "BoidsWeb",
    productName: buildName,
    productVersion: "1.0",
  };

  try {
    const instance = await window.createUnityInstance(canvas, config, (progress) => {
      onStatus({ phase: "loading", progress });
    });
    setUnityInstance(instance);
    onStatus({ phase: "ready" });
  } catch (error) {
    onStatus({ phase: "error", message: error instanceof Error ? error.message : String(error) });
  }
}

function compressionSuffix(compression: UnityCompression): string {
  switch (compression) {
    case "gzip":
      return ".gz";
    case "br":
      return ".br";
    default:
      return "";
  }
}

/** Resolves `true` on load, `false` on error (e.g. 404 — Build/ not dropped in yet). */
function loadScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
