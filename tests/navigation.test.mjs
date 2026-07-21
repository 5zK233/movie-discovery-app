import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const pages = ['index.html', 'privacy.html', 'support.html', '404.html'];

for (const page of pages) {
  test(`${page} is a Chinese-first standalone document`, async () => {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /<html lang="zh-CN">/);
    assert.match(html, /href="styles\.css"/);
    assert.doesNotMatch(html, /href="\//);
    assert.doesNotMatch(html, /src="\//);
  });
}

test('primary pages cross-link with relative URLs', async () => {
  const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(index, /href="privacy\.html"/);
  assert.match(index, /href="support\.html"/);
});
