# Whiteboard AI Tutor


**An open-source AI tutor that teaches on a whiteboard — and a benchmark of which LLM does it best.**

It writes, draws and erases while it explains, and the student can interrupt.<br>
One frozen prompt. Six models. 288 generation runs. 64 blind-reviewed boards.

[English](README.md) · [简体中文](README.zh-CN.md)

**[▶ Watch the demos](https://molly554.github.io/whiteboard-ai-tutor/)** · **[Compare two models](https://molly554.github.io/whiteboard-ai-tutor/compare.html)** · [Explore the benchmark](https://molly554.github.io/whiteboard-ai-tutor/#benchmark) · [Run it yourself](#quickstart)

![license](https://img.shields.io/badge/license-MIT-2a78d6)
![models](https://img.shields.io/badge/models-6-2a78d6)
![api calls](https://img.shields.io/badge/API%20calls-288-2a78d6)
![boards reviewed](https://img.shields.io/badge/boards%20blind--reviewed-64-2a78d6)
![total cost](https://img.shields.io/badge/total%20cost-%244.83-2a78d6)

<img src="docs/assets/hero.png" alt="A model proves the Pythagorean theorem on a whiteboard, stroke by stroke, with narration" width="800">

<sub>Gemini 4 Argon proving the Pythagorean theorem. The model only wrote JSON; the player turned it into handwriting. Played at 3× speed.</sub>

</div>

For study notes, flashcards and quizzes from your own PDFs, lectures and videos, explore [Lynote AI Notes](https://lynote.ai/ai-notes).

Also from the Lynote team: [**AI Tutor**](https://github.com/lynote-ai/ai-tutor), a study agent that asks before it acts. An Agent Skill whose permissions are a table, and a benchmark of what 19 models do when a student asks them to move an exam, wipe a history, or just give the answer.
## More from Lynote

We also built [Lynote AI Study Agent](https://github.com/lynote-ai/ai-study-agent), an open-source AI Tutor skill with a permission table that defines what it can do and when it needs to ask. The repo includes a benchmark of 19 models across 3,435 conversations. See what each model does when a student asks it to move an exam, clear their study history, or just give them the answer.

## What is this?

An AI tutor (or AI teacher) that writes, draws and erases on a whiteboard while it talks — and lets the student cut
in — looks like a model capability. It isn't. It is a small protocol: the model streams drawing instructions as JSON,
a browser plays them as handwriting, and when the student interrupts, the app sends the board back to the model.

So any LLM can be the tutor. This repository is two things:

- **A reference implementation** of that loop: the protocol, a whiteboard player, and a runner for Claude, Gemini and
  DeepSeek.
- **A benchmark** of how well they teach: same prompt, same eight scenarios (science, maths, economics), six models,
  two thinking settings, three repeats. Every board is in this repo, and you can replay each one.

It is not a hosted tutoring app. The player replays recorded lessons; to generate new ones, run the benchmark runner
with your own API key.

## How this relates to OpenAI's Skydive

Skydive (launched 2026-12-14) lets ChatGPT operate your Mac in real time and draw annotations over your screen while
you talk to it. This project is not a Skydive alternative: it does not see your screen or control your computer.

What they share is the interaction: an AI that draws while it explains, and that you can interrupt. Here that
interaction is an open protocol for teaching. Any LLM streams drawing instructions as JSON, a browser plays them as
handwriting on a whiteboard, and an interruption sends the board back to the model. Six models are benchmarked on it;
the fastest starts drawing in under three seconds, and a lesson costs $0.002–$0.03 in API fees
(see the [leaderboard](#leaderboard)).

Lessons here are recorded and replayed; there is no live voice. Not affiliated with OpenAI.

## Compare the same question across models

[Open the model comparison](https://molly554.github.io/whiteboard-ai-tutor/compare.html): choose a question and thinking setting,
then inspect two original boards, review notes and recorded run metrics side by side. Open each replay independently and copy a link to share the selected comparison.

[Browse all 64 reviewed boards](https://molly554.github.io/whiteboard-ai-tutor/#boards) using question, model, verdict and thinking-setting filters.
The medium-thinking review covers only three scenarios. Missing usable outputs and unreviewed combinations are shown separately.

## Save a complete lesson as PDF

Open any recorded lesson and choose **PDF preview** in the player, then **Print / Save as PDF**. [Try a lesson preview](https://molly554.github.io/whiteboard-ai-tutor/lesson-pdf.html?run=main-or-gemini-4-argon-low-r1-pythagoras-3&sc=r1-pythagoras&lang=en).

The preview includes every step-end board and the full original explanation on **A4 landscape** pages; long explanations continue onto extra pages. Interrupted lessons start with the board at interruption and the student's question. Each page links back to the replay.

Use desktop **Chrome or Edge**, select **Save as PDF**, and keep A4 landscape at the default scale with browser headers/footers off. Phone previews can be enlarged; saving depends on the browser and system. The preview opens separately and preserves the source player's progress and speed. English/Chinese controls do not translate the recorded lesson. No API key or server-side PDF service is needed.

## Leaderboard

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/leaderboard-dark.svg">
  <img src="docs/assets/leaderboard-light.svg" alt="Leaderboard: blind-review pass share, time to first stroke, cost per lesson" width="900">
</picture>

| Model | Blind review: boards passed | Strict | First stroke (lesson, p50) | Cost per lesson | Main weakness |
|---|---|---|---|---|---|
| Gemini 4 Argon | **11 / 11** | 11 | 8.0 s | $0.0277 | slowest to start; price doubles on 2026-12-01 |
| Claude Haiku 5.5 | 9 / 11 | 9 | 12.9 s | $0.0019 | thinks even on the low setting, so it starts late |
| Gemini 3.8 Flash | 8 / 11 | 8 | 3.4 s | $0.0080 | marks points off the curves, mislabels positions |
| Claude Sonnet 5.5 | 7 / 11 | 5 | **2.8 s** | $0.0158 | cleanest layout, but the figure often contradicts the text |
| DeepSeek V4 Pro | 5 / 10 | 4 | 3.8 s | $0.0064 | overprinted text, covered diagrams (thinking off) |
| DeepSeek V4.1 Flash | 4 / 10 | 4 | 2.5 s | $0.0017 | 7 of 24 calls drew a blank board (thinking off) |

Latency and cost are for the low-thinking setting. "Strict" also fails boards where a marked point sits 20–35 px off
the true intersection. Eleven boards per model is a small sample: the gap between the top and the bottom is clear, the
order in the middle is not. See [Limitations](#limitations).

## Same question, six models

*"Why does the Pythagorean theorem work?"* — low-thinking setting, one board per model, exactly as drawn.

<table>
<tr>
<td width="33%"><img src="results/review/boards/B62.png" alt="Gemini 4 Argon"><br><sub><b>Gemini 4 Argon</b> · pass · two arrangements, exact geometry</sub></td>
<td width="33%"><img src="results/review/boards/B54.png" alt="Gemini 3.8 Flash"><br><sub><b>Gemini 3.8 Flash</b> · pass · same proof, one misplaced highlight box</sub></td>
<td width="33%"><img src="results/review/boards/B01.png" alt="Claude Haiku 5.5"><br><sub><b>Claude Haiku 5.5</b> · pass · algebraic version</sub></td>
</tr>
<tr>
<td><img src="results/review/boards/B48.png" alt="Claude Sonnet 5.5"><br><sub><b>Claude Sonnet 5.5</b> · pass · wrote the algebra, then erased it</sub></td>
<td><img src="results/review/boards/B16.png" alt="DeepSeek V4 Pro"><br><sub><b>DeepSeek V4 Pro</b> · fail · the c² square is not on the hypotenuse and has the wrong size</sub></td>
<td><img src="results/review/boards/B61.png" alt="DeepSeek V4.1 Flash"><br><sub><b>DeepSeek V4.1 Flash</b> · fail · no actual argument on the board</sub></td>
</tr>
</table>

All 64 reviewed boards, with verdicts and notes, are in the
[live gallery](https://molly554.github.io/whiteboard-ai-tutor/); click a board to watch it being written.

## What we found

1. **The words are right; the pictures are wrong.** Of the 20 boards that failed, 12 failed because the figure
   contradicted the text: a season label on the wrong Earth, an equilibrium point drawn beside the intersection instead
   of on it. Written statements were almost never wrong.
2. **There is no single winner.** Gemini 4 Argon drew the most accurate boards (11 / 11). Claude Sonnet 5.5 started
   drawing first (2.8 s) and had the cleanest layout. Claude Haiku 5.5 was 8–15× cheaper than either and still
   passed 9 / 11.
3. **A cheap, fast model with thinking off can simply not follow the protocol.** DeepSeek V4.1 Flash returned
   instructions without the `op` field in 7 of 24 calls. They parse as JSON and draw nothing.
4. **Our linter was a bad judge.** It flagged 41 of the 64 boards for "hard errors"; the blind review passed 26 of
   those. It punishes rich diagrams (labels near lines) and cannot see the main failure, a figure that disagrees with
   its own caption.
5. **More thinking mostly bought waiting.** With thinking on, the first stroke took 30–120 s on Gemini 3.8 Flash and
   both DeepSeek models, and 23 calls ran into the 8,000-token output cap before finishing the board.
6. **Interruptions are handled, but messily.** All 24 interruption boards answered the student. Eleven of them wrote
   over the existing drawing or wiped the board to start again.

<table>
<tr>
<td width="33%"><img src="results/review/boards/B09.png" alt="season labels swapped"><br><sub><b>Labels swapped.</b> The Earth leaning toward the Sun is labelled "North: winter". (Claude Sonnet 5.5)</sub></td>
<td width="33%"><img src="results/review/boards/B40.png" alt="equilibrium point off the intersection"><br><sub><b>Point off the crossing.</b> E₂ sits on the supply line, above where D₂ meets S, so P₂ and Q₂ are read wrong. (Gemini 3.8 Flash)</sub></td>
<td width="33%"><img src="results/review/boards/B39.png" alt="overprinted titles"><br><sub><b>Overprint.</b> Every step title written on the same spot. (DeepSeek V4 Pro)</sub></td>
</tr>
</table>

## How it works

```mermaid
flowchart LR
  Q([Student question]) --> M[LLM + frozen protocol]
  M -- "streams JSON ops" --> P[Player]
  P -- "handwriting, strokes, erasing" --> B[(Board)]
  I([Student interrupts]) --> S[Board state:<br>objects, positions, text]
  B --> S
  S -- "question + state" --> M
```

The model never touches a canvas. It emits steps, each with a line of narration and a list of operations:

```json
{ "title": "The tilt", "say": "Earth's axis is tilted 23.5 degrees and keeps pointing the same way.",
  "ops": [
    { "op": "erase",   "ids": ["guess", "check"] },
    { "op": "write",   "id": "key", "x": 60, "y": 128, "text": "Real reason: the axis is tilted 23.5°", "size": 36, "color": "blue" },
    { "op": "ellipse", "id": "earth1", "cx": 280, "cy": 600, "rx": 34, "ry": 34, "color": "blue", "fill": "blue" },
    { "op": "line",    "id": "axis1", "x1": 255, "y1": 657, "x2": 305, "y2": 543 } ] }
```

Six operations (`write`, `line`, `rect`, `ellipse`, `path`, `erase`) on a 1600 × 900 board. The full prompt is
[`protocol/PROTOCOL.md`](protocol/PROTOCOL.md) (the tested prompt, in Chinese) with an
[English translation](protocol/PROTOCOL.en.md). Because the first operation is usable as soon as it arrives, the
student sees the first stroke after two to four seconds on the fastest models, long before the lesson has finished
generating.

### Interruptions

<div align="center">
<img src="docs/assets/interrupt.png" alt="A student interrupts a supply-and-demand lesson; the model continues on the same board" width="800">
</div>

When the student cuts in, the app stops the stream and sends the model the question together with what is on the
board (every object's id, type, bounding box and text). The model replies with new steps only; it may erase or
annotate existing objects by id.

## How it was evaluated

```mermaid
flowchart LR
  R[288 runs] --> A[Automatic metrics:<br>parse, protocol, latency, cost]
  R --> L[Linter:<br>off-board, overlaps]
  R --> X[Render final boards]
  X --> Z[Random ids,<br>model names hidden]
  Z --> V[Blind review<br>with a fixed rubric]
  V --> U[Unblind,<br>aggregate]
  U --> H[Human audit sample]
```

- **Sample.** One board per model and scenario at low thinking (48), plus three scenarios at medium thinking (16).
  Of the three repeats, the one with the median linter score was taken, not the best one.
- **Blind.** Boards were rendered to images under random ids. Scores were written to disk before the id mapping was
  opened ([`bench/blind_view.py`](bench/blind_view.py) never prints a model name).
- **Rubric.** No scientific or mathematical error; the figure agrees with the text; layout 0–2; the lesson is
  complete. Interruptions add: the question is answered; the existing board is not overwritten or wiped.
  Pass = no error, figure agrees, layout ≥ 1.
- **Reviewer.** Claude Fable 5.2, which was not one of the tested models. It checked geometry from pixel positions
  (is the dot on the intersection? which way does the axis lean?).
- **Human audit.** `audit.html` lists 18 boards (every low-confidence or borderline call plus a random pass and fail
  per model) for a human to confirm or overturn.

Details and the exact reproduction steps are in [`docs/METHOD.md`](docs/METHOD.md). The full write-up is
[`docs/REPORT.md`](docs/REPORT.md) ([中文](docs/REPORT.zh-CN.md)).

## Interactive widgets (experiment)

Everything above is the frozen v1 benchmark. A separate, hand-built experiment asks a different question: what if a
figure is a *widget* that the player computes, and the student can drag?

- A `widget` operation (a protocol v1.1 draft) names a figure and its parameters, for example
  `{"op": "widget", "kind": "supply-demand", "params": {"demandShift": 2}}`. The player works out every coordinate, label
  and readout. It lowers to ordinary v1 operations, so playback, the linter and the recordings are unchanged.
- When playback is idle the student can drag a curve or the Earth, or answer a question by dragging a dot. Code judges the
  answer and records each action as a structured event that is reported with the board state.
- Two widgets exist so far (supply and demand, seasons), written by hand, with four example lessons:
  [try them](https://molly554.github.io/whiteboard-ai-tutor/player/?s=w2-predict-equilibrium.en).
- In a small follow-up run (3 models, 6 tasks, 54 calls, $0.37) every output parsed and passed the schema check, and the
  models chose the right widget, or none for a topic no widget covers. Two hand-written widgets and 54 calls say nothing
  about other topics or models, and nothing about whether dragging helps anyone learn. These calls are not part of the 288
  above and not on the leaderboard.

Setup, protocol draft, results and limits: [`docs/INTERACTIVE.md`](docs/INTERACTIVE.md).

## Round 2: speed and cost (December 2026)

Eleven models, the same prompt and the same eight scenarios, three runs each (264 calls, $2.55). Reasoning was off or set
to low. This round measures how long a student waits and what a lesson costs. **These boards have not been
blind-reviewed, so none of them are on the leaderboard above.**

| Model | Boards that draw, as is | With the fallback below | First step ready, median | p90 | Lessons that pause midway | API cost per lesson |
|---|--:|--:|--:|--:|--:|--:|
| DeepSeek V4.1 Flash, reasoning off | 19/24 | 24/24 | 2.2 s | 3.3 s | 0/24 | $0.002 |
| Claude Haiku 5.5, reasoning off | 13/24 | 13/24 | 2.4 s | 2.9 s | 0/13 | $0.001 |
| Claude Sonnet 5.5 | 22/24 | 23/24 | 2.9 s | 9.4 s | 0/22 | $0.018 |
| GPT-6.2 Sol | 24/24 | 24/24 | 3.6 s | 4.8 s | 0/24 | $0.011 |
| Gemini 3.8 Flash | 24/24 | 24/24 | 4.1 s | 4.8 s | 0/24 | $0.008 |
| Qwen 4 Max, reasoning off | 24/24 | 24/24 | 5.3 s | 7.9 s | 2/24 | $0.012 |
| GPT-6 Luna | 11/24 | 24/24 | 5.5 s | 9.4 s | 0/24 | $0.001 |
| Qwen 3.8 Flash, reasoning off | 24/24 | 24/24 | 6.3 s | 10.2 s | 7/24 | $0.001 |
| GLM 5.4 | 24/24 | 24/24 | 6.9 s | 13.7 s | 0/24 | $0.009 |
| Gemini 4 Hydrogen | 24/24 | 24/24 | 9.3 s | 13.5 s | 0/24 | $0.031 |
| Kimi K3.1 Pro, reasoning off | 14/24 | 23/24 | 11.7 s | 14.8 s | 8/23 | $0.026 |

Every blank board in this round had the same cause: the model left out the `"op"` field on each stroke, so the player
could not tell a line from a label. The type can be read off the other fields (`text` is a write, `x1 y1 x2 y2` is a line,
`x y w h` is a rect, `cx cy rx ry` is an ellipse), and the "with the fallback" column applies that rule. It does not help
when a model answers in prose instead of drawing, which is what Haiku 5.5 did 11 times with reasoning off.

How to read the table: "first step ready" is the time until the first step has fully arrived. A lesson "pauses midway"
if, at an estimated speaking pace, a step's narration ends more than a second before the next step has arrived. Times,
pauses and costs cover the boards that draw with the fallback; cost is the average over the five full lessons. All calls
ran in one session from one machine (requests left from Los Angeles), DeepSeek on its own API and the rest through OpenRouter pinned to
each vendor's own endpoint. With 24 runs per model, a difference of one or two boards means little.

Raw calls, including per-chunk arrival times: [`results/runs/wb2.jsonl`](results/runs/wb2.jsonl).

## Quickstart

Look at the results in the [live gallery](https://molly554.github.io/whiteboard-ai-tutor/), or locally (no keys, no
dependencies):

```bash
git clone https://github.com/molly554/whiteboard-ai-tutor.git
cd whiteboard-ai-tutor
python serve.py            # then open http://localhost:8811/
```

The gallery opens; click any board to watch it being written. `player/` also plays the eight scenarios and shows the
linter output.

Run a model yourself:

```bash
pip install -r requirements.txt
# one key covers Claude and Gemini via OpenRouter; DeepSeek uses its own key
export OPENROUTER_API_KEY=...        # Windows: powershell -File bench/set_key.ps1 -Name OPENROUTER_API_KEY
export DEEPSEEK_API_KEY=...

python bench/run.py preflight --via openrouter                     # free: checks keys, model ids, pinned providers
python bench/run.py smoke --via openrouter --models sonnet-5.5     # 4 calls, a few cents
python bench/run.py main --confirm --via openrouter                # the full matrix, about $4
python bench/aggregate.py                                          # tables in results/summary.md
```

The runner pins every OpenRouter model to its first-party provider and disables fallback, stops at a per-model and
a total budget cap, and appends each call to `results/runs/*.jsonl` so an interrupted run can be resumed.
`bench/mock_server.py` imitates the three APIs locally if you want to test the runner for free.

## Repository layout

```
protocol/      the frozen prompt (tested version in Chinese, plus an English translation) and the v1.1 widget draft
scenarios/     8 scenarios: 5 lessons, 3 interruptions with their fixed prior board and board state;
               scenarios/widgets/ has the hand-written widget lessons
player/        the whiteboard player, the linter and the frame-capture tool (one HTML file, no build step);
               player/widgets/ holds the widget runtime and the two widgets
bench/         runner, provider adapters, aggregation, blind-review helpers, chart and animation builders
results/
  runs/        every API call: timings, token usage, cost, raw output
  scripts/     the 263 outputs that parsed, ready to replay
  lint/        linter output per run
  review/      64 rendered boards, the blind scores, the id mapping, per-board notes
  widgets/     the widget experiment: raw calls, outputs and summary (separate from the v1 results)
docs/          report, method, chart and animation assets
index.html     gallery of all reviewed boards (also the GitHub Pages entry point)
audit.html     the human-audit sheet
```

## Limitations

- **Small review sample.** Eleven boards per model. 9 / 11, 8 / 11 and 7 / 11 are not distinguishable.
- **Final boards only.** The review looked at each finished board, plus the state before the largest erase on six
  boards. Intermediate states and animation pacing were not reviewed.
- **One prompt.** The protocol is frozen at one wording, written in Chinese. Another wording could reorder the models.
- **Eight scenarios, three repeats.** Middle-school science, maths and economics; nothing about real student
  questions at scale.
- **Latency was measured from one desktop**, and Claude and Gemini went through OpenRouter, which adds a hop. Compare
  models with each other, not with your own production numbers.
- **The medium-thinking results are capped.** 23 calls hit the 8,000-token limit, so parse rates there measure
  truncation, not ability.
- **Handwriting depends on your system font.** The player uses Ink Free, which ships with Windows. Elsewhere it falls
  back to a generic cursive font, so a replay can look different from the reviewed board images, which were rendered
  on Windows.
- **Prices move.** Costs are list prices on 2026-11-11.

## Ideas worth testing next

- Higher-level operations (`mark_intersection(a, b)`, `label(id, text)`) so that code, not the model, computes
  positions. This targets the most common failure directly ([#7](https://github.com/molly554/whiteboard-ai-tutor/issues/7)).
  A first, separate take on it, whole figures computed from a few parameters, is described in
  [`docs/INTERACTIVE.md`](docs/INTERACTIVE.md).
- A second pass that shows the model a screenshot of its own board.
- A vision-model judge compared against human verdicts, to replace the linter as a gate.
- Speech for the narration, and true mid-stroke interruption.

## Project updates and contributions

See the [changelog](CHANGELOG.md) for released improvements and the [roadmap](ROADMAP.md) for the next iteration.
The player and gallery are static: no build step, hosted inference service or API key is needed to replay the examples.
The interface is available in English and Chinese; recorded model outputs keep their original language.

Contributions to whiteboard animation, visual learning and educational AI are welcome. Start with the
[contribution guide](CONTRIBUTING.md) and [open tasks](https://github.com/molly554/whiteboard-ai-tutor/issues).

## License

[MIT](LICENSE). Model outputs in `results/` are included for research and comparison.


## Special Thanks

Mozhenzhen: Stop overpaying for AI — compare prices, verify models & spot nerfed APIs for free at mozhenzhen.com(https://mozhenzhen.com/go/whiteboard-ai-tutor)
