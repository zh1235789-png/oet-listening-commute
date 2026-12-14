// 2026-12-14：保存データが壊れていると空で始まり、次の保存で全記録が上書きされていた。元の文字列を退避する
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertLoads } from './harness.mjs';

const KEY = 'oet-listening-commute-v1';
const RAW = '{"broken":';

test('保存データが壊れていても起動し、元の文字列を別名で退避する', () => {
  const a = assertLoads({ today: '2026-12-14T08:00:00+09:00', storage: { [KEY]: RAW } });
  const bk = Object.keys(a.__store).filter(k => k.startsWith(KEY + '.broken-'));
  assert.equal(bk.length, 1);
  assert.equal(a.__store[bk[0]], RAW);
  a.$('save()');
  assert.equal(a.__store[bk[0]], RAW);
});

test('正常な保存データや初回起動では退避しない', () => {
  const a = assertLoads({ today: '2026-12-14T08:00:00+09:00', storage: {} });
  assert.equal(Object.keys(a.__store).filter(k => k.includes('.broken-')).length, 0);
});

test('退避に失敗したら（容量不足など）元のデータを上書きしない（Codex指摘）', () => {
  const a = assertLoads({ today: '2026-12-14T08:00:00+09:00', storage: {} });
  a.$('localStorage.setItem = (k, v) => { if (String(k).includes(".broken-")) throw new Error("QuotaExceeded"); __store[k] = String(v); }');
  a.__store[KEY] = RAW;
  a.$('S = loadState()');
  a.$('save()');
  assert.equal(a.__store[KEY], RAW);
});
