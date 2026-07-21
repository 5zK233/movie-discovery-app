import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';

const indexUrl = new URL('../index.html', import.meta.url);

test('home describes the approved product scope', async () => {
  const html = await readFile(indexUrl, 'utf8');
  for (const phrase of ['免费', '非商业', '开发中', 'iOS', 'Android', '类型选择', '海报式浏览', '喜欢与想看']) assert.match(html, new RegExp(phrase));
});

test('home includes three local preview images with alt text', async () => {
  const html = await readFile(indexUrl, 'utf8');
  const images = [...html.matchAll(/<img[^>]+src="(assets\/[^\"]+\.png)"[^>]+alt="([^\"]+)"/g)];
  assert.equal(images.length, 3);
  for (const [, path, alt] of images) {
    assert.ok(alt.trim().length >= 4);
    await access(new URL(`../${path}`, import.meta.url));
  }
});

test('home carries the exact TMDB attribution and English summary', async () => {
  const html = await readFile(indexUrl, 'utf8');
  assert.match(html, /lang="en"/);
  assert.match(html, /This product uses the TMDB API but is not endorsed or certified by TMDB\./);
  assert.match(html, /href="https:\/\/www\.themoviedb\.org"/);
});
