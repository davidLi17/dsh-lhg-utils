# DSH-LHG-Utils (v27.1.3-lhg)

[简体中文](README.zh-CN.md)

**LHG Utils** adds side conversations, annotations, reasoning shortcuts, an appearance switch and `/recap` to DeepSeek Harness.

## Quick appearance switch

A small native line icon in the session header’s right-side utilities opens Light, Dark and System, with the current choice checked. It shares the official Appearance setting and stays in sync with it; the host owns persistence and system changes. No emoji, separate preference or new shortcut.

## /recap

Submit `/recap` in the main composer or select it from the native `/` menu to fill and automatically send these two lines. Typing alone does not send; longer `/recap ...` text is not a bare invocation. Uses native composer submission and error handling, without global key listeners or persistent system prompts.

```text
1. 对话主线 recap，整理其中信息。
2. 给我对我最重要的信息。
```

## Install or upgrade

Repository: [davidLi17/dsh-lhg-utils](https://github.com/davidLi17/dsh-lhg-utils)

This release targets DeepSeek Harness 0.4.1-alpha.2. Install `@davidli/dsh-lhg-btw` from `github:davidLi17/dsh-lhg-utils#<commit>` with the desired commit. The component and settings ID remains `michengai-btw`. Fully restart Desktop to discover the new Typert entry.

Enable only one sidechat implementation per profile. The service, resource and persisted records share the official identifiers. Disable standalone `dsh-codex-annotations` when using the bundled annotations. Existing data remains under `dsh-codex-annotations:v1:` on the same client.

## Modules

The independent settings `btw`, `annotations` and `reasoningShortcuts` default to enabled. Disabling annotations preserves saved notes.

### Side conversations

After a turn starts, enter `/side` or `/btw` alone, press Ctrl+Alt+S (⌥⌘S on Mac), use the right sidebar Start card, or choose Side conversation on a text selection. Type your question in the new tab. The commands take no arguments.

Inherited history starts folded. Used conversations appear in the Session panel, where you can reopen, rename, copy the ID or archive them. Reopen unsent drafts from the parent Session panel in the same window. Handle attachments before reloading or quitting, as they only live in that window. Empty unused tabs still archive on close. You can quote a finished reply in the main conversation. A prompt requests read-only inspection by default. Both conversations share workspace files.

### Text annotations

Select assistant text and choose **Add to conversation**. Add an optional comment and save, or press Enter; focus returns to the main composer without sending. Collect several annotations and send from the composer. Numbered references and annotation pills navigate back to the source text.

### Reasoning shortcuts

With the main conversation composer focused:

- **Shift + ↑** raises reasoning effort by one supported level.
- **Shift + ↓** lowers reasoning effort by one supported level.

Levels come from the current model's native `reasoning.efforts`, in the declared array order and using the original IDs. There is no universal hardcoded list: `Major`, `Ultra`, `Off`, or `Minimal` participate only when the model declares them. The starting level is the session's `reasoningEffort`, falling back to the model's `defaultEffort` only when no explicit effort is selected. If neither identifies a valid level, the shortcut does nothing.

The highest and lowest levels do not wrap or submit redundant requests. Accepted changes preserve the composer draft, focus, and caret, and synchronize through the native model selector. Rapid presses are serialized per session and wait for confirmed selection state. External model/selection changes, failures, and module disposal discard stale queued operations rather than applying an old model's effort to a new selection.

Shortcuts apply only to the focused main composer and its session. They do not act in annotation inputs, search, settings, terminals, open menus, or IME composition. Unsupported models retain ordinary key behavior. This uses DSH's native fixed shortcut registration and session model directories, not a global custom keyboard handler or replacement model picker.

### Codex subscription compatibility

Reasoning changes use the same DSH model directory as `dsh-codex-subscription`, including dynamically declared `openai-codex` efforts. No subscription-plugin source changes or extra ChatGPT API requests are required. The selection keeps provider/model identity and changes reasoning effort only, without changing OAuth state, account quota, catalog refresh, output verbosity, or Fast/Ultrafast speed settings. Important host behavior: DSH’s native selectModel RPC also saves the chosen provider/model/effort as the default for future sessions. It exposes no session-only flag. This shortcut follows that native behavior; it cannot promise to leave global defaults unchanged without changing the host. Live compatibility with the installed subscription plugin must still be checked before release.

## Build and validation

```sh
npm ci
npm run check
npm run test:compat
```

`npm run check` includes the automated test suites and build. GitHub installation reads `lib/index.js` and `lib/client.js` directly: regenerate and commit `lib` after source changes.

Desktop and Web interactions need separate verification after installation.

## Maintenance, attribution, and licenses

Integrated and modified by [davidLi17](https://github.com/davidLi17). The original BTW plugin is by [MichengAI](https://github.com/MichengAI/dsh-btw), under [Apache-2.0](LICENSE). The retained technical identities identify the compatible installation, not the toolbox's display name or current integrator.

Annotations reuse [dsh-codex-annotations](https://github.com/deepseek-harness-plugins/dsh-codex-annotations), baseline 0.2.14 plus selected 0.3.0 fixes, through commit `ce3866ab877de7f402f1ee121ed858cd4871c3e7`. Source is in `src/annotations`, under MIT: **Copyright (c) 2026 deepseekharness-plugin contributors**. The complete copyright, permission notice, and warranty disclaimer remain in [ANNOTATIONS-LICENSE](ANNOTATIONS-LICENSE). Original authorship and license notices are preserved.

The side conversation source and generated interfaces in `src/sidechat` are adapted from `@deepseek-ai/dsh-client-ui-sidechat@0.4.1-alpha.1`. Copyright (c) 2026 DeepSeek. See the [MIT license](SIDECHAT-LICENSE).

### Annotation references (1.2.1)

Submitted annotations no longer flash their serialized protocol in the optimistic echo. In replies, hover “注释 N” links to preview the original text/comment and click to return to the source. Numbers resolve from durable conversation history, including after clearing browser storage. Citation guidance is added only to model-facing user text containing actual annotation payloads; no citation system-prompt section is installed. Each such text block carries one 117-character instruction, preserved through normal history reads without rewriting durable messages.
