/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Filename prefix of the exported Unity build, e.g. "BoidsWeb" for "BoidsWeb.loader.js". */
  readonly PUBLIC_UNITY_BUILD_NAME?: string;
  /**
   * Must match Player Settings → Publishing Settings → Compression Format
   * in the Unity project that produced the build. Determines the suffix
   * appended to the .data/.framework.js/.wasm filenames on disk.
   */
  readonly PUBLIC_UNITY_COMPRESSION?: "disabled" | "gzip" | "br";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
