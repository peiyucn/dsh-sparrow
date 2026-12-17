# CodeBuddy Credits

English | [简体中文](README.zh-CN.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

Company CodeBuddy credits as a DeepSeek Harness (DSH) LLM provider — your
enterprise-issued CodeBuddy quota, used directly inside DSH. API key only:
CodeBuddy provides the model inference your credits pay for, while tools,
permissions and context stay with DSH.

The plugin adds a `CodeBuddy Credits` provider to the DSH model picker.

![Credits entry and quota panel on the session page](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-codebuddy-credits.png)

## Requirements

- DSH >=0.3.0-alpha.1 <0.3.1-0
- Node.js ^24.22.3 || >=26.13.1, matching DSH 0.3

## Install

- Enable **Custom plugin indexes** under **Plugins → Experimental plugins**, open **Plugins → Discover**, add `https://dsh.pyai.site/market/index.json` as an index source, then search for **CodeBuddy Credits** and install it from the card.
- Restart DSH after installing; a browser refresh alone is not enough for the client bundle.

## Get an API key

1. Log in to the CodeBuddy platform: <https://copilot.tencent.com/profile/>
   (enterprise console: API Management → Access Keys) or the international
   equivalent at <https://www.codebuddy.ai/profile/keys>.
2. Create a key. Enterprise keys are issued per account; model availability
   follows your account's permissions.

## Usage

Open **Settings → Models**, paste your API key into **CodeBuddy Credits**, save, then choose its models in the DSH model picker. CodeBuddy models show the CodeBuddy icon before their name in both the model picker list and the current-model label under the composer; in the composer label the name is additionally followed by two small tags for its credit multiplier and context capacity, so it stays distinguishable from same-named models from other providers. The session header shows your quota and usage; the key is stored in the DSH credential vault.

## Screenshots

![CodeBuddy Credits configuration card in Settings → Models](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-codebuddy-credits-settings.png)

## Honest limitations

- The key is officially issued and the authentication method is documented in
  the official IAM docs, but **the chat endpoint itself has no public stability
  promise**. This plugin is a third-party adapter, not an official product.
- Requests made through your key appear in your account's usage records
  (including prompt text in the enterprise usage console).
- The upstream service may reject requests from this adapter ("unapproved
  channel"). "Adaptive API interception" is on by default and tries to recover
  automatically; if every attempt fails, requests fail until the plugin is
  updated.
- This mechanism has costs: up to 3 extra requests per event, all recorded in
  your account's request log; the first reply after recovery is slower; the
  recovered state lives in memory only, so a restart may trigger it again.
- In the worst case recovery slightly changes model behavior (reply style or
  tool-use habits may differ). Your local session history, user messages and
  code blocks are never affected. Turn "Adaptive API interception" off to get a
  plain error instead.

## License

[MIT](./LICENSE)

## Changelog

[CHANGELOG.md](./CHANGELOG.md)
