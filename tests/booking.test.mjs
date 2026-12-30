import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../public/js/booking.js';
import { yachts } from '../public/js/data.js';

const today = '2026-12-30';
const base = { yachtId: 'briza', tripId: 'half', days: 2, date: '2027-06-10', time: '09:00', guests: 4, routeId: 'casino', extras: [], name: 'Ana Pop', email: 'ana@example.com', phone: '+40 721 234 567' };
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('fleet has three distinct yachts', () => {
  assert.equal(new Set(yachts.map((y) => y.type)).size, 3);
});

test('season and date rules', () => {
  assert.equal(B.firstBookable(today), '2027-05-01');
  assert.equal(B.firstBookable('2027-07-01'), '2027-07-02');
  assert.equal(B.parseDate('2027-02-30'), null);
  assert.ok(B.dateProblem('2027-01-10', 'half', 1, today));
  assert.ok(B.dateProblem('2027-06-10', 'half', 1, '2027-06-10'));
  assert.ok(B.dateProblem('2027-10-14', 'night', 3, today));
  assert.equal(B.dateProblem('2027-10-14', 'night', 2, today), '');
});

test('quote adds extras and long-stay discount', () => {
  assert.equal(B.quote(base).total, 320);
  assert.equal(B.quote({ ...base, extras: ['wine', 'photo'] }).total, 320 + 100 + 150);
  assert.equal(B.quote({ ...base, tripId: 'night', days: 5, extras: ['chef'] }).total, 2400 - 240 + 1100);
});

test('validation enforces capacity and routes', () => {
  assert.deepEqual(B.validateTrip(base, [], today), {});
  assert.ok(B.validateTrip({ ...base, guests: 7 }, [], today).guests);
  assert.ok(B.validateTrip({ ...base, tripId: 'night', time: '10:00', guests: 5 }, [], today).guests);
  assert.ok(B.validateTrip({ ...base, routeId: 'midia' }, [], today).routeId);
  assert.ok(B.validateTrip({ ...base, tripId: 'full', time: '09:30', routeId: 'vama' }, [], today).routeId);
  assert.deepEqual(B.validateTrip({ ...base, yachtId: 'tomis', tripId: 'full', time: '09:30', routeId: 'vama' }, [], today), {});
  assert.equal(Object.keys(B.validateContact({ name: '', email: 'x', phone: '1' })).length, 3);
});

test('store prevents double booking and frees dates on cancel', () => {
  const s = B.createStore(mem());
  const { booking } = s.add({ ...base, tripId: 'night', days: 3, time: '10:00' }, today);
  assert.ok(booking.ref.startsWith('RS-'));
  assert.ok(s.add({ ...base, date: '2027-06-12' }, today).errors.date);
  assert.ok(s.add({ ...base, yachtId: 'delfin' }, today).booking);
  s.cancel(booking.ref);
  assert.ok(s.add(base, today).booking);
});

test('store survives missing or corrupt storage', () => {
  const s = B.createStore(null);
  s.add(base, today);
  assert.equal(s.list().length, 1);
  const m = mem(); m.setItem('robsailboats.bookings.v1', '{bad');
  assert.deepEqual(B.createStore(m).list(), []);
});

test('currency and calendar export', () => {
  assert.equal(B.money(1900), '€1,900');
  assert.equal(B.money(300, 'RON'), '1.500 lei');
  const ics = B.toICS({ ...base, ref: 'RS-ABC' });
  assert.match(ics, /DTEND;TZID=Europe\/Bucharest:20270610T130000/);
});
