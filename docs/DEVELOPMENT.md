# Development loop against a host

The gate (`composer ci`) checks the package on its own. Behavior that depends on a real install (the importer read from `vendor/` by the host's `vite.config.js`, and the SCSS of installed add-ons reaching the compiled CSS) needs a Statamic host.

## The host

Use a Statamic 6 host whose `composer.json` carries a path repository pointing at this checkout. From the host root, with the absolute path of the checkout or slot being tested in place of `<path-to-checkout>`:

```bash
composer config repositories.scss-importer path "<path-to-checkout>"
composer require uams-web/aether-scss-importer:@dev
```

A path repository installs by symlink where the filesystem allows it, so an edit in the checkout is live in the host. Where Composer copies instead, run `composer reinstall uams-web/aether-scss-importer` after a change.

Then set the site up as in [the README](../README.md#host-setup), build with `npm run build`, and check that an add-on's declared rules are in the compiled CSS.

The importer's own tests are in `tests/js/` and run with `npm run test:scripts`.

## Platforms

The package was installed from a Git repository into a scratch Composer project and built with Vite on Windows 11: the add-on's declared rules compiled in place and a relative `url()` was rewritten to the copied asset. A path repository into a real Statamic site, and macOS, are not yet measured.
