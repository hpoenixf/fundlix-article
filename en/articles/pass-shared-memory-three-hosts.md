---
title: "I Built a Shared Memory Plugin for Codex, OpenCode, and DeepSeek"
description: "Save a code review preference locally and try it in Codex, OpenCode, and DeepSeek Harness. Decline one read and repeat another to see which permissions carry over."
readingBrief:
  takeaways:
    - "All three tools share one local encrypted vault. Each new session needs a separate request to use a record."
    - "Each approval buys a single read in Codex or OpenCode. In DeepSeek Harness, standard mode can attach the selection repeatedly until you clear it or the grant expires."
    - "Decline one read and try another twice. An assistant recalling a sentence does not establish that the plugin read it again."
  appliesTo:
    - "People switching between coding assistants on a trusted single-user Linux x64 machine who want to reuse a few low-sensitivity preferences."
  notFor:
    - "Syncing chat history across devices, storing secrets, or loading a profile into every session. Use only invented records for the Apple Silicon preview."
---

# I Built a Shared Memory Plugin for Codex, OpenCode, and DeepSeek

Suppose you ask Codex to review some code. You open with a specific request.

> For each issue, give me the smallest input that reproduces it before suggesting a fix. Put formatting suggestions last.

Now you want an independent review from OpenCode. Showing it the first review might steer it toward the same conclusions. You still want reproducible examples, though, and you could do without half a screen of advice about indentation.

Copying the entire conversation brings too much along. Starting fresh leaves one useful sentence behind.

