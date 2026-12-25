By the end of this page the site's build includes the general SCSS of every installed add-on that declares some.

It assumes the package is installed. It is not on Packagist yet, so a site that requires it directly names the repository first:

```bash
composer config repositories.aether-scss-importer vcs https://github.com/UAMS-Web/aether-scss-importer
composer require uams-web/aether-scss-importer
```

## 1. Register the importer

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

`import.meta.dirname` is the directory that holds `vendor/`.

## 2. Import the add-on styles

Add the line to each SCSS entry that should carry add-on styles, after the site's variables and mixins so that add-on files can use them, and before the site's own rules so that a site rule wins over an add-on rule of equal specificity.

```scss
@import "aether:general";
```

With no add-on declaring SCSS, the line emits nothing.

## Go further

- [Add SCSS to an add-on](Task-guide.md): the add-on's side.
