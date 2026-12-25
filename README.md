# Aether SCSS Importer

A Sass importer that lets installed Statamic add-ons contribute general SCSS to a host's Vite build, with no per-partial import in the host.

The host adds `@import "aether:general";` to an SCSS entry, and the importer answers it with one import for each file an installed add-on declares under `extra.aether.scss` in its `composer.json`, in package-name order.

## Requirements

PHP 8.4 or later and Statamic 6.43.2 or later, matching `composer.json`.

## Installation

The package is meant to be required by `uams-web/aether-shared`, so a site does not normally require it directly. It is not on Packagist yet, so the direct form names the repository first:

```bash
composer config repositories.aether-scss-importer vcs https://github.com/UAMS-Web/aether-scss-importer
composer require uams-web/aether-scss-importer
```

## Host setup

Set this up once in the site. `import.meta.dirname` is the directory that holds `vendor/`.

```js
// vite.config.js
import { aetherScssImporter } from './vendor/uams-web/aether-scss-importer/src/aether-scss-importer.mjs'

export default defineConfig({
    css: {
        preprocessorOptions: {
            scss: {
                importers: [aetherScssImporter(import.meta.dirname)],
            },
        },
    },
})
```

```scss
// Each entry that should carry add-on SCSS, after the site's variables and mixins
@import "aether:general";
```

## What an add-on declares

In the add-on's `composer.json`. The package must also carry `extra.statamic`, as every Statamic add-on does.

```json
"extra": {
    "aether": {
        "scss": ["resources/scss/general/_index.scss"]
    }
}
```

- The paths are `.scss` or `.sass` files, relative to the package and inside it.
- List an index file that imports the add-on's own partials. A partial added later is one line in that index, with no change to the site.
- An add-on that declares nothing changes nothing, and a file that is not declared (or imported by a declared one) is not loaded.

## Load order

Add-ons load in package-name order, each add-on's files in the order it lists them, all where the `@import "aether:general";` line sits.

## Name collisions

The files are loaded with `@import`, so every variable, mixin and function is global. When two add-ons define the same name, the later one silently replaces the earlier one for everything compiled after it. A variable declared with `!default` keeps the earlier value instead. Prefix every member with the add-on's name, such as `$logo-list-gap` or `@mixin logo-list-grid`.

The [wiki pages](docs/wiki/Home.md) cover the build errors and the dev server.

## Development

Developing against a host application is covered in [the development guide](docs/DEVELOPMENT.md), and the Packagist steps in [the submission checklist](docs/SUBMISSION.md).

## License

MIT. See [`LICENSE`](LICENSE).
