import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { activate, deactivate } from '../dist/index.js';

const read = file => JSON.parse(readFileSync('dist/' + file, 'utf8'));
const manifest = read('package.json');
const locale = read('locales/en.json');
const first = { path: 'C:/文件夹/one & two.txt' };
const second = { path: 'D:/another folder' };
let command, menu, selection, current, calls, errors, disposed, executable;

beforeEach(async () => {
  calls = [];
  errors = [];
  disposed = 0;
  current = [first];
  executable = undefined;
  const handle = { dispose() { disposed++; } };
  globalThis.sigma = {
    commands: { registerCommand(item, callback) {
      assert.equal(item.id, manifest.contributes.keybindings[0].command);
      command = callback;
      return handle;
    } },
    contextMenu: { registerItem(item, callback) {
      assert.equal(item.when.selectionType, 'single');
      menu = callback;
      return handle;
    } },
    context: {
      getSelectedEntries: async () => current,
      onSelectionChange(callback) { selection = callback; return handle; },
    },
    settings: { get: async () => executable },
    shell: { run: async (program, args) => {
      assert.equal(program, 'quicklook-cli.exe');
      calls.push(args);
      return { code: 0, stdout: 'opened\r\n' };
    } },
    ui: { showNotification: item => { errors.push(item.description); } },
    i18n: { mergeFromPath: async () => {}, extensionT: key => locale[key] },
  };
  await activate();
});

afterEach(async () => {
  await deactivate();
  assert.equal(disposed, 3);
  delete globalThis.sigma;
});

test('uses fresh command selection and the right-click target independently', async () => {
  await command();
  current = [second];
  executable = ' D:/Portable Apps/QuickLook.exe ';
  await command();
  await menu({ selectedEntries: [first] });
  assert.deepEqual(calls, [
    ['toggle', first.path, '--launch'],
    ['toggle', second.path, '--launch', executable.trim()],
    ['toggle', first.path, '--launch', executable.trim()],
  ]);
});

test('empty and multiple selections never launch a process', async () => {
  current = [];
  await command();
  await menu({ selectedEntries: [first, second] });
  assert.deepEqual(calls, []);
  assert.deepEqual(errors, [locale.selectOne, locale.selectOne]);
});

test('switches only after an explicit preview and coalesces arrow repeats', async () => {
  selection([first]);
  await wait(160);
  assert.deepEqual(calls, []);
  await command();
  selection([first]);
  selection([second]);
  await wait(180);
  assert.deepEqual(calls, [['toggle', first.path, '--launch'], ['switch', second.path, '--from', first.path]]);
  selection([first]);
  selection([]);
  await wait(160);
  assert.equal(calls.length, 2);
});

test('inactive viewer stops following silently until the next preview', async () => {
  await command();
  sigma.shell.run = async (_, args) => { calls.push(args); return { code: 0, stdout: 'ignored\n' }; };
  selection([second]);
  await wait(170);
  selection([first]);
  await wait(170);
  assert.equal(calls.length, 2);
  assert.deepEqual(errors, []);
});

test('reports setup and launch errors', async () => {
  sigma.shell.run = async () => ({ code: 3 });
  await command();
  sigma.shell.run = async () => ({ code: 1 });
  await command();
  assert.deepEqual(errors, [locale.notFound, locale.failed]);
});

test('deactivation cancels pending switches and releases each handler once', async () => {
  await activate();
  await command();
  selection([second]);
  await deactivate();
  await wait(160);
  assert.equal(calls.length, 1);
});

test('closed and legacy repeat toggles both stop following', async () => {
  for (const responses of [['opened', 'closed'], ['sent', 'sent']]) {
    calls = [];
    sigma.shell.run = async (_, args) => {
      calls.push(args);
      return { code: 0, stdout: responses.shift() };
    };
    await command();
    await command();
    selection([second]);
    await wait(170);
    assert.equal(calls.length, 2);
    assert.deepEqual(errors, []);
  }
});

test('switches use the latest confirmed path and never launch QuickLook', async () => {
  const responses = ['launched', 'unchanged', 'opened'];
  sigma.shell.run = async (_, args) => {
    calls.push(args);
    return { code: 0, stdout: responses.shift() };
  };
  await command();
  selection([second]);
  await wait(170);
  selection([first]);
  await wait(170);
  assert.deepEqual(calls.slice(1), [
    ['switch', second.path, '--from', first.path],
    ['switch', first.path, '--from', second.path],
  ]);
});

test('packaged CLI rejects unsupported verbs and invalid paths before IPC', () => {
  for (const args of [['quit', first.path], ['toggle', 'relative'], ['toggle', 'C:/a|b'],
    ['toggle', 'C:/a\nb'], ['toggle', 'C:/a"b'], ['toggle'], ['toggle', first.path, '--launch', 'D:/other.exe']]) {
    const result = spawnSync('dist/quicklook-cli.exe', args, { windowsHide: true, timeout: 3000 });
    assert.equal(result.status, 2, args.join(' '));
  }
});

test('every Sigma locale has a complete translation', () => {
  const languages = 'ch de en es fa fr he hi hy it ja pt ru sl tr ur vi'.split(' ');
  assert.deepEqual(readdirSync('dist/locales').sort(), languages.map(l => l + '.json'));
  for (const language of languages) {
    const messages = read('locales/' + language + '.json');
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(locale).sort());
    for (const value of Object.values(messages)) assert.ok(value.trim());
  }
});
