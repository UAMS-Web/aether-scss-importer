<?php

declare(strict_types=1);

/**
 * The package is a plain library: a host imports its JavaScript module from
 * `vendor/`, so it registers nothing with Statamic or Laravel.
 *
 * @command  vendor/bin/pest tests/Unit/PackageTest.php
 */
it('registers nothing with Statamic or Laravel', function (): void {
    // Read and decode the manifest
    /** @var array{type: string, extra?: array<string, mixed>} $manifest */
    $manifest = json_decode((string) file_get_contents(dirname(__DIR__, 2).'/composer.json'), true, flags: JSON_THROW_ON_ERROR);

    // Expect a library with no add-on or provider registration
    expect($manifest['type'])->toBe('library')
        ->and($manifest['extra'] ?? [])->not->toHaveKeys(['statamic', 'laravel']);
});
