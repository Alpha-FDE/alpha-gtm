import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('workspace mode defines a persisted media/shop contract', async () => {
  const source = await read('../src/workspaceMode.ts');
  assert.match(source, /export type ProductMode = 'media' \| 'shop'/);
  assert.match(source, /DEFAULT_PRODUCT_MODE(?:\s*:\s*ProductMode)?\s*=\s*'media'/);
  assert.match(source, /alpha-nexus-egolite-product-mode-v1/);
  assert.match(source, /douyin_shop.*taobao.*tiktok_shop.*shopee.*shopify.*amazon_seller.*qianchuan.*jd_shop.*pinduoduo_shop.*xhs_shop.*kuaishou_shop.*wechat_shop.*alibaba_1688.*aliexpress.*xianyu/s);
  assert.match(source, /platformCodesForMode/);
});

test('store and layout expose GTM/Bot entries and keep shop hidden until enabled', async () => {
  const store = await read('../src/store.ts');
  const layout = await read('../src/components/Layout.tsx');
  const modeSource = await read('../src/workspaceMode.ts');
  assert.match(store, /productMode/);
  assert.match(store, /setProductMode/);
  assert.match(store, /isTabAvailableForMode/);
  // Shop 入口暂时隐藏（SHOP_MODE_ENABLED=false）；侧栏只暴露 GTM 与 Bot
  // 两个真实入口，但 store 与路由仍保留 shop 契约，方便后续打开。
  assert.equal(modeSource.includes('SHOP_MODE_ENABLED = false'), true);
  assert.match(layout, /data-testid="workspace-mode-switch"/);
  assert.match(layout, /data-testid="workspace-mode-media"/);
  assert.match(layout, /data-testid="workspace-mode-bot"/);
  assert.match(layout, /aria-label="切换到 GTM"/);
  assert.match(layout, /aria-label="打开 Bot 页面"/);
  assert.doesNotMatch(layout, /workspace-mode-shop/);
  assert.doesNotMatch(layout, /Clapperboard/);
  assert.doesNotMatch(layout, /经营总览/);
  assert.match(layout, /workspace\.id === 'ego'/);
  assert.doesNotMatch(layout, /label: '运行监控'/);
  assert.match(store, /mode === 'shop' \? 'shop'/);
});

test('browser workspace filters the current mode and merges hidden platform configuration', async () => {
  const source = await read('../src/components/BrowserWorkspaceView.tsx');
  const api = await read('../src/api.ts');
  assert.match(source, /platformCodesForMode/);
  assert.match(source, /productMode/);
  assert.match(source, /visibleAccounts|modeAccounts/);
  assert.match(source, /platformCodesForMode\(activeBatches/);
  assert.match(source, /preserved.*platform|platformsToSave|merge/i);
  assert.match(source, /店铺管理/);
  // 头部不再只说「N 个店铺已登录」：三种状态分开列，避免把「待确认」
  // 误读成「没登录」。
  assert.match(source, /data-testid="ego-login-summary"/);
  assert.match(source, /已登录/);
  assert.match(source, /待确认/);
  assert.match(source, /api\.openEgoBrowser\([^;]+identityAccounts\.map/s);
  assert.match(api, /openEgoBrowser: \(identityId: number, offset = 0, platformCodes\?/);
  assert.match(api, /platform_codes: platformCodes/);
});
