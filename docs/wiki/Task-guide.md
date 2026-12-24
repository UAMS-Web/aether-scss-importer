An add-on has variables, mixins or base rules that every site using it should get.

## Steps

1. Put them in partials, with every variable, mixin and function prefixed by the add-on's name (`$logo-list-gap`).
2. Add an index file that imports them, such as `resources/scss/general/_index.scss`.
3. Declare the index in the add-on's `composer.json`:

```json
"extra": {
    "aether": {
        "scss": ["resources/scss/general/_index.scss"]
    }
}
```

4. Release the add-on. A site picks the files up after `composer update` of that package.

A partial added later is one line in the index, with no change to the site. A relative `url()` in an add-on file is resolved from that file, and the build copies the asset.

## Reference

- [Reference](Reference.md): the rules the declaration follows.
