import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  validateMarkIntersection,
  intersectSegments,
  labelPosition,
  lowerMarkIntersection,
} = require('../player/ops/geometry.js');

test('intersectSegments finds exact crossing of diagonal and axis-aligned segments', () => {
  const diag = intersectSegments(
    { x1: 200, y1: 600, x2: 600, y2: 200 },
    { x1: 200, y1: 200, x2: 600, y2: 600 },
  );
  assert.deepEqual(diag, { ok: true, x: 400, y: 400, t: 0.5, u: 0.5, onSegments: true });

  const hv = intersectSegments(
    { x1: 100, y1: 300, x2: 500, y2: 300 },
    { x1: 250, y1: 100, x2: 250, y2: 500 },
  );
  assert.deepEqual(hv, { ok: true, x: 250, y: 300, t: 0.38, u: 0.5, onSegments: true });
});

test('intersectSegments accepts shared endpoints (L-corner and T-junction)', () => {
  const corner = intersectSegments(
    { x1: 100, y1: 500, x2: 500, y2: 500 },
    { x1: 100, y1: 500, x2: 100, y2: 200 },
  );
  assert.equal(corner.ok, true);
  assert.equal(corner.x, 100);
  assert.equal(corner.y, 500);
  assert.equal(corner.onSegments, true);

  const tjunction = intersectSegments(
    { x1: 100, y1: 500, x2: 500, y2: 500 },
    { x1: 300, y1: 500, x2: 300, y2: 300 },
  );
  assert.equal(tjunction.ok, true);
  assert.equal(tjunction.x, 300);
  assert.equal(tjunction.y, 500);
});

test('intersectSegments rejects parallel non-collinear lines explicitly', () => {
  const res = intersectSegments(
    { x1: 100, y1: 200, x2: 500, y2: 400 },
    { x1: 100, y1: 260, x2: 500, y2: 460 },
  );
  assert.equal(res.ok, false);
  assert.equal(res.code, 'PARALLEL');
});

test('intersectSegments rejects coincident and collinear lines explicitly', () => {
  const overlap = intersectSegments(
    { x1: 100, y1: 200, x2: 500, y2: 200 },
    { x1: 200, y1: 200, x2: 600, y2: 200 },
  );
  assert.equal(overlap.ok, false);
  assert.equal(overlap.code, 'COINCIDENT');

  const touchingCollinear = intersectSegments(
    { x1: 100, y1: 100, x2: 300, y2: 300 },
    { x1: 300, y1: 300, x2: 500, y2: 500 },
  );
  assert.equal(touchingCollinear.ok, false);
  assert.equal(touchingCollinear.code, 'COINCIDENT');
});

test('intersectSegments rejects intersections outside segments unless extend: true', () => {
  const a = { x1: 100, y1: 100, x2: 200, y2: 200 };
  const b = { x1: 300, y1: 400, x2: 500, y2: 200 };

  const strict = intersectSegments(a, b);
  assert.equal(strict.ok, false);
  assert.equal(strict.code, 'OUTSIDE_SEGMENT');
  assert.equal(strict.x, 350);
  assert.equal(strict.y, 350);

  const extended = intersectSegments(a, b, { extend: true });
  assert.deepEqual(extended, { ok: true, x: 350, y: 350, t: 2.5, u: 0.25, onSegments: false });
});

test('intersectSegments rejects zero-length degenerate lines', () => {
  const res = intersectSegments(
    { x1: 200, y1: 200, x2: 200, y2: 200 },
    { x1: 100, y1: 100, x2: 300, y2: 300 },
  );
  assert.equal(res.ok, false);
  assert.equal(res.code, 'DEGENERATE_LINE');
});

