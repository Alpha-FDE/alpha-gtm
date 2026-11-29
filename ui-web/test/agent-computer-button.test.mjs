import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('电脑面板由 Bot 详情面板托管，store 保存 computer/advanced 页签', async () => {
  const drawer = await read('../src/components/AgentDrawer.tsx');
  const store = await read('../src/store.ts');
  const detail = await read('../src/components/BotDetailPanel.tsx');

  // 电脑面板现在属于 Bot 详情面板，不再在对话区重复放一个悬浮按钮。
  assert.doesNotMatch(drawer, /agent-computer-button/);
  assert.match(detail, /data-testid="bot-detail-computer"/);
  assert.match(detail, /data-testid="bot-detail-advanced"/);
  assert.match(detail, /data-testid="bot-detail-back-computer"/);

  assert.match(store, /botDetailTab: 'computer' \| 'advanced';/);
  assert.match(store, /setBotDetailTab: \(tab: 'computer' \| 'advanced'\) => void;/);
  assert.match(store, /botDetailTab: 'computer',/);
  assert.match(detail, /useUIStore\(\(state\) => state\.botDetailTab\)/);
  assert.match(detail, /useUIStore\(\(state\) => state\.setBotDetailTab\)/);
});
