# How changes are made

These rules apply to everyone: people, AI assistants and automation.

1. **No direct pushes to `main`.** Every change goes through a pull request.
2. **Every pull request updates [CHANGELOG.md](CHANGELOG.md)**, under "Unreleased".
3. **A change to a core file also updates the [architecture](ARCHITECTURE.md)**, which lives in `topnotch2020/brokerloop`. The pull request description must contain the line `Architecture: topnotch2020/brokerloop#<number>`, pointing to the pull request that updates it. Core files are listed in [.github/core-files.txt](.github/core-files.txt).
4. **A human reads and merges every pull request.** While there is one developer, the owner's own merge is the approval.
5. **AI and automation never approve or merge.** They must ask a human before editing a core file or the architecture, saying what will change and why.

## Steps

1. If the change affects the architecture, agree it with a human first.
2. Create a branch and make the change, with its changelog entry.
3. If a core file changed, open the architecture pull request in `topnotch2020/brokerloop`.
4. Open a pull request here and fill in the template.
5. Read the changes with fresh eyes, then merge.

## What enforces this

| Layer | What it does | Limit |
|---|---|---|
| `change-control` check | Fails a pull request that breaks rules 2 or 3 or has changes requested, and flags direct pushes to `main` | Reports only, until branch protection makes it required. It checks that the architecture link is there, not that it is right |
| `.claude/settings.json` | Claude Code asks a human before editing core files | Applies when Claude Code is opened in this repository; some shell commands can get around it |
| `AGENTS.md` | Tells AI assistants these rules | An instruction, not a lock |
| GitHub branch protection | Blocks merging until checks pass | Must be turned on by an admin; private repositories need a paid GitHub plan |

GitHub cannot tell whether an account is used by a person or a tool, so no check can prove that a person merged. If a second developer joins, bring back approval by someone other than the author.
