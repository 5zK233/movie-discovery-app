import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const trackingPattern = new RegExp([
  ['google', 'analytics'].join('-'),
  ['google', 'tagmanager'].join(''),
  ['plaus', 'ible'].join(''),
  ['segment', 'com'].join('.')
].join('|'), 'i');

async function walk(url) {
  const entries = await readdir(url, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules') continue;
    const child = new URL(entry.name + (entry.isDirectory() ? '/' : ''), url);
    files.push(...(entry.isDirectory() ? await walk(child) : [child]));
  }
  return files;
}

test('public source contains no secret, tracking, form, or TMDB API surface', async () => {
  for (const file of await walk(root)) {
    if (!['.html', '.css', '.js', '.mjs', '.json', '.md', '.svg'].includes(extname(file.pathname))) continue;
    const text = await readFile(file, 'utf8');
    assert.doesNotMatch(text, /api[_-]?key\s*[:=]\s*["'][^"']+/i, file.pathname);
    assert.doesNotMatch(text, /bearer\s+[a-z0-9._-]{16,}/i, file.pathname);
    assert.doesNotMatch(text, /api\.themoviedb\.org|image\.tmdb\.org/i, file.pathname);
    assert.doesNotMatch(text, trackingPattern, file.pathname);
    if (extname(file.pathname) === '.html') assert.doesNotMatch(text, /<form\b/i, file.pathname);
  }
});

test('every image has non-empty alt text and every external target is protected', async () => {
  for (const page of ['index.html', 'privacy.html', 'support.html', '404.html']) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    for (const image of html.matchAll(/<img\b[^>]*>/g)) assert.match(image[0], /alt="[^"]+"/);
    for (const link of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert.match(link[0], /rel="noopener noreferrer"/);
  }
});

test('stylesheet supports responsive layout, reduced motion, and keyboard focus', async () => {
  const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(max-width:/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /:focus-visible/);
});
