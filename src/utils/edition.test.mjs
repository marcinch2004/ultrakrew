import assert from 'node:assert/strict';
import test from 'node:test';
import { editionLine, formatEditionRange, formatRouteDay } from './edition.mjs';

test('route badges use the calendar day and month from the date string', () => {
  assert.equal(formatRouteDay('2027-01-04'), '04.01');
  assert.equal(formatRouteDay('2027-01-10'), '10.01');
  assert.equal(formatRouteDay(''), '');
});

test('the edition line keeps the slogan and appends one date range', () => {
  assert.equal(
    editionLine('550 kilometrów dla ratowania życia', '2027-01-04', '2027-01-10'),
    '550 kilometrów dla ratowania życia, 04-10 stycznia 2027',
  );
});

test('a run across two months names both', () => {
  assert.equal(formatEditionRange('2026-12-28', '2027-01-03'), '28 grudnia 2026-03 stycznia 2027');
});
