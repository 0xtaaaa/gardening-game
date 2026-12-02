// layout.js — where everything sits on the 1280x720 screen.
// One job: geometry. Render and input both read these numbers so clicks land
// exactly on the beds the canvas draws.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 56 };
export const LEFT_PANEL = { x: 0, y: 56, w: 200, h: 624 };
export const RIGHT_PANEL = { x: 976, y: 56, w: 304, h: 624 };
export const BOTTOM_BAR = { x: 0, y: 680, w: 1280, h: 40 };
export const GARDEN = { x: 208, y: 64, w: 760, h: 608 };

export const BED_GAP = 10;
export const BED_H = 122;
export const PLOT_GAP = 8;

export function bedRect(bed) {
  return {
    x: GARDEN.x,
    y: GARDEN.y + bed * (BED_H + BED_GAP),
    w: GARDEN.w,
    h: BED_H,
  };
}

export function plotRect(bed, index) {
  const b = bedRect(bed);
  const innerW = b.w - 16;
  const plotW = (innerW - PLOT_GAP * 5) / 6;
  return {
    x: b.x + 8 + index * (plotW + PLOT_GAP),
    y: b.y + 8,
    w: plotW,
    h: b.h - 16,
  };
}

export function pondRect() {
  return { x: GARDEN.x + 8, y: GARDEN.y + 4 * (BED_H + BED_GAP) + 4, w: 220, h: 52 };
}

export function pointIn(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function plotAtPoint(x, y) {
  for (let b = 0; b < 4; b++) {
    for (let i = 0; i < 6; i++) {
      if (pointIn(plotRect(b, i), x, y)) return { bed: b, index: i };
    }
  }
  return null;
}
