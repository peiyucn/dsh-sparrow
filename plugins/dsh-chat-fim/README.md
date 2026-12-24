# Chat FIM

English | [简体中文](README.zh-CN.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

Chat input suggestions — a DeepSeek Harness (DSH) Web plugin (part of the dsh-sparrow collection).

After a short typing pause, a suggestion card appears above the input — **Tab** adopts the text, **Esc** dismisses it. Powered by DeepSeek FIM completion (Beta); the continuation picks up in your own voice.

![Fill-in-the-middle (FIM) suggestion card](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-chat-fim.png)

## Requirements

- DSH >=0.4.0-alpha.1 <0.4.1-0
- Node.js ^24.22.3 || >=26.13.1, matching DSH 0.4

## Install

- Enable **Custom plugin indexes** under **Plugins → Experimental plugins**, open **Plugins → Discover**, add `https://dsh.pyai.site/market/index.json` as an index source, then search for **Chat FIM** and install it from the card.
- Restart DSH after installing; a browser refresh alone is not enough for the client bundle.

## Usage

Enable **✦ FIM** in the input tool row (off by default), pause while typing, then press **Tab** to adopt a suggestion or **Esc** to dismiss it. Use the adjacent menu for High / Medium / Low sensitivity; suggestions use the DeepSeek API key already configured in DSH.

Adopted text is inserted as an independent undo step. If the draft has changed or the input is locked for submission, Tab leaves the suggestion unapplied; while an IME composition is active, Tab is left to the input method.

## Uninstall & Residue

* The plugin writes no files and never touches the `.dsh` internals — it only forwards network requests.
* The only persistent state is the browser localStorage keys `dsh-chat-fim:enabled` (switch) and `dsh-chat-fim:sensitivity` (trigger sensitivity). They remain in the browser after uninstall and are harmless; delete them in DevTools if you mind.

**Changelog**: [CHANGELOG.md](https://github.com/peiyucn/dsh-sparrow/blob/main/plugins/dsh-chat-fim/CHANGELOG.md)
