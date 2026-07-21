import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('privacy page states the current no-collection behavior', async () => {
  const html = await readFile(new URL('../privacy.html', import.meta.url), 'utf8');
  for (const phrase of ['不要求账号', '不使用表单', 'Cookie', '访问分析', '不收集或保存', 'GitHub']) assert.match(html, new RegExp(phrase));
  assert.match(html, /lang="en"/);
});

test('support page answers the approved FAQ and exposes only Issues', async () => {
  const html = await readFile(new URL('../support.html', import.meta.url), 'utf8');
  for (const phrase of ['iOS', 'Android', '免费', '不提供电影播放', 'TMDB', 'GitHub Issues']) assert.match(html, new RegExp(phrase));
  assert.match(html, /data-support-link="github-issues"/);
  assert.doesNotMatch(html, /mailto:|tel:/i);
});

test('404 page has a relative home recovery link', async () => {
  const html = await readFile(new URL('../404.html', import.meta.url), 'utf8');
  assert.match(html, /href="index\.html"/);
  assert.match(html, /The page you requested does not exist or may have moved\./);
  assert.match(html, /返回首页/);
});
