/**
 * Stop page-scroll and the browser's right-click menu from fighting the
 * in-canvas orbit camera (wheel = zoom, right-drag = orbit/pan in most
 * Unity camera rigs).
 */
export function preventCanvasGestures(canvas: HTMLCanvasElement): void {
  canvas.addEventListener("wheel", (event) => event.preventDefault(), { passive: false });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
}