test('lowerMarkIntersection validates targets and lowers to v1 ellipse + optional write', () => {
  const board = new Map([
    ['s', { op: 'line', spec: { op: 'line', id: 's', x1: 200, y1: 600, x2: 600, y2: 200 } }],
    ['d', { op: 'line', spec: { op: 'line', id: 'd', x1: 200, y1: 200, x2: 600, y2: 600 } }],
    ['box', { op: 'rect', spec: { op: 'rect', id: 'box', x: 50, y: 50, w: 100, h: 100 } }],
  ]);

  const missing = lowerMarkIntersection({ op: 'mark_intersection', id: 'm1', a: 's', b: 'nope' }, board);
  assert.equal(missing.ok, false);
  assert.equal(missing.code, 'MISSING_TARGET');

  const notLine = lowerMarkIntersection({ op: 'mark_intersection', id: 'm2', a: 's', b: 'box' }, board);
  assert.equal(notLine.ok, false);
  assert.equal(notLine.code, 'NOT_A_LINE');

  const dotOnly = lowerMarkIntersection({ op: 'mark_intersection', id: 'eq', a: 's', b: 'd' }, board);
  assert.equal(dotOnly.ok, true);
  assert.equal(dotOnly.ops.length, 1);
  assert.deepEqual(dotOnly.ops[0], {
    op: 'ellipse', id: 'eq', cx: 400, cy: 400, rx: 8, ry: 8, color: 'red', width: 3, fill: 'red',
  });

  const labeled = lowerMarkIntersection(
    { op: 'mark_intersection', id: 'eq', a: 's', b: 'd', label: 'E', color: 'blue', radius: 10, size: 32, offset: 'e' },
    board,
  );
  assert.equal(labeled.ok, true);
  assert.equal(labeled.ops.length, 2);
  assert.equal(labeled.ops[1].op, 'write');
  assert.equal(labeled.ops[1].id, 'eq.label');
  assert.equal(labeled.ops[1].text, 'E');
  assert.equal(labeled.ops[1].color, 'blue');
  assert.ok(labeled.ops[1].x > 410);
});

test('labelPosition is deterministic across all compass offsets and explicit {dx, dy}', () => {
  for (const dir of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']) {
    const p1 = labelPosition(500, 400, 'E1', { radius: 8, size: 30, offset: dir });
    const p2 = labelPosition(500, 400, 'E1', { radius: 8, size: 30, offset: dir });
    assert.deepEqual(p1, p2);
    assert.ok(['start', 'middle'].includes(p1.anchor));
  }
  const n = labelPosition(500, 400, 'E1', { offset: 'n' });
  const s = labelPosition(500, 400, 'E1', { offset: 's' });
  const e = labelPosition(500, 400, 'E1', { offset: 'e' });
  const w = labelPosition(500, 400, 'E1', { offset: 'w' });
  assert.ok(n.y < 400 && s.y > 400);
  assert.ok(e.x > 500 && w.x < 500);

  const custom = labelPosition(500, 400, 'E1', { offset: { dx: -40, dy: 25 } });
  assert.deepEqual(custom, { x: 460, y: 425, anchor: 'start' });
});

test('validateMarkIntersection catches malformed fields', () => {
  assert.equal(validateMarkIntersection({ op: 'mark_intersection', id: 'p', a: 'l1', b: 'l2' }), null);
  assert.match(validateMarkIntersection({ op: 'mark_intersection', id: 'p', a: 'l1', b: 'l1' }), /distinct/);
  assert.match(validateMarkIntersection({ op: 'mark_intersection', id: 'p', a: 'l1', b: 'l2', color: 'purple' }), /color/);
  assert.match(validateMarkIntersection({ op: 'mark_intersection', id: 'p', a: 'l1', b: 'l2', radius: 0 }), /radius/);
  assert.match(validateMarkIntersection({ op: 'mark_intersection', id: 'p', a: 'l1', b: 'l2', offset: 'up' }), /offset/);
  assert.match(validateMarkIntersection({ op: 'mark_intersection', id: 'p', a: 'l1', b: 'l2', extend: 'yes' }), /extend/);
});

test('hand-authored experimental scenarios resolve every mark_intersection cleanly', async () => {
  const manifest = JSON.parse(await readFile(new URL('../scenarios/experimental.json', import.meta.url), 'utf8'));
  assert.ok(manifest.scripts.length >= 2);
  for (const entry of manifest.scripts) {
    const scenario = JSON.parse(await readFile(new URL('../' + entry.file, import.meta.url), 'utf8'));
    const board = new Map();
    let count = 0;
    for (const step of scenario.steps) {
      for (const op of step.ops) {
        if (op.op === 'mark_intersection') {
          count++;
          const res = lowerMarkIntersection(op, board);
          assert.equal(res.ok, true, `${entry.id} ${op.id}: ${res.reason}`);
          for (const sub of res.ops) board.set(sub.id, sub);
        } else if (op.id) {
          board.set(op.id, op);
        }
      }
    }
    assert.ok(count >= 1, `${entry.id} should exercise mark_intersection`);
  }
});
