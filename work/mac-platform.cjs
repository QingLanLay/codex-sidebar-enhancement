'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

function dataDirectory() {
  return path.resolve(process.env.CODEX_SIDEBAR_DATA_DIR || path.join(os.homedir(), 'Library', 'Application Support', 'CodexSidebarEnhancement'));
}

function findMacApp() {
  const names = ['ChatGPT.app', 'Codex.app'];
  const candidates = process.env.CODEX_SIDEBAR_APP ? [process.env.CODEX_SIDEBAR_APP] :
    ['/Applications', path.join(os.homedir(), 'Applications')].flatMap(dir => names.map(name => path.join(dir, name)));
  for (const candidate of candidates) {
    try {
      const bundle = fs.realpathSync(candidate);
      const info = path.join(bundle, 'Contents', 'Info.plist');
      const read = key => execFileSync('/usr/libexec/PlistBuddy', ['-c', 'Print ' + key, info], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      if (read('CFBundleIdentifier') !== 'com.openai.codex') continue;
      const executable = path.join(bundle, 'Contents', 'MacOS', read('CFBundleExecutable'));
      fs.accessSync(executable, fs.constants.X_OK);
      return { bundle, executable, version: read('CFBundleShortVersionString') };
    } catch {} // A missing or unrelated app is not a valid Codex installation.
  }
  throw new Error('未找到 Mac 版 Codex（ChatGPT.app 或 Codex.app）。');
}

function parseMacProcesses(output, executable) {
  return output.split(/\r?\n/).flatMap(line => {
    const match = line.match(/^\s*(\d+)\s+(.*)$/);
    if (!match) return [];
    const [, pid, command] = match;
    if (command !== executable && !command.startsWith(executable + ' ')) return [];
    const args = command.slice(executable.length);
    // The regular desktop instance uses its default profile. Ignore isolated
    // test/demo instances and their independent debugger endpoints.
    if (/\s--(?:type|user-data-dir)(?:=|\s)/.test(args)) return [];
    const port = Number(args.match(/\s--remote-debugging-port(?:=|\s+)(\d+)(?=\s|$)/)?.[1]);
    return [{ pid: Number(pid), port: Number.isInteger(port) && port >= 1024 && port <= 65535 ? port : null }];
  });
}

function listMacProcesses(app = findMacApp()) {
  const output = execFileSync('/bin/ps', ['-ww', '-U', String(process.getuid()), '-o', 'pid=,args='], { encoding: 'utf8', timeout: 5000, maxBuffer: 4 * 1024 * 1024 });
  return parseMacProcesses(output, app.executable);
}

function watcherEndpoint() {
  // Unix domain sockets on macOS have a short path limit. Keep the socket in
  // a private directory owned by this user, independent of HOME path length.
  const dir = path.join('/tmp', 'codex-sidebar-enhancement-' + process.getuid());
  try { fs.mkdirSync(dir, { mode: 0o700 }); } catch (error) { if (error.code !== 'EEXIST') throw error; }
  const stat = fs.lstatSync(dir);
  if (!stat.isDirectory() || stat.uid !== process.getuid() || (stat.mode & 0o077)) {
    throw new Error('Invalid watcher socket directory');
  }
  const key = createHash('sha256').update(path.resolve(dataDirectory())).digest('hex').slice(0, 12);
  return path.join(dir, key + '.sock');
}

module.exports = { dataDirectory, findMacApp, parseMacProcesses, listMacProcesses, watcherEndpoint };
