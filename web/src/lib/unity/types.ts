/**
 * Shape of the object Unity's WebGL loader resolves once the build has
 * booted. This is the only thing our code is allowed to call into Unity
 * with — see `instance.ts` for the guard that sits in front of it.
 */
export interface UnityInstance {
  SendMessage(objectName: string, methodName: string, value?: string | number): void;
  SetFullscreen(fullscreen: 0 | 1): void;
  Quit(): Promise<void>;
}

/** Config object passed to `createUnityInstance`, per Unity's WebGL template. */
export interface UnityConfig {
  dataUrl: string;
  frameworkUrl: string;
  codeUrl: string;
  streamingAssetsUrl?: string;
  companyName?: string;
  productName?: string;
  productVersion?: string;
}

declare global {
  interface Window {
    /** Injected by Build/<name>.loader.js once that script tag loads. */
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: UnityConfig,
      onProgress?: (progress: number) => void,
    ) => Promise<UnityInstance>;
  }
}

/** Rule names accepted by `Boids.SetRuleJson`. */
export type RuleName = "separation" | "alignment" | "cohesion" | "bounds";

/** Param names accepted by `Boids.SetParamJson`. */
export type ParamName = "minSpeed" | "maxSpeed" | "perceptionRadius" | "avoidanceRadius";

/** Enabled/weight state for a single flocking rule — the `Boids.SetRuleJson` payload shape. */
export interface RuleState {
  rule: RuleName;
  enabled: boolean;
  weight: number;
}
