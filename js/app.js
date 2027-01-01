import { yachts, trips, routes, extras, faqs, harbour, MAX_NIGHTS, LONG_STAY_NIGHTS, LONG_STAY_DISCOUNT } from './data.js';
import * as B from './booking.js';
import { yachtArt, heroArt } from './art.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let storage;
try { storage = window.localStorage; storage.getItem('x'); } catch { storage = null; }
const store = B.createStore(storage);
const today = B.todayISO();
const first = B.firstBookable(today);
const last = B.lastBookable(today);

const state = {
  currency: storage?.getItem('solaceandco.charters.currency') === 'RON' ? 'RON' : 'EUR',
  search: null,
  route: 'mamaia',
};
const $m = (v) => B.money(v, state.currency);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const fromPrice = (y) => Math.min(...Object.values(y.prices));
const unit = (t) => (t === 'night' ? 'per day' : B.getTrip(t).name.toLowerCase());


/* ---------- Hero & search ---------- */
$('#hero-art').innerHTML = heroArt();
const sDate = $('#search-date');
sDate.min = first;
sDate.max = last;
sDate.value = first;
const maxGuests = Math.max(...yachts.map((y) => y.guests));
$('#search-guests').innerHTML = Array.from({ length: maxGuests }, (_, i) => `<option value="${i + 1}" ${i === 3 ? 'selected' : ''}>${plural(i + 1, 'guest')}</option>`).join('');
$('#search-trip').innerHTML = trips.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');

$('#search').addEventListener('submit', (e) => {
  e.preventDefault();
  const tripId = $('#search-trip').value;
  const err = B.dateProblem(sDate.value, tripId, 2, today);
  $('#search-error').textContent = err;
  if (err) return;
  state.search = { date: sDate.value, guests: Number($('#search-guests').value), tripId };
  renderFleet();
  $('#fleet').scrollIntoView({ behavior: 'smooth' });
});
$('#clear-filter').addEventListener('click', () => { state.search = null; renderFleet(); });

function unavailable(y) {
  const s = state.search;
  if (!s) return '';
  const cap = B.capacity(y, s.tripId);
  if (s.guests > cap) return `Takes up to ${cap} guests`;
  if (B.isTaken(store.list(), y.id, s.date, s.tripId, 2)) return 'Already booked that day';
  return '';
}

/* ---------- Fleet ---------- */
function specs(y) {
  return `<ul class="specs">
    <li><b>${y.length} m</b><span>Length</span></li>
    <li><b>${y.guests}</b><span>Guests</span></li>
    <li><b>${y.cabins}</b><span>Cabins</span></li>
    <li><b>${y.speed} kn</b><span>Cruise</span></li></ul>`;
}

function renderFleet() {
  const s = state.search;
  $('#filter-bar').hidden = !s;
  if (s) {
    const n = yachts.filter((y) => !unavailable(y)).length;
    $('#filter-text').textContent = `${n ? `${n} of 3 yachts available` : 'No yachts available'} · ${B.getTrip(s.tripId).name} · ${B.formatDate(s.date)} · ${plural(s.guests, 'guest')}`;
  }
  const list = [...yachts].sort((a, b) => Boolean(unavailable(a)) - Boolean(unavailable(b)));
  $('#fleet-list').innerHTML = list.map((y) => {
    const why = unavailable(y);
    return `<article class="card ${why ? 'off' : ''}" data-yacht="${y.id}">
      <button type="button" class="card-art" data-detail="${y.id}" aria-label="See details for ${y.name}">${yachtArt(y)}
        <span class="chip">${y.type}</span>${why ? `<span class="chip warn">${why}</span>` : ''}</button>
      <div class="card-body">
        <h3>${y.name}</h3>
        <p>${y.tagline}</p>
        ${specs(y)}
        <div class="card-foot">
          <div class="price"><small>${s ? unit(s.tripId) : 'from'}</small><b>${$m(s ? y.prices[s.tripId] : fromPrice(y))}</b></div>
          <div class="row">
            <button type="button" class="btn outline small" data-detail="${y.id}">Details</button>
            <button type="button" class="btn primary small" data-book="${y.id}" ${why ? 'disabled' : ''}>Book</button>
          </div>
        </div>
      </div></article>`;
  }).join('');
}

