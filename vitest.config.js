import { configDefaults, defineConfig } from 'vitest/config';

// Vitest config for the importer's tests (`tests/js/`) and the repository's own guards (`scripts/`).
// The package's PHP tests run under Pest, not here.
export default defineConfig({
    test: {
        // `.claude/worktrees/` holds full checkouts of other branches, each carrying its own copy
        // of every test file; without the exclude the primary collects them all.
        include: ['scripts/**/*.test.mjs', 'tests/js/**/*.test.mjs'],
        exclude: [...configDefaults.exclude, '.claude/worktrees/**'],
        environment: 'node',
    },
});
