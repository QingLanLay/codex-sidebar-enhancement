 'use strict';
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/sidebar-toggle.js','utf8');
const section=(from,to)=>{const a=source.indexOf(from),b=source.indexOf(to,a);assert(a>=0&&b>a,from);return source.slice(a,b);};
function modelContext(extra={}){const c=vm.createContext({Map,Set,...extra});vm.runInContext(section('  // BEGIN UX MODEL','  // END UX MODEL'),c);return c;}
const model=modelContext();
const skill=(i,extra={})=>({id:'user::skill'+i,name:'skill'+i,path:'C:/Skills/'+i+'/SKILL.md',displayName:'技能'+i,description:'说明'+i,...extra});
const skills=Array.from({length:24},(_,i)=>skill(i));
test('星标取消六个上限，可以保存并显示二十四个收藏',()=>{let pins=[];for(const s of skills)pins=Array.from(model.toggleSkillPin(pins,s.id,skills));assert.equal(pins.length,24);assert.equal(model.selectFavoriteSkills(skills,pins).length,24);});
test('收藏区只显示星标项，不根据使用次数自动补位',()=>{assert.equal(model.selectFavoriteSkills(skills,[]).length,0);assert.deepEqual(Array.from(model.selectFavoriteSkills(skills,[skills[8].id,skills[2].id]),s=>s.id),[skills[8].id,skills[2].id]);assert(!source.includes('rankFrequentSkills'));assert(!source.includes('recordSkillDrag'));});
test('收藏顺序保留且去重，暂缺技能不会挤占或抹掉其他收藏',()=>{const pins=['missing',skills[0].id,skills[0].id,skills[1].id];assert.deepEqual(Array.from(model.selectFavoriteSkills(skills,pins),s=>s.id),[skills[0].id,skills[1].id]);assert.deepEqual(Array.from(model.toggleSkillPin(pins,skills[0].id,skills)),['missing',skills[1].id]);});
test('加载列表只保留已启用的用户或自行安装技能，屏蔽仓库与内置技能',()=>{const response={data:[{skills:[skill(0,{scope:'user'}),skill(1,{scope:'repo'}),skill(2,{enabled:false}),skill(3,{scope:'system'}),skill(4,{pluginId:'pdf@openai-primary-runtime'}),skill(5,{pluginId:'my-tools@team'})]}]};const before=JSON.stringify(response);assert.deepEqual(Array.from(model.normalizeGlobalSkills(response),s=>s.name),['skill0','skill5']);assert.equal(JSON.stringify(response),before);});
test('用户自建同名技能不会被误当成系统技能',()=>{assert(!model.isCodexBuiltinSkill(skill(0,{name:'openai-docs',path:'C:/mine/openai-docs/SKILL.md'})));});
test('已有星标的持久化格式沿用，升级不重置收藏',()=>{const c=modelContext({stored:()=>JSON.stringify({version:1,ids:[skills[1].id,skills[0].id]})});c.SKILL_PINS_KEY='same';vm.runInContext(section('  function readSkillPins(','  function toggleSkillPinned('),c);assert.deepEqual(Array.from(c.readSkillPins()),[skills[1].id,skills[0].id]);assert(source.includes("SKILL_PINS_KEY='diy-skill-pins-v1'"));});
function insertion({editable=true,connected=true,accept=true}={}){
  const calls=[],tokens=[],data=new Map(),s=skills[0];let draft='已有草稿';
  const composer={isConnected:connected,getAttribute:()=>String(editable),querySelectorAll:selector=>selector==='[skill-mention-name]'?tokens:tokens.map(()=>({getAttribute:()=>s.path})),focus(){calls.push('focus');},dispatchEvent(event){calls.push(event.type);assert.equal(event.type,'paste');if(accept)tokens.push(s);return true;}};
  const c=vm.createContext({disposed:false,globalSkills:[s],visibleComposer:()=>composer,notifySkill:text=>calls.push(text),setTimeout,DataTransfer:class{setData(k,v){data.set(k,v);}},ClipboardEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}},skillReferenceText:x=>'[$'+x.name+']('+x.path+')',skillReferenceHtml:x=>'<skill>'+x.name+'</skill>'});
  vm.runInContext(section('  async function insertSkillIntoComposer(','  function makeSkillAddButton('),c);
  return {c,calls,tokens,composer,s,data,get draft(){return draft;}};
}
test('加号使用原生粘贴插入 Skill，不提交请求且保留既有草稿',async()=>{const h=insertion();assert(await h.c.insertSkillIntoComposer(h.s));assert.equal(h.tokens.length,1);assert(h.data.has('text/html'));assert(h.calls.includes('paste'));assert(!h.calls.includes('click'));assert.equal(h.draft,'已有草稿');});
test('只读或不在页面的输入框不会触发粘贴',async()=>{for(const options of [{editable:false},{connected:false}]){const h=insertion(options);assert.equal(await h.c.insertSkillIntoComposer(h.s),false);assert(!h.calls.includes('paste'));}});
test('无目录项或原生未接受粘贴，不误报已添加',async()=>{const h=insertion({accept:false});assert.equal(await h.c.insertSkillIntoComposer(h.s),false);assert.equal(await h.c.insertSkillIntoComposer(skill(999)),false);assert(!h.calls.includes('已加入输入框，未发送'));});
test('加号为普通按钮，不是表单提交，鼠标点击保留编辑器选区',async()=>{let count=0;const b={dataset:{},setAttribute(){}};const c=vm.createContext({button:()=>b,L:x=>x,insertSkillIntoComposer:async()=>{count++;}});vm.runInContext(section('  function makeSkillAddButton(','  function bindSkillDrag('),c);const actual=c.makeSkillAddButton(skills[0]);let prevented=0;actual.onpointerdown({preventDefault(){prevented++;}});await actual.onclick({preventDefault(){},stopPropagation(){}});assert.equal(count,1);assert.equal(prevented,1);assert.equal(actual.disabled,false);assert(source.includes("el.type='button'"));});
test('收藏栏纵向滚动，宽面板保留收藏与管理入口，不创建原历史栏',()=>{assert(source.includes('overflow-y:auto;overscroll-behavior-y:contain'));assert(source.includes('width:min(760px,calc(100vw - 24px))'));assert(source.includes("function openSkillMenu(view='favorites')"));assert(!source.includes("historyPanel=document.createElement"));});
const task=(id,state='active',extra={})=>({kind:'task',attentionState:state,threadEntry:{kind:'local',key:'local:'+id,conversationId:id,summary:{conversationId:id,title:id,recencyAt:1000},...extra}});
function mountHarness(items){
  let native=items;
  const c=modelContext({disposed:false,performanceStats:{uiRefreshes:0},runtimeConnecting:true,nativeClient:null,selectedThreadId:()=>'',readNativeActivitySnapshot:()=>({ready:true,fromStore:true,items:native}),recentThreadAliases:new Map(),dismissedRecent:new Set(),dismissedAt:{},manuallyHiddenRunning:new Set(),allowDismissedReturn:true,saveDismissed(){},saveManualQuickHides(){},allQuickItems:[],recentItems:[],recentOrder:[],recentActiveId:'',mountRecentBarAnchor:()=>false});
  vm.runInContext(section('  function mountPanel(){','  function refreshSnapshot('),c);
  vm.runInContext(section('  function restoreDismissedQuickItems(','  function closeRecentMenu('),c);
  return {c,mount:()=>{c.mountPanel();return Array.from(c.recentItems,x=>x.id);},set:items=>{native=items;}};
}
test('快捷栏从原生取得顺序与状态，不依赖数据库快照',()=>{const h=mountHarness([task('a','unread'),task('b'),task('c','idle')]);assert.deepEqual(h.mount(),['a','b','c']);assert.equal(h.c.recentItems[1].state,'active');h.set([task('b','idle'),task('c','idle')]);assert.deepEqual(h.mount(),['b','c']);});
test('运行卡片手动隐藏跨状态保持，恢复入口能解除隐藏',()=>{const h=mountHarness([task('a'),task('b')]);h.c.manuallyHiddenRunning.add('a');for(const state of ['active','unread','idle','active']){h.set([task('a',state),task('b')]);assert.deepEqual(h.mount(),['b']);}h.c.restoreDismissedQuickItems();assert.deepEqual(h.mount(),['a','b']);});
test('运行卡片普通叉号仍不可用，旧空闲隐藏在新运行时解除',()=>{assert.equal(model.canRemoveQuickItem({id:'a',running:true}),false);const h=mountHarness([task('a')]);h.c.dismissedRecent.add('a');h.c.dismissedAt.a=Number.MAX_SAFE_INTEGER;assert.deepEqual(h.mount(),['a']);});
test('手动隐藏临时ID在正式ID到达后继续生效',()=>{const h=mountHarness([task('real','active',{key:'local:client-new-thread:draft'})]);h.c.manuallyHiddenRunning.add('client-new-thread:draft');assert.deepEqual(h.mount(),[]);assert(h.c.manuallyHiddenRunning.has('real'));});
test('已隐藏运行项不占用二十个名额',()=>{const h=mountHarness(Array.from({length:25},(_,i)=>task('t'+i)));h.c.manuallyHiddenRunning.add('t0');const cards=h.mount();assert.equal(cards.length,20);assert.equal(cards[0],'t1');});
test('导航解析主会话，不把共享sessionId的子代理当主会话',()=>{const cache=[{id:'main',sessionId:'session'},{id:'child',sessionId:'session',threadSource:'subagent',parentThreadId:'main'}];assert.equal(model.resolveMainThreadId('child',cache),'main');});
test('设置只保留四项相关操作，不包含历史、项目排序、错误重试',()=>{const settings=section('  function showSettings(','  function mountPanel(');for(const name of ['capacityRetry','rightPanel','projectSort','history'])assert(!settings.includes(name),name);assert(settings.includes('restoreDismissedQuickItems()'));assert(settings.includes('__diyUsageConfigRequest'));});

