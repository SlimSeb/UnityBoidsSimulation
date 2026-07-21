/**
 * Single source of truth the control panel renders from. Add a rule or
 * param here and it shows up in the panel with no template changes.
 */
import type { ParamName, RuleName } from "./unity/types";

export interface RuleControlConfig {
  rule: RuleName;
  label: string;
  defaultEnabled: boolean;
  defaultWeight: number;
  min: number;
  max: number;
  step: number;
}

export interface ParamControlConfig {
  param: ParamName;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

export const ruleControls: RuleControlConfig[] = [
  { rule: "separation", label: "Separation", defaultEnabled: true, defaultWeight: 1.5, min: 0, max: 5, step: 0.1 },
  { rule: "alignment", label: "Alignment", defaultEnabled: true, defaultWeight: 1, min: 0, max: 5, step: 0.1 },
  { rule: "cohesion", label: "Cohesion", defaultEnabled: true, defaultWeight: 1, min: 0, max: 5, step: 0.1 },
  { rule: "bounds", label: "Bounds", defaultEnabled: true, defaultWeight: 2, min: 0, max: 5, step: 0.1 },
];

export const paramControls: ParamControlConfig[] = [
  { param: "minSpeed", label: "Min speed", defaultValue: 2, min: 0, max: 10, step: 0.1 },
  { param: "maxSpeed", label: "Max speed", defaultValue: 6, min: 0, max: 20, step: 0.1 },
  { param: "perceptionRadius", label: "Perception radius", defaultValue: 3, min: 0, max: 20, step: 0.5 },
  { param: "avoidanceRadius", label: "Avoidance radius", defaultValue: 1.5, min: 0, max: 10, step: 0.1 },
];
