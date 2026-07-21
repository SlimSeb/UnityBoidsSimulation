import { camera, boids } from "./unity/boids";
import { paramControls, ruleControls } from "./controls.config";
import { debounce } from "./debounce";

const SLIDER_DEBOUNCE_MS = 50;

/** Wires every control in the panel markup to the typed Unity bridge. */
export function initControlPanel(root: ParentNode): void {
  initCollapse(root);
  initFlockActions(root);
  initRuleControls(root);
  initParamControls(root);
  initBoundsControls(root);
  initCameraControls(root);
}

function initCollapse(root: ParentNode): void {
  const toggle = root.querySelector<HTMLButtonElement>("#panel-toggle");
  const body = root.querySelector<HTMLElement>("#panel-body");
  if (!toggle || !body) return;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    body.classList.toggle("hidden", expanded);
    toggle.classList.toggle("rotate-180", expanded);
  });
}

function initFlockActions(root: ParentNode): void {
  const resetBtn = root.querySelector<HTMLButtonElement>("#reset-btn");
  const restartBtn = root.querySelector<HTMLButtonElement>("#restart-btn");
  const countInput = root.querySelector<HTMLInputElement>("#restart-count");

  resetBtn?.addEventListener("click", () => boids.respawnInPlace());

  restartBtn?.addEventListener("click", () => {
    const count = Number(countInput?.value);
    if (Number.isFinite(count) && count > 0) {
      boids.restartWithCount(count);
    }
  });
}

function initRuleControls(root: ParentNode): void {
  for (const rule of ruleControls) {
    const row = root.querySelector<HTMLElement>(`[data-rule="${rule.rule}"]`);
    if (!row) continue;

    const enabledInput = row.querySelector<HTMLInputElement>("[data-rule-enabled]");
    const weightInput = row.querySelector<HTMLInputElement>("[data-rule-weight]");
    const weightLabel = row.querySelector<HTMLElement>("[data-rule-weight-value]");
    if (!enabledInput || !weightInput) continue;

    const send = debounce(() => {
      boids.setRule({
        rule: rule.rule,
        enabled: enabledInput.checked,
        weight: Number(weightInput.value),
      });
    }, SLIDER_DEBOUNCE_MS);

    enabledInput.addEventListener("change", send);
    weightInput.addEventListener("input", () => {
      if (weightLabel) weightLabel.textContent = Number(weightInput.value).toFixed(1);
      send();
    });
  }
}

function initParamControls(root: ParentNode): void {
  for (const param of paramControls) {
    const row = root.querySelector<HTMLElement>(`[data-param="${param.param}"]`);
    if (!row) continue;

    const input = row.querySelector<HTMLInputElement>("[data-param-input]");
    const valueLabel = row.querySelector<HTMLElement>("[data-param-value]");
    if (!input) continue;

    const send = debounce(() => {
      boids.setParam(param.param, Number(input.value));
    }, SLIDER_DEBOUNCE_MS);

    input.addEventListener("input", () => {
      if (valueLabel) valueLabel.textContent = input.value;
      send();
    });
  }
}

/** Hard clamp and wrap are alternative edge behaviors — enabling one disables the other. */
function initBoundsControls(root: ParentNode): void {
  const hardBounds = root.querySelector<HTMLInputElement>("#hard-bounds");
  const wrapBounds = root.querySelector<HTMLInputElement>("#wrap-bounds");
  if (!hardBounds || !wrapBounds) return;

  hardBounds.addEventListener("change", () => {
    if (hardBounds.checked && wrapBounds.checked) {
      wrapBounds.checked = false;
      boids.setWrapBounds(false);
    }
    boids.setHardBounds(hardBounds.checked);
  });

  wrapBounds.addEventListener("change", () => {
    if (wrapBounds.checked && hardBounds.checked) {
      hardBounds.checked = false;
      boids.setHardBounds(false);
    }
    boids.setWrapBounds(wrapBounds.checked);
  });
}

function initCameraControls(root: ParentNode): void {
  const resetViewBtn = root.querySelector<HTMLButtonElement>("#reset-view-btn");
  resetViewBtn?.addEventListener("click", () => camera.resetView());
}