function bottomJumpContext({native=true}={}){
  let now=1000,next=0,selected='main',height=3000,top=0,owner={conversationId:'main',isThreadHistoryLoading:false},visible=true,nativeCalls=0,domCalls=0;
  const timers=new Map(),listeners=new Map(),body={},root={querySelectorAll:()=>native?[button]:[]};
  const button={classList:{contains:()=>true},disabled:false,getAttribute:()=>height-500-top<=2?'true':'false',click:()=>{nativeCalls++;top=height-500;}};
  const timeline={get scrollHeight(){return height;},get scrollTop(){return top;},clientHeight:500,closest:selector=>selector==="[data-request-input-activity-root]"?root:null,parentElement:root,contains:target=>target===timeline,
    scrollTo:({top:value})=>{domCalls++;top=Math.max(0,value-500);}};
  const surface={querySelectorAll:()=>[timeline],contains:target=>target===timeline};
  const context=vm.createContext({Date:class extends Date{static now(){return now;}},disposed:false,selectedThreadId:()=>selected,mainContentSurface:()=>surface,
    liveContentElement:()=>visible,props:()=>owner,document:{body},window:{addEventListener:(type,handler)=>listeners.set(type,handler),removeEventListener:type=>listeners.delete(type)},
    setTimeout:(callback,delay)=>{timers.set(++next,{at:now+delay,callback});return next;},clearTimeout:id=>timers.delete(id)});
  const a=source.indexOf('  // BEGIN QUICKBAR LATEST MESSAGE'),b=source.indexOf('  // END QUICKBAR LATEST MESSAGE',a);vm.runInContext(source.slice(a,b),context);
  const advance=ms=>{const end=now+ms;for(;;){const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);now=due[1].at;due[1].callback();}now=end;};
  return {context,timeline,body,timers,listeners,advance,setSelected:id=>{selected=id;},setOwner:value=>{owner=value;},grow:()=>{height+=800;},scrollUp:()=>{top=0;},setVisible:value=>{visible=value;},intent:(type,key,target=timeline)=>listeners.get(type)?.({type,key,target}),
    get nativeCalls(){return nativeCalls;},get domCalls(){return domCalls;},get top(){return top;}};
}
test('新版快捷点击使用原生置底动作，并在稳定后清理计时器和监听',()=>{
  const c=bottomJumpContext();c.context.queueRecentBottomJump('main','old');c.advance(0);
  assert.equal(c.nativeCalls,1);assert.equal(c.domCalls,0);c.advance(1400);assert.equal(c.timers.size,0);assert.equal(c.listeners.size,0);
});
test('新版路由先更新但仍挂着旧会话正文时，不得滚动错误正文或隐藏标签页',()=>{
  const c=bottomJumpContext();c.setOwner({conversationId:'old'});c.context.queueRecentBottomJump('main','old');c.advance(300);assert.equal(c.nativeCalls,0);
  c.setOwner({conversationId:'main'});c.setVisible(false);c.advance(300);assert.equal(c.nativeCalls,0);
  c.setVisible(true);c.advance(100);assert.equal(c.nativeCalls,1);
});
test('历史异步加载和恢复旧偏移后继续置底，加载完成后不再强制跟随',()=>{
  const c=bottomJumpContext();c.setOwner({conversationId:'main',isThreadHistoryLoading:true});c.context.queueRecentBottomJump('main','old');c.advance(2000);
  c.grow();c.scrollUp();c.advance(100);assert.equal(c.nativeCalls,2);assert(c.timers.size>0);
  c.setOwner({conversationId:'main',isThreadHistoryLoading:false});c.advance(1400);assert.equal(c.timers.size,0);
  c.scrollUp();c.advance(500);assert.equal(c.nativeCalls,2);
});
test('旧版没有原生置底按钮时，仅滚动目标正文，不触碰侧栏或历史面板',()=>{
  const c=bottomJumpContext({native:false});c.context.queueRecentBottomJump('main','old');c.advance(0);assert.equal(c.domCalls,1);assert.equal(c.top,2500);
});
test('用户主动翻阅正文时立即取消后续置底，输入框方向键不误取消',()=>{
  for(const type of ['wheel','touchstart','pointerdown','keydown']){
    const c=bottomJumpContext();c.context.queueRecentBottomJump('main','old');c.advance(0);
    c.intent('keydown','ArrowUp',{closest:()=>({})});assert.equal(c.listeners.size,4);
    c.intent(type,'PageUp');c.scrollUp();c.advance(2000);assert.equal(c.nativeCalls,1);assert.equal(c.listeners.size,0);assert.equal(c.timers.size,0);
  }
});
test('离开目标会话、脚本卸载和超时均停止置底，不遗留监听',()=>{
  for(const mode of ['leave','dispose','timeout']){
    const c=bottomJumpContext();c.context.queueRecentBottomJump('main','old');c.advance(0);
    if(mode==='leave')c.setSelected('other');if(mode==='dispose')c.context.disposed=true;
    if(mode==='timeout')c.setOwner({conversationId:'main',isThreadHistoryLoading:true});
    c.advance(11000);assert.equal(c.listeners.size,0);assert.equal(c.timers.size,0);
  }
  const dispose=section('  function dispose(){','  window[KEY]=');assert(dispose.includes('stopPriorityStore()'));assert(dispose.includes('cancelRecentBottomJump();recentNavigationRequest++'));assert(dispose.includes('uiObserver.disconnect()'));
});

