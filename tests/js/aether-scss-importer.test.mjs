import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { preprocessCSS, resolveConfig } from 'vite'
import {
    AETHER_GENERAL_URL,
    aetherScssImporter,
    declaredAddonScss,
    generalModuleContents,
} from '../../src/aether-scss-importer.mjs'

// Each test builds a throwaway host root holding `vendor/composer/installed.json` and the
// package directories it points at, so the importer reads exactly what Composer would leave.
let root

/**
 * Write a package into the fixture root and return its installed.json record.
 *
 * @param {string} name `vendor/package`
 * @param {object} extra the package's `extra`
 * @param {Record<string, string>} files paths relative to the package, with their contents
 */
function addPackage(name, extra, files = {}) {
    for (const [relative, contents] of Object.entries(files)) {
        const file = path.join(root, 'vendor', name, relative)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, contents)
    }

    return { name, extra, 'install-path': `../${name}` }
}

function writeInstalled(packages) {
    fs.mkdirSync(path.join(root, 'vendor', 'composer'), { recursive: true })
    fs.writeFileSync(path.join(root, 'vendor', 'composer', 'installed.json'), JSON.stringify({ packages }))
}

// Compile through Vite's own SCSS pipeline, the one `npm run build` uses, rather than a bare
// `sass.compileString`: Vite supplies the file importer that resolves the `file:` URLs the
// generated module emits, and a bare Sass call has none.
async function compile(source) {
    const config = await resolveConfig({
        root,
        configFile: false,
        logLevel: 'silent',
        css: { preprocessorOptions: { scss: { importers: [aetherScssImporter(root)], silenceDeprecations: ['import'] } } },
    }, 'build')

    return (await preprocessCSS(source, path.join(root, 'entry.scss'), config)).code
}

beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'aether-scss-'))
})

afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true })
})

describe('declaredAddonScss', () => {
    it('finds nothing when no add-on declares SCSS', () => {
        writeInstalled([
            addPackage('uams-web/aether-alpha', { statamic: { name: 'Alpha' } }),
            addPackage('laravel/framework', {}),
            { name: 'acme/no-extra', 'install-path': '../acme/no-extra' },
        ])

        expect(declaredAddonScss(root)).toEqual([])
    })

    it('lists add-ons in package-name order and each add-on\'s files in declared order', () => {
        writeInstalled([
            addPackage('uams-web/aether-bravo', { statamic: {}, aether: { scss: ['b.scss', 'a.scss'] } }, { 'a.scss': '', 'b.scss': '' }),
            addPackage('uams-web/aether-alpha', { statamic: {}, aether: { scss: ['k.scss'] } }, { 'k.scss': '' }),
        ])

        expect(declaredAddonScss(root).map(({ name, file }) => [name, path.basename(file)])).toEqual([
            ['uams-web/aether-alpha', 'k.scss'],
            ['uams-web/aether-bravo', 'b.scss'],
            ['uams-web/aether-bravo', 'a.scss'],
        ])
    })

    it('reads each add-on from its install path, wherever that is', () => {
        const record = addPackage('uams-web/aether-india', { statamic: {}, aether: { scss: ['x.scss'] } })
        addPackage('elsewhere/aether-india', {}, { 'x.scss': '' })
        writeInstalled([{ ...record, 'install-path': '../elsewhere/aether-india' }])

        expect(declaredAddonScss(root).map(({ file }) => file)).toEqual([path.join(root, 'vendor', 'elsewhere', 'aether-india', 'x.scss')])
    })

    it('looks in vendor under the package name when a record has no install path', () => {
        const { name, extra } = addPackage('uams-web/aether-juliett', { statamic: {}, aether: { scss: ['x.scss'] } }, { 'x.scss': '' })
        writeInstalled([{ name, extra }])

        expect(declaredAddonScss(root).map(({ file }) => file)).toEqual([path.join(root, 'vendor', name, 'x.scss')])
    })

    it('accepts an indented-syntax .sass file', () => {
        writeInstalled([addPackage('uams-web/aether-kilo', { statamic: {}, aether: { scss: ['x.sass'] } }, { 'x.sass': '' })])

        expect(declaredAddonScss(root).map(({ file }) => path.basename(file))).toEqual(['x.sass'])
    })

    it('ignores a package that declares SCSS but is not a Statamic add-on', () => {
        writeInstalled([
            addPackage('acme/not-an-addon', { aether: { scss: ['x.scss'] } }, { 'x.scss': '' }),
        ])

        expect(declaredAddonScss(root)).toEqual([])
    })

    it('does not load a file the add-on has but does not declare', () => {
        writeInstalled([
            addPackage('uams-web/aether-charlie', { statamic: {} }, { 'resources/scss/general/_index.scss': '.x{}' }),
        ])

        expect(declaredAddonScss(root)).toEqual([])
    })

    it('stops the build, naming the package, when a declared file is missing', () => {
        writeInstalled([addPackage('uams-web/aether-delta', { statamic: {}, aether: { scss: ['gone.scss'] } })])

        expect(() => declaredAddonScss(root)).toThrow(/uams-web\/aether-delta declares gone\.scss, but .* does not exist/)
    })

    it('refuses a declared path outside the package', () => {
        writeInstalled([
            addPackage('uams-web/aether-echo', { statamic: {}, aether: { scss: ['../aether-foxtrot/x.scss'] } }),
            addPackage('uams-web/aether-foxtrot', { statamic: {} }, { 'x.scss': '' }),
        ])

        expect(() => declaredAddonScss(root)).toThrow(/uams-web\/aether-echo declares \.\.\/aether-foxtrot\/x\.scss, which is outside the package/)
    })

    it.each([
        ['a string', 'x.scss'],
        ['an empty path', ['']],
        ['a non-string entry', [7]],
        ['a list with one bad entry', ['x.scss', '']],
    ])('refuses extra.aether.scss given as %s', (_label, declared) => {
        writeInstalled([addPackage('uams-web/aether-golf', { statamic: {}, aether: { scss: declared } })])

        expect(() => declaredAddonScss(root)).toThrow(/uams-web\/aether-golf declares extra\.aether\.scss as .*; it must be a list of paths/)
    })

    it.each([
        ['a CSS file', 'plain.css'],
        ['a directory', 'resources'],
        ['the package itself', '.'],
        ['a directory named like a stylesheet', 'folder.scss'],
    ])('refuses %s', (_label, declared) => {
        writeInstalled([
            addPackage('uams-web/aether-hotel', { statamic: {}, aether: { scss: [declared] } }, { 'plain.css': '.x{}', 'resources/a.scss': '', 'folder.scss/a.scss': '' }),
        ])

        expect(() => declaredAddonScss(root)).toThrow(/uams-web\/aether-hotel declares .*, which is not a \.scss or \.sass file/)
    })

    it('says when installed.json holds no package list', () => {
        fs.mkdirSync(path.join(root, 'vendor', 'composer'), { recursive: true })
        fs.writeFileSync(path.join(root, 'vendor', 'composer', 'installed.json'), '{}')

        expect(() => declaredAddonScss(root)).toThrow(/installed\.json has no package list/)
    })

    it('says to run composer install when installed.json is missing', () => {
        expect(() => declaredAddonScss(root)).toThrow(/installed\.json not found\. Run `composer install`/)
    })
})

