# How changes are made

These rules apply to everyone: people, AI assistants and automation.

1. **No direct pushes to `main`.** Every change goes through a pull request.
2. **Every pull request updates [CHANGELOG.md](CHANGELOG.md)**, under "Unreleased".
3. **A change to a core file also updates [ARCHITECTURE.md](ARCHITECTURE.md)**: the affected section, and a row in its change log. Core files are listed in [.github/core-files.txt](.github/core-files.txt).
4. **A human approves every pull request, every time.** The approver must not be its author, and a new commit needs a new approval.
5. **AI and automation never approve or merge.** They must ask a human before editing a core file or the architecture document, saying what will change and why.

## Steps

1. If the change affects the architecture, agree it with a human first.
2. Create a branch and make the change, with its changelog entry and any architecture update.
3. Open a pull request and fill in the template.
4. A second person reviews and approves it, and a human merges it.

## What enforces this

| Layer | What it does | Limit |
|---|---|---|
| `change-control` check | Fails a pull request that breaks rules 2 to 4, and flags direct pushes to `main` | Reports only, until branch protection makes it required |
| `.claude/settings.json` | Claude Code asks a human before editing core files | Applies when Claude Code is opened in this repository; some shell commands can get around it |
| `AGENTS.md` | Tells AI assistants these rules | An instruction, not a lock |
| GitHub branch protection | Blocks merging without approval | Must be turned on by an admin; private repositories need a paid GitHub plan |

GitHub cannot tell whether an account is used by a person or a tool. AI tools must not have access to an approver's account.
