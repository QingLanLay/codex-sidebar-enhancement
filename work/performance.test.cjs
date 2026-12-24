'use strict';
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const {createCdpPool,changedFields,parseDebugPorts,acquireWatcher}=require('./watcher-runtime.cjs');
class FakeSocket{
 static all=[];
 constructor(url){this.url=url;this.listeners={};this.sent=[];this.closed=0;FakeSocket.all.push(this);queueMicrotask(()=>this.emit('open'));}
 addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
 emit(name,data){for(const fn of this.listeners[name]||[])fn(data);}
 send(text){this.sent.push(JSON.parse(text));}
 reply(value){this.emit('message',{data:JSON.stringify({id:this.sent.at(-1).id,result:{result:{value}}})});}
 close(){this.closed++;this.emit('close');}
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('连续刷新复用同一个调试连接',async()=>{FakeSocket.all=[];const pool=createCdpPool({WebSocketImpl:FakeSocket});try{const a=pool.evaluate('ws://local/a','a');await settle();FakeSocket.all[0].reply('one');assert.equal(await a,'one');const b=pool.evaluate('ws://local/a','b');await settle();FakeSocket.all[0].reply('two');assert.equal(await b,'two');assert.equal(FakeSocket.all.length,1);}finally{pool.close();}});
test('页面连接关闭后拒绝等待请求，下次重新连接',async()=>{FakeSocket.all=[];const pool=createCdpPool({WebSocketImpl:FakeSocket});try{const a=pool.evaluate('a','a'),rejected=assert.rejects(a,/closed/);await settle();FakeSocket.all[0].emit('close');await rejected;assert.equal(pool.size,0);const b=pool.evaluate('a','b');await settle();FakeSocket.all[1].reply('ok');assert.equal(await b,'ok');assert.equal(FakeSocket.all.length,2);}finally{pool.close();}});
test('连接发生错误时仅关闭一次',async()=>{const pool=createCdpPool({WebSocketImpl:FakeSocket}),a=pool.evaluate('error','a'),rejected=assert.rejects(a,/closed/);await settle();const socket=FakeSocket.all.at(-1);socket.emit('error');socket.emit('close');await rejected;assert.equal(socket.closed,1);pool.close();});
test('关闭正在建立的连接发生异常时仍能重新连接',async()=>{class Socket extends FakeSocket{close(){super.close();throw Error('connecting');}}const pool=createCdpPool({WebSocketImpl:Socket}),a=pool.evaluate('a','a'),rejected=assert.rejects(a);await settle();FakeSocket.all.at(-1).emit('error');await rejected;pool.close();});
test('发送失败会清理请求和连接',async()=>{class Socket extends FakeSocket{send(){throw Error('send failed');}}const pool=createCdpPool({WebSocketImpl:Socket});await assert.rejects(pool.evaluate('a','a'),/send failed/);assert.equal(pool.size,0);pool.close();});
test('已关闭页面不影响其他页面刷新',async()=>{const pool=createCdpPool({WebSocketImpl:FakeSocket});try{const a=pool.evaluate('closed','a'),b=pool.evaluate('open','b'),rejected=assert.rejects(a);await settle();FakeSocket.all.findLast(s=>s.url==='closed').emit('error');FakeSocket.all.findLast(s=>s.url==='open').reply('ok');await rejected;assert.equal(await b,'ok');assert.equal(pool.size,1);}finally{pool.close();}});
test('请求超时后释放连接',async()=>{const pool=createCdpPool({WebSocketImpl:FakeSocket,timeoutMs:15});await assert.rejects(pool.evaluate('timeout','a'),/timeout/);assert.equal(pool.size,0);});
test('移除关闭页面对应的连接',async()=>{const pool=createCdpPool({WebSocketImpl:FakeSocket});const a=pool.evaluate('a','a');await settle();FakeSocket.all.at(-1).reply('ok');await a;pool.prune(new Set());assert.equal(pool.size,0);});
test('未变化的字段不重复发送',()=>{const a=changedFields({}, {a:[1],b:'x'}),b=changedFields(a.serialized,{a:[1],b:'x'});assert.deepEqual(b.changed,{});assert.deepEqual(changedFields(a.serialized,{a:[1],b:'y'}).changed,{b:'y'});});
test('页面恢复时可以重新发送完整字段',()=>{const a=changedFields({}, {a:1});assert.deepEqual(changedFields(a.serialized,{a:1},true).changed,{a:1});});
test('重新识别主进程端口并过滤子进程及非法端口',()=>{assert.deepEqual(parseDebugPorts([{Name:'ChatGPT.exe',CommandLine:'app --remote-debugging-port=12863'},{Name:'ChatGPT.exe',CommandLine:'app --type=renderer --remote-debugging-port=14261'},{Name:'other.exe',CommandLine:'--remote-debugging-port=10000'},{Name:'ChatGPT.exe',CommandLine:'app --remote-debugging-port=999999'},{Name:'ChatGPT.exe',CommandLine:'app --remote-debugging-port 12863'}]),[12863]);});
test('重复启动只通知已有后台程序切换端口',async()=>{const slash=String.fromCharCode(92),name=process.platform==='win32'?slash.repeat(2)+'.'+slash+'pipe'+slash+'codex-enhancement-test-'+process.pid+'-'+Date.now():path.join(os.tmpdir(),'codex-enhancement-'+process.pid+'.sock'),ports=[];const server=await acquireWatcher(12345,p=>ports.push(p),name);try{const duplicate=await acquireWatcher(23456,()=>{},name);assert.equal(duplicate,null);assert.deepEqual(ports,[23456]);}finally{await new Promise(resolve=>server.close(resolve));}});

const injector=fs.readFileSync(__dirname+'/inject.cjs','utf8'),sidebar=fs.readFileSync(__dirname+'/sidebar-toggle.js','utf8');
test('保留四项功能，后台不再读取任何聊天数据库、全量目录或会话日志',()=>{
  for(const obsolete of ['node:sqlite','state_5.sqlite','thread_history','rollout_path','timeSnapshot','createConversationHistoryReader','__diySidebarRecent','__diyInputHistory'])assert(!injector.includes(obsolete),obsolete);
  for(const obsolete of ['function mountRecentProjects(','function mountInputHistory(','function capacityRetryTick(','function applyHistoryPanelWidth(','function recordActiveUse('])assert(!sidebar.includes(obsolete),obsolete);
});
test('额度每六十秒请求一次，多个页面共用一次请求',async()=>{
  let time=100000,calls=0,resolve;
  const c=vm.createContext({Date:{now:()=>time},usageEnabled:true,usageFetchedAt:0,usageRefreshing:false,usageSnapshot:null,usageConfigPath:'test',process:{env:{LOCALAPPDATA:'x'}},path:{join:()=>''},os:{homedir:()=>''},fs:{existsSync:()=>true,readFileSync:()=>JSON.stringify({url:'http://localhost',key:'test'})},URL,AbortSignal,fetch:async()=>{calls++;await new Promise(r=>{resolve=r;});return {ok:true,json:async()=>({quotas:[]})};}});
  vm.runInContext(injector.slice(injector.indexOf('async function refreshUsage('),injector.indexOf('const logPath=')),c);
  const a=c.refreshUsage();await c.refreshUsage();assert.equal(calls,1);resolve();await a;time+=59999;await c.refreshUsage();assert.equal(calls,1);time++;const b=c.refreshUsage();assert.equal(calls,2);resolve();await b;
});
function backendEvaluator(usageEnabled=true){
  const browser=vm.createContext({document:{body:{},querySelector:()=>null}});browser.window=browser;browser.electronBridge={};browser.__refreshes=0;
  const payloads=[],text="window.__injected=(window.__injected||0)+1;window.__sidebarToggleProbe={version:'test',refreshSnapshot(){window.__refreshes++;}};";
  const c=vm.createContext({URL,port:12345,usageEnabled,sidebarSource:()=>({text,version:'test'}),pageSnapshots:new Map(),changedFields,usageSnapshot:{quotas:[]},publicUsageConfig:()=>{assert(usageEnabled);return {configured:false};},saveUsageConfig:()=>assert(usageEnabled),pool:{evaluate:async(url,expression)=>{payloads.push(expression);return vm.runInContext(expression,browser);}}});
  vm.runInContext(injector.slice(injector.indexOf('async function evaluate('),injector.indexOf('let lastDiscoveryAt=')),c);
  return {c,browser,payloads,evaluate:()=>c.evaluate('ws://127.0.0.1:12345/test','page')};
}
test('后台稳定刷新不重复注入源码和未变化的数据',async()=>{const h=backendEvaluator();await h.evaluate();await h.evaluate();const n=h.browser.__refreshes;await h.evaluate();assert.equal(h.browser.__injected,1);assert.equal(h.browser.__refreshes,n);assert(!h.payloads.join('').includes('threadId'));});
test('页面重载自动恢复，额度刷新仍可单独更新',async()=>{const h=backendEvaluator();await h.evaluate();vm.runInContext('delete window.__sidebarToggleProbe;',h.browser);await h.evaluate();assert.equal(h.browser.__injected,2);h.c.usageSnapshot={quotas:[{remainingPercent:30}]};await h.evaluate();assert.equal(h.browser.__diyUsage.quotas[0].remainingPercent,30);});
test('后台的远程调试地址限于指定本机端口',async()=>{const h=backendEvaluator();await assert.rejects(h.c.evaluate('ws://example.com:12345/test','page'),/Non-local/);await assert.rejects(h.c.evaluate('ws://127.0.0.1:12346/test','page'),/Non-local/);});
test('失败重连和异常恢复仍然启用，不为精简主动关闭客户端',()=>{assert(injector.includes('while(!stopping)'));assert(injector.includes('await discoverPort()'));assert(injector.includes('acquireWatcher'));});

test('Mac 后台清除旧额度数据，不读取或保存额度配置',async()=>{const h=backendEvaluator(false);Object.assign(h.browser,{__diyUsage:{quotas:[]},__diyUsageConfig:{configured:true},__diyUsageConfigRequest:{id:'old'}});await h.evaluate();assert.equal(h.browser.__sidebarToggleProbe.version,'test');for(const key of ['__diyUsage','__diyUsageConfig','__diyUsageConfigRequest'])assert(!(key in h.browser));});

test('Mac 禁用额度后，刷新函数不访问配置文件或网络',async()=>{const c=vm.createContext({usageEnabled:false,fs:{existsSync:()=>assert.fail('unexpected config read')},fetch:()=>assert.fail('unexpected usage request')});vm.runInContext(injector.slice(injector.indexOf('async function refreshUsage('),injector.indexOf('const logPath=')),c);await c.refreshUsage();});
