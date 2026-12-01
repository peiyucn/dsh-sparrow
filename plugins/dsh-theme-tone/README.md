# Theme Tone

English | [简体中文](README.zh-CN.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

Tone skins for DSH's built-in light and dark themes — a DeepSeek Harness (DSH) web plugin (dsh-sparrow collection member).

![Dark theme on the new-session page](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-theme-tone-dark.png)

## Requirements

- DSH >=0.2.2-rc.3 <0.2.3
- Node.js ^24.22.3 || >=26.13.1, matching DSH 0.2.3

## Install

- Enable **Custom plugin indexes** under **Plugins → Experimental plugins**, open **Plugins → Discover**, add `https://dsh.pyai.site/market/index.json` as an index source, then search for **Theme Tone** and install it from the card.
- Restart DSH after installing; a browser refresh alone is not enough for the client bundle.

## Usage

Open **Settings → General → Tone** and choose a light or dark skin. Each tone combines coordinated colors, ambient light and glass effects; **Default** restores the official look.

## Settings

| Key | Applies to | Default |
| :--- | :--- | :--- |
| lightTone | Light appearance | Default |
| darkTone | Dark appearance | Space |

## Light theme

![Light theme on the new-session page](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-theme-tone-light.png)

## Known limitations

* Inside the **VS Code built-in browser (Simple Browser / Electron webview, older Chromium)**, the composer may occasionally flash while the session is thinking or streaming **with a menu open** (model / permission / FIM list); **external Edge / Chrome does not show this**. It is a webview compositing limitation, and this version keeps the original look rather than working around it.

## Uninstall & leftovers

* Uninstalling removes everything the plugin added; the settings row disappears and the look returns to the default one
* Your selection stays in `$DSH_HOME/settings.yaml` under `dsh-theme-tone` but has no effect after removal — delete that section if you want it gone

**Changelog**: [CHANGELOG.md](https://github.com/peiyucn/dsh-sparrow/blob/main/plugins/dsh-theme-tone/CHANGELOG.md)
