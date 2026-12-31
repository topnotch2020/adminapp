# Changelog

All changes to the BrokerLoop admin console. Every pull request adds a line under "Unreleased": see [CONTRIBUTING.md](CONTRIBUTING.md).
Use the headings Added, Changed, Fixed, Removed and Security.

## Unreleased

### Added

- This changelog, the change rules in CONTRIBUTING.md, and a link to the architecture in `topnotch2020/brokerloop`.
- `change-control` check: every pull request needs a changelog entry, and core file changes need a link to an architecture update.
- `npm run check` runs lint, types, tests and the build. First test: phone numbers and expiry wording. (topnotch2020/brokerloop#46)

### Fixed

- A rejected listing shows as Rejected, with the reason, instead of Draft. The reject box says the broker will see the reason.
- The large photo on a listing now shows the whole picture instead of a cropped copy. Cards and thumbnails keep their uniform crop.
- The cover photo now comes first in a listing's gallery.

Changes before 2026-12-26 are recorded only in the git history.
