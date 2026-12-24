One entry per symptom, as you meet it. The build messages start with `aether-scss-importer:` and name the package or file at fault.

- [installed.json not found](#installedjson-not-found)
- [A declaration is refused](#a-declaration-is-refused)
- [A newly installed add-on does not appear under the dev server](#a-newly-installed-add-on-does-not-appear-under-the-dev-server)

## installed.json not found

**Cause:** the front end is being built before Composer has installed the site's packages.

**Fix:** run `composer install`, then build.

## A declaration is refused

The message says one of these: `extra.aether.scss` is not a list of paths, a path is outside the package, a declared file does not exist, or a path is not a `.scss` or `.sass` file.

**Cause:** the named add-on's `composer.json` declares something the importer will not load.

**Fix:** correct the declaration in the add-on, release it, and update it in the site.

## A newly installed add-on does not appear under the dev server

Under `vite`, a newly installed add-on is not picked up on its own: none of its files is in the stylesheet's import graph yet, and `installed.json` is not either.

An edit to a file an add-on already declares is picked up on the next request. So is removing an add-on, because its files were in the graph. A change to a declaration that touches no file already imported is expected to be missed as a new add-on is; that case was not measured.

**Fix:** save any SCSS file the stylesheet imports, or restart the dev server.

Measured on Windows with Vite 8 through the dev server in middleware mode. macOS is not yet measured.
