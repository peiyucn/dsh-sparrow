# Changelog

All notable user-facing changes are documented here.
See [简体中文](./CHANGELOG.zh-CN.md).

## [0.4.1-alpha.2] - 2027-01-02

### Improved

- Adapted to official dsh 0.4.1-alpha.2 (web and desktop); earlier 0.4.1 alpha releases are no longer supported.

## [0.4.1-alpha.1] - 2026-12-30

### Improved

- Adapted to official dsh 0.4.1-alpha.1 (web and desktop); earlier 0.4.0 releases are no longer supported.

## [0.4.0-rc.1] - 2026-12-27

### Improved

- Adapted to official dsh 0.4.0-rc.1 (web and desktop); earlier 0.4.0 alpha releases are no longer supported.

## [0.4.0-alpha.1] - 2026-12-24

### Fixed

- Fixed session credits not refreshing automatically when a conversation produced new output under DSH 0.4.0-alpha.1.
- The save confirmation in CodeBuddy settings now stays with the settings card and is announced by screen readers.

### Improved

- Requests to the plugin API now follow DSH's standard access control: trusted hosts, local-network access and sign-in follow your DSH host settings and sign-in policy.
- Adapted to official dsh 0.4.0-alpha.1 (web and desktop); DSH 0.3.x is no longer supported.

## [0.3.0-rc.4] - 2026-12-18

### Improved

- The CodeBuddy model trigger below the composer now shows the model icon plus multiplier and context tags, vertically centered with the model name, reasoning effort and chevron.

## [0.3.0-rc.2.1] - 2026-12-15

- The model selection menu now truncates a long model name with an ellipsis so the catalog badge and right chevron stay fully visible instead of being clipped at the menu edge.

## [0.3.0-rc.2] - 2026-12-14

- Adapted to official dsh 0.3.0-rc.2 (web and desktop); no user-perceivable changes.

## [0.3.0-rc.1] - 2026-12-13

- Adapted to official dsh 0.3.0-rc.1 (web and desktop); no user-perceivable changes.

## [0.3.0-alpha.1] - 2026-12-12

- A request the upstream rate-limited (HTTP 429) or failed on its side (5xx) is now retried automatically under the official default
  policy instead of failing outright.
- When the upstream rejects a request, the error now carries what the upstream said; when the upstream said nothing, the error says
  so explicitly instead of only reporting a failed request.
- Adapted to official dsh 0.3.0-alpha.1 (web and desktop); no user-perceivable changes.

## [0.2.2-rc.5] - 2026-11-22

- Adapted to official dsh 0.2.2-rc.5 (web and desktop); no user-perceivable changes.

## [0.2.2-rc.3] - 2026-11-15

- The 🐦 dsh-sparrow brand line at the bottom of the credits panel is removed.
- Sending an image to a model without image input now reports "model does not support image input" directly instead of only the upstream's generic parameter error; error messages carried inside the stream are surfaced as well.
- Adapted to official dsh 0.2.2-rc.3 (web and desktop); no user-perceivable changes beyond the credits dialog placement below.
- The credits dialog now follows the official dsh 0.2.2-rc.3 CSS-anchor placement, so it stays inside the window when the trigger sits near the top edge or the window is narrow.

## [0.2.2-rc.1] - 2026-11-05

- Adapted to official dsh 0.2.2-rc.1 (web and desktop); no user-perceivable changes.

## [0.2.1-rc.5] - 2026-10-30

- Now adapted to official dsh 0.2.1-rc.5 (web and desktop).
- Chat works again: after another upstream filter change, requests from the web app no longer fail with an "unapproved channel" error.
- New "Adaptive API interception": when the upstream check changes, the plugin retries automatically (up to 3 extra requests, recorded in your account's request log); if every attempt fails, requests fail until the plugin is updated. You can turn it off in the provider card; the extreme fallback may slightly change model behavior.

## [0.2.1-rc.3.1] - 2026-10-28

- Chat works again: after another upstream filter change (this time targeting the `@`-path wording in the system prompt), requests from the web app no longer fail with an "unapproved channel" error.
- No user-perceivable changes: the runtime `zod` dependency is upgraded to a patched release (security fix).

## [0.2.1-rc.3] - 2026-10-24

- Now adapted to official dsh 0.2.1-rc.3 (web and desktop).

## [0.2.1-rc.2.2] - 2026-10-21

- Chat works again: requests sent from the web app no longer fail with an "unapproved channel" error after an upstream filter change.
- Sessions that had already hit that error recover too — you can keep working in the same conversation instead of starting a new one.

## [0.2.1-rc.2.1] - 2026-10-21

- Chat works again: requests no longer fail with an "unapproved channel" error on every model.

## [0.2.1-rc.2] - 2026-10-18

- Now adapted to official dsh 0.2.1-rc.2 (web and desktop).
- On LAN deployments the plugin's pages work again: requests from a non-loopback address are no longer rejected.
- The session-credit pill now matches the official stats pills in shape and placement.
- The model picker shows the official `1017` version badge on DeepSeek Flash again.
- Reasoning levels are listed from lowest to highest.

## [0.2.0-rc.2] - 2026-10-08

- Now adapted to official dsh 0.2.0-rc.2 (web and desktop).
- The CodeBuddy entry shrinks to an icon-only logo on narrow layouts.

## [0.1.5-rc.2.2] - 2026-09-22

- Credits no longer reset after a restart, and older sessions keep their full totals.
- The credit dialog is narrower.
- Clicking the user name in the credit dialog opens your CodeBuddy profile.

## [0.1.5-rc.2.1] - 2026-09-11

- Session credits now appear in the composer's stats row; clicking shows the per-model breakdown.
- **Fetch available models** now updates the settings card, credits panel and model picker together.
- Saving a key now loads your account's model list correctly the first time.
- A credit rate just below a million now shows `1M` instead of `1000K`.
- Requests no longer hang; they time out instead of waiting forever.
- Changing or clearing the key no longer brings back the old account or model list.

## [0.1.5-rc.2] - 2026-09-10

- Version-line alignment with official dsh 0.1.5-rc.2.
- Fixed session credit totals sometimes missing the last part of a reply.
- The settings card now lists the models your key can use, with a **Fetch available models** button.
- Model names no longer carry a credit-rate suffix; the rate and context window now appear separately.

## [0.1.2-rc.1.2] - 2026-09-09

- The plugin now disables itself on dsh versions it does not support.
- Fixed images not reaching vision-capable models.

## [0.1.2-rc.1.1] - 2026-09-07

- **Max mode**: a switch in the credits panel locks all reasoning models to Max effort.
- The lock does not affect models from other providers.

## [0.1.2-rc.1] - 2026-09-05

- Initial release: use your company CodeBuddy credits as an LLM provider in DSH.
- Configure it on the **CodeBuddy Credits** row in Settings → Models; clearing the key disables the provider.
- The model picker shows each model's credit rate and its available reasoning levels.
- The model list follows your saved key; without a key no network requests are made.
- A credits entry in the conversation header opens a panel with your account and current-cycle quota.
- Session credits appear in the stats row under the composer, plus a per-turn credit tag.
- The credential is now named `CODEBUDDY_CREDITS_API_KEY`; the old name still works and migrates automatically.
- Images can now be sent to models that support them.
