# Whiteboard tutor protocol — v1.2 draft (experimental geometry ops)

> Experimental prototype for [#7](https://github.com/molly554/whiteboard-ai-tutor/issues/7).
> It extends the frozen v1 protocol with one geometry operation, `mark_intersection`, which computes
> the intersection of two existing straight `line` segments in code and lowers to ordinary v1 primitives.
>
> The frozen v1 prompt (`PROTOCOL.md` / `PROTOCOL.en.md`), existing v1 operations, recorded model
> outputs, and published benchmark scores are untouched.

## 1. Operation: `mark_intersection`

```json
{
  "op": "mark_intersection",
  "id": "eq",
  "a": "demand",
  "b": "supply",
  "label": "Equilibrium",
  "color": "red",
  "radius": 8,
  "size": 30,
  "offset": "e",
  "extend": false
}
```

| field | required | default | meaning |
|---|---|---|---|
| `id` | yes | — | unique identifier for the intersection marker (the optional label is given `id + ".label"`) |
| `a`, `b` | yes | — | distinct IDs of two existing `line` objects currently on the board |
| `label` | no | omitted | optional text label placed at a deterministic offset from the intersection point |
| `color` | no | `"red"` | one of `ink`, `blue`, `red`, `green`, `gray` |
| `radius` | no | `8` | marker dot radius in board units |
| `size` | no | `30` | label font size in board units (protocol recommends `28–34`) |
| `offset` | no | `"ne"` | deterministic label placement relative to the point: `"n"`, `"ne"`, `"e"`, `"se"`, `"s"`, `"sw"`, `"w"`, `"nw"`, or `{ "dx": number, "dy": number }` |
| `extend` | no | `false` | when `false`, the intersection must lie on both finite line segments; when `true`, the intersection of the extended infinite lines is allowed |

## 2. Explicit edge-case behavior

Every failure is reported explicitly by both the player and the linter (`INTERSECTION_*` hard error) rather than guessing or silently placing a dot at a fallback coordinate:

- **Missing or erased line (`MISSING_TARGET`)**: refused if `a` or `b` is not currently present on the board.
- **Non-line target (`NOT_A_LINE`)**: refused if `a` or `b` is not a `line` op (for example `rect`, `path`, `ellipse`, or `write`).
- **Degenerate line (`DEGENERATE_LINE`)**: refused if either line segment has zero length (`(x1, y1) == (x2, y2)`).
- **Parallel lines (`PARALLEL`)**: refused when direction vectors are parallel within scale-invariant tolerance and the lines are separated.
- **Collinear / coincident lines (`COINCIDENT`)**: refused when the two lines are collinear (overlapping or touching along the same line), because they do not define a unique transverse intersection.
- **Outside segments (`OUTSIDE_SEGMENT`)**: when `extend` is `false` (default), refused if the infinite-line intersection lies outside either finite segment (`t < 0`, `t > 1`, `u < 0`, or `u > 1`, within `1e-6` endpoint tolerance). Setting `"extend": true` opts in to marking the extended-line intersection, which is still checked against board bounds (`OUT_OF_BOARD`).

## 3. Lowering to v1 primitives

When resolved at `(x, y)`, `mark_intersection` lowers cleanly to 1–2 ordinary v1 ops:

1. Dot: `{ "op": "ellipse", "id": id, "cx": x, "cy": y, "rx": radius, "ry": radius, "color": color, "width": 3, "fill": color }`
2. Optional label: `{ "op": "write", "id": id + ".label", "x": lx, "y": ly, "text": label, "size": size, "color": color, "anchor": "start" | "middle" }`

Because it lowers to v1 primitives:
- The existing linter checks `OUT_OF_BOARD`, `TEXT_OVERLAP`, and `TEXT_CROSSES_STROKE` on the computed dot and label automatically.
- `erase` with `ids: [id]` removes both the dot and its derived `id + ".label"` label.
- `Export board state` includes the resolved bounding boxes so follow-up turns see exact placed coordinates.

## 4. Scope of this prototype

This v1.2 draft covers straight `line`–`line` intersections with deterministic label placement only.
General label collision avoidance, curve/path intersections, and `annotate` are intentionally left out
of this first prototype.
