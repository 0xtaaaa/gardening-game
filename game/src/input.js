// input.js — keyboard and mouse: pick a tool, act on a plot, refill at the pond.
// One job: turn user gestures into game actions. It never draws anything.

import { plantSeed, waterPlot, harvestPlot, clearPlot, refillCan, applyCompost } from './state.js';
import { plotAtPoint, pondRect, pointIn } from './layout.js';

export function createInput(state, hooks) {
  const input = {
    mouseX: 640, mouseY: 360, mouseDown: false, hoveringPlot: null, watering: false,
  };

  function actOnPlot(bed, index) {
    const plot = state.beds[bed][index];
    if (plot.withered) {
      if (clearPlot(state, bed, index)) hooks.onClear(bed, index);
      return;
    }
    if (state.tool === 'seeds') {
      if (plantSeed(state, bed, index)) hooks.onPlant(bed, index);
      else hooks.onNoop('seeds');
    } else if (state.tool === 'can') {
      const res = waterPlot(state, bed, index);
      if (res === 'ok') hooks.onWater(bed, index);
      else hooks.onNoop(res);
    } else if (state.tool === 'hand') {
      const got = harvestPlot(state, bed, index);
      if (got) hooks.onHarvest(bed, index, got.cropId);
      else hooks.onNoop('hand');
    } else if (state.tool === 'compost') {
      const res = applyCompost(state, bed, index);
      if (res === 'ok') hooks.onCompost(bed, index);
      else if (res === 'empty') hooks.onNoop('no-compost');
      else hooks.onNoop(res);
    }
  }

  function onMouseMove(e) {
    const r = hooks.canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (1280 / r.width);
    input.mouseY = (e.clientY - r.top) * (720 / r.height);
    input.hoveringPlot = plotAtPoint(input.mouseX, input.mouseY);
    if (input.mouseDown && state.tool === 'can' && input.hoveringPlot) {
      actOnPlot(input.hoveringPlot.bed, input.hoveringPlot.index);
    }
  }

  function onMouseDown(e) {
    const r = hooks.canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (1280 / r.width);
    input.mouseY = (e.clientY - r.top) * (720 / r.height);
    input.mouseDown = true;
    if (pointIn(pondRect(), input.mouseX, input.mouseY)) {
      if (refillCan(state)) hooks.onRefill();
      else hooks.onNoop('full');
      return;
    }
    const hit = plotAtPoint(input.mouseX, input.mouseY);
    if (hit) actOnPlot(hit.bed, hit.index);
  }

  function onMouseUp() {
    input.mouseDown = false;
  }

  function onKey(e) {
    if (e.key === '1') { state.tool = 'seeds'; hooks.onTool(); }
    else if (e.key === '2') { state.tool = 'can'; hooks.onTool(); }
    else if (e.key === '3') { state.tool = 'hand'; hooks.onTool(); }
    else if (e.key === '4') { state.tool = 'compost'; hooks.onTool(); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hooks.onEndDay(); }
    else if (e.key === 'r' || e.key === 'R') {
      if (refillCan(state)) hooks.onRefill();
      else hooks.onNoop('full');
    }
  }

  hooks.canvas.addEventListener('mousemove', onMouseMove);
  hooks.canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('keydown', onKey);
  return input;
}
