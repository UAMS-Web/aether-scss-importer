<?php

declare(strict_types=1);

/**
 * `composer.json` carries every field the submission checklist lists as a
 * prerequisite for a public package. The test fails when one is dropped; it does
 * not submit anything.
 *
 * @command  vendor/bin/pest tests/Unit/SubmissionReadinessTest.php
 */

/**
 * The parsed `composer.json`.
 *
 * @return array<string, mixed> The manifest's top-level fields by name.
 */
function submissionManifest(): array
{
    /** @var array<string, mixed> */
    return json_decode((string) file_get_contents(dirname(__DIR__, 2).'/composer.json'), true, flags: JSON_THROW_ON_ERROR);
}

it('declares every top-level field a public package needs', function (string $field): void {
    // Expect the field present and filled in
    expect(submissionManifest())->toHaveKey($field);
    expect(submissionManifest()[$field])->not->toBeEmpty();
})->with(['name', 'description', 'keywords', 'type', 'license', 'authors', 'support', 'autoload']);

it('is licensed under MIT', function (): void {
    expect(submissionManifest()['license'] ?? null)->toBe('MIT');
});

it('is a library under the uams-web vendor', function (): void {
    // Read the manifest
    $manifest = submissionManifest();

    // Expect the library type and the uams-web vendor
    expect($manifest['type'])->toBe('library')
        ->and($manifest['name'])->toStartWith('uams-web/');
});

it('ships the checklist the readiness fields come from', function (): void {
    expect(dirname(__DIR__, 2).'/docs/SUBMISSION.md')->toBeFile();
});
