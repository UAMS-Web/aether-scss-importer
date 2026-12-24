# Aether SCSS Importer

A Sass importer that lets installed Statamic add-ons contribute general SCSS to a host's Vite build, with no per-partial import in the host.

The host adds `@import "aether:general";` to an SCSS entry, and the importer answers it with one import for each file an installed add-on declares under `extra.aether.scss` in its `composer.json`, in package-name order.

**The importer is not built yet.** It is tracked in [issue 1](https://github.com/UAMS-Web/aether-scss-importer/issues/1). This repository currently holds the package skeleton.

## Requirements

PHP 8.4 or later and Statamic 6.43.2 or later, matching `composer.json`.

## Installation

The package is meant to be required by `uams-web/aether-shared`, so a site does not normally require it directly. The direct form is:

```bash
composer require uams-web/aether-scss-importer
```

It is not on Packagist yet.

## Development

Developing against a host application is covered in [the development guide](docs/DEVELOPMENT.md), and the Packagist steps in [the submission checklist](docs/SUBMISSION.md).

## License

MIT. See [`LICENSE`](LICENSE).
