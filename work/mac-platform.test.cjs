'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { parseMacProcesses } = require('./mac-platform.cjs');
const { acquireWatcher, isAppTarget } = require('./watcher-runtime.cjs');

test('Mac 端口发现识别正式主进程，排除隔离实例及 Chromium 子进程', () => {
  const executable = '/Users/test/My Apps/ChatGPT.app/Contents/MacOS/ChatGPT';
  const processes = parseMacProcesses([
    '  101 ' + executable,
    '  102 ' + executable + ' --remote-debugging-port=54321 --remote-debugging-address=127.0.0.1',
    '  103 ' + executable + ' --user-data-dir=/tmp/isolated --remote-debugging-port=54322',
    '  104 ' + executable + ' --type=renderer --remote-debugging-port=54323',
    '  105 ' + executable + ' --remote-debugging-port=70000',
    '  106 ' + executable + '-other --remote-debugging-port=54324',
    '  107 ' + executable + ' --remote-debugging-port 54325',
  ].join('\n'), executable);
  assert.deepEqual(processes, [{ pid: 101, port: null }, { pid: 102, port: 54321 }, { pid: 105, port: null }, { pid: 107, port: 54325 }]);
});

test('Mac 原生 app 页面可注入，跳过登录浏览器、预热及辅助窗口', () => {
  const target = { type: 'page', webSocketDebuggerUrl: 'ws://127.0.0.1:12345/devtools/page/id' };
  assert.equal(isAppTarget({ ...target, url: 'app://-/index.html?restoreLastRoute=1' }), true);
  for (const url of ['https://chatgpt.com', 'app://-/graphics-prewarmer.html', 'app://-/quick-chat', 'app://-/avatar-overlay']) {
    assert.equal(isAppTarget({ ...target, url }), false);
  }
});

test('Unix 后台异常退出留下的 socket 可以被新进程接管', { skip: process.platform === 'win32' }, async () => {
  const dir = fs.mkdtempSync('/tmp/codex-sidebar-test-');
  const endpoint = path.join(dir, 'watcher.sock');
  const child = spawn(process.execPath, ['-e', 'require("node:net").createServer().listen(process.argv[1],()=>console.log("ready"))', endpoint], { stdio: ['ignore', 'pipe', 'ignore'] });
  let server;
  try {
    await once(child.stdout, 'data');
    child.kill('SIGKILL');
    await once(child, 'exit');
    assert(fs.lstatSync(endpoint).isSocket());
    const ports = [];
    server = await acquireWatcher(12345, port => ports.push(port), endpoint);
    assert(server);
    assert.equal(await acquireWatcher(23456, () => {}, endpoint), null);
    assert.deepEqual(ports, [23456]);
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    if (server) await new Promise(resolve => server.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
