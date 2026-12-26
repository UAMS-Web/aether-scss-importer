# Decision log

The canonical record of **why** this repository is the way it is: the reasoning and the **rejected alternatives** behind decisions that have closed. It is the guard against silently relitigating a settled decision.

**Consult it before acting.** Before proposing a change, reopening a question, or picking an approach, check here first: the path under consideration may already be a decided-and-recorded one, or an explicitly rejected one. If it is, follow the record (or make the case to revisit it); do not quietly re-decide.

**When a seam closes, record the verdict in both places.** Capture the *what*, *why* and rejected alternatives **here** (the cross-ticket index) **and** in the GitHub issue's `## Decision` section (the per-ticket record), keeping the two in sync. This file does not replace the issue tracker, which stays the system of record for a single ticket's status.

See the [`design-decision-forks`](../.claude/rules/design-decision-forks.md) rule for how a fork is surfaced and driven to resolution before its verdict lands here.

## How to add an entry

Oldest first, one entry per closed decision, so **a new entry is appended to the end of the file**. Keep it terse; the issue carries the depth. Each entry is preceded by exactly one blank line, which `.claude/skills/decision-log/scripts/check-decision-log-order.mjs` enforces along with the date order. The file is marked `merge=union` in `.gitattributes`, so two branches that each append an entry merge without a conflict.

```markdown
## YYYY-MM-DD: <short decision title> (<#issue or area>)

**Decision.** <what was decided, in a sentence or two>

**Why.** <the reasoning that settled it>

**Rejected.** <the alternatives considered, and why each lost>

**Companion.** <link to the GitHub issue holding the full reasoning>
```

---

## 2026-12-24: The importer is its own package (#1)

**Decision.** The Sass importer for general add-on SCSS is its own Composer package, `uams-web/aether-scss-importer`, required by `uams-web/aether-shared`. It is one JavaScript module a host's Vite config imports from `vendor/`, and it answers `@import "aether:general";`. It is a plain library with no Statamic or Laravel registration.

**Why.** Every site shares the importer and it changes on its own schedule. An add-on that requires `aether-shared` brings it in, so the host finds it under `vendor/uams-web/aether-scss-importer/`.

**Rejected.** A copy in each host, which would drift. The measured alternatives for loading add-on SCSS (Sass load paths, the `pkg:` importer and Vite's `additionalData`) and their costs are on `UAMS-Web/uams-statamic#2351`.

**Companion.** `UAMS-Web/aether-scss-importer#1`, `UAMS-Web/uams-statamic#2351`.

## 2026-12-24: Settings carried over from the add-on template (#3)

**Decision.** The package keeps the MIT license, the `statamic/cms` floor of `^6.43.2`, PHP `^8.4`, and Pest running on Windows as well as Linux.

**Why.** The repository was created from the add-on template, where each of these was decided (the template's issues 239, 197 and 201).

**Rejected.** Deciding them again here: nothing about this package differs.

**Companion.** `UAMS-Web/aether-scss-importer#3`.

## 2026-12-25: PHP-only checks and tools are removed, and the tests run in one process (#26)

**Decision.** The three `Compatibility` checks, Testbench, its Pest plugin, `rector-laravel` and the Testbench patch package are removed. `composer test` runs Pest in one process, and `phpstan.neon.dist` no longer includes the Larastan extension. The `larastan/larastan` package stays.

**Why.** The package has no PHP source (#10). Without Testbench there is no Laravel application: the Larastan extension fails to load, and `pest --parallel` fails because `statamic/cms` keeps `laravel/framework` installed, which makes Pest use Laravel's parallel runner.

**Rejected.** Keeping Testbench, which keeps a test application that nothing tests. Removing `larastan/larastan` as well, a package move outside what #10 decided.

**Companion.** `UAMS-Web/aether-scss-importer#26`, `UAMS-Web/aether-scss-importer#10`.

## 2026-12-25: PHPStan is required directly and Larastan is removed (#30)

**Decision.** `larastan/larastan` is removed from `require-dev`, and `phpstan/phpstan` is required there directly. This replaces the part of the #26 entry that kept the Larastan package.

**Why.** Nothing boots a Laravel application, so Larastan is unused. A repository that is not a Laravel or Statamic application uses plain PHPStan under the `code-quality` skill, and it declares that dependency itself.

**Rejected.** Keeping Larastan unused, which leaves a package with nothing to justify it. Removing it with no requirement, which breaks if `rector/rector` and `pestphp/pest-plugin-phpstan` both stop requiring PHPStan.

**Companion.** `UAMS-Web/aether-scss-importer#30`, `UAMS-Web/aether-scss-importer#32`.
