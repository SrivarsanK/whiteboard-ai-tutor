<div align="center">

# Whiteboard AI Tutor · 白板 AI 导师

**开源的白板 AI 导师（AI 老师），以及一份「哪个大模型讲得最好」的评测。**

它边讲边写字、画图、擦除，学生可以随时打断。<br>
同一份提示词，六个模型，288 次生成测试，64 块白板盲评。

[English](README.md) · [简体中文](README.zh-CN.md)

**[▶ 观看演示](https://molly554.github.io/whiteboard-ai-tutor/gallery.zh.html)** · **[同题对比两个模型](https://molly554.github.io/whiteboard-ai-tutor/compare.zh.html)** · [查看模型评测](https://molly554.github.io/whiteboard-ai-tutor/gallery.zh.html#benchmark) · [自己运行](#快速开始)

![license](https://img.shields.io/badge/license-MIT-2a78d6)
![models](https://img.shields.io/badge/models-6-2a78d6)
![api calls](https://img.shields.io/badge/API%20calls-288-2a78d6)
![boards reviewed](https://img.shields.io/badge/boards%20blind--reviewed-64-2a78d6)
![total cost](https://img.shields.io/badge/total%20cost-%244.83-2a78d6)

<img src="docs/assets/hero.png" alt="模型在白板上一笔一笔证明勾股定理，带旁白" width="800">

<sub>Gemini 4 Argon 证明勾股定理。模型只输出了 JSON，手写动画是播放器画出来的。3 倍速播放。</sub>

</div>

想把 PDF、课程录音和视频整理成学习笔记、闪卡与测验？试试 [Lynote AI Notes](https://lynote.ai/ai-notes)。

Lynote 团队的另一个开源项目：[**AI Tutor**](https://github.com/lynote-ai/ai-tutor)，会动手、但先问你的学习 Agent。一个权限写成表格的 Agent Skill，外加一套评测：学生让 Agent 改考试、清记录、直接给答案时，19 个模型各自会怎么做。

## 这是什么

「AI 老师一边讲一边在白板上写字、画图、擦除，学生还能随时打断」，看起来像某个模型的专属能力，其实不是。
它是一份很小的协议：模型把绘图指令以 JSON 流式输出，浏览器把指令播放成手写动画；学生打断时，应用把白板上现有的内容回传给模型。

所以任何大模型都可以当这个导师。这个仓库包含两样东西：

- **一套参考实现**：协议、白板播放器，以及 Claude、Gemini、DeepSeek 的运行器。
- **一份评测**：同一份提示词、同样八个教学场景（科学、数学、经济）、六个模型、两档思考、各重复三次。每一块板都在仓库里，都可以重放。

它不是一个在线的辅导产品。播放器重放的是录下来的课；要生成新的课，需要用你自己的 API 密钥跑评测运行器。

## 和 OpenAI 的 Skydive 是什么关系

Skydive（2026-12-14 发布）让 ChatGPT 实时操作你的 Mac，并在你说话的同时往屏幕上画标注。本项目不是 Skydive 的替代品：它不看你的屏幕，也不操作你的电脑。

两者相同的是交互：AI 一边讲一边画，你可以随时打断。在这里，这种交互是一份用于教学的开放协议：任何大模型把绘图指令以 JSON 流式输出，
浏览器把它们播放成白板上的手写，打断时把白板内容回传给模型。六个模型在这份协议上做了评测：最快的不到三秒就开始画，
讲一个知识点的 API 费用约 $0.002–$0.03（见[排行榜](#排行榜)）。

这里的课是录制后重放的，没有实时语音。本项目与 OpenAI 没有关联。

## 同一道题，对比两个模型

[打开模型对比](https://molly554.github.io/whiteboard-ai-tutor/compare.zh.html)：选择一道题和同一个思考档，
并排查看两份原始板书、评审意见与本次生成的耗时和费用。每份讲解都可单独打开播放器回放，对比链接可复制分享。

[筛选全部 64 块白板](https://molly554.github.io/whiteboard-ai-tutor/gallery.zh.html#boards)：按题目、模型、评审结果和思考档查找案例。
中思考档只评审了三个场景；没有可用输出的单元与未评审的组合会分别标明。

## 将完整讲解保存为 PDF

打开任意一份录制讲解，点击播放器中的 **PDF 预览**，检查页面后点击 **打印 / 另存为 PDF**。[试用课件预览](https://molly554.github.io/whiteboard-ai-tutor/lesson-pdf.html?run=main-or-haiku-5.5-low-r1-photosynthesis-3&sc=r1-photosynthesis&lang=zh)。

课件以 **A4 横向** 展示单节课的全部步骤：每步结束时的板书、完整原始讲解，长文本自动续页。打断续讲会先展示打断时的白板与学生追问，每页附有回放来源链接。

建议使用电脑端 **Chrome 或 Edge**，在打印窗口选择“另存为 PDF”，保留 A4 横向、默认缩放，并关闭浏览器额外的页眉页脚。手机可放大预览，保存方式取决于浏览器和系统。预览在独立标签页打开，原播放器的进度与速度保持不变。切换中英文只影响操作界面，不翻译原始讲解；无需 API 密钥或额外 PDF 服务。

## 排行榜

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/leaderboard-dark.svg">
  <img src="docs/assets/leaderboard-light.svg" alt="排行榜：盲评通过比例、第一笔耗时、单个知识点成本" width="900">
</picture>

| 模型 | 盲评通过 | 严口径 | 第一笔（讲解，p50） | 单个知识点成本 | 主要问题 |
|---|---|---|---|---|---|
| Gemini 4 Argon | **11 / 11** | 11 | 8.0 秒 | $0.0277 | 起笔最慢；2026-12-01 起官方价翻倍 |
| Claude Haiku 5.5 | 9 / 11 | 9 | 12.9 秒 | $0.0019 | 低档也会思考，所以起笔晚 |
| Gemini 3.8 Flash | 8 / 11 | 8 | 3.4 秒 | $0.0080 | 标的点不在曲线上，位置标错 |
| Claude Sonnet 5.5 | 7 / 11 | 5 | **2.8 秒** | $0.0158 | 版面最干净，但图经常和文字对不上 |
| DeepSeek V4 Pro | 5 / 10 | 4 | 3.8 秒 | $0.0064 | 文字叠在一起、盖住原图（关闭思考时） |
| DeepSeek V4.1 Flash | 4 / 10 | 4 | 2.5 秒 | $0.0017 | 24 次调用里 7 次画出空白板（关闭思考时） |

延迟和成本是低思考档的数字。「严口径」把「标出的点离真正交点 20–35 像素」的板也算不通过。
每个模型只评了 11 块板，样本很小：头尾的差距是明确的，中间几名分不出高下，见[局限](#局限)。

## 同一个问题，六个模型

「勾股定理为什么成立？」，低思考档，每个模型一块板，原样呈现。

<table>
<tr>
<td width="33%"><img src="results/review/boards/B62.png" alt="Gemini 4 Argon"><br><sub><b>Gemini 4 Argon</b> · 通过 · 两种摆法，几何精确</sub></td>
<td width="33%"><img src="results/review/boards/B54.png" alt="Gemini 3.8 Flash"><br><sub><b>Gemini 3.8 Flash</b> · 通过 · 同一个证明，高亮框放偏</sub></td>
<td width="33%"><img src="results/review/boards/B01.png" alt="Claude Haiku 5.5"><br><sub><b>Claude Haiku 5.5</b> · 通过 · 代数推导版</sub></td>
</tr>
<tr>
<td><img src="results/review/boards/B48.png" alt="Claude Sonnet 5.5"><br><sub><b>Claude Sonnet 5.5</b> · 通过 · 写完推导又擦掉</sub></td>
<td><img src="results/review/boards/B16.png" alt="DeepSeek V4 Pro"><br><sub><b>DeepSeek V4 Pro</b> · 不通过 · c² 正方形没有画在斜边上，大小也不对</sub></td>
<td><img src="results/review/boards/B61.png" alt="DeepSeek V4.1 Flash"><br><sub><b>DeepSeek V4.1 Flash</b> · 不通过 · 板上没有形成论证</sub></td>
</tr>
</table>

全部 64 块评审板和每块的结论、评语都在[在线画廊](https://molly554.github.io/whiteboard-ai-tutor/gallery.zh.html)里，点任意一块板可以看它被写出来的过程。

## 发现了什么

1. **字是对的，图是错的。** 20 块不通过的板里，12 块是因为图和文字对不上：季节标在错的地球旁，均衡点画在交点旁边而不是交点上。写在板上的文字结论几乎没有错。
2. **没有全能冠军。** Gemini 4 Argon 画得最准（11 / 11）；Claude Sonnet 5.5 起笔最快（2.8 秒）、版面最干净；Claude Haiku 5.5 比这两个便宜 8–15 倍，仍然通过 9 / 11。
3. **又快又便宜的模型，关掉思考后可能根本不按协议写。** DeepSeek V4.1 Flash 在 24 次调用里有 7 次，指令里没有 `op` 字段：JSON 能解析，但什么都画不出来。
4. **自动检查脚本是个糟糕的裁判。** 它给 64 块板里的 41 块判了「硬错误」，盲评认为其中 26 块合格。它惩罚内容丰富的图（标注贴着线），却看不出最主要的问题：图和自己的标注矛盾。
5. **多思考换来的主要是等待。** 开启思考后，Gemini 3.8 Flash 和两个 DeepSeek 模型的第一笔要等 30–120 秒，另有 23 次调用没画完就撞上了 8000 token 的输出上限。
6. **打断能接住，但接得不整洁。** 24 块打断板全部回答了学生的问题；其中 11 块把新内容压在原图上，或者把整板擦掉重来。

<table>
<tr>
<td width="33%"><img src="results/review/boards/B09.png" alt="季节标注对调"><br><sub><b>标注对调。</b>北端朝向太阳的地球旁写着「北半球冬天」。（Claude Sonnet 5.5）</sub></td>
<td width="33%"><img src="results/review/boards/B40.png" alt="均衡点不在交点上"><br><sub><b>点不在交点上。</b>E₂ 画在供给线上、D₂ 与 S 交点的上方，P₂ 和 Q₂ 因此读错。（Gemini 3.8 Flash）</sub></td>
<td width="33%"><img src="results/review/boards/B39.png" alt="标题叠字"><br><sub><b>叠字。</b>每一步的小标题都写在同一个位置。（DeepSeek V4 Pro）</sub></td>
</tr>
</table>

## 工作原理

```mermaid
flowchart LR
  Q([学生提问]) --> M[大模型 + 冻结的协议]
  M -- "流式输出 JSON 指令" --> P[播放器]
  P -- "写字、画线、擦除" --> B[(白板)]
  I([学生打断]) --> S[白板状态:<br>对象、位置、文字]
  B --> S
  S -- "问题 + 状态" --> M
```

模型不碰画布。它输出若干步骤，每一步有一句旁白和一组操作：

```json
{ "title": "The tilt", "say": "Earth's axis is tilted 23.5 degrees and keeps pointing the same way.",
  "ops": [
    { "op": "erase",   "ids": ["guess", "check"] },
    { "op": "write",   "id": "key", "x": 60, "y": 128, "text": "Real reason: the axis is tilted 23.5°", "size": 36, "color": "blue" },
    { "op": "ellipse", "id": "earth1", "cx": 280, "cy": 600, "rx": 34, "ry": 34, "color": "blue", "fill": "blue" },
    { "op": "line",    "id": "axis1", "x1": 255, "y1": 657, "x2": 305, "y2": 543 } ] }
```

一共六种操作（`write`、`line`、`rect`、`ellipse`、`path`、`erase`），画在 1600 × 900 的白板上。
完整提示词见 [`protocol/PROTOCOL.md`](protocol/PROTOCOL.md)（实测用的中文原文），另有[英文译本](protocol/PROTOCOL.en.md)。
第一条指令一到就能画，所以在最快的模型上，学生 2–4 秒就能看到第一笔，远早于整节课生成完。

### 打断

<div align="center">
<img src="docs/assets/interrupt.png" alt="学生打断供需曲线的讲解，模型在同一块板上接着讲" width="800">
</div>

学生插话时，应用中断当前的流，把问题和白板上的内容（每个对象的 id、类型、位置、文字）一起发给模型。
模型只回新的步骤，可以按 id 擦掉或批注已有的对象。

## 怎么评的

```mermaid
flowchart LR
  R[288 次调用] --> A[自动指标:<br>解析、协议、延迟、成本]
  R --> L[检查脚本:<br>出界、重叠]
  R --> X[渲染成品板]
  X --> Z[随机编号,<br>隐藏模型名]
  Z --> V[按固定评分表盲评]
  V --> U[揭盲,<br>汇总]
  U --> H[人工抽核]
```

- **抽样。** 低思考档每个「模型 × 场景」取 1 块（48 块），中思考档取三个场景（16 块）。三次重复里取检查脚本结果居中的那次，不取最好的。
- **盲评。** 成品板渲染成图片并换成随机编号；打分全部落盘后才打开对应表（[`bench/blind_view.py`](bench/blind_view.py) 从不输出模型名）。
- **评分表。** 内容无科学或数学错误；图和文字一致；版面 0–2 分；讲解完整。打断场景另看：是否回答了问题；有没有压住原图或擦掉整板。通过 = 内容无错、图文一致、版面不低于 1 分。
- **评审者。** Claude Fable 5.2，不在被测模型之列。它按图上的像素位置核对几何关系（点是不是在交点上，地轴朝哪边倾）。
- **人工抽核。** `audit.html` 列出 18 块板（所有把握低或边界的，加每个模型随机一块通过板和一块不通过板）。

细节和复现步骤见 [`docs/METHOD.md`](docs/METHOD.md)，完整报告见 [`docs/REPORT.zh-CN.md`](docs/REPORT.zh-CN.md)（[English](docs/REPORT.md)）。

## 互动板件（实验）

以上都是冻结的 v1 评测。另有一个单独、手工搭建的实验，问的是另一个问题：如果图形是由播放器计算的「板件」，学生又能拖动它，会怎样？

- `widget` 操作（协议 v1.1 草稿）只写图形的种类和参数，例如
  `{"op": "widget", "kind": "supply-demand", "params": {"demandShift": 2}}`，每个坐标、标注和读数都由播放器算出。它会展开成普通的 v1 操作，
  所以播放、检查脚本和已有录制都不受影响。
- 播放空闲时，学生可以拖动曲线或地球，也可以拖一个点来回答问题。答案由代码判定，每个操作记录成结构化事件，随白板状态一起给出。
- 目前有两个板件（供需、四季），都是手写的，配 4 节示例课：
  [在播放器里试试](https://molly554.github.io/whiteboard-ai-tutor/player/?s=w2-predict-equilibrium.en&lang=zh)。
- 一次小规模的跟进实测（3 个模型、6 个任务、54 次调用、$0.37）：所有输出都能解析、通过格式检查，模型都选对了板件，板件没覆盖的题也没有被硬套。
  两个手写板件和 54 次调用，说明不了其他知识点和其他模型，更说明不了拖动是否帮助学习。这些调用不在上面的 288 次里，也不在排行榜上。

设置、协议草稿、结果和局限见 [`docs/INTERACTIVE.zh-CN.md`](docs/INTERACTIVE.zh-CN.md)（[English](docs/INTERACTIVE.md)）。

## 第二轮：速度和成本（2026 年 12 月）

11 个模型，同一份提示词、同样八个场景，各跑三次（264 次调用，$2.55），思考关掉或开在低档。这一轮测的是学生要等多久、
讲一课花多少钱。**这些板子还没有做盲评，所以不进上面的排行榜。**

| 模型 | 原样画得出来 | 加下面的兜底规则后 | 第一步出完，中位数 | P90 | 讲到一半要停下来等 | 每课 API 费用 |
|---|--:|--:|--:|--:|--:|--:|
| DeepSeek V4.1 Flash（关思考） | 19/24 | 24/24 | 2.2 秒 | 3.3 秒 | 0/24 | $0.002 |
| Claude Haiku 5.5（关思考） | 13/24 | 13/24 | 2.4 秒 | 2.9 秒 | 0/13 | $0.001 |
| Claude Sonnet 5.5 | 22/24 | 23/24 | 2.9 秒 | 9.4 秒 | 0/22 | $0.018 |
| GPT-6.2 Sol | 24/24 | 24/24 | 3.6 秒 | 4.8 秒 | 0/24 | $0.011 |
| Gemini 3.8 Flash | 24/24 | 24/24 | 4.1 秒 | 4.8 秒 | 0/24 | $0.008 |
| 千问 4 Max（关思考） | 24/24 | 24/24 | 5.3 秒 | 7.9 秒 | 2/24 | $0.012 |
| GPT-6 Luna | 11/24 | 24/24 | 5.5 秒 | 9.4 秒 | 0/24 | $0.001 |
| 千问 3.8 Flash（关思考） | 24/24 | 24/24 | 6.3 秒 | 10.2 秒 | 7/24 | $0.001 |
| GLM 5.4 | 24/24 | 24/24 | 6.9 秒 | 13.7 秒 | 0/24 | $0.009 |
| Gemini 4 Hydrogen | 24/24 | 24/24 | 9.3 秒 | 13.5 秒 | 0/24 | $0.031 |
| Kimi K3.1 Pro（关思考） | 14/24 | 23/24 | 11.7 秒 | 14.8 秒 | 8/23 | $0.026 |

这一轮所有的空白板都是同一个原因：模型在每一笔里漏写了 `"op"` 字段，播放器分不出这一笔是画线还是写字。类型其实能从
其余字段看出来（有 `text` 是写字，`x1 y1 x2 y2` 是画线，`x y w h` 是画框，`cx cy rx ry` 是画圆），「加兜底规则后」那一列就是
这么补的。模型干脆用文字回答、不画板的情况，这条规则救不了，Haiku 5.5 关思考后有 11 次是这样。

怎么读这张表：「第一步出完」是第一步完整到达的时间。「停下来等」指按估计的语速，这一步的旁白念完超过一秒，下一步还没到。
时间、停顿和费用都按加了规则后画得出来的板算，费用是五道整课题的平均。全部调用从同一台机器一次跑完（请求从洛杉矶出去），DeepSeek
直连，其余走 OpenRouter 并固定到各家自己的接口。每个模型只有 24 次，差一两块板说明不了什么。

原始调用（含每一段输出到达的时间）：[`results/runs/wb2.jsonl`](results/runs/wb2.jsonl)。

## 快速开始

看结果可以直接开[在线画廊](https://molly554.github.io/whiteboard-ai-tutor/gallery.zh.html)，也可以在本地看（不需要密钥，不需要装依赖）：

```bash
git clone https://github.com/molly554/whiteboard-ai-tutor.git
cd whiteboard-ai-tutor
python serve.py            # 然后打开 http://localhost:8811/
```

打开的是画廊，点任意一块板可以看它被写出来的过程。`player/` 还可以播放八个场景并显示检查结果。

自己跑一个模型：

```bash
pip install -r requirements.txt
# 一个 OpenRouter 密钥覆盖 Claude 和 Gemini；DeepSeek 用它自己的密钥
export OPENROUTER_API_KEY=...        # Windows: powershell -File bench/set_key.ps1 -Name OPENROUTER_API_KEY
export DEEPSEEK_API_KEY=...

python bench/run.py preflight --via openrouter                     # 免费：检查密钥、模型 ID、固定的服务商
python bench/run.py smoke --via openrouter --models sonnet-5.5     # 4 次调用，几美分
python bench/run.py main --confirm --via openrouter                # 完整矩阵，约 4 美元
python bench/aggregate.py                                          # 结果表在 results/summary.md
```

运行器把每个 OpenRouter 模型固定到官方服务商并禁止回退；有单模型和总额两道预算上限；每次调用逐条追加写入 `results/runs/*.jsonl`，中断后可以续跑。
`bench/mock_server.py` 在本机模拟三家接口，可以不花钱测试运行器。

## 仓库结构

```
protocol/      冻结的提示词（实测用的中文原文 + 英文译本）和 v1.1 板件草稿
scenarios/     8 个场景：5 个讲解，3 个打断（含固定的前文板书和白板状态）；
               scenarios/widgets/ 是手写的板件课程
player/        白板播放器、检查脚本、动图捕获工具（单个 HTML，无需构建）；
               player/widgets/ 是板件运行时和两个板件
bench/         运行器、各家接口适配、汇总、盲评辅助脚本、图表和动图生成
results/
  runs/        每一次 API 调用：耗时、token 用量、费用、原始输出
  scripts/     263 份解析成功的输出，可直接重放
  lint/        每次调用的检查结果
  review/      64 块渲染好的板、盲评打分、编号对应表、逐板评语
  widgets/     板件实验：原始调用、输出和汇总（与 v1 结果分开存放）
docs/          报告、方法、图表和动图
index.html     全部评审板的画廊（也是 GitHub Pages 的入口）
audit.html     人工抽核清单
```

## 局限

- **评审样本小。** 每个模型 11 块板，9 / 11、8 / 11、7 / 11 之间分不出高下。
- **只看了最终画面。** 另外补看了 6 块板在最大一次擦除之前的画面；其余中间状态和动画节奏没有评。
- **只有一份提示词。** 协议冻结在一种写法上，而且是中文的；换一种写法，排名可能会变。
- **八个场景、三次重复。** 都是中学程度的科学、数学和经济题，说明不了真实学生问题下的表现。
- **延迟是在一台桌面电脑上测的**，Claude 和 Gemini 还多经过 OpenRouter 一跳。只适合模型之间互相比较。
- **中思考档的结果被上限截断。** 23 次调用撞上 8000 token 上限，那一档的解析成功率反映的是截断，不是能力。
- **手写字体取决于系统。** 播放器用的是 Windows 自带的 Ink Free；在其他系统上会退回到通用手写体，重放的样子可能和评审用的板书图片（在 Windows 上渲染）不一样。
- **价格会变。** 成本按 2026-11-11 的官方标价计算。

## 值得接着测的方向

- 更高层的指令（`mark_intersection(a, b)`、`label(id, text)`），让代码而不是模型去算位置。这正对着最常见的错误（[#7](https://github.com/molly554/whiteboard-ai-tutor/issues/7)）。
  由参数算出整张图的「互动板件」是其中的一次独立尝试，见 [`docs/INTERACTIVE.zh-CN.md`](docs/INTERACTIVE.zh-CN.md)。
- 第二遍：把模型自己画出的板截图给它看，让它修正。
- 用视觉模型当裁判并和人工结论对照，代替检查脚本当闸门。
- 给旁白配语音，以及真正的「写到一半被打断」。

## 项目更新与参与

已发布的改进见[更新日志](CHANGELOG.md)，后续方向见[路线图](ROADMAP.md)。
画廊与播放器都是静态网页，重放示例无需构建、托管推理服务或 API 密钥。
界面支持中英文，录制的模型输出保留原始语言。

欢迎参与白板动画、可视化学习与教育 AI 相关改进。请先阅读[中文贡献指南](CONTRIBUTING.zh-CN.md)，
再查看[公开任务](https://github.com/molly554/whiteboard-ai-tutor/issues)。

## 许可

[MIT](LICENSE)。`results/` 里的模型输出仅用于研究和对比。

## 特别鸣谢

AtomGit:[在国内托管whiteboard-ai-tutor项目](https://atomgit.com/Lynote/whiteboard-ai-tutor)，帮助中国大陆用户更快访问项目与下载Release.

模真真：买 AI 别花冤枉钱！比价、验真、查降智，免费查：mozhenzhen.com(https://mozhenzhen.com/go/whiteboard-ai-tutor).
