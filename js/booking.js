import { yachts, trips, routes, extras, SEASON, MAX_NIGHTS, LONG_STAY_NIGHTS, LONG_STAY_DISCOUNT, RON_PER_EUR } from './data.js';

export const getYacht = (id) => yachts.find((y) => y.id === id);
export const getTrip = (id) => trips.find((t) => t.id === id);
export const getRoute = (id) => routes.find((r) => r.id === id);

// Dates are 'YYYY-MM-DD' strings handled in UTC to avoid timezone drift.
export function parseDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + 'T00:00:00Z');
  return Number.isNaN(d.getTime()) || toISO(d) !== s ? null : d;
}
export const toISO = (d) => d.toISOString().slice(0, 10);
export function addDays(s, n) {
  const d = parseDate(s);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}
export function todayISO(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const md = (m, d) => m * 100 + d;
export function inSeason(s) {
  const d = parseDate(s);
  if (!d) return false;
  const v = md(d.getUTCMonth() + 1, d.getUTCDate());
  return v >= md(SEASON.startMonth, SEASON.startDay) && v <= md(SEASON.endMonth, SEASON.endDay);
}

export function firstBookable(today) {
  let d = addDays(today, 1);
  while (!inSeason(d)) d = addDays(d, 1);
  return d;
}
export function lastBookable(today) {
  const year = Number(firstBookable(today).slice(0, 4)) + 1;
  return `${year}-10-${String(SEASON.endDay).padStart(2, '0')}`;
}

export function daysFor(tripId, days) {
  return tripId === 'night' ? days : 1;
}
export function datesCovered(date, tripId, days) {
  return Array.from({ length: daysFor(tripId, days) }, (_, i) => addDays(date, i));
}
export const capacity = (yacht, tripId) => (tripId === 'night' ? yacht.overnightGuests : yacht.guests);

export function routeAllowed(route, yacht, trip) {
  if (!route || !yacht || !trip) return false;
  if (trip.hours < route.minHours) return false;
  if (route.fastOnly && trip.id !== 'night' && yacht.speed < 15) return false;
  return true;
}
export function routeBlockReason(route, yacht, trip) {
  if (routeAllowed(route, yacht, trip)) return '';
  if (route.fastOnly) return 'Needs a multi-day trip, or a full day on Tomis';
  return 'Needs a full day or longer';
}

export function isTaken(bookings, yachtId, date, tripId, days = 1) {
  const want = new Set(datesCovered(date, tripId, days));
  return bookings.some((b) => b.yachtId === yachtId && datesCovered(b.date, b.tripId, b.days).some((d) => want.has(d)));
}

export function dateProblem(date, tripId, days, today) {
  if (!parseDate(date)) return 'Choose a departure date.';
  if (date <= today) return 'Bookings start from tomorrow.';
  if (date > lastBookable(today)) return 'That date is too far ahead.';
  if (!datesCovered(date, tripId, days).every(inSeason)) {
    return inSeason(date) ? 'That trip runs past the end of the season on 15 October.' : 'We sail from 1 May to 15 October.';
  }
  return '';
}

export function quote({ yachtId, tripId, days, guests, extras: chosen = [] }) {
  const yacht = getYacht(yachtId);
  const trip = getTrip(tripId);
  if (!yacht || !trip) return { lines: [], total: 0 };
  const n = daysFor(tripId, days);
  const base = yacht.prices[tripId] * n;
  const lines = [{ label: tripId === 'night' ? `${yacht.name}, ${n} days` : `${yacht.name}, ${trip.name.toLowerCase()}`, amount: base }];
  if (tripId === 'night' && n >= LONG_STAY_NIGHTS) {
    lines.push({ label: `Long-stay discount (${LONG_STAY_DISCOUNT * 100}%)`, amount: -Math.round(base * LONG_STAY_DISCOUNT) });
  }
  for (const e of extras) {
    if (!chosen.includes(e.id)) continue;
    const qty = e.per === 'guest' ? guests : e.per === 'day' ? n : 1;
    lines.push({ label: qty > 1 ? `${e.name} × ${qty}` : e.name, amount: e.price * qty });
  }
  return { lines, total: lines.reduce((s, l) => s + l.amount, 0) };
}

export function validateTrip(b, bookings, today) {
  const errors = {};
  const yacht = getYacht(b.yachtId);
  const trip = getTrip(b.tripId);
  if (!yacht) errors.yachtId = 'Choose a yacht.';
  if (!trip) errors.tripId = 'Choose a trip length.';
  if (!yacht || !trip) return errors;
  const daysOk = trip.id !== 'night' || (Number.isInteger(b.days) && b.days >= 2 && b.days <= MAX_NIGHTS);
  if (!daysOk) errors.days = `Multi-day trips last 2 to ${MAX_NIGHTS} days.`;
  if (!trip.times.includes(b.time)) errors.time = 'Choose a departure time.';
  const cap = capacity(yacht, trip.id);
  if (!Number.isInteger(b.guests) || b.guests < 1) errors.guests = 'Add at least one guest.';
  else if (b.guests > cap) errors.guests = `${yacht.name} takes up to ${cap} guests on this trip.`;
  const route = getRoute(b.routeId);
  if (!route) errors.routeId = 'Choose a route.';
  else if (!routeAllowed(route, yacht, trip)) errors.routeId = routeBlockReason(route, yacht, trip) + '.';
  if (daysOk) {
    const p = dateProblem(b.date, trip.id, b.days, today);
    if (p) errors.date = p;
    else if (isTaken(bookings, yacht.id, b.date, trip.id, b.days)) errors.date = `${yacht.name} is already booked on those dates.`;
  }
  return errors;
}

export function validateContact(c) {
  const errors = {};
  if ((c.name || '').trim().length < 2) errors.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((c.email || '').trim())) errors.email = 'Enter a valid email address.';
  const digits = (c.phone || '').replace(/[\s().-]/g, '');
  if (!/^\+?\d{8,15}$/.test(digits)) errors.phone = 'Enter a valid phone number, e.g. +40 721 234 567.';
  return errors;
}

