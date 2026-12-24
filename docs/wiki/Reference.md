What the importer reads and in what order it loads it.

## Declaration

```json
"extra": {
    "aether": {
        "scss": ["resources/scss/general/_index.scss"]
    }
}
```

| Rule | Detail |
| --- | --- |
| Who is read | Installed packages that carry `extra.statamic`, from `vendor/composer/installed.json` |
| Paths | `.scss` or `.sass` files, relative to the package and inside it |
| Undeclared files | Not loaded unless a declared file imports them |
| No declaration | Nothing is added |

## Load order

1. Add-ons in package-name order.
2. Within an add-on, its files in the order it lists them.
3. All of it at the point of the `@import "aether:general";` line.

## Name collisions

The files are loaded with `@import`, so every variable, mixin and function is global. When two add-ons define the same name, the later one replaces the earlier one for everything compiled after it, and nothing reports it. A variable declared with `!default` works the other way: the earlier value is kept. Prefix every member with the add-on's name.
