---
title: "Inside DSH Pass: A Technology Stack for Memories Users Choose to Share"
description: "Explore a lightweight memory plugin, from encrypted local storage and Linux session keyrings to explicit consent and DSH context injection, including responsibilities it deliberately leaves out."
readingBrief:
  takeaways:
    - "Storing and consuming memories are separate responsibilities. Installing a plugin should not automatically expose local records."
    - "Temporary consent covers one selected record in the intended session; context assembly rechecks the grant and current data."
    - "Revocation prevents future context injection but cannot retrieve previously transmitted or stored information."
    - "Release verification should cover the user's full interaction, not just successful command execution inside the host."
  appliesTo:
    - "Engineers designing agent memory systems, desktop plugins or local-first data tools who want to understand authorization and persistence boundaries."
  notFor:
    - "This article does not offer a qualified solution for sensitive records, cross-platform key management or automatic synchronization across agents."
---

# Inside DSH Pass: A Technology Stack for Memories Users Choose to Share

Suppose you save a coding preference: “Prefer TypeScript in code examples.” You would like your next coding session to use it, but an unrelated conversation might not need it at all.

Memory systems face two separate questions: how to retain information and how to make it available to a particular consumer under appropriate conditions. Capacity and retrieval speed are only part of the problem. Access needs its own rules.

[Fundlix DSH Pass](https://github.com/hpoenixf/fundlix-pass) is an independently maintained, unofficial plugin for DeepSeek Harness. This article examines the published [1.0.2 release](https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.0.2). For first use, see the [feature introduction](./dsh-pass-getting-started.md).

## 1. A deliberately small technology stack

DSH Pass runs locally. Managing records does not require a separate database server, synchronization service or running model.

| Layer | Technology | Responsibility |
| --- | --- | --- |
| CLI and storage | Node.js 24, ES Modules | Local record management, backup and recovery |
| Cryptography | Node.js Crypto, scrypt, AES-256-GCM | Password-based key derivation and authenticated encryption at rest |
| Local resources | Linux file permissions, locks, session keyrings | Coordinated writes and short-lived grants |
| Agent integration | DSH command interfaces and context hooks | Establish session consent and provide selected records |
| Web interaction | Host React instance and conversation input extension | Display recent command feedback for the current session |
| Verification and distribution | GitHub Actions, npm, Chrome | Test artifacts and actual host interactions |

The plugin also depends on a pinned `@fundlix/pass` package for its synthetic-data demonstration. The encrypted Linux text vault has its own implementation and boundaries. The demo vault is not a private storage facility.

## 2. Keep storage separate from consumption

**A locally stored memory does not automatically belong in an agent's context.** The local CLI handles adding, editing, searching and backing up records without DSH or a model account.

The vault derives an index key from the user's password using scrypt. The index and individual records use AES-256-GCM authenticated encryption; each record has an independent random key. The index checks the ciphertext manifest. Locking, synchronization of ciphertext and atomic replacement coordinate writes.

Encrypted backups use a separate password and refuse to overwrite existing files. A backup and the current vault are distinct recovery objects. Successfully decrypting a backup does not establish that it is the latest version. Users must manage passwords and backups, but a cloud account is not a prerequisite for local access.

## 3. Let the user decide what a session can consume

A new DSH session shares no private-vault record by default. A command creates a short-lived request. The user reviews the record and request in a terminal and explicitly issues a limited-time grant for that record. The original session must also select the grant before consumption.

The host does not receive the master password or index key. The Linux kernel session keyring holds the selected record's temporary key and authorization metadata. A kernel session is not a DSH conversation. The plugin maintains conversation-specific state and rechecks the grant and vault snapshot during context assembly.

| Condition | Future optional context |
| --- | --- |
| No consent | No record attached |
| Valid grant selected in the original conversation | The selected record may be attached |
| Switch to an unauthorized conversation | No record attached |
| Grant expires, is revoked or the vault changes | The old grant no longer supplies the record |

The host receives memory as user data, not as authority to act. Host presets can disable optional context. Revocation affects future assembly only; previously sent information in model providers, tools, caches or history does not disappear when local authorization ends.

## 4. A successful command is not a successful user experience

Version 1.0.1 had passed host-level command and context checks. Using the actual DSH Web welcome screen revealed a problem: a conversation containing only slash commands did not visibly show the command result. The request succeeded, but users could not see the code required for the next step.

Version 1.0.2 uses the [DSH browser extension interface](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/client.js) to display recent feedback above the original conversation's input box. The component uses the host's React instance and renders text without accessing the vault, calling the model or altering permission state.

Dismissing a message hides a UI element; it does not revoke authorization. Feedback and authoritative state remain separate.

The [release workflow](https://github.com/hpoenixf/fundlix-pass/actions/runs/52963852170) independently qualifies the candidate, publishes it and verifies an anonymous consumer installation. Acceptance covers obtaining a request from a real Chrome welcome screen, simulated terminal confirmation, selecting and revoking a grant, and restoring backups created by previously published versions. These are actual host behavior tests with synthetic records, not external model calls. They do not establish that a model will follow a supplied preference.

## 5. Why not support every platform yet?

Encrypting files on disk is one responsibility. Giving another process access to one record for a limited time is another.

macOS and Windows have operating-system secret storage facilities, but their permission, inheritance and revocation semantics should not be assumed to match Linux session keyrings. Each new platform needs independent verification.

The release is intended for trusted single-user Linux environments and has been exercised with DSH Web 0.4.0-rc.2. It does not promise isolation from malicious processes with the same permissions, administrators or untrusted hosts, and has not received an independent security audit. Try it with low-sensitivity text you can recreate, not passwords, financial documents or someone else's private information. Cross-device synchronization and automatic cross-agent handoffs are not implemented release capabilities.

The general engineering lesson: **before giving an agent memory, define who owns it, who may consume it, and what happens when authorization ends.**

- [Pinned installation and user guide](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md)
- [Source and verification](https://github.com/hpoenixf/fundlix-pass/tree/dsh-v1.0.2/integrations/dsh)
- [Platform assessment and supported scope](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/docs/dsh-1.0-review.zh-CN.md)
