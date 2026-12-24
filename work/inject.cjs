'use strict';
const fs = require('node:fs');
const path = require('node:path');
let port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid local port');
const os = require('node:os');
const {execFile}=require('node:child_process');
const {createCdpPool,changedFields,parseDebugPorts,acquireWatcher,isAppTarget}=require('./watcher-runtime.cjs');
const macPlatform=process.platform==='darwin'?require('./mac-platform.cjs'):null;
const usageEnabled=!macPlatform;
let usageSnapshot=null,usageFetchedAt=0,usageRefreshing=false;
const usageConfigPath=usageEnabled?path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'AppData','Local'),'CodexSidebarEnhancement','usage-private.json'):null;
let usageConfigResult=null;
function publicUsageConfig(){if(!usageEnabled)return null;try{const c=JSON.parse(fs.readFileSync(usageConfigPath,'utf8').replace(/^\uFEFF/,''));return {url:c.url,configured:!!c.key,result:usageConfigResult};}catch{return {configured:false,result:usageConfigResult};}}
function saveUsageConfig(request){
  if(!usageEnabled)return;
  try{
    const url=new URL(request.url);if(!['http:','https:'].includes(url.protocol))throw Error();
    let previous={};try{previous=JSON.parse(fs.readFileSync(usageConfigPath,'utf8').replace(/^\uFEFF/,''));}catch{}
    const key=typeof request.key==='string'&&request.key.trim()?request.key.trim():previous.key;if(!key)throw Error();
    fs.mkdirSync(path.dirname(usageConfigPath),{recursive:true,mode:0o700});fs.writeFileSync(usageConfigPath,JSON.stringify({url:url.origin,key}),{encoding:'utf8',mode:0o600});
    usageFetchedAt=0;usageSnapshot=null;usageConfigResult={id:request.id,ok:true};
  }catch{usageConfigResult={id:request.id,ok:false};}
}
async function refreshUsage(){
  if(!usageEnabled||usageRefreshing||(usageFetchedAt&&Date.now()-usageFetchedAt<60000))return;usageFetchedAt=Date.now();usageRefreshing=true;
  try{const file=usageConfigPath;
    if(!fs.existsSync(file)){usageSnapshot=null;return;}
    const config=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));const url=new URL('/api/summary',config.url);
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:config.key}),signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error('request failed');const data=await response.json();
    usageSnapshot={quotas:(data.quotas||[]).map(q=>({label:q.label,remainingPercent:q.remainingPercent,resetAt:q.resetAt})),tokens:data.own?.tokens,requests:data.own?.requests,costUsd:data.own?.costUsd,updatedAt:Date.now(),failed:false};
  }catch{usageSnapshot=usageSnapshot?{...usageSnapshot,failed:true}:{failed:true};}finally{usageRefreshing=false;}
}
const logPath=path.join(__dirname,'probe.log');
const log=message=>{try{if(fs.existsSync(logPath)&&fs.statSync(logPath).size>1024*1024)fs.renameSync(logPath,logPath+'.previous');fs.appendFileSync(logPath,`${new Date().toISOString()} ${message}\n`);}catch{}};
let stopping=false;
process.on('SIGINT',()=>{stopping=true;});process.on('SIGTERM',()=>{stopping=true;});
const pool=createCdpPool(),pageSnapshots=new Map();
let sourceCache=null;
function sidebarSource(){
  const file=path.join(__dirname,'sidebar-toggle.js'),stat=fs.statSync(file);
  if(!sourceCache||sourceCache.mtime!==stat.mtimeMs||sourceCache.size!==stat.size){const text=fs.readFileSync(file,'utf8'),version=text.match(/VERSION='([^']+)'/)?.[1];if(!version)throw Error('Enhancement version missing');sourceCache={text,version,mtime:stat.mtimeMs,size:stat.size};}
  return sourceCache;
}
async function evaluate(url,targetId){
  const address=new URL(url);
  if(address.protocol!=='ws:'||address.hostname!=='127.0.0.1'||address.port!==String(port))throw Error('Non-local debugger rejected');
  const source=sidebarSource();
  const stored=pageSnapshots.get(targetId),previous=stored?.url===url?stored:null;
  const fields=usageEnabled?{__diyUsage:usageSnapshot,__diyUsageConfig:publicUsageConfig()}:{};
  const next=changedFields(previous?.serialized||{},fields),changed=Object.keys(next.changed);
  const usageUpdate=usageEnabled?`const usage=window.__diyUsageConfig;if(usage?.result){const button=document.querySelector('#diy-usage-settings button[type="submit"]');if(button?.disabled){button.disabled=false;button.textContent=usage.result.ok?'已保存，刷新额度':'保存失败，请重试';}}usageRequest=window.__diyUsageConfigRequest;`:`delete window.__diyUsage;delete window.__diyUsageConfig;`;
  const state=await pool.evaluate(url,`(()=>{if(!document.body||!window.electronBridge)return {ready:false};const data=${JSON.stringify(next.changed)};Object.assign(window,data);let usageRequest;${usageUpdate}delete window.__diyUsageConfigRequest;const p=window.__sidebarToggleProbe;if(${changed.length}&&p&&!p.disposed){if(p.refreshSnapshot)p.refreshSnapshot(${JSON.stringify(changed)});else p.refreshUI?.();}return {ready:true,version:p?.version,disposed:!!p?.disposed,usageRequest};})()`);
  if(!state?.ready){pageSnapshots.delete(targetId);return 'not-ready';}
  if(usageEnabled&&state.usageRequest)saveUsageConfig(state.usageRequest);
  const pageState={url,serialized:next.serialized};
  pageSnapshots.set(targetId,pageState);
  if(state.version!==source.version||state.disposed){
    const version=await pool.evaluate(url,`Object.assign(window,${JSON.stringify(fields)});${source.text}\nwindow.__sidebarToggleProbe?.version`);
    if(version!==source.version)throw Error('Enhancement did not initialize');
    return 'loaded';
  }
  return 'loaded';
}
let lastDiscoveryAt=0;
async function discoverPort(){
  if(Date.now()-lastDiscoveryAt<10000)return false;lastDiscoveryAt=Date.now();
  if(macPlatform){
    let processes;try{processes=macPlatform.listMacProcesses();}catch{return false;}
    for(const {port:candidate} of processes){
      if(!candidate||candidate===port)continue;
      try{const response=await fetch(`http://127.0.0.1:${candidate}/json/list`,{signal:AbortSignal.timeout(1000)});if(response.ok&&(await response.json()).some(isAppTarget)){changePort(candidate);return true;}}catch{}
    }
    return false;
  }
  let shell=process.env.CODEX_POWERSHELL||'pwsh.exe';try{shell=fs.readFileSync(path.join(__dirname,'launcher.config'),'utf8').trim().split(/\r?\n/)[2]||shell;}catch{}
  const script='Get-CimInstance Win32_Process -Filter "Name=\'ChatGPT.exe\'" | Select-Object Name,CommandLine | ConvertTo-Json -Compress';
  const output=await new Promise(resolve=>execFile(shell,['-NoLogo','-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:5000,maxBuffer:256*1024},(error,stdout)=>resolve(error?null:stdout)));
  if(!output)return false;
  let rows;try{const value=JSON.parse(output);rows=Array.isArray(value)?value:[value];}catch{return false;}
  for(const candidate of parseDebugPorts(rows.filter(Boolean))){
    if(candidate===port)continue;
    try{const response=await fetch(`http://127.0.0.1:${candidate}/json/version`,{signal:AbortSignal.timeout(1000)});if(!response.ok)continue;changePort(candidate);return true;}catch{}
  }
  return false;
}
function changePort(next){if(next===port)return;port=next;pool.close();pageSnapshots.clear();log('Debugger reconnected on port '+port);}
(async () => {
  const pipeName=macPlatform?macPlatform.watcherEndpoint():String.fromCharCode(92).repeat(2)+'.'+String.fromCharCode(92)+'pipe'+String.fromCharCode(92)+'CodexSidebarEnhancement-'+Buffer.from(os.userInfo().username).toString('base64url');
  const server=await acquireWatcher(port,changePort,pipeName,()=>{stopping=true;});
  if(!server){process.exitCode=23;return;}
  log('Watcher started');const seen=new Set();let lastError=null;
  try{
    while(!stopping){
      try{
        const response=await fetch(`http://127.0.0.1:${port}/json/list`,{signal:AbortSignal.timeout(2000)});
        if(!response.ok)throw Error('Debugger unavailable');
        const targets=(await response.json()).filter(isAppTarget);
        const ids=new Set(targets.map(target=>target.id));pool.prune(new Set(targets.map(target=>target.webSocketDebuggerUrl)));
        for(const id of pageSnapshots.keys())if(!ids.has(id))pageSnapshots.delete(id);
        for(const id of seen)if(!ids.has(id))seen.delete(id);
        if(targets.length){if(usageEnabled)void refreshUsage();}
        else if(macPlatform)await discoverPort();
        for(const target of targets)try{
          const result=await evaluate(target.webSocketDebuggerUrl,target.id);
          if(result==='loaded'&&!seen.has(target.id)){seen.add(target.id);log('Probe loaded into app page');}
        }catch(error){pageSnapshots.delete(target.id);seen.delete(target.id);const message=error?.message||String(error);if(message!==lastError){log('Page refresh retry: '+message);lastError=message;}}
      }catch(error){
        pool.close();pageSnapshots.clear();seen.clear();const message=error?.message||String(error);if(message!==lastError){log('Waiting for Codex: '+message);lastError=message;}
        await discoverPort();
      }
      await new Promise(resolve=>setTimeout(resolve,5000));
    }
  }finally{pool.close();server.close();log('Watcher stopped');process.exitCode=24;}
})().catch(error=>{log('Watcher failed: '+(error?.message||String(error)));process.exitCode=1;});