describe('generalModuleContents', () => {
    it('is empty for no files', () => {
        expect(generalModuleContents([])).toBe('')
    })

    it('imports each file by its file URL, in order', () => {
        const a = path.join(root, 'a.scss')
        const b = path.join(root, 'b.scss')

        expect(generalModuleContents([{ name: 'x', file: a }, { name: 'y', file: b }])).toBe(
            `@import "${pathToFileURL(a).href}";\n@import "${pathToFileURL(b).href}";`,
        )
    })
})

describe('aetherScssImporter through Sass', () => {
    it('compiles to the host rule alone when no add-on declares SCSS', async () => {
        writeInstalled([addPackage('uams-web/aether-alpha', { statamic: {} })])

        expect(await compile(`@import "${AETHER_GENERAL_URL}";\n.host { color: blue; }`)).toBe(await compile('.host { color: blue; }'))
    })

    it('emits declared add-on rules where the host imports them, and lets the host use their variables', async () => {
        writeInstalled([
            addPackage('uams-web/aether-bravo', { statamic: {}, aether: { scss: ['_index.scss'] } }, { '_index.scss': '$bravo-color: green;\n.bravo { color: $bravo-color; }\n' }),
            addPackage('uams-web/aether-alpha', { statamic: {}, aether: { scss: ['_index.scss'] } }, { '_index.scss': '.alpha { color: goldenrod; }\n' }),
        ])

        const css = await compile(`.before { color: blue; }\n@import "${AETHER_GENERAL_URL}";\n.host { color: $bravo-color; }`)

        expect(css.indexOf('.before')).toBeLessThan(css.indexOf('.alpha'))
        expect(css.indexOf('.alpha')).toBeLessThan(css.indexOf('.bravo'))
        expect(css).toContain('.host {\n  color: green;\n}')
    })

    it('leaves the CSS unchanged when a file is present but not declared', async () => {
        writeInstalled([addPackage('uams-web/aether-charlie', { statamic: {} }, { '_index.scss': '.undeclared { color: red; }\n' })])

        const css = await compile(`@import "${AETHER_GENERAL_URL}";\n.host { color: blue; }`)

        expect(css).toBe(await compile('.host { color: blue; }'))
    })

    it('carries a partial added later to the CSS with no change to the host source', async () => {
        const source = `@import "${AETHER_GENERAL_URL}";\n.host { color: blue; }`
        const extra = { statamic: {}, aether: { scss: ['resources/scss/general/_index.scss'] } }
        writeInstalled([addPackage('uams-web/aether-bravo', extra, { 'resources/scss/general/_index.scss': '.first { color: red; }\n' })])
        const before = await compile(source)

        // Add a partial inside the add-on and import it from the add-on's own index
        addPackage('uams-web/aether-bravo', extra, {
            'resources/scss/general/_later.scss': '.later { color: green; }\n',
            'resources/scss/general/_index.scss': '.first { color: red; }\n@import "later";\n',
        })
        const after = await compile(source)

        expect(before).not.toContain('.later')
        expect(after).toContain('.later')
    })

    it('loads nothing for a URL it does not own', () => {
        expect(aetherScssImporter(root).load(new URL('aether:other'))).toBeNull()
    })

    it('leaves other URLs to the next importer', () => {
        expect(aetherScssImporter(root).canonicalize('aether:other')).toBeNull()
        expect(aetherScssImporter(root).canonicalize('bootstrap/scss/functions')).toBeNull()
    })
})
