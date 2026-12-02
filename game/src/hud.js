// hud.js — the interface around the garden: seed pouch, compost, season
// calendar, harvest basket, toolbelt, coins and goal. One job: keep the DOM
// in sync with the state. It never touches the canvas.

import { CROPS, CROP_ORDER, COMPOST_COST } from './crops.js';
import { SEASONS, seasonForDay, dayInSeason, DAYS_PER_SEASON, GOAL_COINS, GOAL_DAY, featuredBonus } from './seasons.js';
import { CAN_CAPACITY, basketValue } from './state.js';

const $ = (id) => document.getElementById(id);

function cropDot(cropId) {
  const c = CROPS[cropId];
  return `<span class="dot" style="background:${c.fruit};border-color:${c.leaf}"></span>`;
}

export function createHud(state, actions) {
  // Toolbelt buttons.
  const tools = [
    { id: 'seeds', key: '1', label: 'Seeds', icon: '🌱' },
    { id: 'can', key: '2', label: 'Watering Can', icon: '🚿' },
    { id: 'hand', key: '3', label: 'Harvest Hand', icon: '✋' },
    { id: 'compost', key: '4', label: 'Compost', icon: '🪱' },
  ];
  $('toolbelt').innerHTML = tools.map((t) => (
    `<button class="tool" data-tool="${t.id}"><span class="ticon">${t.icon}</span>${t.label}<span class="tkey">${t.key}</span></button>`
  )).join('');
  $('toolbelt').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tool]');
    if (!btn) return;
    state.tool = btn.dataset.tool;
    actions.onTool();
  });

  $('end-day').addEventListener('click', () => actions.onEndDay());
  $('sell-all').addEventListener('click', () => actions.onSell());
  $('restart').addEventListener('click', () => actions.onRestart());
  $('compost-row').addEventListener('click', (e) => {
    if (e.target.closest('[data-buy-compost]')) actions.onBuyCompost();
  });

  function renderSeedList() {
    $('seed-list').innerHTML = CROP_ORDER.map((id) => {
      const c = CROPS[id];
      const count = state.seeds[id] ?? 0;
      const afford = state.coins >= c.seedCost;
      const featured = seasonForDay(state.day).featured === id;
      return `<div class="seed-row ${state.selectedCrop === id && state.tool === 'seeds' ? 'selected' : ''} ${count === 0 ? 'empty' : ''} ${featured ? 'featured' : ''}" data-crop="${id}">
        ${cropDot(id)}
        <span class="sname">${c.name}</span>
        <span class="sdays">${c.days}d</span>
        <span class="scount">×${count}</span>
        <button class="buy" data-buy="${id}" ${afford ? '' : 'disabled'} title="Buy one seed — ${c.seedCost} coins">+${c.seedCost}🪙</button>
      </div>`;
    }).join('');
  }
  $('seed-list').addEventListener('click', (e) => {
    const buy = e.target.closest('[data-buy]');
    if (buy) { actions.onBuy(buy.dataset.buy); return; }
    const row = e.target.closest('[data-crop]');
    if (row) {
      state.selectedCrop = row.dataset.crop;
      state.tool = 'seeds';
      actions.onTool();
    }
  });

  function renderCompost() {
    const afford = state.coins >= COMPOST_COST;
    $('compost-row').innerHTML = `<div class="compost-line">
      <span class="ticon">🪱</span>
      <span class="sname">Compost</span>
      <span class="scount">×${state.compost}</span>
      <button class="buy" data-buy-compost ${afford ? '' : 'disabled'} title="Buy one bag of compost — ${COMPOST_COST} coins. A fed plot grows twice as fast for 2 days.">+${COMPOST_COST}🪙</button>
    </div>`;
  }

  function renderCalendar() {
    const season = seasonForDay(state.day);
    const idx = SEASONS.indexOf(season);
    $('cal-season').textContent = `${season.name} · Day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`;
    $('cal-season').style.color = season.color;
    $('cal-featured').innerHTML = `Featured: ${cropDot(season.featured)} <b>${CROPS[season.featured].name}</b> pays <b>×2</b>`;
    $('cal-blurb').textContent = season.blurb;
    let cells = '';
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cls = d === dayInSeason(state.day) ? 'today' : (d < dayInSeason(state.day) ? 'past' : '');
      cells += `<span class="cal-day ${cls}">${d}</span>`;
    }
    $('cal-grid').innerHTML = cells;
    $('cal-strip').innerHTML = SEASONS.map((s, i) => (
      `<span class="cal-season-chip ${i === idx ? 'now' : ''} ${i < idx ? 'past' : ''}" style="--sc:${s.color}">${s.name}</span>`
    )).join('');
  }

  function renderBasket() {
    const rows = CROP_ORDER.filter((id) => (state.basket[id] ?? 0) > 0);
    $('basket-list').innerHTML = rows.length === 0
      ? '<div class="basket-empty">Nothing harvested yet — pick a ripe crop with the Harvest Hand.</div>'
      : rows.map((id) => {
          const c = CROPS[id];
          const bonus = featuredBonus(id, state.day);
          return `<div class="basket-row">${cropDot(id)}<span class="sname">${c.name}</span><span class="scount">×${state.basket[id]}</span><span class="svalue">${c.value * bonus}🪙 ea${bonus > 1 ? ' ×2!' : ''}</span></div>`;
        }).join('');
    const value = basketValue(state);
    $('sell-all').disabled = value <= 0;
    $('sell-all').textContent = value > 0 ? `Sell harvest — ${value}🪙` : 'Sell harvest';
  }

  function renderAll() {
    $('coins').textContent = `${state.coins}🪙`;
    $('day-label').textContent = `Day ${state.day} / 40`;
    $('earned').textContent = `${state.earned}🪙 earned`;
    const pct = Math.min(100, Math.round((state.earned / GOAL_COINS) * 100));
    $('goal-fill').style.width = `${pct}%`;
    $('goal-text').textContent = `Season goal: earn ${GOAL_COINS}🪙 by end of Autumn (Day ${GOAL_DAY}) — ${state.earned}/${GOAL_COINS}`;
    $('can-level').style.width = `${(state.canWater / CAN_CAPACITY) * 100}%`;
    $('can-text').textContent = `Water: ${state.canWater}/${CAN_CAPACITY}`;
    document.querySelectorAll('.tool').forEach((b) => {
      b.classList.toggle('selected', b.dataset.tool === state.tool);
    });
    renderSeedList();
    renderCompost();
    renderCalendar();
    renderBasket();
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  let bannerTimer = null;
  function showBanner(title, sub) {
    const el = $('banner');
    $('banner-title').textContent = title;
    $('banner-sub').textContent = sub;
    el.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function showGameOver() {
    $('final-earned').textContent = `${state.earned}🪙`;
    $('final-title').textContent = state.victory ? 'A bumper year! 🎉' : 'The year is done';
    $('final-sub').textContent = state.victory
      ? `You earned ${state.earned} coins across all four seasons — the garden thrived.`
      : `You earned ${state.earned} coins. The featured crops pay double in their season — plant for the season, not just for today.`;
    $('gameover').classList.add('show');
  }

  return { renderAll, toast, showBanner, showGameOver };
}
