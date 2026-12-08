import { openOverlay } from "herdr";
import { SPRITE_W, paneEdges } from "./sim.js";

export const FIELD_H = 12;
export const MARCEL_FIELD_H = 62;

const STATUS_H = 28;
const WORK_PADDING = 8;
const WORK_GAP = 8;
const DIVIDER = 1;
const PANE_INSET = 6;
const GROUND_INSET = 1;

export function openField(windowW, windowH, tab, withMarcel, key) {
  const edges = paneEdges();
  const sidebarW = edges.sidebar ? edges.sidebar + DIVIDER : 0;
  const panelW = edges.panel ? edges.panel + WORK_GAP : 0;
  const left = sidebarW + WORK_PADDING + PANE_INSET;
  const width = Math.round(Math.max(SPRITE_W + 20, windowW - WORK_PADDING - panelW - PANE_INSET - left));
  const height = withMarcel ? MARCEL_FIELD_H : FIELD_H;
  const ground = windowH - STATUS_H - DIVIDER - WORK_PADDING - GROUND_INSET;
  return openOverlay({
    mod: "marcel", kind: "window", frame: "none", width, height,
    at: { x: Math.round(left), y: Math.round(ground - height) },
    props: { field: true, tab, withMarcel, key, width },
  });
}
