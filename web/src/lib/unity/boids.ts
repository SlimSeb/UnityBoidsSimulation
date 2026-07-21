/**
 * Typed SendMessage bridge. This is the ONLY place the Unity method-name
 * strings ("RespawnInPlaceJs", "SetRuleJson", ...) are allowed to appear —
 * every caller (control panel, dev console, wherever) goes through one of
 * these functions instead of calling `sendMessage` / `SendMessage` directly.
 * Rename a Unity-side method and this is the one file that changes.
 */
import { sendMessage } from "./instance";
import type { ParamName, RuleState } from "./types";

const BOIDS_OBJECT = "BoidsContainer";
const CAMERA_OBJECT = "Main Camera";

export const boids = {
  /** Respawn all boids in place without changing the flock count. */
  respawnInPlace(): void {
    sendMessage(BOIDS_OBJECT, "RespawnInPlaceJs");
  },

  /** Tear down and restart the simulation with a new flock size. */
  restartWithCount(count: number): void {
    sendMessage(BOIDS_OBJECT, "RestartWithCountJson", JSON.stringify({ count }));
  },

  /** Enable/disable a flocking rule and set its weight in one call. */
  setRule(state: RuleState): void {
    sendMessage(BOIDS_OBJECT, "SetRuleJson", JSON.stringify(state));
  },

  /** Update a single numeric simulation parameter. */
  setParam(param: ParamName, value: number): void {
    sendMessage(BOIDS_OBJECT, "SetParamJson", JSON.stringify({ param, value }));
  },

  /** Toggle hard (clamping) bounds at the arena edge. */
  setHardBounds(enabled: boolean): void {
    sendMessage(BOIDS_OBJECT, "SetHardBounds", String(enabled));
  },

  /** Toggle wraparound (teleport) bounds at the arena edge. */
  setWrapBounds(enabled: boolean): void {
    sendMessage(BOIDS_OBJECT, "SetWrapBounds", String(enabled));
  },
};

export const camera = {
  /** Snap the orbit camera back to its default position/target. */
  resetView(): void {
    sendMessage(CAMERA_OBJECT, "ResetView");
  },
};
