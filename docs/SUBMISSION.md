# Packagist submission checklist

The steps between a finished package and a listing on Packagist. Record each step's outcome and date in the package's issue, not here. The package is a library, not a Statamic add-on, so it has no Statamic Marketplace listing.

Each step is marked **Person** when it needs someone with an account, or **Repo** when it is a change in the repository.

1. **Repo.** The README describes only what exists. It states the PHP and `statamic/cms` floors, the install command, and names the MIT license with a link to `LICENSE`. `tests/Unit/ReadmeTest.php` pins these.
2. **Repo.** `composer.json` is complete for a public package: `name`, `description`, `keywords`, `type` of `library`, `license` of `MIT`, `authors`, `support` and `autoload`. `tests/Unit/SubmissionReadinessTest.php` pins these.
3. **Person.** The operator decides to submit. Record the decision in `docs/DECISIONS.md`.
4. **Person.** Submit the repository's URL at [packagist.org/packages/submit](https://packagist.org/packages/submit). The package name is the `name` in `composer.json`.
5. **Person.** Confirm the repository's Packagist webhook sends push events, so a pushed tag appears on Packagist without a manual update.
6. **Person.** Tag the first release, per the `cutting-releases` rule and the `writing-release-notes` skill.
