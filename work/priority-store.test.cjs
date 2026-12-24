'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/sidebar-toggle.js','utf8');
const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const task=(id,state)=>({needsAttention:false,attentionState:'active',item:{kind:'task',attentionState:state,threadEntry:{kind:'local',key:'local:'+id,conversationId:id}}});
function harness(initial=[],initialRecents=[],pinned=[],groups=[],compact=false,memoized=false){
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
  const c=vm.createContext({Set,Map,document:{scripts:[],getElementById:()=>({}),querySelector:s=>{assert.equal(s,'[data-app-shell-focus-area="main"]');return {}; }},currentNativeFiber:()=>({memoizedState:{memoizedState:memoized?[handle,[scope]]:{current:handle}}}),disposed:false,initialModulePromise:null,findModernActivitySource:()=>({scope,cell}),findNativeAttentionReader:()=>((_get,key)=>[...recents,...pinned].find(r=>r.item.threadEntry.key===key)?.item.attentionState),loadInitialModule:async()=>({nativeModuleGroups:moduleReady?[[selector,activity,...(compact?[coachmark]:[])]]:[]}),isSubagentConversation:s=>s?.threadSource==='subagent',scheduleUIRefresh(){refreshes++;},setTimeout(fn){retry=fn;return 1;},clearTimeout(){retry=null;}});
  vm.runInContext(section('  function nativeActivityTaskItems(', '  function refreshNativeActivityCatalog(')+section('  function limitNativeActivityItems(', '  function selectNativePriorityItems(')+section('  function selectNativePriorityItems(', '  // END NATIVE ACTIVITY MODEL')+section('  function projectModernNativeTasks(', '  function disposeModernActivityBridge(')+section('  const legacyActivityBuild=', '  function readNativeActivitySnapshot(')+section('  function readNativeActivitySnapshot(', '  // END NATIVE ACTIVITY BRIDGE'),c);
  return {c,read:()=>c.readNativeActivitySnapshot(),set:r=>{rows=r;listener();},setRecents:r=>{recents=r;recentListener();},setReady:b=>{moduleReady=b;},retry:()=>{const fn=retry;retry=null;fn();},settle:()=>new Promise(r=>setImmediate(r)),get refreshes(){return refreshes;},get subscribed(){return !!listener;},get watchingRecents(){return !!recentListener;}};
}
test('新版首次名单为空也能订阅：后台新建→完成→已读→移出，无视图或点击',async()=>{
  const h=harness();assert.equal(h.read().ready,false);await h.settle();assert(h.subscribed);assert.equal(h.read().ready,true);
  for(const state of ['active','unread','idle']){const n=h.refreshes;h.set([task('new',state)]);assert(h.refreshes>n);assert.equal(h.read().items[0].attentionState,state);}
  h.set([]);assert.equal(h.read().items.length,0);h.c.stopPriorityStore();assert(!h.subscribed);assert(!h.watchingRecents);
});
test('新版 React useMemo 句柄可在不打开活动页时订阅优先与最近会话',async()=>{
  const h=harness([task('working','active')],[task('recent','idle')],[],[],true,true);
  h.read();await h.settle();assert(h.subscribed);assert(h.watchingRecents);
  const cards=()=>Array.from(h.read().items,i=>[i.threadEntry.conversationId,i.attentionState]);
  assert.deepEqual(cards(),[['working','active'],['recent','idle']]);
  h.set([task('working','unread')]);assert.deepEqual(cards(),[['working','unread'],['recent','idle']]);
  h.c.stopPriorityStore();assert(!h.subscribed);assert(!h.watchingRecents);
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

// 26.1209: an index of thread identities, separate task details and a signal
// graph. The notification indicators do not expose the ranked list anymore.
function graphHarness(watchRanked=false){
  const session={},ranked={kind:'readable-family'},index={},catalog={},lessComplete={},listeners=new Set();
  let rows=[],writes=0,opened=0,refreshes=0;
  function activity(){return {item:'activity'};}
  function reset(h){if(watchRanked)h.resolve(session).set(null);else h.set(session,null);h.resolve({}).set(()=>new Map());}
  function start(h,mode){if(watchRanked){h.get({});h.watch(({get})=>{get(ranked,mode);opened++;});}else{h.get(ranked,mode);opened++;}}
  function syncMode(e,t){let n=e.get(session);null!=n&&n.sidebarMode!==t&&(reset(e),null!=t&&start(e,t))}
  function another(a,b){let v=a.get(session);null!=v&&v.sidebarMode!==b&&(reset(a),null!=b&&start(a,b))}
  function readAttention(get,key){
    const s=get(index).getTask(key).summary;
    const status={working:s.threadRuntimeStatus==='active',unread:s.threadRuntimeStatus==='unread'};
    return status.working?'active':status.unread?'unread':'idle';
  }
  function readTask(get,key){const t=get(index).getTask(key);if(t?.summary.hasUnreadTurn)return {...t};return t;}
  const ids=['pinned','earlier','later','child','closed','missing'];
  const threads=ids.map(id=>({kind:'local',key:'local:'+id,summary:{conversationId:id}}));
  const tasks=new Map(threads.slice(0,-1).map(({key,summary:{conversationId:id}})=>[key,{kind:'local',key,summary:{conversationId:id,title:'会话 '+id,recencyAt:20,threadRuntimeStatus:'idle',threadSource:id==='child'?'subagent':'user',archived:id==='closed'}}]));
  const group={projectId:'project',label:'原项目',threadKeys:['local:later']};
  const modeKey=JSON.stringify({localProjectActionsEnabled:true,sidebarMode:'codex'});
  const scope={graph:{},familyBindings:new Map([lessComplete,catalog].map(cell=>[cell,new Map([[modeKey,{value:cell}]])]))};
  const get=(key,mode)=>{
    if(key===ranked){assert.equal(mode,'codex');return rows;}
    if(key===index)return {getTask:key=>tasks.get(key)};
    if(key===lessComplete)return {threads:[],allProjectGroups:[]};
    if(key===catalog)return {threads,allProjectGroups:[group],pinnedThreadKeys:['local:pinned']};
    throw Error('unexpected live read');
  };
  const handle={chain:new Map([['app',scope]]),get,set(){writes++;},resolve(){writes++;},watch(fn){
    const refresh=()=>fn({get});refresh();listeners.add(refresh);return ()=>listeners.delete(refresh);
  }};
  const mod={activity,readAttention,readTask,syncMode,nativeModuleGroups:[[activity,syncMode],[readAttention,readTask]]};
  const c=vm.createContext({Map,Set,document:{scripts:[],getElementById:()=>({}),querySelector:()=>null},currentNativeFiber:()=>({memoizedState:{memoizedState:[handle,[]]}}),
    disposed:false,initialModulePromise:null,loadInitialModule:async()=>mod,scheduleUIRefresh:()=>refreshes++,setTimeout:()=>1,clearTimeout:()=>{}});
  vm.runInContext(section('  function isSubagentConversation(','  function indexMainConversations(')+
    section('  function nativeActivityTaskItems(','  function refreshNativeActivityCatalog(')+section('  function limitNativeActivityItems(','  function selectNativePriorityItems(')+
    section('  function findNativeAttentionReader(','  function findNativeActivityHandle(')+section('  function findModernActivitySource(','  function findModernNativePrioritySource(')+
    section('  function projectModernNativeTasks(','  function disposeModernActivityBridge(')+section('  const legacyActivityBuild=', '  // END NATIVE ACTIVITY BRIDGE'),c);
  return {c,mod,another,tasks,read:()=>c.readRankedSnapshot(),set(next){rows=next;for(const fn of listeners)fn();},
    get listeners(){return listeners.size;},get refreshes(){return refreshes;},get writes(){return writes;},get opened(){return opened;}};
}
test('信号图：初始优先项为空也能订阅，恢复标题和项目，不使用置顶、归档、子代理或失效索引补位',async()=>{
  const h=graphHarness();await h.c.connectPriorityStore();assert.equal(h.listeners,2);
  const cards=()=>Array.from(h.read().items,i=>[i.threadEntry.conversationId,i.threadEntry.catalogTitle,i.projectGroup?.label,i.attentionState]);
  assert.deepEqual(cards(),[['earlier','会话 earlier',undefined,'idle'],['later','会话 later','原项目','idle']]);
  const count=h.refreshes;h.tasks.get('local:later').summary.title='新标题';h.tasks.get('local:earlier').summary.threadRuntimeStatus='unread';
  h.set([{...task('later','active'),sourceIncluded:true}]);assert(h.refreshes>count);
  assert.deepEqual(cards(),[['later','新标题','原项目','active'],['earlier','会话 earlier',undefined,'unread']]);
  assert.equal(h.opened,0);assert.equal(h.writes,0);h.c.stopPriorityStore();assert.equal(h.listeners,0);
});
test('信号图：以原生优先项顺序为准，显示 item 的状态，结束后由最近会话补位',async()=>{
  const h=graphHarness();h.set([task('later','unread'),task('earlier','active')]);await h.c.connectPriorityStore();
  const ids=()=>Array.from(h.read().items,i=>[i.threadEntry.conversationId,i.attentionState,i.nativeSection]);
  assert.deepEqual(ids(),[['later','unread','priority'],['earlier','active','priority']]);
  h.set([]);assert.deepEqual(ids(),[['earlier','idle','recent'],['later','idle','recent']]);h.c.stopPriorityStore();
});
test('信号图：无法唯一确定优先选择器时仅加载最近会话，不打开活动页或写入原生状态',async()=>{
  const h=graphHarness();h.mod.nativeModuleGroups[0].push(h.another);await h.c.connectPriorityStore();assert.equal(h.listeners,1);
  assert.deepEqual(Array.from(h.read().items,i=>i.nativeSection),['recent','recent']);assert.equal(h.opened,0);assert.equal(h.writes,0);h.c.stopPriorityStore();
});

test('Mac 26.1212 信号图：读取 watch 内的有序选择器，不执行真实活动页订阅或状态写入',async()=>{
  const h=graphHarness(true);h.set([task('later','unread'),task('earlier','active')]);await h.c.connectPriorityStore();
  assert.equal(h.listeners,2);
  assert.deepEqual(Array.from(h.read().items,i=>[i.threadEntry.conversationId,i.attentionState,i.nativeSection]),[['later','unread','priority'],['earlier','active','priority']]);
  assert.equal(h.opened,0);assert.equal(h.writes,0);h.c.stopPriorityStore();assert.equal(h.listeners,0);
});
