"""Round-2 summary: how long each step takes to arrive, what a board costs, how often a call fails.

  python bench/aggregate_round2.py <phase> <out_dir>

Reads results/runs/<phase>.jsonl (runs recorded with per-chunk timing) and writes into <out_dir>:
  calls.csv     one row per call (UTF-8 with BOM, opens in Excel)
  summary.json  one entry per model
No API calls. Picture quality is not judged here.

A stroke that leaves out its "op" field gets the type its other fields imply (see infer_op). draws_as_is counts
boards without that fallback; every other number covers the boards that draw with it.
"""
import csv
import json
import math
import os
import re
import statistics
import sys

import config
from common import ROOT, parse_output, validate_op

CJK_PER_SECOND = 4.5      # spoken Chinese, characters per second
LATIN_PER_SECOND = 15.0   # spoken English, characters per second (1,500 characters is about 100 s)
NOTICEABLE_STALL = 1.0    # seconds of waiting between two steps that we count as "the lesson stopped"


def infer_op(op):
    """The fallback: text is a write, x1 y1 x2 y2 a line, cx cy rx ry an ellipse, x y w h a rect."""
    if not isinstance(op, dict) or "op" in op:
        return op
    has = lambda *k: all(x in op for x in k)
    kind = ("write" if has("text") else "line" if has("x1", "y1", "x2", "y2") else "ellipse" if has("cx", "cy", "rx", "ry")
            else "rect" if has("x", "y", "w", "h") else "path" if has("d")
            else "erase" if any(x in op for x in ("ids", "region", "all")) else None)
    return dict(op, op=kind) if kind else op


def step_end_offsets(text):
    """Character offsets of the closing brace of every step object (depth 2 inside the root object)."""
    out, depth, in_str, esc = [], 0, False, False
    start = text.find("{")
    if start < 0:
        return out
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            if depth == 2:
                out.append(i)
            depth -= 1
            if depth == 0:
                break
    return out


def time_at(chunks, offset):
    for seconds, received in chunks:
        if received >= offset + 1:
            return seconds
    return None


def speech_seconds(say):
    cjk = len(re.findall("[一-鿿]", say))
    return cjk / CJK_PER_SECOND + (len(say) - cjk) / LATIN_PER_SECOND


def analyse(rec, fallback=True):
    u = rec["usage"]
    t = rec["t"]
    obj, _ = parse_output(rec["text"])
    steps = obj.get("steps") if isinstance(obj, dict) and isinstance(obj.get("steps"), list) else []
    steps = [s for s in steps if isinstance(s, dict)]
    draws = bad_ops = 0
    for s in steps:
        for op in s.get("ops") or []:
            if fallback:
                op = infer_op(op)
            if validate_op(op):
                bad_ops += 1
            elif op.get("op") != "erase":
                draws += 1
    says = [str(s.get("say") or "") for s in steps]
    chunks = t.get("chunks") or []
    done_at = [x for x in (time_at(chunks, o) for o in step_end_offsets(rec["text"])) if x is not None]

    if rec["http"] != 200 or rec["error"]:
        outcome = "call failed"
    elif obj is None:
        outcome = "cut off" if rec["finish"] in ("length", "max_tokens") else "unreadable"
    elif draws == 0:
        outcome = "blank board"
    else:
        outcome = "ok"

    stall = longest = None
    if outcome == "ok" and done_at and len(done_at) == len(says):
        stall = longest = 0.0
        free_at = done_at[0] + speech_seconds(says[0])
        for ready, say in zip(done_at[1:], says[1:]):
            wait = max(0.0, ready - free_at)
            stall += wait
            longest = max(longest, wait)
            free_at = max(free_at, ready) + speech_seconds(say)

    return {
        "model": rec["model"], "scenario": rec["scenario"], "kind": rec["kind"], "repeat": rec["rep"],
        "outcome_as_is": outcome if not fallback else analyse(rec, fallback=False)["outcome"], "outcome": outcome, "first_stroke_s": t.get("first_op"), "first_step_s": done_at[0] if done_at else None,
        "all_done_s": t.get("end"), "steps": len(steps), "step_done_at_s": " ".join("%.1f" % x for x in done_at),
        "wait_total_s": None if stall is None else round(stall, 1), "wait_longest_s": None if longest is None else round(longest, 1),
        "narration_chars": sum(len(x) for x in says), "drawing_ops": draws, "invalid_ops": bad_ops,
        "input_tokens": u.get("input"), "output_tokens": u.get("output"), "thinking_tokens": u.get("thinking") or 0,
        "cost_usd": round(rec.get("cost") or 0, 6), "peak": rec.get("peak"), "finish": rec.get("finish"),
        "error": (rec.get("error") or "")[:300], "run_id": rec["run_id"],
    }


