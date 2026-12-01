# Chat FIM

English | [简体中文](README.zh-CN.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

Chat input suggestions — a DeepSeek Harness (DSH) Web plugin (part of the dsh-sparrow collection).

After a short typing pause, a suggestion card appears above the input — **Tab** adopts the text, **Esc** dismisses it. Powered by DeepSeek FIM completion (Beta); the continuation picks up in your own voice.

![Fill-in-the-middle (FIM) suggestion card](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-chat-fim.png)

## Requirements

- DSH >=0.2.2-rc.3 <0.2.3 (the 0.2.2 line; built and verified against 0.2.2-rc.5; newer lines, pre-releases in particular, are not covered)
- Node.js 24.9 or newer, matching the DSH host requirement

## Install

- Enable **Custom plugin indexes** under **Plugins → Experimental plugins**, open **Plugins → Discover**, add `https://dsh.pyai.site/market/index.json` as an index source, then search for **Chat FIM** and install it from the card.
- Restart DSH after installing; a browser refresh alone is not enough for the client bundle.

## Usage

* **Switch**: A "✦ FIM" toggle in the input tool row turns suggestions on and off; **off by default**, your choice is remembered locally
* **Trigger**: Suggestions fire after a typing pause; **a sentence-ending punctuation (`。！？.!?;；`) triggers only at High** (Medium/Low suppress it), and IME composition suppresses triggers; all other rules (pause length, min draft, embedded half-word, trailing space) scale with the sensitivity levels below
* **Suggestion**: Tab adopts, Esc dismisses (clicking works too); the card yields while the @/slash menu is open; **each suggestion is one sentence** — keep pressing Tab to chain continuations (switch to High for more eager triggering)
* **Sensitivity**: the "dots + ▾" zone on the right of the toggle picks **High / Medium / Low** (clicking the whole zone opens the level menu without toggling the switch — 3 dots always shown, 3/2/1 lit from the bottom, with a hover hint); the completion model **follows your selected main model** (deepseek-flash / v4-pro / v4-flash; falls back to deepseek-flash for vision etc.). The rules:

  | Level | Pause | Min draft | Embedded half-word | Trailing space | Sentence end |
  |---|---|---|---|---|---|
  | High | 250ms | CJK 4 / Latin 2 chars | suggests | suggests | suggests |
  | Medium (default) | 400ms | CJK 8 / Latin 6 chars | no | suggests | no |
  | Low | 800ms | CJK 12 / Latin 8 chars | no | no | no |

* The whole switch is hidden when the current session's main model is not a DeepSeek model
* **Limitation**: when dsh cannot decide whether the main model is supported (for example right after a cold start, before the session is activated), the switch falls back to visible after at most about 15.5s — a non-DeepSeek model can show the switch during that window
* **Credentials**: Requests reuse the DeepSeek API key configured in dsh (FIM completion Beta) — no extra credentials, the key never reaches the browser; token usage bills to your DeepSeek account

## Uninstall & Residue

* The plugin writes no files and never touches the `.dsh` internals — it only forwards network requests.
* The only persistent state is the browser localStorage keys `dsh-chat-fim:enabled` (switch) and `dsh-chat-fim:sensitivity` (trigger sensitivity). They remain in the browser after uninstall and are harmless; delete them in DevTools if you mind.

**Changelog**: [CHANGELOG.md](https://github.com/peiyucn/dsh-sparrow/blob/main/plugins/dsh-chat-fim/CHANGELOG.md)