export function makeRef(rand = Math.random) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'RS-' + Array.from({ length: 6 }, () => abc[Math.floor(rand() * abc.length)]).join('');
}

export function money(eur, currency = 'EUR') {
  const sign = eur < 0 ? '−' : '';
  const v = Math.abs(eur);
  if (currency === 'RON') return `${sign}${(v * RON_PER_EUR).toLocaleString('ro-RO')} lei`;
  return `${sign}€${v.toLocaleString('en-US')}`;
}

export function formatDate(s, opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) {
  return parseDate(s).toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' });
}

export function toICS(b, stamp = new Date()) {
  const yacht = getYacht(b.yachtId);
  const trip = getTrip(b.tripId);
  const route = getRoute(b.routeId);
  const compact = (s) => s.replaceAll('-', '');
  let when;
  if (trip.id === 'night') {
    when = [`DTSTART;VALUE=DATE:${compact(b.date)}`, `DTEND;VALUE=DATE:${compact(addDays(b.date, b.days))}`];
  } else {
    const start = new Date(`${b.date}T${b.time}:00Z`);
    const end = new Date(start.getTime() + trip.hours * 3600e3);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').slice(0, 15);
    when = [`DTSTART;TZID=Europe/Bucharest:${f(start)}`, `DTEND;TZID=Europe/Bucharest:${f(end)}`];
  }
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SolaceandCo. Charters//Booking//EN', 'BEGIN:VEVENT',
    `UID:${b.ref}@solaceandco.charters`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    ...when,
    `SUMMARY:${yacht.name} charter (${b.ref})`,
    'LOCATION:Port Tomis\\, Constanța\\, Romania',
    `DESCRIPTION:${trip.name} · ${route.name} · ${b.guests} guests`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

// Storage lives behind this small interface so it can be swapped for a server later.
const KEY = 'solaceandco.charters.bookings.v1';
export function createStore(storage) {
  let memory = [];
  const valid = (b) => b && typeof b.ref === 'string' && getYacht(b.yachtId) && getTrip(b.tripId) && getRoute(b.routeId) &&
    parseDate(b.date) && Number.isInteger(b.days) && b.days >= 1 && b.days <= MAX_NIGHTS && /^\d{2}:\d{2}$/.test(b.time);
  const read = () => {
    try {
      const raw = JSON.parse(storage.getItem(KEY) || '[]');
      memory = Array.isArray(raw) ? raw.filter(valid) : [];
    } catch { /* keep in-memory copy */ }
    return memory;
  };
  const write = (list) => {
    memory = list;
    try { storage.setItem(KEY, JSON.stringify(list)); } catch { /* storage unavailable */ }
  };
  return {
    list: () => [...read()].sort((a, b) => a.date.localeCompare(b.date)),
    add(b, today) {
      const list = read();
      const errors = { ...validateTrip(b, list, today), ...validateContact(b) };
      if (Object.keys(errors).length) return { errors };
      const booking = {
        ref: makeRef(), yachtId: b.yachtId, tripId: b.tripId, days: daysFor(b.tripId, b.days), date: b.date, time: b.time,
        guests: b.guests, routeId: b.routeId, extras: extras.filter((e) => b.extras?.includes(e.id)).map((e) => e.id),
        name: b.name.trim(), email: b.email.trim(), phone: b.phone.trim(), notes: (b.notes || '').trim().slice(0, 500),
        total: quote(b).total,
      };
      write([...list, booking]);
      return { booking };
    },
    cancel(ref) { write(read().filter((b) => b.ref !== ref)); },
  };
}
