---
title: "A Memory Vault You Control for DeepSeek Harness: Meet Fundlix DSH Pass"
description: "Start with a simple coding preference and learn how to store encrypted memories locally, authorize a DSH session, stop sharing, and back up and restore your records."
readingBrief:
  takeaways:
    - "Store, search and edit textual memories locally without starting DSH or calling a model."
    - "Sharing is off by default; a particular session can use one record for a limited time only after user confirmation."
    - "Revocation stops future context assembly but cannot retrieve previously disclosed information."
    - "The vault supports independent backup and recovery; upgrading an existing vault does not require reinitialization."
  appliesTo:
    - "Users who want to manage low-sensitivity textual memories on a trusted Linux computer and selectively reuse them in DeepSeek Harness."
  notFor:
    - "The software has not undergone an independent security audit and is not intended for passwords, financial records or other sensitive material. Automatic cross-agent synchronization is unavailable."
---

# A Memory Vault You Control for DeepSeek Harness: Meet Fundlix DSH Pass

When you open a new AI conversation, you may find yourself explaining the same preferences again:

> Please answer in English and use TypeScript for code examples.

These are simple instructions worth keeping. But storing information and giving every AI session access to it are different decisions. You may keep other notes for your own reference that you do not want the assistant to read whenever it answers a question.

Fundlix DSH Pass addresses that distinction. **You manage your memories and decide which ones to share with an AI session.** It is an independent open-source integration of Fundlix Pass with DeepSeek Harness (DSH), not an official DeepSeek product. This article introduces the published [1.0.2 release](https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.0.2).

## 1. Three ways to keep a memory

| Entry point | Purpose | Storage |
| --- | --- | --- |
| Encrypted vault | Manage low-sensitivity local textual records | Local encrypted files |
| Plaintext notes | Keep preferences you are comfortable sharing publicly | Local plaintext files |
| Demo mode | Explore the integration | Fictional records and publicly derivable demo keys |

These modes serve different purposes. An ordinary plaintext note may suffice for public coding conventions; the encrypted vault lets you try storing a record before deciding whether to share it. Private memory functionality is still suited to limited trials. Use low-sensitivity text you could recreate, not passwords, keys, financial records or other people's private information.

## 2. Save a record before opening an AI application

The encrypted vault works independently of DSH. You do not need a model account or API key to manage it locally.

On a trusted single-user Linux computer with Node.js 24.24.0, follow the [pinned installation guide](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md). Installation requires the internet; everyday local reading and writing do not. For a new vault, run these after installation:

```bash
fundlix-dsh-memory doctor
fundlix-dsh-memory init
fundlix-dsh-memory add
fundlix-dsh-memory list
```

Skip init if a vault already exists. Set a separate long passphrase when initializing; add an invented preference such as “Prefer TypeScript for code examples.” The tool returns a record ID. You can subsequently find, view or edit the record locally. **Saving it does not automatically give DSH access.**

## 3. Share only this record with the current session

Follow the [DSH integration guide](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md) to start a local DSH Web instance with a separate configuration. The verified host is DSH Web 0.4.0-rc.2, and sharing requires a usable Linux session keyring shared with the host.

In an empty conversation using the standard preset:

1. Enter `/pass request` to obtain a request code.
2. Return to the terminal where DSH was launched. Following the guide, request sharing with the record ID and request code. Review the full text and confirm only if you agree to disclose it.
3. Return to the original conversation, enter `/pass select`, and use `/pass status` to inspect the authorization and expiry time.

The code is valid for three minutes; authorization lasts five minutes from terminal confirmation. Version 1.0.2 makes the request prompt visible above the input area even in a conversation that has never sent a model message. Requesting it does not need a model call.

Authorization applies to an individual record and a particular session. Sharing a preference does not open the entire vault.

## 4. What happens in a second conversation?

Keep authorized session A open and create a new unauthorized session B:

| Action | Expected behavior |
| --- | --- |
| Request, confirm and select a record in A | Future optional user context for A may include that record |
| Open B without authorization | B does not inherit the previous sharing permission |
| Run `/pass clear` in A | A stops attaching the record to future context |
| Revoke the grant in the terminal | Future use under that grant stops |

The [public release workflow](https://github.com/hpoenixf/fundlix-pass/actions/runs/52963852170) exercises the real DSH Web host and Chrome with fictional records, including requesting access from an empty session, terminal confirmation, selection, revocation and session isolation. No external model calls were made. Authorization status is not proof that a model received or followed a preference.

**Revocation does not erase history.** Previously disclosed information may remain in conversation records, caches or a model provider's systems. Hiding the request prompt does not revoke access either.

## 5. A local vault still needs backups

An operating system failure, reinstall or failed disk may leave records inaccessible. Pass supports encrypted backups and verifies that a backup can be decrypted.

Use a different passphrase for the backup, store a copy separately under your control, and verify recovered records in an empty environment following the [recovery guide](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md). Keep the original vault intact. A backup on the same disk cannot protect against a failure of that disk.

## 6. Is this useful for you today?

The current release suits Linux users interested in managing low-sensitivity textual memories locally. It has not received an independent security audit, does not promise isolation in a shared or untrusted host or from malicious processes with the same permissions, and does not automatically extract conversations, synchronize across devices, or migrate memories between Codex, Claude and DSH.

What matters is not simply how much an AI can remember. It is knowing what the assistant is allowed to use when opening a new conversation.

- [Open-source project on GitHub](https://github.com/hpoenixf/fundlix-pass)
- [npm 1.0.2](https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.0.2)
- [Complete installation and usage guide](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md)
- Explore the implementation: [DSH Pass architecture](./dsh-pass-architecture.md)