def pct(values, q):
    v = sorted(x for x in values if x is not None)
    if not v:
        return None
    k = (len(v) - 1) * q
    lo, hi = math.floor(k), math.ceil(k)
    return round(v[lo] + (v[hi] - v[lo]) * (k - lo), 2)


def main():
    phase, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    latest, spent, attempts = {}, {}, 0
    for ln in open(os.path.join(ROOT, "results", "runs", phase + ".jsonl"), encoding="utf-8"):
        if not ln.strip():
            continue
        rec = json.loads(ln)
        attempts += 1
        spent[rec["model"]] = spent.get(rec["model"], 0) + (rec.get("cost") or 0)
        latest[(rec["model"], rec["scenario"], rec["rep"])] = rec      # a resumed call replaces its failed attempt
    rows = [analyse(r) for r in latest.values()]
    rows.sort(key=lambda r: (r["model"], r["scenario"], r["repeat"]))
    with open(os.path.join(out_dir, "calls.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)

    summary = {"phase": phase, "attempts": attempts, "models": {}}
    for m in sorted({r["model"] for r in rows}):
        rs = [r for r in rows if r["model"] == m]
        ok = [r for r in rs if r["outcome"] == "ok"]
        lessons = [r for r in ok if r["kind"] == "lesson"]
        waited = [r for r in ok if r["wait_longest_s"] is not None]
        gaps = []
        for r in ok:
            d = [float(x) for x in r["step_done_at_s"].split()]
            gaps += [b - a for a, b in zip(d, d[1:])]
        price_in = lambda r: (config.MODELS[m]["price"].get("a") or config.MODELS[m]["price"]["peak" if r["peak"] else "off"])[0]
        outcomes = {}
        for r in rs:
            outcomes[r["outcome"]] = outcomes.get(r["outcome"], 0) + 1
        summary["models"][m] = {
            "calls": len(rs), "draws_as_is": sum(1 for r in rs if r["outcome_as_is"] == "ok"), "draws": len(ok),
            "outcomes": outcomes, "spent_usd": round(spent.get(m, 0), 4),
            "cost_per_lesson_usd": round(statistics.mean([r["cost_usd"] for r in lessons]), 4) if lessons else None,
            "first_stroke_s": {"p50": pct([r["first_stroke_s"] for r in ok], .5), "p90": pct([r["first_stroke_s"] for r in ok], .9)},
            "first_step_s": {"p50": pct([r["first_step_s"] for r in ok], .5), "p90": pct([r["first_step_s"] for r in ok], .9)},
            "later_step_s": {"p50": pct(gaps, .5), "p90": pct(gaps, .9)},
            "all_done_s": {"p50": pct([r["all_done_s"] for r in ok], .5), "p90": pct([r["all_done_s"] for r in ok], .9)},
            "boards_that_stop": sum(1 for r in waited if r["wait_longest_s"] > NOTICEABLE_STALL), "boards_timed": len(waited),
            "longest_wait_s_p90": pct([r["wait_longest_s"] for r in waited], .9),
            "cost_per_board_usd": round(sum(r["cost_usd"] for r in ok) / len(ok), 5) if ok else None,
            "cost_per_board_plus_3k_input_usd": round(sum(r["cost_usd"] + 3000 * price_in(r) / 1e6 for r in ok) / len(ok), 5) if ok else None,
            "narration_chars_per_lesson": round(statistics.mean([r["narration_chars"] for r in lessons])) if lessons else None,
            "steps_per_lesson": round(statistics.mean([r["steps"] for r in lessons]), 1) if lessons else None,
            "thinking_tokens_mean": round(statistics.mean([r["thinking_tokens"] for r in ok])) if ok else None,
            "boards_with_invalid_ops": sum(1 for r in ok if r["invalid_ops"]),
        }
    json.dump(summary, open(os.path.join(out_dir, "summary.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    for m, s in summary["models"].items():
        print("%-18s draws %2d/%d as is, %2d/%d with fallback   first step %5.2f s (p90 %5.2f)   pauses %d/%d   $/lesson %s" % (
            m, s["draws_as_is"], s["calls"], s["draws"], s["calls"], s["first_step_s"]["p50"], s["first_step_s"]["p90"],
            s["boards_that_stop"], s["boards_timed"], s["cost_per_lesson_usd"]))
    print("attempts: %d | total spent in this phase: $%.4f" % (attempts, sum(spent.values())))


if __name__ == "__main__":
    main()
