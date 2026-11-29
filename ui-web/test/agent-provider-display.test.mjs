import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const drawer = await readFile(new URL('../src/components/AgentDrawer.tsx', import.meta.url), 'utf8');

test('model switcher names the real source (next / DeepSeek) for each provider', () => {
  // `custom` 是 next 供应商；`opencode` 组由 OpenCode 适配器执行，文案明确
  // 标注 NEXT · DeepSeek，避免把执行工具与模型品牌混为一谈。
  assert.match(drawer, /custom: \{ name: 'next'/);
  assert.match(drawer, /opencode: \{ name: 'NEXT · DeepSeek'/);
  assert.match(drawer, /dsh: \{ name: 'DSH', badge: 'D' \}/);
  assert.match(drawer, /alpha: \{ name: 'Alpha Agent', badge: 'A' \}/);
});

test('every provider group says which coding tool runs it', () => {
  assert.match(drawer, /codex: \{ name: 'Codex'/);
  assert.match(drawer, /antigravity: \{ name: 'Antigravity · agy'/);
  assert.match(drawer, /claude: \{ name: 'Claude Code'/);
  assert.match(drawer, /kimi: \{ name: 'Kimi Code'/);
  assert.match(drawer, /codebuddy: \{ name: 'CodeBuddy Code'/);
  assert.match(drawer, /opencode: \{ name: 'NEXT · DeepSeek'/);
});

test('each coding agent keeps its own group even before a model is verified', () => {
  // 不再过滤空组：Codex / Antigravity 没验证模型时也要可见，只是标注未验证。
  assert.doesNotMatch(drawer, /filter\(\(group\) => group\.models\.length > 0\)/);
  assert.match(drawer, /agent-model-group-empty-\$\{group\.id\}/);
});

test('group header and closed trigger both render the tool identity', () => {
  assert.match(drawer, /aria-label=\{providerDisplay\(group\.id\)\.name\}/);
  assert.match(drawer, /<ProviderLogo providerID=\{group\.id\}/);
  assert.match(drawer, /<ProviderLogo providerID=\{providerID\}/);
  assert.match(drawer, /providerDisplay\(providerID\)\.name/);
  // 既有契约不回退：关闭态仍显示模型 ID，菜单仍是 listbox + option。
  assert.match(drawer, /data-testid="agent-model-select"/);
  assert.match(drawer, /role="listbox"/);
  assert.match(drawer, /role="option"/);
  assert.match(drawer, /const pickModel = async/);
  assert.match(drawer, /conversationSelectionRevisionRef/);
});
