'use strict';

const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const { dataDirectory, findMacApp, listMacProcesses } = require('./mac-platform.cjs');
const { isAppTarget, createCdpPool } = require('./watcher-runtime.cjs');

const label = 'com.qinglanlay.codex-sidebar-enhancement';
const appTitle = 'Codex 侧栏增强';
const files = ['mac-launcher.cjs', 'mac-platform.cjs', 'inject.cjs', 'watcher-runtime.cjs', 'sidebar-toggle.js', 'gpt-gold.icns', '卸载-mac.command'];
const launcherApp = path.join(os.homedir(), 'Applications', appTitle + '.app');
const agentFile = path.join(os.homedir(), 'Library', 'LaunchAgents', label + '.plist');

function run(program, args) {
  return execFileSync(program, args, { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function xml(text) {
  return String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
}

const str = value => '<string>' + xml(value) + '</string>';
const plist = body => '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>\n' + body + '\n</dict></plist>\n';
const pair = (key, value) => '<key>' + key + '</key>' + value;
const shellQuote = value => "'" + value.replace(/'/g, "'\\''") + "'";

function writeAtomic(file, contents, mode = 0o600) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = file + '.tmp-' + process.pid;
  try {
    fs.writeFileSync(temporary, contents, { mode });
    fs.chmodSync(temporary, mode);
    fs.renameSync(temporary, file);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}

const domain = () => 'gui/' + process.getuid();
const service = () => domain() + '/' + label;
function agentLoaded() {
  try { run('/bin/launchctl', ['print', service()]); return true; } catch { return false; }
}

async function stopAgent() {
  if (!agentLoaded()) return;
  run('/bin/launchctl', ['bootout', service()]);
  const deadline = Date.now() + 12000;
  while (agentLoaded() && Date.now() < deadline) await delay(200);
  if (agentLoaded()) throw new Error('增强后台尚未停止，请稍后重试。');
}

async function startAgent(app, port, restart = false) {
  const dir = dataDirectory();
  const contents = plist([
    pair('Label', str(label)),
    pair('ProgramArguments', '<array>' + [process.execPath, path.join(dir, 'inject.cjs'), String(port)].map(str).join('') + '</array>'),
    pair('EnvironmentVariables', '<dict>' + pair('CODEX_SIDEBAR_APP', str(app.bundle)) + pair('CODEX_SIDEBAR_DATA_DIR', str(dir)) + '</dict>'),
    pair('WorkingDirectory', str(dir)),
    pair('RunAtLoad', '<true/>'),
    pair('KeepAlive', '<true/>'),
    pair('ThrottleInterval', '<integer>5</integer>'),
    pair('StandardOutPath', str(path.join(dir, 'watcher.stdout.log'))),
    pair('StandardErrorPath', str(path.join(dir, 'watcher.stderr.log'))),
  ].join('\n'));
  if (agentLoaded() && fs.existsSync(agentFile) && fs.readFileSync(agentFile, 'utf8') === contents) {
    if (restart) run('/bin/launchctl', ['kickstart', '-k', service()]);
    return;
  }
  await stopAgent();
  writeAtomic(agentFile, contents);
  run('/bin/launchctl', ['bootstrap', domain(), agentFile]);
}

function install(app) {
  const dir = dataDirectory();
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  for (const name of files) {
    const source = path.join(__dirname, name), target = path.join(dir, name);
    if (source !== target) writeAtomic(target, fs.readFileSync(source), name.endsWith('.command') ? 0o700 : 0o600);
  }
  // A Finder/Dock launch entry, with the app's actual executable and Node
  // discovered at installation time. The official signed app is intact.
  const contents = path.join(launcherApp, 'Contents');
  const info = path.join(contents, 'Info.plist');
  if (fs.existsSync(launcherApp)) {
    const owner = run('/usr/libexec/PlistBuddy', ['-c', 'Print CFBundleIdentifier', info]);
    if (owner !== label) throw new Error('同名启动应用已存在，请先将它移走。');
  }
  writeAtomic(path.join(contents, 'MacOS', 'launch'), '#!/bin/sh\nexport CODEX_SIDEBAR_APP=' + shellQuote(app.bundle) + '\nexport CODEX_SIDEBAR_DATA_DIR=' + shellQuote(dir) + '\nexec ' + shellQuote(process.execPath) + ' ' + shellQuote(path.join(dir, 'mac-launcher.cjs')) + ' --launch --gui\n', 0o700);
  const iconFile = path.join(contents, 'Resources', 'gpt-gold.icns');
  writeAtomic(iconFile, fs.readFileSync(path.join(dir, 'gpt-gold.icns')), 0o644);
  writeAtomic(info, plist([
    pair('CFBundleIdentifier', str(label)), pair('CFBundleName', str(appTitle)), pair('CFBundleDisplayName', str(appTitle)),
    pair('CFBundleExecutable', str('launch')), pair('CFBundlePackageType', str('APPL')), pair('CFBundleVersion', str('2')),
    pair('CFBundleIconFile', str('gpt-gold.icns')),
    pair('LSUIElement', '<true/>'),
  ].join('\n')), 0o644);
  fs.utimesSync(launcherApp, new Date(), new Date());
  try { run('/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister', ['-f', launcherApp]); } catch {}
  // Finder otherwise places legacy ICNS icons on an extra system-colored tile.
  // Apply the same generated icon as the launcher's custom Finder icon.
  try {
    run('/usr/bin/osascript', ['-l', 'JavaScript', '-e', 'ObjC.import("AppKit"); function run(argv) { const icon = $.NSImage.alloc.initWithContentsOfFile(argv[0]); return $.NSWorkspace.sharedWorkspace.setIconForFileOptions(icon, argv[1], 0); }', iconFile, launcherApp]);
  } catch {} // The bundle icon is available even if Finder customization fails.
  console.log('已安装：' + launcherApp);
}

async function appTargets(port) {
  try {
    const response = await fetch('http://127.0.0.1:' + port + '/json/list', { signal: AbortSignal.timeout(1000) });
    return response.ok ? (await response.json()).filter(isAppTarget) : [];
  } catch { return []; }
}

async function availablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function launch(app) {
  const processes = listMacProcesses(app);
  if (!fs.existsSync(path.join(dataDirectory(), 'inject.cjs'))) throw new Error('请先运行 安装-mac.command。');
  let port = processes.find(row => row.port)?.port;
  if (processes.length && !port) {
    throw new Error('Codex 当前已打开。请使用 ⌘Q 完全退出，再从「Codex 侧栏增强」启动。');
  }
  if (!port) {
    port = await availablePort();
    run('/usr/bin/open', ['-a', app.bundle, '--args', '--remote-debugging-port=' + port, '--remote-debugging-address=127.0.0.1']);
  } else {
    run('/usr/bin/open', ['-a', app.bundle]);
  }
  // Verify the actual app target before starting a persistent injector.
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if ((await appTargets(port)).length && listMacProcesses(app).some(row => row.port === port)) {
      await startAgent(app, port);
      console.log('Codex 增强后台已启动，调试端口 ' + port);
      return;
    }
    await delay(500);
  }
  throw new Error('Codex 已启动，但调试页面未就绪。请完全退出后重新从增强入口启动。');
}

async function uninstall(app) {
  await stopAgent();
  if (fs.existsSync(agentFile)) fs.unlinkSync(agentFile);
  // Remove the injected UI from live pages when the debug-enabled instance is
  // still open. A normal relaunch also clears the temporary injection.
  if (app) {
    const pool = createCdpPool();
    try {
      for (const { port } of listMacProcesses(app)) if (port) {
        for (const target of await appTargets(port)) {
          const url = new URL(target.webSocketDebuggerUrl);
          if (url.protocol !== 'ws:' || url.hostname !== '127.0.0.1' || url.port !== String(port)) continue;
          try { await pool.evaluate(url.href, 'window.__sidebarToggleProbe?.dispose?.(); true'); } catch {}
        }
      }
    } finally { pool.close(); }
  }
  if (fs.existsSync(launcherApp)) {
    const owner = run('/usr/libexec/PlistBuddy', ['-c', 'Print CFBundleIdentifier', path.join(launcherApp, 'Contents', 'Info.plist')]);
    if (owner === label) fs.rmSync(launcherApp, { recursive: true });
  }
  for (const file of [...files, 'probe.log', 'probe.log.previous', 'watcher.stdout.log', 'watcher.stderr.log']) {
    const target = path.join(dataDirectory(), file);
    if (fs.existsSync(target)) fs.unlinkSync(target);
  }
  console.log('卸载完成。下次直接打开普通 Codex 即可。');
}

async function main() {
  if (process.platform !== 'darwin') throw new Error('此启动器适用于 macOS。');
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('需要 Node.js 22 或更新版本。');
  const command = process.argv[2] || '--check';
  if (command === '--uninstall') {
    let app; try { app = findMacApp(); } catch {}
    return uninstall(app);
  }
  const app = findMacApp();
  switch (command) {
    case '--check':
      console.log(JSON.stringify({ app: app.bundle, version: app.version, arch: process.arch, node: process.version, processes: listMacProcesses(app) }, null, 2));
      break;
    case '--install': {
      const wasLoaded = agentLoaded();
      install(app);
      const port = listMacProcesses(app).find(row => row.port)?.port;
      if (port && (await appTargets(port)).length) {
        await startAgent(app, port, true);
        console.log('正在运行的 Codex 将自动热更新。');
      } else {
        if (wasLoaded) run('/bin/launchctl', ['kickstart', '-k', service()]);
        console.log('首次加载请先完全退出普通 Codex，再从增强入口启动。');
      }
      break;
    }
    case '--launch': await launch(app); break;
    default: throw new Error('未知参数：' + command);
  }
}

if (require.main === module) main().catch(error => {
  console.error(error.message);
  if (process.argv.includes('--gui')) {
    try { run('/usr/bin/osascript', ['-e', 'on run argv', '-e', 'display alert "Codex 侧栏增强" message (item 1 of argv)', '-e', 'end run', error.message]); } catch {}
  }
  process.exitCode = 1;
});
