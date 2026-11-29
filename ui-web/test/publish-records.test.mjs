import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('records stay manual-refresh; job actions remain a backend capability', async () => {
  const view = await readFile(new URL('../src/components/PublishRecordsView.tsx', import.meta.url), 'utf8');
  const api = await readFile(new URL('../src/api.ts', import.meta.url), 'utf8');

  // 记录页不轮询、不自行推进任务，只提供显式刷新。
  assert.doesNotMatch(view, /refreshInterval|setInterval|setTimeout|streamJobEvents/);
  assert.match(view, /const refresh = async/);
  assert.match(view, /mutateManual\(\)/);
  assert.doesNotMatch(view, /\/resume/);
  // 取消/重试仍是统一的 API 能力，由后端能力位决定是否可用。
  assert.match(api, /can_cancel/);
  assert.match(api, /can_retry/);
  assert.match(api, /`\/api\/jobs\/\$\{id\}\/cancel`/);
  assert.match(api, /`\/api\/jobs\/\$\{id\}\/retry`/);
});

test('creator-backend verification stays a read-only helper and endpoint', async () => {
  const readiness = await readFile(new URL('../src/publishPlanReadiness.ts', import.meta.url), 'utf8');
  const api = await readFile(new URL('../src/api.ts', import.meta.url), 'utf8');
  const view = await readFile(new URL('../src/components/PublishRecordsView.tsx', import.meta.url), 'utf8');

  assert.match(api, /verifyPublishJobBackend/);
  assert.match(api, /`\/api\/publish-jobs\/\$\{id\}\/verify-published`/);
  assert.match(readiness, /canVerifyXHSCreatorBackend\(/);
  assert.doesNotMatch(view, /submitPublishPlan/);
});

test('remote content cards keep schedule, publish, delete and failure states distinct', async () => {
  const view = await readFile(new URL('../src/components/PublishRecordsView.tsx', import.meta.url), 'utf8');
  const api = await readFile(new URL('../src/api.ts', import.meta.url), 'utf8');

  assert.match(view, /发布内容记录/);
  assert.match(view, /排期成功/);
  assert.match(view, /发布成功/);
  assert.match(view, /删除失败/);
  assert.match(view, /item\.error_code/);
  assert.match(view, /function canDeleteRemoteContent/);
	for (const platform of ['douyin', 'youtube', 'tiktok', 'kuaishou', 'wechat_video', 'facebook']) {
		assert.match(view, new RegExp(`['"]${platform}['"]`));
	}
  assert.match(view, /item\.platform_code === 'kuaishou'/);
  assert.match(view, /item\.remote_state === 'published'/);
  assert.match(view, /item\.external_post_id\?\.trim\(\)/);
  assert.match(view, /canDeleteRemoteContent\(item\)/);
  assert.match(api, /confirmPermanentDelete: true/);
  assert.match(api, /\/api\/publish-content-records/);
});
