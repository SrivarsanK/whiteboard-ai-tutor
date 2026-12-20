/* Experimental protocol v1.2 draft — geometry operations (mark_intersection).
 *
 * Pure, deterministic geometry helpers shared between player/index.html (plain <script>)
 * and Node unit tests (CommonJS / ESM via module.exports). Does not mutate board state
 * or alter any frozen v1 operation.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.WBGeometryOps = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var BOARD_W = 1600;
  var BOARD_H = 900;
  var ANGLE_EPS = 1e-9;
  var COLLINEAR_EPS = 1e-6;
  var SEG_EPS = 1e-6;

  var VALID_COLORS = { ink: 1, blue: 1, red: 1, green: 1, gray: 1 };
  var VALID_OFFSETS = { n: 1, ne: 1, e: 1, se: 1, s: 1, sw: 1, w: 1, nw: 1 };

  function isFiniteNum(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function round2(n) {
    var r = Math.round(n * 100) / 100;
    return Object.is(r, -0) ? 0 : r;
  }

  function estimateTextWidth(text, size) {
    var lines = String(text).split('\n');
    var maxW = 0;
    for (var i = 0; i < lines.length; i++) {
      var w = 0;
      var line = lines[i];
      for (var j = 0; j < line.length; j++) {
        w += /[\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]/.test(line[j]) ? size : size * 0.52;
      }
      if (w > maxW) maxW = w;
    }
    return maxW;
  }

  /**
   * Schema validation for a `mark_intersection` op (before board lookup).
   * Returns an error message string, or null when valid.
   */
  function validateMarkIntersection(op) {
    if (!op || typeof op !== 'object') return 'not an object';
    if (typeof op.id !== 'string' || !op.id) return 'missing id';
    if (typeof op.a !== 'string' || !op.a) return 'mark_intersection requires string field a';
    if (typeof op.b !== 'string' || !op.b) return 'mark_intersection requires string field b';
    if (op.a === op.b) return 'mark_intersection requires two distinct line ids';
    if (op.label !== undefined && (typeof op.label !== 'string' || !op.label)) return 'label must be a non-empty string';
    if (op.color !== undefined && !VALID_COLORS[op.color]) return 'color ' + op.color + ' is not one of ink/blue/red/green/gray';
    if (op.radius !== undefined && !(isFiniteNum(op.radius) && op.radius > 0)) return 'radius must be positive';
    if (op.size !== undefined && !(isFiniteNum(op.size) && op.size > 0)) return 'size must be positive';
    if (op.extend !== undefined && typeof op.extend !== 'boolean') return 'extend must be a boolean';
    if (op.offset !== undefined) {
      if (typeof op.offset === 'string') {
        if (!VALID_OFFSETS[op.offset]) return 'offset must be one of n/ne/e/se/s/sw/w/nw or {dx, dy}';
      } else if (op.offset && typeof op.offset === 'object' && !Array.isArray(op.offset)) {
        if (!isFiniteNum(op.offset.dx) || !isFiniteNum(op.offset.dy)) return 'offset object requires numeric dx and dy';
      } else {
        return 'offset must be one of n/ne/e/se/s/sw/w/nw or {dx, dy}';
      }
    }
    return null;
  }

  /**
   * Computes the intersection of two 2D straight line segments A and B.
   *
   * Returns:
   *  - { ok: true, x, y, t, u, onSegments }
   *  - { ok: false, code: 'DEGENERATE_LINE' | 'PARALLEL' | 'COINCIDENT' | 'OUTSIDE_SEGMENT', reason, ... }
   */
  function intersectSegments(a, b, opts) {
    var extend = !!(opts && opts.extend);
    var rx = a.x2 - a.x1;
    var ry = a.y2 - a.y1;
    var sx = b.x2 - b.x1;
    var sy = b.y2 - b.y1;

    var lenA = Math.hypot(rx, ry);
    var lenB = Math.hypot(sx, sy);
    if (lenA <= ANGLE_EPS || lenB <= ANGLE_EPS) {
      return { ok: false, code: 'DEGENERATE_LINE', reason: 'line segment has zero length' };
    }

    var denom = rx * sy - ry * sx;
    var wx = b.x1 - a.x1;
    var wy = b.y1 - a.y1;

    if (Math.abs(denom) <= ANGLE_EPS * lenA * lenB) {
      var perpDist = Math.abs(wx * ry - wy * rx) / lenA;
      if (perpDist <= COLLINEAR_EPS) {
        return {
          ok: false,
          code: 'COINCIDENT',
          reason: 'lines are collinear/coincident and do not have a unique intersection point',
        };
      }
      return {
        ok: false,
        code: 'PARALLEL',
        reason: 'lines are parallel and never intersect',
      };
    }

    var t = (wx * sy - wy * sx) / denom;
    var u = (wx * ry - wy * rx) / denom;
    var x = round2(a.x1 + t * rx);
    var y = round2(a.y1 + t * ry);
    var onA = t >= -SEG_EPS && t <= 1 + SEG_EPS;
    var onB = u >= -SEG_EPS && u <= 1 + SEG_EPS;
    var onSegments = onA && onB;

    if (!onSegments && !extend) {
      return {
        ok: false,
        code: 'OUTSIDE_SEGMENT',
        reason:
          'extended lines meet at (' +
          x +
          ', ' +
          y +
          ') outside the segments (t=' +
          round2(t) +
          ', u=' +
          round2(u) +
          '); set extend: true to mark it',
        x: x,
        y: y,
        t: round2(t),
        u: round2(u),
      };
    }

    return { ok: true, x: x, y: y, t: round2(t), u: round2(u), onSegments: onSegments };
  }

  /**
   * Computes deterministic v1 `write` placement for a label anchored near (ix, iy).
   */
  function labelPosition(ix, iy, text, opts) {
    var radius = (opts && opts.radius) || 8;
    var size = (opts && opts.size) || 30;
    var offset = (opts && opts.offset) || 'ne';
    var lines = String(text).split('\n').length;
    var textH = size * (1 + (lines - 1) * 1.3);
    var gap = radius + Math.round(size * 0.45);

    if (typeof offset === 'object') {
      return { x: round2(ix + offset.dx), y: round2(iy + offset.dy), anchor: 'start' };
    }

    var estW = estimateTextWidth(text, size);
    switch (offset) {
      case 'n':
        return { x: round2(ix), y: round2(iy - gap - textH), anchor: 'middle' };
      case 's':
        return { x: round2(ix), y: round2(iy + gap), anchor: 'middle' };
      case 'e':
        return { x: round2(ix + gap), y: round2(iy - textH * 0.5), anchor: 'start' };
      case 'w':
        return { x: round2(ix - gap - estW), y: round2(iy - textH * 0.5), anchor: 'start' };
      case 'ne':
        return { x: round2(ix + gap), y: round2(iy - gap - textH * 0.9), anchor: 'start' };
      case 'se':
        return { x: round2(ix + gap), y: round2(iy + gap), anchor: 'start' };
      case 'nw':
        return { x: round2(ix - gap - estW), y: round2(iy - gap - textH * 0.9), anchor: 'start' };
      case 'sw':
        return { x: round2(ix - gap - estW), y: round2(iy + gap), anchor: 'start' };
      default:
        return { x: round2(ix + gap), y: round2(iy - gap - textH * 0.9), anchor: 'start' };
    }
  }

  /**
   * Resolves a `mark_intersection` op against a Map (or plain object) of existing board objects.
   * Each board entry may be either a live player object (`{ op, spec }`) or a raw op (`{ op: 'line', x1, ... }`).
   *
   * Lowers into 1–2 ordinary v1 ops:
   *   1. `ellipse` dot with id = op.id
   *   2. optional `write` label with id = `${op.id}.label`
   */
  function lowerMarkIntersection(op, board) {
    var schemaErr = validateMarkIntersection(op);
    if (schemaErr) {
      return { ok: false, code: 'SCHEMA', reason: schemaErr };
    }

    var lookup = function (id) {
      if (!board) return undefined;
      return typeof board.get === 'function' ? board.get(id) : board[id];
    };
    var specOf = function (entry) {
      if (!entry) return null;
      return entry.spec ? entry.spec : entry;
    };

    var specA = specOf(lookup(op.a));
    if (!specA) {
      return { ok: false, code: 'MISSING_TARGET', reason: 'line ' + op.a + ' is not on the board' };
    }
    if (specA.op !== 'line') {
      return { ok: false, code: 'NOT_A_LINE', reason: 'target ' + op.a + ' is ' + specA.op + ', expected line' };
    }

    var specB = specOf(lookup(op.b));
    if (!specB) {
      return { ok: false, code: 'MISSING_TARGET', reason: 'line ' + op.b + ' is not on the board' };
    }
    if (specB.op !== 'line') {
      return { ok: false, code: 'NOT_A_LINE', reason: 'target ' + op.b + ' is ' + specB.op + ', expected line' };
    }

    var hit = intersectSegments(specA, specB, { extend: !!op.extend });
    if (!hit.ok) {
      return hit;
    }

    var color = op.color || 'red';
    var radius = op.radius !== undefined ? op.radius : 8;
    var size = op.size !== undefined ? op.size : 30;
    var ops = [
      {
        op: 'ellipse',
        id: op.id,
        cx: hit.x,
        cy: hit.y,
        rx: radius,
        ry: radius,
        color: color,
        width: 3,
        fill: color,
      },
    ];

    if (op.label) {
      var pos = labelPosition(hit.x, hit.y, op.label, {
        radius: radius,
        size: size,
        offset: op.offset || 'ne',
      });
      ops.push({
        op: 'write',
        id: op.id + '.label',
        x: pos.x,
        y: pos.y,
        text: op.label,
        size: size,
        color: color,
        anchor: pos.anchor,
      });
    }

    return {
      ok: true,
      point: { x: hit.x, y: hit.y, t: hit.t, u: hit.u, onSegments: hit.onSegments },
      ops: ops,
    };
  }

  return {
    BOARD_W: BOARD_W,
    BOARD_H: BOARD_H,
    validateMarkIntersection: validateMarkIntersection,
    intersectSegments: intersectSegments,
    labelPosition: labelPosition,
    lowerMarkIntersection: lowerMarkIntersection,
  };
});
