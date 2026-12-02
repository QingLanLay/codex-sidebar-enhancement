'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/sidebar-toggle.js','utf8');
const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const task=(id,state)=>({needsAttention:false,attentionState:'active',item:{kind:'task',attentionState:state,threadEntry:{kind:'local',key:'local:'+id,conversationId:id}}});
function harness(initial=[],initialRecents=[],pinned=[],groups=[],compact=false){
  let rows=initial,listener=null,recentListener=null,retry=null,refreshes=0,moduleReady=true,recents=initialRecents;const ranked={},raw={},flag={},staleView={};
  const store={get(dep){if(dep===ranked)return rows;if(dep===raw)return [...rows].reverse().map(r=>({...r,sourceIncluded:true}));if(dep===flag)return true;throw Error('read activity session');},sub(dep,fn){assert.equal(dep,ranked);listener=fn;return ()=>{listener=null;};}};
  function activity(){return {item:'activity'};}
  const selector={kind:'readable-family',resolve:()=>({resolve:()=>({read:get=>get(flag)&&(get(compact?raw:ranked).some(r=>r.needsAttention)||get(staleView))})})};
  const coachmark={kind:'readable-family',resolve:()=>({resolve:()=>({read:get=>!get(flag)&&get(ranked).filter(({isUnread})=>isUnread).length>=2})})};
  const cell={}, get=key=>{
    assert.equal(key,cell);
    const tasks=recents.map(r=>r.item.threadEntry);
    return {allProjectGroups:groups,allSidebarItems:[...pinned.map(r=>({task:r.item.threadEntry,isPinned:true})),...(compact?tasks:tasks.slice().reverse()).map(task=>({task}))],...(compact?{}:{recentRenderableThreadKeys:tasks.map(t=>t.key)}),pinnedThreadKeys:pinned.map(r=>r.item.threadEntry.key)};
  };
  const scope={store,familyBindings:new Map()},handle={chain:new Map([['app',scope]]),watch(fn){recentListener=()=>fn({get});recentListener();return()=>{recentListener=null;};},get};
  const c=vm.createContext({Set,Map,document:{scripts:[],getElementById:()=>({}),querySelector:s=>{assert.equal(s,'[data-app-shell-focus-area="main"]');return {}; }},currentNativeFiber:()=>({memoizedState:{memoizedState:{current:handle}}}),disposed:false,initialModulePromise:null,findModernActivitySource:()=>({scope,cell}),findNativeAttentionReader:()=>((_get,key)=>[...recents,...pinned].find(r=>r.item.threadEntry.key===key)?.item.attentionState),loadInitialModule:async()=>({nativeModuleGroups:moduleReady?[[selector,activity,...(compact?[coachmark]:[])]]:[]}),isSubagentConversation:s=>s?.threadSource==='subagent',scheduleUIRefresh(){refreshes++;},setTimeout(fn){retry=fn;return 1;},clearTimeout(){retry=null;}});
  vm.runInContext(section('  function nativeActivityTaskItems(', '  function refreshNativeActivityCatalog(')+section('  function limitNativeActivityItems(', '  function selectNativePriorityItems(')+section('  function selectNativePriorityItems(', '  // END NATIVE ACTIVITY MODEL')+section('  function projectModernNativeTasks(', '  function disposeModernActivityBridge(')+section('  const legacyActivityBuild=', '  function readNativeActivitySnapshot(')+section('  function readNativeActivitySnapshot(', '  // END NATIVE ACTIVITY BRIDGE'),c);
  return {c,read:()=>c.readNativeActivitySnapshot(),set:r=>{rows=r;listener();},setRecents:r=>{recents=r;recentListener();},setReady:b=>{moduleReady=b;},retry:()=>{const fn=retry;retry=null;fn();},settle:()=>new Promise(r=>setImmediate(r)),get refreshes(){return refreshes;},get subscribed(){return !!listener;},get watchingRecents(){return !!recentListener;}};
}
test('新版首次名单为空也能订阅：后台新建→完成→已读→移出，无视图或点击',async()=>{
  const h=harness();assert.equal(h.read().ready,false);await h.settle();assert(h.subscribed);assert.equal(h.read().ready,true);
  for(const state of ['active','unread','idle']){const n=h.refreshes;h.set([task('new',state)]);assert(h.refreshes>n);assert.equal(h.read().items[0].attentionState,state);}
  h.set([]);assert.equal(h.read().items.length,0);h.c.stopPriorityStore();assert(!h.subscribed);assert(!h.watchingRecents);
});
test('原生顺序和卡片状态来自同一条记录；候选项去重并排除子代理和归档',async()=>{
  const rows=Array.from({length:25},(_,i)=>task('id'+i,i===5?'idle':'active'));const child=task('child','active'),archived=task('closed','idle');child.item.threadEntry.summary={threadSource:'subagent'};archived.item.threadEntry.summary={archived:true};const h=harness([child,rows[0],archived,...rows]);h.read();await h.settle();const items=h.read().items;assert.equal(items.length,25);assert.equal(items[5].threadEntry.conversationId,'id5');assert.equal(items[5].attentionState,'idle');
});
test('应用数据模块延迟加载时主动重试，不靠活动页触发刷新',async()=>{
  const h=harness([task('new','active')]);h.setReady(false);h.read();await h.settle();assert(!h.subscribed);h.setReady(true);h.retry();await h.settle();assert(h.subscribed);assert.equal(h.read().items[0].threadEntry.conversationId,'new');
});
test('卸载后异步加载结果不会建立后台订阅',async()=>{const h=harness();h.read();h.c.disposed=true;h.c.stopPriorityStore();await h.settle();assert(!h.subscribed);});
test('退出优先事项的已读会话由原生最近会话补位，优先项保持原有顺序且不重复',async()=>{
  const h=harness([task('new','active')],[task('old-b','idle'),task('new','idle'),task('old-a','idle')]);h.read();await h.settle();
  const cards=()=>Array.from(h.read().items,i=>[i.threadEntry.conversationId,i.attentionState,i.nativeSection]);
  assert.deepEqual(cards(),[['new','active','priority'],['old-b','idle','recent'],['old-a','idle','recent']]);
  h.set([]);assert.deepEqual(cards(),[['old-b','idle','recent'],['new','idle','recent'],['old-a','idle','recent']]);
  const before=h.refreshes;h.setRecents([task('old-a','unread'),task('new','idle')]);
  assert(h.refreshes>before);assert.deepEqual(cards(),[['old-a','unread','recent'],['new','idle','recent']]);
});
test('独立置顶区不参与最近会话补位，原生项目会话和名称保留',async()=>{
  const project=task('recent-project','idle');project.item.threadEntry.summary={workspaceKind:'project',title:'原项目会话'};
  const unrelated=task('old-pin','idle');unrelated.item.threadEntry.summary={workspaceKind:'projectless'};
  const h=harness([task('working','active')],[project],[unrelated],[{projectId:'p',label:'原项目',threadKeys:['local:recent-project']}]);h.read();await h.settle();
  assert.deepEqual(Array.from(h.read().items,i=>i.threadEntry.conversationId),['working','recent-project']);
  assert.equal(h.read().items[1].projectGroup.label,'原项目');
  h.set([unrelated]); // A pinned conversation may still enter through actual priority activity.
  assert.deepEqual(Array.from(h.read().items,i=>i.threadEntry.conversationId),['old-pin','recent-project']);
});
test('新版紧凑目录：提示关闭时仍订阅有序会话，保留项目名和最近项且不混入旧置顶',async()=>{
  const first=task('first','active'),second=task('second','unread'),old=task('earlier','idle'),newer=task('more-recent','idle');
  first.item.threadEntry={kind:'local',key:'local:first',conversationId:'first'};
  const detail=task('first','idle');detail.item.threadEntry.key='local:client-alias';detail.item.threadEntry.summary={title:'原会话名称'};
  const h=harness([first,second],[newer,old,detail],[task('only-pinned','idle')],[{projectId:'p',label:'原项目',threadKeys:['local:client-alias']}],true);
  h.read();await h.settle();assert(h.subscribed);assert(h.watchingRecents);
  assert.deepEqual(Array.from(h.read().items,i=>[i.threadEntry.conversationId,i.attentionState]),[['first','active'],['second','unread'],['more-recent','idle'],['earlier','idle']]);
  assert.equal(h.read().items[0].projectGroup.label,'原项目');assert.equal(h.read().items[0].threadEntry.catalogTitle,'原会话名称');
  h.set([]);assert.deepEqual(Array.from(h.read().items,i=>i.threadEntry.conversationId),['more-recent','earlier','first']);
});
