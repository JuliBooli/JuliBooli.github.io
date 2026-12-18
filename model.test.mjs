import test from 'node:test';
import assert from 'node:assert/strict';
import { seed, step, edit } from './model.mjs';

test('R-pentomino is centered on a rectangular field', () => {
  assert.deepEqual(seed(7, 5), new Set([10, 11, 16, 17, 24]));
});

test('blinker oscillates without mutating the previous generation', () => {
  const start = new Set([11, 12, 13]);
  const next = step(start, 5, 5);
  assert.deepEqual(next, new Set([7, 12, 17]));
  assert.deepEqual(step(next, 5, 5), start);
});

test('births do not wrap across either boundary', () => {
  assert.deepEqual(step(new Set([0, 5, 10]), 5, 5), new Set([5, 6]));
  assert.deepEqual(step(new Set([0, 1, 2]), 5, 5), new Set([1, 6]));
});

test('taps toggle, repeated painting and removal are idempotent', () => {
  const empty = new Set();
  const live = edit(empty, 3, 'toggle');
  assert.deepEqual(live, new Set([3]));
  assert.deepEqual(edit(live, 3, 'toggle'), empty);
  assert.deepEqual(edit(edit(empty, 3, 'add'), 3, 'add'), live);
  assert.deepEqual(edit(edit(live, 3, 'remove'), 3, 'remove'), new Set());
});