I built [Fundlix Pass](https://github.com/hpoenixf/fundlix-pass) so I could save that sentence on my computer and choose when to share it. The terminal shows who is about to receive it. By DeepSeek I mean **DeepSeek Harness (DSH Web)**. The plugin does not work with the DeepSeek website or mobile app. This independent open-source project operates separately from the products’ built-in memory features.

## What happens when you switch tools?

Save the review preference and add a second, unrelated test record, such as “Our demo project is called Paper Kite.” Start fresh sessions in two assistants and give them the same code. Only the first record should go to either one.

| What you do | What to expect |
| --- | --- |
| Request a record in Codex, select the preference in the terminal and approve | Codex can report the approval. The preference has yet to enter a model request. |
| Call `pass_read` in a new OpenCode session | The session has no request. Starting both tools as the same user makes no difference. |
| Return to Codex and read twice with the same code | The first read adds the selected text to the turn. The second is blocked. |
| Request access in OpenCode and select the same preference in the terminal | No need to rewrite the preference or copy the Codex review. |

The vault holds one copy of the preference. **Each grant identifies a record and a session.** The assistants are free to reach different conclusions.

You can walk through a request, selection and revocation with invented records in the [web demo](https://fundlix.net/pass/demo/?lang=en) before connecting a local tool.

## Try it in Codex

This example uses Linux x64, Node.js 24.24.0 and Codex CLI 0.180.0. You need a working Codex installation, `keyutils`, `util-linux`, systemd password tools and tmux. Use a trusted single-user test environment with invented records. Interactive Codex sessions may contact your configured model provider.

Run the following command in a terminal to start Bash with a fresh session keyring. Linux keeps requests and grants there temporarily.

```bash
keyctl session - bash --noprofile --norc
```

Continue in the new shell. The following steps use [version 1.2.2](https://github.com/hpoenixf/fundlix-pass/releases/tag/dsh-v1.2.2).

```bash
umask 077
export FUNDLIX_PASS_PRIVATE=1
export FUNDLIX_PASS_NODE="$(node -p 'process.execPath')"
export PASS_BUILD="$(mktemp -d "$HOME/pass-plugins.XXXXXXXX")"
npm install --prefix "$PASS_BUILD" --ignore-scripts --save-exact @fundlix/pass-plugins@1.2.2
export PATH="$PASS_BUILD/node_modules/.bin:$PATH"
export PASS_PLUGINS="$PASS_BUILD/node_modules/@fundlix/pass-plugins"
fundlix-pass-memory doctor
```

If the keyring is unavailable, stay with local storage. Even a visible keyring may be read-only. Getting a request code later will test whether the plugin can write to it.

Run `fundlix-pass-memory init` for a new vault. **Skip this if you already have one.** Enter a separate passphrase in the terminal. Run `fundlix-pass-memory add` twice, once for the review preference and once for the Paper Kite example. Input is hidden. Run `fundlix-pass-memory list` to see two IDs and previews. Keep the passphrase and text out of command arguments.

Install the Codex plugin and start a fresh tmux server from this shell.

```bash
codex plugin marketplace add "$PASS_PLUGINS"
codex plugin add pass@fundlix
tmux -L "pass-$$" new-session
```

Press Ctrl+B, release, then press % to split the window. A separate terminal may not see a request even under the same user account. Both panes here inherit the same session keyring.

Start `codex` in one pane. Review and enable the plugin’s `UserPromptSubmit` hook and keep subagent delegation off. Send only `pass request`. The plugin should block this turn and display a command like `fundlix-pass-memory share CODE`, with a 32-character request code in place of `CODE`.

Some headless clients omit that receipt. Take the exact thread ID from the `thread.started` event in `codex exec --json` output. In the other pane under the same keyring, run `fundlix-pass-memory pending-codex THREAD_ID` with that ID. It looks up only the latest pending request for that thread. Two sessions can share a title. Never guess from a title or substitute a code from another window.

In the other pane, **run the displayed command yourself**. The request expires in three minutes. Enter the vault passphrase, choose the preference and check the complete code, host, session fingerprint and text. Cancel if you see Paper Kite. Type `SHARE` only if you want the current model to receive the text on screen.

Return to the same conversation. Replace `CODE` with your code and send one line per turn.

```text
pass status CODE
pass read CODE
pass read CODE
```

You have five minutes after approval. The first read consumes the grant. Codex receives the JSON-wrapped text as developer context, so share only text you trust. The second should be blocked. To change your mind before reading, send `pass clear CODE`. If the text is too long, the terminal asks you to pick a shorter record. The Codex limit is 1,500 UTF-8 bytes including JSON framing.

## One extra step in OpenCode and DSH

OpenCode 2.0.6 uses the same package as Codex. In a pane with the environment variables above, launch a standalone client.

```bash
OPENCODE_CONFIG_CONTENT="$(node -p 'JSON.stringify({plugins:[process.env.PASS_PLUGINS+"/opencode"]})')" opencode --standalone
```

Try `pass_read` in a new session, then ask it to call `pass_request`. Run the new command in the terminal to approve the same preference. Now `pass_read` brings up two prompts.

First, OpenCode asks permission to use its question tool. Choose “Allow once.” The second prompt asks whether to send the record to this session and its model. **Try declining the second prompt.** The tool withholds the text, yet `pass_status` may still say “Approved.” The terminal grant can remain active. Use `pass_clear` to revoke it. To try again before expiry, repeat the read and choose “Allow once” at both prompts.

The [DSH Web setup](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/integrations/dsh/README.md) uses a separate package, `@fundlix/dsh-pass`. On the same machine, under the same user and home directory, run `fundlix-dsh-memory list` to check both records. Skip initialization.

In DSH standard mode, send `/pass request`, approve in the terminal that started DSH, then send `/pass select` in the original session. Subsequent turns can include the preference until the five-minute grant expires or you send `/pass clear`. “Hide” only dismisses the message. In chat or minimal mode, an approved record may never enter the context.

## How can you tell the second record stayed behind?

Asking a model whether it knows about Paper Kite is a poor test. It might know the words already or find them in the conversation. Silence tells you little about what it received, either.

In the [host test](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/integrations/live_opencode_v2.py), I connected OpenCode to a local mock model endpoint to inspect outgoing requests. With two invented records, neither appeared after a denial. Only the selected one appeared after approval, and a second read found no active request. The [DSH desktop check](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/docs/mac-desktop.md) inspected the assembled context before a model call. It did not score real model answers.

An assistant may still remember your preference after the first read. **Revocation stops future vault reads.** Earlier messages can remain in transcripts, logs and provider systems. Keep passwords, personal files and financial records out of the vault. Linux x64 is supported. Try the [Apple Silicon source preview](https://github.com/hpoenixf/fundlix-pass/issues/93) only with invented records in a temporary home directory.

For a review convention the whole team should follow, a repository [AGENTS.md](https://agents.md/) is simpler. I would save a sentence separately when I want it to travel with me and still want to decide whether to share it in the next project or with the next assistant.