const closeBtn = '<button type="button" class="close" data-close aria-label="Close">×</button>';

function openDetail(id) {
  const y = B.getYacht(id);
  const d = $('#detail');
  d.innerHTML = `${closeBtn}<div class="detail">
    <div class="detail-art">${yachtArt(y, `Illustration of ${y.name}, a ${y.type.toLowerCase()}`, innerWidth > 980)}</div>
    <div class="detail-body">
      <p class="eyebrow">${y.type}</p><h2 id="detail-title">${y.name}</h2>
      <p>${y.description}</p>${specs(y)}
      <p class="muted">Crew: ${y.crew}. Sleeps ${y.overnightGuests} on multi-day trips.</p>
      <h4>On board</h4><ul class="ticks">${y.features.map((f) => `<li>${f}</li>`).join('')}</ul>
      <h4>Rates</h4>
      <div class="rates">${trips.map((t) => `<button type="button" data-book="${y.id}" data-trip="${t.id}"><span>${t.name}</span><b>${$m(y.prices[t.id])}</b><small>${t.id === 'night' ? 'per day' : t.blurb}</small></button>`).join('')}</div>
      <button type="button" class="btn primary block" data-book="${y.id}">Book ${y.name}</button>
    </div></div>`;
  d.showModal();
  d.scrollTop = 0;
}

/* ---------- Routes ---------- */
function routePath(r) {
  const out = Math.max(harbour.x, r.x) + 40 + r.km * 0.9;
  const end = { x: r.x + 16, y: r.y };
  return `M${harbour.x + 8} ${harbour.y} C ${out} ${harbour.y + (r.y - harbour.y) * 0.1}, ${out} ${r.y}, ${end.x} ${end.y}`;
}
const coast = 'M230 0 C 225 30 205 45 206 62 C 200 100 176 130 178 170 C 180 210 196 235 196 262 C 200 275 192 285 186 292 C 180 320 190 360 192 392 C 190 440 160 490 150 530 L146 560';

