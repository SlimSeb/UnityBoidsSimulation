import type { UnityInstance } from "./types";

/**
 * Single module-level holder for the live Unity instance. `loader.ts` is the
 * only writer (via `setUnityInstance`); everything else — the bridge in
 * `boids.ts`, panel code, etc. — only ever reads through `sendMessage` below.
 *
 * This is the guard the spec calls for: SendMessage into a not-yet-booted
 * (or missing) Unity build fails silently and gives no error, so every call
 * funnels through here rather than touching `instance` directly.
 */
let instance: UnityInstance | null = null;
const readyCallbacks: Array<(instance: UnityInstance) => void> = [];

export function setUnityInstance(nextInstance: UnityInstance): void {
  instance = nextInstance;
  readyCallbacks.splice(0).forEach((callback) => callback(nextInstance));
}

export function getUnityInstance(): UnityInstance | null {
  return instance;
}

/** Run `callback` once the instance is ready — immediately if it already is. */
export function onUnityReady(callback: (instance: UnityInstance) => void): void {
  if (instance) {
    callback(instance);
  } else {
    readyCallbacks.push(callback);
  }
}

/**
 * Guarded SendMessage. No-ops until the Unity instance has resolved instead
 * of throwing or silently vanishing into Unity's own failure mode, and warns
 * in dev so a too-early call (e.g. a control fired before the build booted)
 * is visible instead of just doing nothing.
 */
export function sendMessage(objectName: string, methodName: string, value?: string | number): void {
  if (!instance) {
    if (import.meta.env.DEV) {
      const args = value !== undefined ? `, ${JSON.stringify(value)}` : "";
      console.warn(
        `[unity] SendMessage("${objectName}", "${methodName}"${args}) called before the Unity instance was ready — ignored.`,
      );
    }
    return;
  }

  if (value === undefined) {
    instance.SendMessage(objectName, methodName);
  } else {
    instance.SendMessage(objectName, methodName, value);
  }
}
