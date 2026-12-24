# Development loop against a host

The gate (`composer ci`) checks the package on its own. Behavior that depends on a real install (the importer read from `vendor/` by the host's `vite.config.js`, and the SCSS of installed add-ons reaching the compiled CSS) needs a Statamic host.

## The host

Use a Statamic 6 host whose `composer.json` carries a path repository pointing at this checkout. From the host root, with the absolute path of the checkout or slot being tested in place of `<path-to-checkout>`:

```bash
composer config repositories.scss-importer path "<path-to-checkout>"
composer require uams-web/aether-scss-importer:@dev
```

A path repository installs by symlink where the filesystem allows it, so an edit in the checkout is live in the host. Where Composer copies instead, run `composer reinstall uams-web/aether-scss-importer` after a change.

The importer module does not exist yet ([issue 1](https://github.com/UAMS-Web/aether-scss-importer/issues/1)), so the host setup line and the checks to run in a host are not written here.

## Platforms

Nothing on this page has been measured on Windows or macOS for this package yet. Record what is measured, and on which platform, here.
