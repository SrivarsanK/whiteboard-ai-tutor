# Replay font compatibility

## Pythagoras replay on macOS

[Open the Pythagoras replay](https://molly554.github.io/whiteboard-ai-tutor/player/index.html?run=main-or-gemini-4-argon-low-r1-pythagoras-3&sc=r1-pythagoras&lang=en) and choose **Finished board**. The run ID is `main-or-gemini-4-argon-low-r1-pythagoras-3`. The corresponding [review image](../results/review/boards/B62.png) was rendered on Windows with Ink Free.

- **Environment:** macOS 27.2.1 (26B131), Google Chrome 158.0.8127.108, 1280 × 900 viewport with reduced motion enabled to show the finished board.
- **Font:** Chrome used Apple Chancery for all 20 SVG text elements, including labels and superscript digits. The player's font stack starts with Ink Free and ends with the generic `cursive` fallback. Chrome DevTools reported Apple Chancery as the actual platform font.
- **Layout:** The more slanted letterforms change the spacing of the heading and the line below the diagrams. The heading, side labels, and boxed equation remain legible, with no visible clipping or overlap at this viewport size.
- **Recorded content:** The diagrams, labels, and equations match the review image. The visible lettering differences come from rendering the same recording with a different font.

![Finished Pythagoras replay rendered in Chrome on macOS](assets/pythagoras-macos-chrome.png)