function renderRoutes() {
  const r = B.getRoute(state.route);
  $('#route-list').innerHTML = routes.map((x) => `<button type="button" data-route="${x.id}" aria-pressed="${x.id === r.id}">${x.name}</button>`).join('');
  const fits = yachts.filter((y) => B.routeAllowed(r, y, B.getTrip('full')));
  const need = r.fastOnly ? 'Full day on Tomis, or multi-day on any yacht' : r.minHours > 4 ? 'Full day or longer' : 'Any trip length';
  $('#route-detail').innerHTML = `<h3>${r.name}</h3><p>${r.text}</p>
    <dl><div><dt>Round trip</dt><dd>≈ ${r.km} km</dd></div><div><dt>Trip length</dt><dd>${need}</dd></div></dl>
    <button type="button" class="btn primary" data-book="${fits.length === 1 ? fits[0].id : ''}" data-with-route="${r.id}">Sail this route</button>`;
  const path = routePath(r);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#map').innerHTML = `<svg viewBox="0 0 400 560" role="img" aria-label="Map of the Romanian coast showing the route to ${r.stop}">
    <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff10"/></pattern></defs>
    <rect width="400" height="560" fill="url(#grid)"/>
    <path d="${coast} H0 V0Z" fill="#1c3550"/><path d="${coast}" fill="none" stroke="#f2b65a" stroke-width="2"/>
    <text x="70" y="110" class="map-land">DOBROGEA</text><text x="310" y="500" class="map-sea">Black Sea</text>
    <g transform="translate(350 140)" class="compass"><circle r="20"/><path d="M0 -16 L5 0 L0 16 L-5 0Z"/><text y="-26">N</text></g>
    ${routes.filter((x) => x.id !== r.id).map((x) => `<path d="${routePath(x)}" class="map-ghost"/>`).join('')}
    <path d="${path}" class="map-route"/>
    ${still ? '' : `<circle r="6" fill="#fff8ec" stroke="#ff7a59" stroke-width="3"><animateMotion dur="5s" repeatCount="indefinite" path="${path}" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"/></circle>`}
    ${routes.map((x) => `<g class="map-stop ${x.id === r.id ? 'on' : ''}" data-route="${x.id}" transform="translate(${x.x} ${x.y})"><circle r="16" fill="transparent"/><circle r="6"/><text x="-14" y="5">${x.stop}</text></g>`).join('')}
    <g transform="translate(${harbour.x} ${harbour.y})" class="map-home"><circle r="7"/><text x="-14" y="5">Port Tomis</text></g>
  </svg>`;
}

/* ---------- Compare & FAQ ---------- */
function renderCompare() {
  const rows = [
    ['Type', (y) => y.type], ['Length', (y) => `${y.length} m`], ['Day guests', (y) => y.guests],
    ['Overnight guests', (y) => y.overnightGuests], ['Cabins', (y) => y.cabins], ['Cruising speed', (y) => `${y.speed} knots`],
    ['Crew', (y) => y.crew],
    ...trips.map((t) => [t.id === 'night' ? 'Multi-day (per day)' : `${t.name} (${t.blurb})`, (y) => $m(y.prices[t.id])]),
  ];
  $('#compare-table').innerHTML = `<thead><tr><td></td>${yachts.map((y) => `<th scope="col">${y.name}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([l, f]) => `<tr><th scope="row">${l}</th>${yachts.map((y) => `<td>${f(y)}</td>`).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><td></td>${yachts.map((y) => `<td><button type="button" class="btn outline small" data-book="${y.id}">Book ${y.name}</button></td>`).join('')}</tr></tfoot>`;
}
$('#faq-list').innerHTML = faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

/* ---------- Booking flow ---------- */
let bk;
const dlg = $('#booking');

function openBooking({ yachtId, tripId, routeId }) {
  const s = state.search || {};
  const route = B.getRoute(routeId);
  const guests = s.guests || 2;
  let y = B.getYacht(yachtId) || yachts.find((x) => !unavailable(x) && x.guests >= guests) || yachts[1];
  let trip = tripId || s.tripId || 'half';
  if (route && !B.routeAllowed(route, y, B.getTrip(trip))) trip = B.routeAllowed(route, y, B.getTrip('full')) ? 'full' : 'night';
  bk = {
    step: 1, yachtId: y.id, tripId: trip, days: 2, date: s.date || '', time: B.getTrip(trip).times[0],
    guests: Math.min(guests, B.capacity(y, trip)), routeId: route?.id || 'casino', extras: [],
    name: '', email: '', phone: '', notes: '', errors: {}, note: '',
  };
  if (bk.date && (B.dateProblem(bk.date, trip, 2, today) || B.isTaken(store.list(), y.id, bk.date, trip, 2))) bk.date = '';
  bk.month = (bk.date || first).slice(0, 7);
  $('#detail').close();
  renderBooking();
  dlg.showModal();
  dlg.scrollTop = 0;
}

function normalize() {
  const y = B.getYacht(bk.yachtId), t = B.getTrip(bk.tripId);
  const notes = [];
  if (!t.times.includes(bk.time)) bk.time = t.times[0];
  const cap = B.capacity(y, t.id);
  if (bk.guests > cap) { bk.guests = cap; notes.push(`Guests reduced to ${cap}, the limit for ${y.name} on this trip.`); }
  const r = B.getRoute(bk.routeId);
  if (!B.routeAllowed(r, y, t)) { bk.routeId = 'casino'; notes.push(`${r.name} isn't possible on this trip, so we switched to ${routes[0].name}.`); }
  if (bk.date && (B.dateProblem(bk.date, t.id, bk.days, today) || B.isTaken(store.list(), y.id, bk.date, t.id, bk.days))) {
    bk.date = ''; notes.push('That date no longer works for this trip. Please pick another.');
  }
  bk.note = notes.join(' ');
  bk.errors = {};
}

const err = (k) => (bk.errors[k] ? `<p class="error" role="alert" id="err-${k}">${esc(bk.errors[k])}</p>` : '');
const opt = (key, val, inner, extra = '') => `<button type="button" class="opt" data-set="${key}" data-val="${val}" aria-pressed="${bk[key] === val}" ${extra}>${inner}</button>`;
const stepper = (key, label, min, max) => `<div class="stepper" role="group" aria-label="${label}">
  <button type="button" data-step="${key}" data-val="-1" aria-label="Fewer ${label.toLowerCase()}" ${bk[key] <= min ? 'disabled' : ''}>−</button>
  <output aria-live="polite">${bk[key]}</output>
  <button type="button" data-step="${key}" data-val="1" aria-label="More ${label.toLowerCase()}" ${bk[key] >= max ? 'disabled' : ''}>+</button></div>`;

function shiftMonth(m, n) {
  const d = B.parseDate(m + '-01');
  d.setUTCMonth(d.getUTCMonth() + n);
  return B.toISO(d).slice(0, 7);
}
function seasonMonth(m, n) {
  let next = shiftMonth(m, n);
  while (!B.inSeason(next + '-15') && next >= first.slice(0, 7) && next <= last.slice(0, 7)) next = shiftMonth(next, n);
  return next;
}

function calendar() {
  const start = bk.month + '-01';
  const lead = (B.parseDate(start).getUTCDay() + 6) % 7;
  const booked = store.list();
  const covered = bk.date ? B.datesCovered(bk.date, bk.tripId, bk.days) : [];
  let cells = '<span></span>'.repeat(lead);
  for (let d = start; d.startsWith(bk.month); d = B.addDays(d, 1)) {
    const taken = B.isTaken(booked, bk.yachtId, d, 'half');
    const off = B.dateProblem(d, bk.tripId, bk.days, today) || B.isTaken(booked, bk.yachtId, d, bk.tripId, bk.days);
    const cls = [d === bk.date ? 'sel' : covered.includes(d) ? 'range' : '', taken ? 'taken' : ''].join(' ');
    cells += `<button type="button" class="day ${cls}" data-set="date" data-val="${d}" aria-pressed="${d === bk.date}" aria-label="${B.formatDate(d)}${taken ? ', booked' : ''}" ${off ? 'disabled' : ''}>${Number(d.slice(8))}</button>`;
  }
  return `<div class="cal">
    <div class="cal-head"><button type="button" data-month="-1" aria-label="Previous month" ${bk.month <= first.slice(0, 7) ? 'disabled' : ''}>‹</button>
    <b>${B.formatDate(start, { month: 'long', year: 'numeric' })}</b>
    <button type="button" data-month="1" aria-label="Next month" ${bk.month >= last.slice(0, 7) ? 'disabled' : ''}>›</button></div>
    <div class="cal-grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => `<small>${w}</small>`).join('')}${cells}</div>
    <p class="muted tiny">Season: 1 May – 15 October. Crossed-out days are booked.</p></div>`;
}

function step1() {
  const y = B.getYacht(bk.yachtId), t = B.getTrip(bk.tripId);
  return `${bk.note ? `<p class="notice" role="status">${esc(bk.note)}</p>` : ''}
  <fieldset><legend>Yacht</legend><div class="opts three">${yachts.map((x) => opt('yachtId', x.id, `<b>${x.name}</b><small>${x.type}</small>`)).join('')}</div></fieldset>
  <fieldset><legend>Trip length</legend><div class="opts four">${trips.map((x) => opt('tripId', x.id, `<b>${x.name}</b><small>${$m(y.prices[x.id])}${x.id === 'night' ? '/day' : ` · ${x.blurb}`}</small>`)).join('')}</div>
    ${t.id === 'night' ? `<div class="inline"><span>Number of days <small class="muted">${LONG_STAY_DISCOUNT * 100}% off from ${LONG_STAY_NIGHTS} days</small></span>${stepper('days', 'Days', 2, MAX_NIGHTS)}</div>` : ''}${err('days')}</fieldset>
  <fieldset><legend>Departure date</legend>${calendar()}${err('date')}</fieldset>
  <div class="two-col">
    <fieldset><legend>Guests <small class="muted">max ${B.capacity(y, t.id)}</small></legend>${stepper('guests', 'Guests', 1, B.capacity(y, t.id))}${err('guests')}</fieldset>
    <fieldset><legend>Departure time</legend><div class="opts">${t.times.map((x) => opt('time', x, `<b>${x}</b>`)).join('')}</div>${err('time')}</fieldset>
  </div>
  <fieldset><legend>Route</legend><div class="opts list">${routes.map((r) => {
    const why = B.routeBlockReason(r, y, t);
    return opt('routeId', r.id, `<b>${r.name}</b><small>${why || `≈ ${r.km} km round trip`}</small>`, why ? 'disabled' : '');
  }).join('')}</div>${err('routeId')}</fieldset>`;
}

function step2() {
  const per = { guest: 'per guest', day: 'per day', booking: 'per booking' };
  return `<fieldset><legend>Make it special <small class="muted">optional</small></legend><div class="extras">${extras.map((e) => `
    <label class="extra"><input type="checkbox" data-extra="${e.id}" ${bk.extras.includes(e.id) ? 'checked' : ''}>
    <span><b>${e.name}</b><small>${e.note}</small></span><span class="amt">${$m(e.price)}<small>${per[e.per]}</small></span></label>`).join('')}</div></fieldset>`;
}

function field(k, label, type, ac, ph) {
  return `<label class="field">${label}<input name="${k}" type="${type}" autocomplete="${ac}" placeholder="${ph}" maxlength="120" value="${esc(bk[k])}" ${bk.errors[k] ? `aria-invalid="true" aria-describedby="err-${k}"` : ''}>${err(k)}</label>`;
}
function step3() {
  return `<fieldset><legend>Your details</legend>
    ${field('name', 'Full name', 'text', 'name', 'Ana Popescu')}
    <div class="two-col">${field('email', 'Email', 'email', 'email', 'ana@example.com')}${field('phone', 'Phone', 'tel', 'tel', '+40 721 234 567')}</div>
    <label class="field">Notes for the skipper <small class="muted">optional</small><textarea name="notes" rows="3" maxlength="500" placeholder="Celebrations, allergies, little ones on board…">${esc(bk.notes)}</textarea></label>
    <p class="notice">This is a demo. Your booking is saved only in this browser, nothing is sent and no payment is taken.</p>
    ${Object.entries(bk.errors).filter(([k]) => !['name', 'email', 'phone'].includes(k)).map(([k]) => err(k)).join('')}</fieldset>`;
}

function when(b) {
  return b.tripId === 'night'
    ? `${B.formatDate(b.date, { day: 'numeric', month: 'short' })} – ${B.formatDate(B.addDays(b.date, b.days - 1))}, ${b.time}`
    : `${B.formatDate(b.date)}, ${b.time}`;
}

function summary() {
  const y = B.getYacht(bk.yachtId), q = B.quote(bk);
  return `<aside class="summary"><div class="summary-art">${yachtArt(y)}</div><div class="summary-body">
    <h3>${y.name}</h3>
    <p>${bk.date ? when(bk) : 'No date chosen yet'}<br>${plural(bk.guests, 'guest')} · ${B.getRoute(bk.routeId).name}</p>
    <ul>${q.lines.map((l) => `<li><span>${l.label}</span><span>${$m(l.amount)}</span></li>`).join('')}</ul>
    <div class="total"><span>Total</span><b id="total">${$m(q.total)}</b></div></div></aside>`;
}

function renderBooking(focusSel) {
  const top = dlg.scrollTop;
  if (bk.step === 4) {
    const b = bk.done;
    dlg.innerHTML = `${closeBtn}<div class="done"><div class="done-mark">✓</div>
      <p class="eyebrow">Booking ${b.ref}</p><h2 id="booking-title" tabindex="-1">See you on board, <em>${esc(b.name.split(' ')[0])}</em></h2>
      <p><b>${B.getYacht(b.yachtId).name}</b> · ${B.getRoute(b.routeId).name}<br>${when(b)} · ${plural(b.guests, 'guest')} · ${$m(b.total)}</p>
      <p class="muted">Meet your skipper at Port Tomis 15 minutes early. This demo booking is saved in this browser only.</p>
      <div class="row center"><button type="button" class="btn outline" data-ics="${b.ref}">Add to calendar</button>
      <button type="button" class="btn primary" data-mine>View my bookings</button></div></div>`;
    $('#booking-title').focus();
    return;
  }
  const labels = ['Trip', 'Extras', 'Details'];
  dlg.innerHTML = `${closeBtn}<div class="bk-head"><h2 id="booking-title" tabindex="-1">Book your yacht</h2>
    <ol class="steps">${labels.map((l, i) => `<li class="${i + 1 === bk.step ? 'on' : i + 1 < bk.step ? 'past' : ''}" ${i + 1 === bk.step ? 'aria-current="step"' : ''}><span>${i + 1}</span>${l}</li>`).join('')}</ol></div>
    <form class="bk" id="bk-form" novalidate><div class="bk-main">${[step1, step2, step3][bk.step - 1]()}</div>${summary()}
    <div class="bk-foot"><span class="foot-total">${$m(B.quote(bk).total)}</span>
      ${bk.step > 1 ? '<button type="button" class="btn outline" data-back>Back</button>' : ''}
      <button type="submit" class="btn primary">${bk.step === 3 ? 'Confirm booking' : 'Continue'}</button></div></form>`;
  dlg.scrollTop = top;
  if (focusSel) {
    const el = $(focusSel, dlg);
    (el && !el.disabled ? el : $('#booking-title')).focus({ preventScroll: focusSel !== '#booking-title' });
  }
}

function showErrors() {
  renderBooking();
  const target = $('[aria-invalid]', dlg) || $('.error', dlg);
  target?.scrollIntoView({ block: 'center' });
  if (target?.matches('input')) target.focus({ preventScroll: true });
}

dlg.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const { set, val, step, month } = b.dataset;
  if (set) {
    bk[set] = val;
    normalize();
    renderBooking(`[data-set="${set}"][data-val="${val}"]`);
  } else if (step) {
    bk[step] += Number(val);
    normalize();
    renderBooking(`[data-step="${step}"][data-val="${val}"]`);
  } else if (month) {
    bk.month = seasonMonth(bk.month, Number(month));
    renderBooking(`[data-month="${month}"]`);
  } else if ('back' in b.dataset) {
    bk.step--; bk.errors = {};
    renderBooking('#booking-title');
  }
});
dlg.addEventListener('change', (e) => {
  const id = e.target.dataset.extra;
  if (!id) return;
  bk.extras = e.target.checked ? [...bk.extras, id] : bk.extras.filter((x) => x !== id);
  $('.summary', dlg).outerHTML = summary();
  $('.foot-total', dlg).textContent = $m(B.quote(bk).total);
});
dlg.addEventListener('input', (e) => {
  if (e.target.name in bk) bk[e.target.name] = e.target.value;
});
dlg.addEventListener('submit', (e) => {
  e.preventDefault();
  bk.note = '';
  if (bk.step === 1) bk.errors = B.validateTrip(bk, store.list(), today);
  else if (bk.step === 3) {
    const res = store.add(bk, today);
    bk.errors = res.errors || {};
    if (res.booking) { bk.done = res.booking; refresh(); }
  }
  if (Object.keys(bk.errors).length) return showErrors();
  bk.step++;
  renderBooking('#booking-title');
  dlg.scrollTop = 0;
});

/* ---------- My bookings ---------- */
let confirming = null;
function renderMine(msg = '') {
  const list = store.list();
  $('#mine').innerHTML = `${closeBtn}<div class="mine"><h2 id="mine-title">My bookings</h2>
    ${msg ? `<p class="notice" role="status">${esc(msg)}</p>` : ''}
    ${list.length ? `<p class="muted tiny">Demo bookings saved in this browser.</p>${list.map((b) => {
      const y = B.getYacht(b.yachtId);
      const ex = extras.filter((e) => b.extras?.includes(e.id)).map((e) => e.name).join(', ');
      return `<article class="ticket"><div class="ticket-art">${yachtArt(y)}</div><div>
        <p class="eyebrow">${esc(b.ref)} · ${B.getTrip(b.tripId).name}</p><h3>${y.name} · ${B.getRoute(b.routeId).name}</h3>
        <p>${when(b)}<br>${plural(Number(b.guests), 'guest')} · ${esc(b.name)}${ex ? `<br><small class="muted">${ex}</small>` : ''}</p>
        <p><b>${$m(Number(b.total) || 0)}</b></p>
        <div class="row">${confirming === b.ref
          ? `<span>Cancel this booking?</span><button type="button" class="btn danger small" data-cancel="${esc(b.ref)}">Yes, cancel</button><button type="button" class="btn outline small" data-keep>Keep it</button>`
          : `<button type="button" class="btn outline small" data-ics="${esc(b.ref)}">Add to calendar</button><button type="button" class="link" data-ask="${esc(b.ref)}">Cancel booking</button>`}</div>
      </div></article>`;
    }).join('')}` : `<div class="empty"><p>No bookings yet. The sea is waiting.</p><button type="button" class="btn primary" data-book="">Book a yacht</button></div>`}</div>`;
}
function openMine() {
  confirming = null;
  dlg.close();
  renderMine();
  $('#mine').showModal();
}
function refresh() {
  const n = store.list().length;
  $('#booking-count').textContent = n;
  $('#booking-count').hidden = !n;
  renderFleet();
}
function downloadICS(ref) {
  const b = store.list().find((x) => x.ref === ref);
  if (!b) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([B.toICS(b)], { type: 'text/calendar' }));
  a.download = `${b.ref}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------- Global wiring ---------- */
function setCurrency(c) {
  state.currency = c;
  try { storage?.setItem('solaceandco.charters.currency', c); } catch { /* ignore */ }
  $$('[data-currency]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.currency === c));
  renderFleet();
  renderCompare();
}

function setMenu(open) {
  $('#nav').classList.toggle('open', open);
  $('#burger').setAttribute('aria-expanded', open);
}
$('#burger').addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
$('#menu').addEventListener('click', () => setMenu(false));
$('#open-bookings').addEventListener('click', openMine);
const onScroll = () => $('#nav').classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.addEventListener('click', (e) => {
  if (e.target instanceof HTMLDialogElement) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
    return;
  }
  const el = e.target.closest('button, [data-route]');
  if (!el) return;
  const d = el.dataset;
  if ('close' in d) el.closest('dialog').close();
  else if (d.currency) setCurrency(d.currency);
  else if (d.detail) openDetail(d.detail);
  else if ('book' in d) { $('#mine').close(); openBooking({ yachtId: d.book, tripId: d.trip, routeId: d.withRoute }); }
  else if (d.route) {
    state.route = d.route;
    renderRoutes();
    if (el.tagName === 'BUTTON') $(`button[data-route="${d.route}"]`).focus({ preventScroll: true });
  } else if (d.ics) downloadICS(d.ics);
  else if ('mine' in d) openMine();
  else if (d.ask) { confirming = d.ask; renderMine(); $('[data-keep]').focus(); }
  else if ('keep' in d) { confirming = null; renderMine(); }
  else if (d.cancel) { store.cancel(d.cancel); confirming = null; refresh(); renderMine(`Booking ${d.cancel} was cancelled.`); }
});
addEventListener('storage', refresh);

setCurrency(state.currency);
renderRoutes();
refresh();
