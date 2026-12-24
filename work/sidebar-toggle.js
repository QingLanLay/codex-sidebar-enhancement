(() => {
  'use strict';
  if(window.top!==window||/avatar-overlay|quick-chat|prewarm/.test(location.href))return;
  const KEY='__sidebarToggleProbe',VERSION='0.4.61',UI_LANGUAGE_KEY='diy-sidebar-ui-language';
  if(window[KEY]?.version===VERSION&&!window[KEY]?.disposed)return;
  window[KEY]?.dispose?.();
  const showUsageApi=!/^mac/i.test(navigator.userAgentData?.platform||navigator.platform||'');
  const settingsId=showUsageApi?'diy-usage-settings':'diy-sidebar-settings';
  for(const id of ['diy-sidebar-toggle-probe','diy-input-history','diy-input-history-panel','diy-input-history-expand','diy-recent-projects','diy-usage-settings','diy-sidebar-settings','diy-quickbar-dock','diy-global-skills'])document.getElementById(id)?.remove();
  // Release obsolete renderer snapshots, not the native data or files on disk.
  for(const key of ['__diySidebarSnapshotReady','__diySidebarProjects','__diySidebarTimes','__diySidebarRecent','__diySidebarRecentProjects','__diyInputHistoryThreadId','__diyInputHistory'])delete window[key];
  let nativeClient=null,nativeUnsubscribe=null,disposed=false,runtimeConnecting=false,uiRefreshTimer=null;
  const cleanups=[],timers=new Set(),performanceStats={uiRefreshes:0,anchorMoves:0,quickbarPaints:0,favoritePaints:0};
  const listen=(target,name,fn,options)=>{target.addEventListener(name,fn,options);cleanups.push(()=>target.removeEventListener(name,fn,options));};
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(!disposed)fn();},ms);timers.add(id);return id;}
  function stored(key,fallback=null){try{return localStorage.getItem(key)??fallback;}catch{return fallback;}}
  function save(key,value){try{localStorage.setItem(key,value);}catch{}}
  let quickBarEnabled=stored('diy-quickbar-enabled')!=='off',allowDismissedReturn=stored('diy-dismissed-recent-return-on-update')!=='off',usageHidden=showUsageApi&&stored('diy-usage-hidden')==='on';
  let uiLanguagePreference=stored(UI_LANGUAGE_KEY,'auto'),settingsFormRefresh=null;
  function detectUiLanguage(){if(['zh','en'].includes(uiLanguagePreference))return uiLanguagePreference;return (document.documentElement.lang||navigator.language||'zh-CN').toLowerCase().startsWith('zh')?'zh':'en';}
  let uiLanguage=detectUiLanguage();

  const englishText={
    "已开启": "Enabled",
    "个项目": "projects",
    "设置": "Settings",
    "侧栏增强设置": "Sidebar Enhancement Settings",
    "快捷栏 ": "Quick bar ",
    "右侧栏 ": "History panel ",
    "容量自动继续 ": "Auto-retry capacity errors ",
    "开": "On",
    "关": "Off",
    "项目按最近主动使用排序": "Sort projects by recent conversation activity",
    "输入框下方快捷会话栏": "Session quick bar below the composer",
    "移除的会话有新任务后回到快捷栏": "Restore removed sessions when a new task starts",
    "界面语言": "Interface language",
    "跟随 Codex": "Follow Codex",
    "简体中文": "Chinese (Simplified)",
    "额度接口地址": "Usage API URL",
    "额度密钥": "Usage API key",
    "额度密钥已保存，留空保持不变": "Usage key saved; leave blank to keep it",
    "输入额度密钥": "Enter usage API key",
    "开关即时保存；额度地址和密钥仅保存在本机。": "Toggles save immediately. The usage URL and key are stored locally only.",
    "保存额度设置": "Save usage settings",
    "手动隐藏运行项目": "Manually hide running session",
    "恢复已移除或隐藏的会话": "Restore removed or hidden sessions",
    "关闭": "Close",
    "已恢复手动移除和隐藏的会话。": "Manually removed and hidden sessions have been restored.",
    "请输入有效的 HTTP 或 HTTPS 地址。": "Enter a valid HTTP or HTTPS URL.",
    "请输入密钥。": "Enter the API key.",
    "正在保存并刷新…": "Saving and refreshing…",
    "快捷会话": "Session quick bar",
    " · 正在运行": " · Running",
    " · 已完成 · 已查看": " · Completed · Viewed",
    " · 已完成 · 未查看": " · Completed · Not viewed",
    " · 当前活动会话": " · Current active session",
    "等待处理": "Needs attention",
    "正在运行": "Running",
    "关闭前运行中 · 等待状态同步": "Previously running · Waiting for status sync",
    "已用 ": "Used ",
    "点击显示额度": "Click to show usage",
    "点击隐藏额度": "Click to hide usage",
    " 剩余 ": " Remaining ",
    "额度 ": "Quota ",
    "账号共享剩余额度（非现金余额）": "Shared account usage remaining (not a cash balance)",
    "当前额度：": "Current quota: ",
    "剩余：": "Remaining: ",
    "重置：": "Resets: ",
    "点击切换下一项": "Click to switch to the next quota",
    "刷新失败，当前为上次数据": "Refresh failed; showing the last available data",
    "每 30 秒刷新": "Refreshes every 30 seconds",
    "额度已隐藏 · 点击显示": "Usage hidden · Click to show",
    "额度隐藏 · 点击显示": "Usage hidden · Click to show",
    "点击显示额度；按住 Shift 点击可切换额度项": "Click to show usage; Shift-click to switch quota",
    "额度未配置": "Usage not configured",
    "额度接口尚未配置": "Usage API is not configured",
    "额度暂不可用": "Usage temporarily unavailable",
    "额度显示中，点击隐藏": "Usage visible · Click to hide",
    "点击隐藏额度；按住 Shift 点击切换额度项": "Click to hide usage; Shift-click to switch quota",
    "当前会话 · ": "Current conversation · ",
    "单击定位当前会话中的这条提问；拖到输入框可引用提问和 Codex 回复": "Click to jump to this question; drag to the composer to quote the question and Codex reply",
    "当前": "Current",
    "你": "You",
    "暂无可预览的用户输入": "No user input preview available",
    "等待回复…": "Waiting for reply…",
    "拖拽调整右侧会话栏宽度": "Drag to resize the history panel",
    "新建项目会话": "New project conversation",
    "从快捷栏移除": "Remove from quick bar",
    "无法打开该项目的新会话，请从原生项目栏创建。": "Could not open a new conversation for this project. Create it from the native project list.",
    "请先在左侧加载该会话，再使用原版右键菜单": "Load this conversation in the sidebar first, then use the native context menu.",
    "请先展开项目所在分区": "Expand the project section first.",
    "当前客户端导航接口不可用，请从原生侧栏打开会话。": "The client navigation API is unavailable. Open the conversation from the native sidebar.",
    "已关闭 · 原生显示已恢复": "Disabled · Native layout restored",
    "输出内容": "Output content",
    "打开会话": "Open conversation",
    "空闲": "Idle",
    "状态未读取": "Status unavailable",
    "运行失败": "Failed",
    "运行已中断": "Interrupted",
    "更多": "More",
    "更多会话": "More conversations",
    "搜索会话或项目": "Search conversations or projects",
    "再显示 50 条": "Show 50 more",
    "没有匹配的会话": "No matching conversations",
    "按主动使用排序；后台运行不会改变顺序": "Sorted by active use; background work does not reorder projects",
    "打开最近使用的会话": "Open the last-used conversation",
    "展开项目会话": "Expand project conversations",
    "收起项目会话": "Collapse project conversations",
    "暂无会话；点击项目名称新建": "No conversations; click the project name to create one"
  };
  const L=text=>uiLanguage==='en'?(englishText[text]||text):text;

  Object.assign(englishText,{'每 60 秒刷新':'Refreshes every 60 seconds','没有匹配的 Skill':'No matching skills','收藏 Skill':'Favorite Skills','隐藏':'Hide','显示':'Show','隐藏收藏 Skill':'Hide favorite Skills','显示收藏 Skill':'Show favorite Skills','管理收藏':'Manage favorites','已收藏':'Favorites','全部 Skill':'All Skills','收藏数量不限':'Unlimited favorites','还没有收藏，点击“管理收藏”添加':'No favorites yet. Use Manage favorites to add some.','添加到当前会话':'Add to current chat','已加入输入框，未发送':'Added to the composer, not sent','请选择一个可输入的会话':'Open an editable chat first','搜索 Skill 名称或说明':'Search skill names or descriptions','取消收藏':'Remove favorite','收藏':'Favorite','只保留快捷栏、额度、Skill 和后台恢复':'Quick bar, quota, skills and background recovery only','快捷会话、Skill 收藏和后台恢复':'Quick chats, favorite skills and background recovery'});

  // BEGIN UX MODEL

  function hasPendingComposerRequest(requests){
    return Array.isArray(requests)&&requests.some(request=>request&&request.completed!==true&&
      !['completed','resolved','answered','approved','denied','rejected','cancelled','canceled','dismissed'].includes(request.status)&&
      (['item/tool/requestUserInput','item/tool/requestOptionPicker','item/commandExecution/requestApproval',
        'item/fileChange/requestApproval','item/permissions/requestApproval','mcpServer/elicitation/request'].includes(request.method)||
        request.method==='item/tool/call'&&['request_option_picker','request_onboarding_input'].includes(request.params?.tool)));
  }
  function isSubagentConversation(chat){
    return chat?.threadSource==='subagent'||chat?.thread_source==='subagent'||!!chat?.source?.subAgent||!!chat?.source?.subagent;
  }
  function indexMainConversations(conversations){
    const mains=conversations.filter(chat=>chat?.id&&!isSubagentConversation(chat)),cache=new Map(mains.map(chat=>[chat.id,chat]));
    // A subagent may share its parent's sessionId; it must never replace that parent.
    for(const chat of mains)if(typeof chat.sessionId==='string'&&chat.sessionId&&!cache.has(chat.sessionId))cache.set(chat.sessionId,chat);
    return cache;
  }
  function resolveMainThreadId(id,conversations){
    const byId=new Map(conversations.filter(chat=>chat?.id).map(chat=>[chat.id,chat])),mains=indexMainConversations(conversations),seen=new Set();
    let key=id;
    while(key&&!seen.has(key)){
      seen.add(key);const chat=byId.get(key)||mains.get(key);if(!chat)return key;
      if(!isSubagentConversation(chat))return chat.id;
      const root=mains.get(chat.sessionId);if(root)return root.id;
      const spawn=chat.source?.subAgent?.thread_spawn||chat.source?.subagent?.thread_spawn;
      const parent=chat.parentThreadId||spawn?.parent_thread_id;
      key=parent&&byId.has(parent)?parent:chat.sessionId&&chat.sessionId!==chat.id?chat.sessionId:parent;
    }
    return null;
  }
  function sidebarRowThreadId(id,href,conversations){
    // Native rows can retain a client-new-thread ID after the cache switches to the formal ID.
    let key=id;const match=typeof href==='string'&&href.match(/^\/local\/([^/?#]+)/);
    if(match)try{key=decodeURIComponent(match[1]);}catch{}
    const mainId=resolveMainThreadId(key,conversations)||key;
    return indexMainConversations(conversations).get(mainId)?.sessionId||mainId;
  }
  function isCodexBuiltinSkill(skill){
    if(skill?.scope==='system')return true;
    const pluginId=String(skill?.pluginId||'').toLowerCase(),skillPath=String(skill?.path||'').replace(/\\/g,'/').toLowerCase();
    return /@openai-(?:bundled|primary-runtime)$/.test(pluginId)||/(?:^|\/)skills\/\.system(?:\/|$)/.test(skillPath)||/(?:^|\/)plugins\/cache\/openai-(?:bundled|primary-runtime)(?:\/|$)/.test(skillPath);
  }
  function normalizeGlobalSkills(response){
    const catalog=new Map();
    for(const entry of Array.isArray(response?.data)?response.data:[]){
      for(const skill of Array.isArray(entry?.skills)?entry.skills:[]){
        if(!skill||isCodexBuiltinSkill(skill)||skill.enabled===false||skill.scope==='repo'||typeof skill.name!=='string'||!skill.name.trim()||typeof skill.path!=='string'||!skill.path.trim())continue;
        const name=skill.name.trim(),scope=skill.scope||'user',pluginId=skill.pluginId||'',id=(pluginId||scope)+'::'+name,info=skill.interface||{};
        if(catalog.has(id))continue;
        catalog.set(id,{id,name,path:skill.path,scope,pluginId,displayName:info.displayName||name,description:info.shortDescription||skill.shortDescription||skill.short_description||skill.description||'',iconSmall:info.iconSmall||'',brandColor:info.brandColor||''});
      }
    }
    return [...catalog.values()].sort((a,b)=>a.displayName.localeCompare(b.displayName,'zh-CN')||a.id.localeCompare(b.id));
  }

  function normalizeSkillPins(value){return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&id.trim()))]:[];}
  function selectFavoriteSkills(skills,pins){const byId=new Map(skills.map(skill=>[skill.id,skill]));return normalizeSkillPins(pins).flatMap(id=>byId.has(id)?[byId.get(id)]:[]);}
  function toggleSkillPin(pins,id,skills){const next=normalizeSkillPins(pins);return next.includes(id)?next.filter(key=>key!==id):skills.some(skill=>skill.id===id)?[...next,id]:next;}

  // BEGIN NATIVE ACTIVITY MODEL
  function nativeActivityTime(value){const time=Number(value)||0;return time>0&&time<1e12?time*1000:time;}
  function projectNativeActivity(items,metadata,activeId,knownAliases=new Map()){
    const details=new Map((metadata||[]).map(item=>[item.id,item])),aliases=new Map(knownAliases),seen=new Set(),cards=[];
    for(const item of items||[]){const entry=item?.threadEntry;if(entry?.kind==='local'&&entry.conversationId)aliases.set(entry.key?.replace(/^local:/,''),entry.conversationId);}
    for(const item of items||[]){
      const entry=item?.threadEntry;if(item?.kind!=='task'||entry?.kind!=='local'||isSubagentConversation(entry.summary))continue;
      const nativeId=entry.key?.replace(/^local:/,''),id=entry.conversationId||entry.summary?.conversationId||aliases.get(nativeId)||nativeId;
      if(!id||seen.has(id))continue;seen.add(id);
      const summary=entry.summary||{},detail=details.get(id)||{},attention=item.attentionState||'idle',running=attention==='active',unread=attention==='unread',unknown=attention==='unknown',needsAttention=!unknown&&!['active','unread','idle'].includes(attention);
      const failed=!running&&summary.threadRuntimeStatus?.type==='error',state=running?'active':failed?'error':unknown?'unknown':needsAttention?'needsAttention':unread?'unread':'idle';
      cards.push({...detail,id,nativeId,nativeKey:entry.key,nativeAttention:attention,nativeSection:item.nativeSection||'recent',
        title:entry.catalogTitle||summary.title||detail.title||'新建会话',project:item.projectGroup?.label||detail.project||'未分类',projectId:item.projectGroup?.projectId||detail.projectId||null,
        state,running,needsAttention,failed,unknown,restoring:false,completed:!running&&!failed&&!unknown,viewed:!unread&&!needsAttention&&!unknown,active:id===activeId||nativeId===activeId,
        taskUsedAt:nativeActivityTime(summary.recencyAt),lastUsed:nativeActivityTime(summary.recencyAt||summary.updatedAt),nativeActivityAt:nativeActivityTime(summary.recencyAt)});
    }
    return cards;
  }
  function nativeActivityCatalogEntry(item){
    const entry=item?.threadEntry;if(item?.kind!=='task'||entry?.kind!=='local'||isSubagentConversation(entry.summary))return null;
    const summary=entry.summary||{};
    // Cache identities/display metadata only, never runtime, unread or completion state.
    return {kind:'task',nativeSection:'recent',threadEntry:{kind:'local',key:entry.key,conversationId:entry.conversationId||summary.conversationId||null,catalogTitle:entry.catalogTitle||summary.title||'',
      summary:{conversationId:entry.conversationId||summary.conversationId||null,recencyAt:summary.recencyAt||0,updatedAt:summary.updatedAt||0,createdAt:summary.createdAt||0,threadSource:summary.threadSource||'user',parentThreadId:summary.parentThreadId||null}},
      projectGroup:item.projectGroup?{projectId:item.projectGroup.projectId,label:item.projectGroup.label}:null};
  }
  function nativeActivityTaskItems(records){
    // The activity view renders record.item. The outer attentionState is a different
    // lifecycle signal and may remain active after item.attentionState becomes idle/unread.
    return (records||[]).flatMap(record=>record?.item?.kind==='task'&&typeof record.item.attentionState==='string'?[record.item]:[]);
  }
  function refreshNativeActivityCatalog(catalog,records){
    const liveById=new Map();
    for(const item of nativeActivityTaskItems(records)){
      const entry=item.threadEntry;if(entry?.kind!=='local')continue;
      for(const id of [entry.key,entry.conversationId,entry.summary?.conversationId])if(id)liveById.set(id,item);
    }
    return (catalog||[]).flatMap(item=>{
      const entry=item.threadEntry,live=liveById.get(entry.conversationId)||liveById.get(entry.key)||liveById.get(entry.summary?.conversationId);
      if(!live){const metadata=nativeActivityCatalogEntry(item);return metadata?[{...metadata,nativeSection:item.nativeSection,attentionState:'unknown'}]:[];}
      if(live.threadEntry.summary?.archived===true)return [];
      return [{...item,...live,nativeSection:item.nativeSection||live.nativeSection,threadEntry:{...entry,...live.threadEntry,
        catalogTitle:live.threadEntry.catalogTitle||live.threadEntry.summary?.title||entry.catalogTitle},projectGroup:live.projectGroup||item.projectGroup}];
    });
  }
  function canRemoveQuickItem(item){return !!item?.id&&!item.running;}
  function nativeActivityOrderGroup(card){
    return card.running?0:card.nativeAttention==='unread'?1:card.completed&&card.viewed?2:3;
  }
  function orderNativeActivityCards(cards){return cards.slice();}
  function limitNativeActivityCards(cards,limit=20){return cards.slice(0,limit);}
  function limitNativeActivityItems(items,limit=20){
    const seen=new Set();return items.filter(item=>{const entry=item.threadEntry,key=entry?.conversationId||entry?.key;if(!key||seen.has(key))return false;seen.add(key);return true;}).slice(0,limit);
  }
  function selectNativePriorityItems(records,keys,limit=20){
    const byKey=new Map();for(const item of nativeActivityTaskItems(records)){
      const entry=item.threadEntry;if(entry?.kind!=='local')continue;
      for(const key of [entry.key,entry.conversationId&&'local:'+entry.conversationId,entry.summary?.conversationId&&'local:'+entry.summary.conversationId])if(key)byKey.set(key,item);
    }
    return limitNativeActivityItems(keys.map(key=>byKey.get(key)).filter(Boolean),limit);
  }
  // END NATIVE ACTIVITY MODEL

  // END UX MODEL

  const props=(element,predicate)=>{
    let fiber=element?.[Object.keys(element).find(key=>key.startsWith('__reactFiber'))];
    for(let i=0;fiber&&i<45;fiber=fiber.return,i++)if(predicate(fiber.memoizedProps||{}))return fiber.memoizedProps;
    return null;
  };
  const pluginSelector='#diy-quickbar-dock,#diy-usage-settings,#diy-sidebar-settings,#diy-global-skills,#diy-quick-actions';
  function pluginMutation(record){
    const own=node=>!!(node?.nodeType===1?node:node?.parentElement)?.closest?.(pluginSelector);
    return own(record.target)||(record.type==='childList'&&record.addedNodes.length+record.removedNodes.length>0&&[...record.addedNodes,...record.removedNodes].every(own));
  }
  function button(text,title=text){const el=document.createElement('button');el.type='button';el.textContent=text;el.title=title;return el;}
  const compactCSS=document.createElement('style');compactCSS.id='diy-sidebar-compact-css';
  compactCSS.textContent=`
    #diy-quickbar-dock{position:relative;display:flex;align-items:flex-start;gap:5px;width:100%;min-width:0;margin-top:5px;color:inherit;font:12px system-ui;}
    #diy-quickbar-dock button,#diy-global-skills button,#diy-usage-settings button,#diy-sidebar-settings button{color:inherit;cursor:pointer;font:inherit;}
    #diy-quickbar-dock [hidden],#diy-global-skills [hidden]{display:none!important;}
    #diy-quickbar-dock[data-diy-request-collapsed],#diy-quickbar-dock[data-diy-settings-collapsed]{display:none!important;}
    #diy-recent-conversations{position:relative;flex:1 1 0;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;overscroll-behavior-x:contain;padding-bottom:3px;}
    .diy-toolbar-button{flex:0 0 auto;height:51px;border:1px solid #7775;border-radius:6px;background:transparent;padding:5px 8px;}
    #diy-usage-box{position:absolute;left:-156px;top:0;width:150px;height:51px;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;padding:5px 7px;border:1px solid var(--diy-usage-color,#64748b);border-radius:6px;font:11px/1.45 system-ui;cursor:pointer;overflow:hidden;}
    #diy-skill-favorites{position:absolute;left:-156px;bottom:calc(100% + 9px);width:150px;height:var(--diy-favorites-height,230px);box-sizing:border-box;display:flex;flex-direction:column;gap:6px;min-height:0;padding:6px;border:1px solid #7775;border-radius:8px;background:var(--color-background,#202123);}
    .diy-favorites-heading{display:flex;align-items:center;justify-content:space-between;gap:3px;font-size:11px;flex-shrink:0;}
    .diy-favorites-heading strong{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .diy-favorites-heading button{flex-shrink:0;white-space:nowrap;border:0;background:transparent;padding:2px;font-size:11px;opacity:.75;}
    #diy-skill-favorites-list{display:flex;flex-direction:column;gap:5px;flex:1;min-height:0;overflow-y:auto;overscroll-behavior-y:contain;scrollbar-width:thin;}
    .diy-favorite-row{display:flex;align-items:center;gap:4px;min-height:40px;flex-shrink:0;padding:4px;border:1px solid #7775;border-radius:5px;box-sizing:border-box;}
    .diy-favorite-name{min-width:0;flex:1;font-size:11px;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;}
    .diy-skill-add{flex:0 0 26px;min-width:26px;min-height:28px;border:1px solid #7775;border-radius:5px;background:transparent;font-size:18px!important;}
    .diy-skill-add:hover{background:#60a5fa26;border-color:#60a5fa;}
    #diy-quickbar-dock[data-diy-inline-tools]{display:grid;grid-template-columns:150px minmax(0,1fr) auto auto;}
    #diy-quickbar-dock[data-diy-inline-tools] #diy-skill-favorites{position:relative;left:auto;bottom:auto;grid-column:1/-1;width:100%;height:150px;}
    #diy-quickbar-dock[data-diy-inline-tools] #diy-usage-box{position:relative;left:auto;top:auto;grid-column:1;}
    #diy-quickbar-dock #diy-skill-favorites[data-diy-collapsed="true"]{height:auto;}
    #diy-quickbar-dock[data-diy-no-usage] #diy-skill-favorites{bottom:calc(100% - 51px);height:calc(var(--diy-favorites-height,230px) + 60px);}
    #diy-quickbar-dock[data-diy-no-usage] #diy-skill-favorites[data-diy-collapsed="true"]{top:0;bottom:auto;height:auto;min-height:51px;justify-content:center;}
    #diy-quickbar-dock[data-diy-no-usage][data-diy-inline-tools]{grid-template-columns:minmax(0,1fr) auto auto;}
    #diy-quickbar-dock[data-diy-no-usage][data-diy-inline-tools] #diy-skill-favorites{top:auto;bottom:auto;height:150px;}
    #diy-quickbar-dock[data-diy-no-usage][data-diy-inline-tools] #diy-skill-favorites[data-diy-collapsed="true"]{height:auto;min-height:0;}
    .diy-runtime-indicator{display:inline-block;width:7px;height:7px;border-radius:50%;background:#60a5fa;box-shadow:0 0 0 2px #60a5fa2e;flex:0 0 auto;margin-left:auto;}
    #diy-global-skills{position:fixed;z-index:2147483646;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;width:min(760px,calc(100vw - 24px));height:min(720px,calc(100vh - 40px));max-height:calc(100vh - 40px);padding:16px;border:1px solid #7778;border-radius:12px;background:var(--color-background,#202123);color:inherit;box-shadow:0 12px 36px #0005;font:12px system-ui;}
    #diy-global-skills input{min-width:0;padding:9px;border:1px solid #7775;border-radius:6px;color:inherit;background:transparent;}
    .diy-skill-catalog{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;align-content:start;}
    .diy-skill-card{display:flex;flex-direction:column;gap:8px;min-width:0;border:1px solid #7775;border-radius:8px;padding:10px;}
    .diy-skill-card[data-diy-skill-pinned="true"]{border-color:#fbbf2480;}
    .diy-skill-card header{display:flex;align-items:center;gap:5px;}.diy-skill-card strong{flex:1;min-width:0;overflow-wrap:anywhere;}
    .diy-skill-card p{margin:0;opacity:.7;line-height:1.5;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;}
    .diy-skill-pin{border:0;background:transparent;font-size:19px!important;color:#fbbf24!important;padding:2px;}
    [data-codex-composer][data-diy-skill-drop="true"]{outline:2px solid #a78bfa!important;outline-offset:2px;}
    #diy-skill-notice{position:fixed;bottom:70px;right:16px;z-index:2147483647;max-width:360px;padding:8px 12px;border:1px solid #7778;border-radius:7px;background:var(--color-background,#202123);color:inherit;font:12px system-ui;pointer-events:none;}
  `;
  document.head.append(compactCSS);
  const recentDock=document.createElement('div');recentDock.id='diy-quickbar-dock';recentDock.toggleAttribute('data-diy-no-usage',!showUsageApi);
  const recentBar=document.createElement('div');recentBar.id='diy-recent-conversations';recentBar.setAttribute('aria-label',L('快捷会话'));
  const recentTrack=document.createElement('div');recentTrack.style.cssText='position:relative;height:51px';recentBar.append(recentTrack);
  const skillsButton=button('Skill',L('全局 Skill'));skillsButton.id='diy-quickbar-skills-button';skillsButton.className='diy-toolbar-button';skillsButton.setAttribute('aria-haspopup','dialog');skillsButton.setAttribute('aria-expanded','false');skillsButton.onclick=()=>skillMenuState?closeRecentMenu():openSkillMenu();
  const settingsButton=button('⚙',L('侧栏增强设置'));settingsButton.id='diy-sidebar-toggle-probe';settingsButton.className='diy-toolbar-button';settingsButton.setAttribute('aria-label',L('侧栏增强设置'));settingsButton.onclick=showSettings;
  const usageBox=showUsageApi?document.createElement('div'):null;if(usageBox)usageBox.id='diy-usage-box';
  const favoriteRail=document.createElement('aside');favoriteRail.id='diy-skill-favorites';favoriteRail.setAttribute('aria-label',L('收藏 Skill'));
  const favoriteHeading=document.createElement('div');favoriteHeading.className='diy-favorites-heading';const favoriteTitle=document.createElement('strong');favoriteTitle.textContent=L('收藏 Skill');
  const manageFavorites=button('☆',L('管理收藏'));manageFavorites.setAttribute('aria-label',L('管理收藏'));manageFavorites.onclick=()=>openSkillMenu('all');
  const favoriteToggle=button(L('隐藏'),L('隐藏收藏 Skill'));favoriteToggle.id='diy-skill-favorites-toggle';favoriteToggle.setAttribute('aria-controls','diy-skill-favorites-list');favoriteToggle.onclick=()=>setSkillFavoritesHidden(!skillFavoritesHidden);favoriteHeading.append(favoriteTitle,manageFavorites,favoriteToggle);
  const favoriteList=document.createElement('div');favoriteList.id='diy-skill-favorites-list';favoriteList.tabIndex=0;favoriteRail.append(favoriteHeading,favoriteList);
  recentDock.append(favoriteRail);if(usageBox)recentDock.append(usageBox);recentDock.append(recentBar,skillsButton,settingsButton);
  const skillNotice=document.createElement('div');skillNotice.id='diy-skill-notice';skillNotice.setAttribute('role','status');skillNotice.hidden=true;document.body.append(skillNotice);
  let noticeTimer=null;
  function notifySkill(text){skillNotice.textContent=L(text);skillNotice.hidden=false;if(noticeTimer)clearTimeout(noticeTimer);noticeTimer=later(()=>skillNotice.hidden=true,2500);}
  const RECENT_WIDTH=150,RECENT_GAP=5,RECENT_STRIDE=155;
  let recentItems=[],recentRange='',recentActiveId='',recentOrder=[],allQuickItems=[],recentMenu=null,skillMenuState=null,lastRevealedSelection='';
  const recentThreadAliases=new Map();
  const normalizedTitle=value=>String(value||'').replace(/\s+/g,' ').trim().toLocaleLowerCase();
  function nativeThreadKey(item){return recentThreadAliases.get(item.id)?.clientThreadId||item.id;}

  function updateRecentButton(button,item,index){
    button.dataset.recentThreadId=item.id;button.dataset.quickGroup=item.running?'running':item.completed&&!item.viewed?'unread':item.failed?'error':item.unknown?'unknown':'viewed';button.dataset.runtimeState=item.state||'unknown';
    const nextTitle=item.project+' · '+item.title+' · '+stateLabel(item)+(item.active?L(' · 当前活动会话'):'');if(button.title!==nextTitle)button.title=nextTitle;
    button.style.left=(index*RECENT_STRIDE)+'px';
    button.style.borderColor=item.running?'color-mix(in srgb,#3b82f6 65%,transparent)':item.completed&&!item.viewed?'color-mix(in srgb,#f59e0b 75%,transparent)':item.failed?'color-mix(in srgb,#ef4444 75%,transparent)':item.unknown?'color-mix(in srgb,#94a3b8 40%,transparent)':'color-mix(in srgb,#22c55e 45%,transparent)';
    if(item.completed)button.dataset.completionViewed=String(item.viewed);else delete button.dataset.completionViewed;
    if(item.active){
      // Selection is independent of runtime/completion state; keep the state hue.
      const tint=item.running?'96,165,250':item.completed&&!item.viewed?'251,191,36':item.failed?'248,113,113':item.unknown?'148,163,184':'74,222,128';
      const glow=item.running?'59,130,246':item.completed&&!item.viewed?'245,158,11':item.failed?'239,68,68':item.unknown?'100,116,139':'34,197,94';
      const edge=item.running?'147,197,253':item.completed&&!item.viewed?'252,211,77':item.failed?'252,165,165':item.unknown?'203,213,225':'134,239,172';
      button.dataset.activeSession='true';button.setAttribute('aria-current','true');
      button.style.background='linear-gradient(145deg,rgba(255,255,255,.27),rgba('+tint+',.18) 52%,rgba('+glow+',.12))';
      button.style.backdropFilter='blur(8px) saturate(155%)';button.style.webkitBackdropFilter='blur(8px) saturate(155%)';
      button.style.borderColor='rgba('+edge+',.88)';
      button.style.boxShadow='inset 0 1px 0 rgba(255,255,255,.52),inset 0 0 0 1px rgba(255,255,255,.09),0 0 9px rgba('+glow+',.16)';
    }else{delete button.dataset.activeSession;button.removeAttribute('aria-current');button.style.background='transparent';button.style.backdropFilter='';button.style.webkitBackdropFilter='';button.style.boxShadow='';}
    const project=button.querySelector('[data-recent-project]'),title=button.querySelector('[data-recent-title]'),top=project?.parentElement;
    if(project){project.style.flex='1';project.style.minWidth='0';}if(top)top.style.paddingRight='15px';
    if(project&&project.textContent!==item.project)project.textContent=item.project;if(title&&title.textContent!==item.title)title.textContent=item.title;
    let indicator=top?.querySelector('.diy-runtime-indicator');
    if(item.running&&!indicator){indicator=document.createElement('span');indicator.className='diy-runtime-indicator';indicator.setAttribute('role','status');top.append(indicator);}
    if(item.running&&indicator)indicator.setAttribute('aria-label',stateLabel(item));else if(!item.running)indicator?.remove();
    let mark=top?.querySelector('.diy-status-mark');if((item.failed||item.unknown)&&!mark){mark=document.createElement('span');mark.className='diy-status-mark';mark.style.cssText='flex:0 0 auto;font:700 10px system-ui;';top?.append(mark);}if(mark){if(item.failed||item.unknown){mark.textContent=item.failed?'!':'?';mark.style.color=item.failed?'#f87171':'#94a3b8';mark.title=stateLabel(item);mark.setAttribute('aria-label',mark.title);}else mark.remove();}
  }
  function makeRecentButton(item,index){
    const button=document.createElement('button');button.type='button';
    button.style.cssText='position:absolute;left:0;top:0;box-sizing:border-box;width:'+RECENT_WIDTH+'px;height:51px;min-width:0;text-align:left;padding:5px 7px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:6px;background:transparent;color:inherit;cursor:pointer;';
    const project=document.createElement('div');project.dataset.recentProject='';project.style.cssText='font:10px system-ui;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    const title=document.createElement('div');title.dataset.recentTitle='';title.style.cssText='font:12px system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    const top=document.createElement('div');top.style.cssText='display:flex;align-items:center;gap:4px;min-width:0;';top.append(project);button.append(top,title);
    button.onclick=()=>{const current=recentItems.find(entry=>entry.id===button.dataset.recentThreadId);if(current)openRecent(current);};
    button.oncontextmenu=event=>{const current=recentItems.find(entry=>entry.id===button.dataset.recentThreadId);if(current)showRecentMenu(event,current);};
    updateRecentButton(button,item,index);return button;
  }

  function currentQuickItem(item){return allQuickItems.find(entry=>entry.id===item.id||entry.nativeId===item.id)||item;}
  function liveQuickItem(item,current){
    const ids=new Set([item.id,item.nativeId,current.id,current.nativeId,recentThreadAliases.get(current.id)?.clientThreadId].filter(Boolean));
    return projectNativeActivity(readNativeActivitySnapshot().items,[],null).find(entry=>ids.has(entry.id)||ids.has(entry.nativeId));
  }
  function removeQuickItem(item){
    if(disposed||!canRemoveQuickItem(item))return false;
    const current=currentQuickItem(item);
    if(!canRemoveQuickItem(current))return false;
    // An old × or a menu open when a task starts must not remove a running card.
    let live;
    try{live=liveQuickItem(item,current);}catch{return false;}
    if(live&&!canRemoveQuickItem(live)){mountPanel();return false;}
    const id=live?.id||current.id;dismissedRecent.add(id);dismissedAt[id]=Math.max(Date.now(),live?.nativeActivityAt||0);saveDismissed();closeRecentMenu();mountPanel();return true;
  }
  function hideRunningQuickItem(item){
    // The explicit action hides only the shortcut, even if the run finishes while
    // its menu is open. It does not call any native task or conversation action.
    if(disposed||!item?.id||!item.running)return false;
    const current=currentQuickItem(item);
    let live;try{live=liveQuickItem(item,current);}catch{}
    manuallyHiddenRunning.add(live?.id||current.id);saveManualQuickHides();closeRecentMenu();mountPanel();return true;
  }
  function quickbarVisibilityAction(item){
    const current=currentQuickItem(item);
    return current.running
      ?{id:'diy-hide-running-quick-conversation',label:L('手动隐藏运行项目'),enabled:!!current.id,select:()=>hideRunningQuickItem(current)}
      :{id:'diy-remove-quick-conversation',label:L('从快捷栏移除'),enabled:canRemoveQuickItem(current),select:()=>removeQuickItem(current)};
  }
  function makeQuickRemoveButton(item){
    if(!canRemoveQuickItem(item))return null;
    const button=document.createElement('button');button.type='button';button.dataset.diyQuickRemoveId=item.id;button.textContent='×';button.style.cssText='position:absolute;top:1px;z-index:2;box-sizing:border-box;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;opacity:.45;cursor:pointer;font:15px system-ui;line-height:20px;';button.onmouseenter=()=>button.style.opacity='1';button.onmouseleave=()=>button.style.opacity='.45';button.onclick=event=>{event.preventDefault();event.stopPropagation();const current=allQuickItems.find(entry=>entry.id===button.dataset.diyQuickRemoveId);if(current)removeQuickItem(current);};return button;
  }
  function renderRecentWindow(){
    const signature=JSON.stringify([uiLanguage,recentItems.map(item=>[item.id,item.project,item.title,item.state,item.running,item.completed,item.viewed,item.failed,item.unknown,item.active,item.restoring,item.needsAttention])]);
    if(signature===recentRange)return;
    recentRange=signature;performanceStats.quickbarPaints++;
    recentTrack.dataset.itemCount=String(recentItems.length);recentTrack.style.width=Math.max(0,recentItems.length*RECENT_STRIDE-RECENT_GAP)+'px';
    const cards=new Map([...recentTrack.querySelectorAll(':scope > [data-recent-thread-id]')].map(button=>[button.dataset.recentThreadId,button])),removes=new Map([...recentTrack.querySelectorAll(':scope > [data-diy-quick-remove-id]')].map(button=>[button.dataset.diyQuickRemoveId,button])),keep=new Set(recentItems.map(item=>item.id));
    for(const [id,button]of cards)if(!keep.has(id))button.remove();for(const [id,button]of removes)if(!keep.has(id))button.remove();
    recentItems.forEach((item,index)=>{let button=cards.get(item.id);if(!button){button=makeRecentButton(item,index);recentTrack.append(button);}else updateRecentButton(button,item,index);button.style.transition='none';if(recentTrack.children[index]!==button)recentTrack.insertBefore(button,recentTrack.children[index]||null);});
    recentItems.forEach((item,index)=>{const previous=removes.get(item.id);if(!canRemoveQuickItem(item)){previous?.remove();return;}const remove=previous||makeQuickRemoveButton(item);if(!remove)return;remove.style.left=(index*RECENT_STRIDE+RECENT_WIDTH-21)+'px';remove.title=L('从快捷栏移除')+' · '+item.title;remove.setAttribute('aria-label',remove.title);if(remove.parentElement!==recentTrack)recentTrack.append(remove);});
  }
  function onRecentBarWheel(event){
    if(recentBar.scrollWidth<=recentBar.clientWidth||!event.deltaY)return;
    event.preventDefault();recentBar.scrollLeft+=event.deltaY;
  }
  listen(recentBar,'wheel',onRecentBarWheel,{passive:false});

  function selectWeeklyQuotas(quotas){
    const items=Array.isArray(quotas)?quotas:[],label=q=>String(q?.label||'').trim().toLowerCase().replace(/[\s_-]+/g,'');
    const unnamed=items.filter(q=>/^(week|weekly)$/.test(label(q)));
    return [1,2].map(number=>{
      const quota=items.find(q=>new RegExp('^(week|weekly)'+number+'$').test(label(q)))||unnamed[number-1];
      const value=quota?.remainingPercent,remaining=Number(value);
      return {label:'week'+number,quota:value!==null&&value!==undefined&&value!==''&&Number.isFinite(remaining)&&remaining>=0&&remaining<=100?quota:null};
    });
  }
  function showUsageQuota(){
    const data=window.__diyUsage,entries=selectWeeklyQuotas(data?.quotas),valid=entries.filter(entry=>entry.quota);
    if(!valid.length)return false;
    const remaining=Math.min(...valid.map(entry=>Number(entry.quota.remainingPercent))),color=remaining<=10?'#ef4444':remaining<=40?'#f59e0b':'#22c55e';
    usageBox.style.setProperty('--diy-usage-color',color);
    usageBox.textContent=entries.map(({label,quota})=>quota?label+L(' 剩余 ')+Number(quota.remainingPercent).toFixed(0)+'%':label+' · '+L('额度暂不可用')).join('\n');usageBox.style.whiteSpace='pre-line';
    usageBox.title=L('账号共享剩余额度（非现金余额）')+'\n'+entries.map(({label,quota})=>quota?L('当前额度：')+label+'\n'+L('剩余：')+Number(quota.remainingPercent).toFixed(2)+'%\n'+L('已用 ')+(100-Number(quota.remainingPercent)).toFixed(2)+'%\n'+L('重置：')+(quota.resetAt?new Date(quota.resetAt).toLocaleString():'—'):label+' · '+L('额度暂不可用')).join('\n\n')+'\n'+L('点击隐藏额度')+(data.failed?'\n'+L('刷新失败，当前为上次数据'):'\n'+L('每 60 秒刷新'));
    return true;
  }
  if(usageBox){
    usageBox.setAttribute('role','button');usageBox.tabIndex=0;
    usageBox.onclick=()=>{usageHidden=!usageHidden;try{localStorage.setItem('diy-usage-hidden',usageHidden?'on':'off');}catch{}mountUsageBox();};
    usageBox.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();usageBox.click();}};
  }
  let usageRenderSignature='';
  function mountUsageBox(){
    if(!usageBox)return;
    const data=window.__diyUsage,signature=JSON.stringify([data,usageHidden,uiLanguage]);
    if(signature===usageRenderSignature)return;usageRenderSignature=signature;
    if(usageHidden){usageBox.textContent=L(data?'额度已隐藏 · 点击显示':'额度隐藏 · 点击显示');usageBox.style.whiteSpace='normal';usageBox.title=L('点击显示额度');usageBox.setAttribute('aria-label',L('额度已隐藏，点击显示'));return;}
    if(!data){usageBox.textContent=L('额度未配置');usageBox.title=L('额度接口尚未配置');return;}
    if(!showUsageQuota()){usageBox.textContent='week1 / week2 · '+L('额度暂不可用');usageBox.title=usageBox.textContent;usageBox.style.setProperty('--diy-usage-color','#64748b');}
    usageBox.style.opacity=data.failed?'.55':'1';
    usageBox.setAttribute('aria-label',usageBox.textContent+' · '+L('额度显示中，点击隐藏'));
  }

  function revealActiveCard(){
    const index=recentItems.findIndex(item=>item.active);if(index<0)return;const key=recentItems[index].id+':'+index;if(key===lastRevealedSelection)return;lastRevealedSelection=key;const left=index*RECENT_STRIDE,right=left+RECENT_WIDTH;if(left<recentBar.scrollLeft)recentBar.scrollLeft=left;else if(right>recentBar.scrollLeft+recentBar.clientWidth)recentBar.scrollLeft=right-recentBar.clientWidth;
  }
  const MANUAL_QUICK_HIDE_KEY='diy-quickbar-manual-hide-running-v1';
  function parseIds(value){try{return new Set(normalizeSkillPins(JSON.parse(value||'[]')));}catch{return new Set();}}
  function parseObject(value){try{const v=JSON.parse(value||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
  let dismissedRecent=parseIds(stored('diy-dismissed-recent-conversations')),dismissedAt=parseObject(stored('diy-dismissed-recent-at')),manuallyHiddenRunning=parseIds(stored(MANUAL_QUICK_HIDE_KEY));
  function saveDismissed(){save('diy-dismissed-recent-conversations',JSON.stringify([...dismissedRecent]));save('diy-dismissed-recent-at',JSON.stringify(dismissedAt));}
  function saveManualQuickHides(){save(MANUAL_QUICK_HIDE_KEY,JSON.stringify([...manuallyHiddenRunning]));}
  function restoreDismissedQuickItems(){dismissedRecent.clear();dismissedAt={};manuallyHiddenRunning.clear();saveDismissed();saveManualQuickHides();}
  function closeRecentMenu(){recentMenu?.remove();recentMenu=null;skillMenuState=null;skillsButton.setAttribute('aria-expanded','false');}
  function recentMenuOutside(event){if(recentMenu&&!recentMenu.contains(event.target)&&!skillsButton.contains(event.target)&&!favoriteRail.contains(event.target))closeRecentMenu();}
  function recentMenuKey(event){if(event.key==='Escape'&&recentMenu){closeRecentMenu();skillsButton.focus({preventScroll:true});}}
  function onRecentMenuBlur(){if(!skillDragActive)closeRecentMenu();}
  listen(document,'pointerdown',recentMenuOutside,true);listen(window,'keydown',recentMenuKey,true);listen(window,'blur',onRecentMenuBlur);

  function projectHeaderFor(item){
    const thread=document.querySelector('[data-app-action-sidebar-thread-id="local:'+CSS.escape(nativeThreadKey(item))+'"]');
    const exact=item.projectId&&document.querySelector('[data-app-action-sidebar-project-row][data-app-action-sidebar-project-id="'+CSS.escape(item.projectId)+'"]');
    if(exact)return exact;
    const fromThread=thread?.closest('div[data-sidebar-project-kind]')?.querySelector('[data-app-action-sidebar-project-row]');
    if(fromThread)return fromThread;
    const label=normalizedTitle(item.project);
    return label?[...document.querySelectorAll('[data-app-action-sidebar-project-row]')].find(row=>normalizedTitle(row.getAttribute('data-app-action-sidebar-project-label')||row.innerText).includes(label)):null;
  }
  function projectNewChatButton(item){
    const header=projectHeaderFor(item),pattern=/开始新聊天|新建会话|新对话|Start new chat|New chat in|New conversation/i;
    const candidates=header?[...header.querySelectorAll('button,[role="button"]')]:[];
    return candidates.find(button=>pattern.test(button.getAttribute('aria-label')||button.getAttribute('title')||button.innerText||''));
  }
  async function waitForProjectNewChatButton(item){
    for(let attempt=0;attempt<12&&!disposed;attempt++){const button=projectNewChatButton(item);if(button&&!button.disabled)return button;await new Promise(resolve=>setTimeout(resolve,80));}
    return projectNewChatButton(item);
  }
  function findViewRouter(){
    const elements=[document.querySelector('[data-app-action-sidebar-thread-row]'),visibleComposer(),document.getElementById('app-shell-sidebar')].filter(Boolean),seenFibers=new Set(),seenValues=new Set();
    for(const element of elements){let fiber=element[Object.keys(element).find(key=>key.startsWith('__reactFiber'))];for(let depth=0;fiber&&depth<180&&!seenFibers.has(fiber);fiber=fiber.return,depth++){seenFibers.add(fiber);for(let dep=fiber.dependencies?.firstContext;dep;dep=dep.next){const value=dep.memoizedValue;if(!value||seenValues.has(value))continue;seenValues.add(value);if(typeof value.router?.navigate==='function')return value.router;}}}
    return null;
  }
  async function sendHostMessage(message){
    if(message?.type==='navigate-to-route'){const router=findViewRouter();if(router){await router.navigate(message.path,{state:message.state});return;}}
    const send=window.electronBridge?.sendMessageFromView;if(typeof send==='function'){await send.call(window.electronBridge,message);return;}throw new Error('host navigation unavailable');
  }
  async function createProjectConversation(item){
    const button=await waitForProjectNewChatButton(item);
    if(button){
      button.click();recentBar.title='';
      later(()=>{mountPanel();},180);
      later(()=>{mountPanel();},650);
      return;
    }
    if(item.projectId){

      await sendHostMessage({type:'navigate-to-route',path:'/',state:{focusComposerNonce:Date.now(),project:{type:'local',projectId:item.projectId}}});
      recentBar.title='';
      later(()=>{mountPanel();},180);
      later(()=>{mountPanel();},650);
      return;
    }
    throw new Error('project conversation unavailable');
  }
  function stateLabel(item){return L(item.restoring?'关闭前运行中 · 等待状态同步':item.running?'正在运行':item.needsAttention?'等待处理':item.failed?(item.state==='interrupted'?'运行已中断':'运行失败'):item.unknown?'状态未读取':item.completed?(item.viewed?'已完成 · 已查看':'已完成 · 未查看'):'空闲');}

  async function nativeMenuWithRemove(row,item){
    let fiber=row[Object.keys(row).find(k=>k.startsWith('__reactFiber'))],menuProps=null,intl=null;
    for(let depth=0;fiber&&depth<45;fiber=fiber.return,depth++){
      if(!menuProps&&fiber.memoizedProps?.getItems&&fiber.memoizedProps?.children)menuProps=fiber.memoizedProps;
      for(let dep=fiber.dependencies?.firstContext;dep;dep=dep.next)if(dep.memoizedValue?.formatMessage)intl=dep.memoizedValue;
      if(menuProps&&intl)break;
    }
    if(!menuProps||!intl||!window.electronBridge?.showContextMenu)return false;
    await menuProps.onBeforeOpen?.();
    const items=await menuProps.getItems();
    const actions=new Map();
    function convert(list){return list.map(entry=>{
      actions.set(entry.id,entry);
      const label=entry.message?intl.formatMessage(entry.message,entry.messageValues):entry.id;
      return {id:entry.id,type:entry.type==='separator'||entry.type==='radio'?entry.type:undefined,checked:entry.type==='radio'?entry.checked===true:undefined,label:entry.type==='separator'?'':entry.type!=='radio'&&entry.checked===true?'✓ '+label:label,icon:typeof entry.icon==='string'?entry.icon:undefined,accelerator:entry.accelerator,enabled:entry.enabled??true,toolTip:entry.tooltipMessage?intl.formatMessage(entry.tooltipMessage,entry.tooltipMessageValues):undefined,submenu:entry.submenu?convert(entry.submenu):undefined};
    });}
    const quickAction=quickbarVisibilityAction(item);
    const nativeItems=convert(items);nativeItems.push({id:'diy-remove-separator',type:'separator'},{id:'diy-new-project-conversation',label:L('新建项目会话'),enabled:!!item.projectId&&(typeof window.electronBridge?.sendMessageFromView==='function'||!!projectNewChatButton(item))},{id:quickAction.id,label:quickAction.label,enabled:quickAction.enabled});
    document.dispatchEvent(new PointerEvent('pointercancel'));
    const selected=await window.electronBridge.showContextMenu(nativeItems);
    const selectedId=typeof selected==='string'?selected:selected?.id;
    if(selectedId==='diy-new-project-conversation'){try{await createProjectConversation(item);}catch{recentBar.title=L('无法打开该项目的新会话，请从原生项目栏创建。');}}
    else if(selectedId===quickAction.id){if(quickAction.enabled)quickAction.select();}
    else if(selectedId){const action=actions.get(selectedId);if(action?.enabled!==false)action?.onSelect?.();}
    return true;
  }
  async function showRecentMenu(event,item){
    event.preventDefault();event.stopPropagation();closeRecentMenu();
    const x=event.clientX,y=event.clientY;
    const findRow=()=>document.querySelector('[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-id="local:'+CSS.escape(nativeThreadKey(item))+'"]');
    let row=findRow();
    if(!row&&item.projectId){
      const header=document.querySelector('[data-app-action-sidebar-project-row][data-app-action-sidebar-project-id="'+CSS.escape(item.projectId)+'"]');
      if(header?.getAttribute('aria-expanded')==='false'){header.click();await new Promise(r=>setTimeout(r,60));}
      for(let attempt=0;attempt<8&&!disposed;attempt++){
        row=findRow();if(row)break;
        const list=document.querySelector('[data-app-action-sidebar-project-list-id="'+CSS.escape(item.projectId)+'"]');
        const more=[...(list?.querySelectorAll('button,[role="button"]')||[])].find(e=>/^(展开显示|加载更多|显示更多|Show more|Load more)$/i.test(e.textContent.trim()));
        if(!more)break;more.click();await new Promise(r=>setTimeout(r,100));
      }
      row=findRow();
    }
    if(row&&!disposed){try{if(await nativeMenuWithRemove(row,item))return;}catch{}}
    // Provide the same shortcut action when a native menu is unavailable.
    const quickAction=quickbarVisibilityAction(item);
    const menu=document.createElement('div');menu.id='diy-quick-actions';menu.setAttribute('role','menu');menu.style.cssText='position:fixed;z-index:2147483647;min-width:180px;padding:5px;border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:7px;background:var(--color-background,#202123);color:inherit;box-shadow:0 8px 24px rgba(0,0,0,.25);';
    for(const [label,action,enabled]of [[L('打开会话'),()=>void openRecent(item),true],[quickAction.label,quickAction.select,quickAction.enabled]]){const button=document.createElement('button');button.type='button';button.setAttribute('role','menuitem');button.disabled=!enabled;button.setAttribute('aria-disabled',String(!enabled));button.textContent=label;button.style.cssText='display:block;width:100%;padding:7px 9px;border:0;border-radius:4px;background:transparent;color:inherit;text-align:left;cursor:pointer;font:12px system-ui;';button.style.opacity=enabled?'1':'.45';button.style.cursor=enabled?'pointer':'not-allowed';button.onclick=()=>{if(!enabled)return;closeRecentMenu();action();};menu.append(button);}recentMenu=menu;document.body.append(menu);const rect=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(window.innerWidth-rect.width-8,x||recentBar.getBoundingClientRect().left))+'px';menu.style.top=Math.max(8,Math.min(window.innerHeight-rect.height-8,y||recentBar.getBoundingClientRect().top))+'px';
  }

  let initialModulePromise=null;
  async function loadInitialModule(){
    if(initialModulePromise)return initialModulePromise;
    initialModulePromise=(async()=>{
      const scripts=[...document.scripts].map(script=>script.src).filter(src=>/\/assets\/[^/]+\.js(?:$|[?#])/.test(src));
      const indexScript=scripts.find(src=>/\/index-[^/]+\.js(?:$|[?#])/.test(src));
      if(indexScript){
        const source=await (await fetch(indexScript)).text();
        const match=source.match(/["'\x60](?:\.\/)?(app-initial-[^"'\x60]+\.js)["'\x60]/);
        if(match)return import(new URL(match[1],indexScript).href);
      }
      // Read existing Rspack exports without executing module factories.
      for(const url of scripts.slice().reverse()){
        const source=await (await fetch(url)).text();
        if(!source.includes('__webpack_require__')||source.includes('export const __webpack_modules__='))continue;
        const entry=await import(url),cache=entry.__webpack_require__?.c;
        if(!cache)continue;
        const exports=[],nativeModuleGroups=[];
        for(const module of Object.values(cache))try{const group=Object.values(module.exports||{});exports.push(...group);nativeModuleGroups.push(group);}catch{}
        if(exports.length){const merged=Object.fromEntries([...new Set(exports)].map((value,index)=>[index,value]));Object.defineProperty(merged,'nativeModuleGroups',{value:nativeModuleGroups});return merged;}
      }
      throw new Error('app module cache unavailable');
    })().catch(error=>{initialModulePromise=null;throw error;});
    return initialModulePromise;
  }
  function isNativeRuntimeClient(value){
    return value&&typeof value.getCachedConversations==='function'&&typeof value.subscribe==='function'&&typeof value.getConversation==='function'&&(value.threadStore||typeof value.getThreadExecutionState==='function');
  }
  function runtimeClientFromScope(entry,seenScopes){
    // Only inspect existing local bindings. Never depend on minified bundle export names.
    for(let scope=entry;scope&&!seenScopes.has(scope);scope=scope.parent){
      seenScopes.add(scope);
      if(!(scope.familyBindings instanceof Map))continue;
      for(const members of scope.familyBindings.values()){
        if(!(members instanceof Map))continue;
        const stored=members.get('local')?.value;
        try{
          if(isNativeRuntimeClient(stored))return stored;
          const value=typeof stored?.get==='function'?stored.get():null;
          if(isNativeRuntimeClient(value))return value;
        }catch{} // Disposed/lazy unrelated bindings must not prevent finding the client.
      }
    }
    return null;
  }
  function findNativeRuntimeClient(){
    const elements=[...document.querySelectorAll('[data-app-action-sidebar-thread-active="true"],[data-app-action-sidebar-thread-row],#app-shell-sidebar')];
    const seenFibers=new Set(),seenValues=new Set(),seenScopes=new Set();
    for(const element of elements){
      let fiber=element[Object.keys(element).find(key=>key.startsWith('__reactFiber'))];
      for(let depth=0;fiber&&depth<180&&!seenFibers.has(fiber);fiber=fiber.return,depth++){
        seenFibers.add(fiber);
        for(let dep=fiber.dependencies?.firstContext;dep;dep=dep.next){
          const value=dep.memoizedValue;if(!value||seenValues.has(value))continue;seenValues.add(value);
          if(isNativeRuntimeClient(value))return value;
          const entries=value instanceof Map?value.values():[value];
          for(const entry of entries){const client=runtimeClientFromScope(entry,seenScopes);if(client)return client;}
        }
      }
    }
    return null;
  }
  async function findNativeRequestClient(){
    const module=await loadInitialModule();
    const readers=Object.values(module).filter(value=>{
      if(typeof value!=='function'||value.length!==2)return false;
      try{const code=Function.prototype.toString.call(value);return code.includes('.forHost(')&&code.includes('.rpc')&&code.includes('.watch(');}catch{return false;}
    });
    if(readers.length!==1)return null;
    const roots=[document.getElementById('app-shell-sidebar'),visibleComposer(),document.querySelector('[data-app-shell-focus-area="main"]')];
    for(const handle of nativeStoreHandles(roots)){
      try{const client=readers[0](handle,'local');if(typeof client?.sendRequest==='function')return client;}catch{}
    }
    return null;
  }
  let runtimeLastAttempt=0;
  async function connectRuntime(){
    if(runtimeConnecting||nativeClient||disposed||Date.now()-runtimeLastAttempt<2000)return;
    runtimeConnecting=true;runtimeLastAttempt=Date.now();
    try{
      const client=findNativeRuntimeClient();if(!client||disposed)return;
      const refresh=()=>{if(!disposed)scheduleUIRefresh();},cleanups=[];
      // Modern subscribe() takes a typed descriptor, not a bare callback.
      // These native events have explicit cleanup functions and cover cache/meta/completion changes.
      if(typeof client.events?.addThreadSummariesCallback==='function'){
        cleanups.push(client.events.addThreadSummariesCallback(refresh));
        if(typeof client.events.addAnyConversationMetaCallback==='function')cleanups.push(client.events.addAnyConversationMetaCallback(refresh));
        if(typeof client.events.addTurnCompletedListener==='function')cleanups.push(client.events.addTurnCompletedListener(refresh));
      }else cleanups.push(client.subscribe(refresh));
      nativeClient=client;nativeUnsubscribe=()=>{for(const cleanup of cleanups)if(typeof cleanup==='function')cleanup();};scheduleUIRefresh();
    }catch{}finally{runtimeConnecting=false;}
  }

  // BEGIN QUICKBAR LATEST MESSAGE
  let recentBottomJump=null,recentNavigationRequest=0;
  function cancelRecentBottomJump(){recentBottomJump?.cancel();recentBottomJump=null;}
  function recentThreadTimeline(id){
    const surface=mainContentSurface();if(!surface)return null;
    for(const timeline of surface.querySelectorAll('[data-app-action-timeline-scroll],.thread-scroll-container')){
      if(!liveContentElement(timeline))continue;
      const owner=props(timeline,p=>typeof p.conversationId==='string');
      // The new route can be selected while the previous transcript is still mounted.
      if(owner&&owner.conversationId!==id)continue;
      if(owner?.isTranscriptVisible===false)continue;
      return {timeline,loading:!!(owner?.isThreadHistoryLoading||owner?.isResuming)};
    }
    return null;
  }
  function queueRecentBottomJump(id,fromId){
    cancelRecentBottomJump();
    const started=Date.now(),job={timer:null,timeline:null,matched:false,stableSince:0,height:0,cancelled:false,cancel:null};
    const events=['wheel','touchstart','pointerdown','keydown'];
    const cancel=()=>{
      if(job.cancelled)return;job.cancelled=true;clearTimeout(job.timer);
      for(const type of events)window.removeEventListener(type,onIntent,true);
      if(recentBottomJump===job)recentBottomJump=null;
    };
    function onIntent(event){
      if(event.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))return;
      const target=event.target;
      if(target?.closest?.('input,textarea,[contenteditable="true"],[data-codex-composer]'))return;
      if(target===document.body||job.timeline?.contains(target)||mainContentSurface()?.contains(target))cancel();
    }
    job.cancel=cancel;recentBottomJump=job;
    for(const type of events)window.addEventListener(type,onIntent,{capture:true,passive:true});
    const tick=()=>{
      if(job.cancelled)return;
      if(disposed||Date.now()-started>=10000){cancel();return;}
      const selected=selectedThreadId();
      if(selected!==id){
        if(job.matched||(selected&&selected!==fromId)){cancel();return;}
      }else{
        const target=recentThreadTimeline(id);
        if(target){
          const {timeline,loading}=target;job.matched=true;
          if(job.timeline!==timeline){job.timeline=timeline;job.stableSince=0;job.height=0;}
          const root=timeline.closest('[data-request-input-activity-root]')||timeline.parentElement;
          const button=[...(root?.querySelectorAll('button')||[])].find(node=>node.classList.contains('group/scroll-to-bottom'));
          // Prefer the native action: it also resets the response spacer and follow mode.
          const atLatest=button?button.getAttribute('aria-hidden')==='true':timeline.scrollHeight-timeline.clientHeight-timeline.scrollTop<=2;
          if(!atLatest){
            if(button&&!button.disabled)button.click();
            else timeline.scrollTo({top:timeline.scrollHeight,behavior:'instant'});
            job.stableSince=0;
          }
          if(loading||job.height!==timeline.scrollHeight){job.height=timeline.scrollHeight;job.stableSince=0;}
          if(atLatest&&!loading){
            if(!job.stableSince)job.stableSince=Date.now();
            if(Date.now()-job.stableSince>=1200){cancel();return;}
          }
        }
      }
      job.timer=setTimeout(tick,100);
    };
    job.timer=setTimeout(tick,0);
  }
  // END QUICKBAR LATEST MESSAGE

  async function openRecent(item){
    cancelRecentBottomJump();const request=++recentNavigationRequest,fromId=selectedThreadId();
    const conversations=nativeClient?.getCachedConversations?.()||[],mainKey=resolveMainThreadId(item.id,conversations);
    if(!mainKey){recentBar.title=L('当前客户端导航接口不可用，请从原生侧栏打开会话。');return;}
    const main=indexMainConversations(conversations).get(mainKey);
    let mainId=main?.sessionId||mainKey;
    // A just-created main chat can still have a temporary row ID before persistence.
    if(mainId.startsWith('client-new-thread:')){
      const draftRow=document.querySelector('[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-id="local:'+CSS.escape(mainKey)+'"]');
      const navigation=props(draftRow,p=>typeof p.href==='string'&&typeof p.onClick==='function'&&p.statusState),parts=navigation?.href?.split('/');
      if(parts?.[1]==='local'&&parts[2])try{mainId=decodeURIComponent(parts[2].split(/[?#]/)[0]);}catch{}
    }
    const path='/local/'+encodeURIComponent(mainId);
    try{
      const router=findViewRouter();
      // Explicit root route clears child-view navigation state, query and fragment.
      if(router)await router.navigate(path);
      else{
        const row=document.querySelector('[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-id="local:'+CSS.escape(nativeThreadKey({id:mainId}))+'"]');
        const navigation=props(row,p=>p.href===path&&typeof p.onClick==='function'&&p.statusState);
        if(!navigation)throw new Error('main conversation navigation unavailable');
        await navigation.onClick();
      }
      if(request!==recentNavigationRequest||disposed)return;
      queueRecentBottomJump(mainId,fromId);recentBar.title='';
    }catch{if(request===recentNavigationRequest)recentBar.title=L('当前客户端导航接口不可用，请从原生侧栏打开会话。');}
  }

  function liveContentElement(element){
    if(!element?.isConnected||element.closest('[inert],[hidden],[aria-hidden="true"]'))return false;
    try{if(typeof element.checkVisibility==='function'&&!element.checkVisibility({checkVisibilityCSS:true}))return false;}catch{}
    const rect=element.getBoundingClientRect();return rect.width>0&&rect.height>0;
  }
  function visibleComposer(){return [...document.querySelectorAll('[data-codex-composer]')].find(liveContentElement);}
  function mainContentSurface(){
    // Newer Codex keeps inactive tabs and a duplicate titlebar main area mounted.
    const composerMain=visibleComposer()?.closest('[data-app-shell-focus-area="main"]');
    if(liveContentElement(composerMain))return composerMain;
    const candidates=[...document.querySelectorAll('[data-app-shell-focus-area="main"]')].filter(liveContentElement);
    const content=candidates.filter(node=>node.closest('main')||node.getAttribute('role')==='tabpanel'||node.getBoundingClientRect().height>window.innerHeight*.5);
    return content.sort((a,b)=>b.getBoundingClientRect().height-a.getBoundingClientRect().height)[0]||[...document.querySelectorAll('main[data-app-shell-main-surface],main')].find(liveContentElement)||null;
  }

  let recentBarLastRect=null,recentBarParked=false,cachedComposerSurface=null,anchorRectFrame=0;
  function queueAnchorRect(){if(anchorRectFrame)return;anchorRectFrame=requestAnimationFrame(()=>{
    anchorRectFrame=0;if(disposed||!recentDock.isConnected||recentBarParked)return;
    const rect=recentDock.getBoundingClientRect();if(!rect.width||!rect.height)return;
    recentBarLastRect={left:rect.left,top:rect.top,width:rect.width};
    const inline=rect.left<170;if(recentDock.hasAttribute('data-diy-inline-tools')!==inline)recentDock.toggleAttribute('data-diy-inline-tools',inline);
    const height=Math.max(120,Math.min(300,rect.top-16,Math.max(200,(cachedComposerSurface?.getBoundingClientRect().height||140)+90)));
    const value=Math.round(height)+'px';if(recentDock.style.getPropertyValue('--diy-favorites-height')!==value)recentDock.style.setProperty('--diy-favorites-height',value);
  });}
  const anchorResizeObserver=new ResizeObserver(queueAnchorRect);anchorResizeObserver.observe(recentDock);listen(window,'resize',queueAnchorRect);
  let quickbarRequestCollapsed=false,quickbarSettingsCollapsed=false,requestQuickbarScroll=0;
  function currentThreadHasComposerRequest(){
    const activeId=selectedThreadId();
    // Only inspect the displayed chat, never requests waiting in background chats.
    if(activeId)try{
      const nativeId=nativeThreadKey({id:activeId});
      const requests=typeof nativeClient?.getConversationRequests==='function'
        ?nativeClient.getConversationRequests(nativeId)
        :nativeClient?.getCachedConversations?.().find(chat=>chat.id===nativeId||chat.sessionId===activeId)?.requests;
      if(hasPendingComposerRequest(requests))return true;
    }catch{} // Native APIs can change; visible request cards also cover new request kinds.
    for(const card of document.querySelectorAll('[data-codex-composer-request],[data-codex-composer-request-navigation],[data-request-input-other-row],[data-request-input-skip]')){
      if(card.closest(pluginSelector))continue;
      // Native request wrappers use display:contents and have no rect of their own.
      if(!liveContentElement(card)&&![...card.querySelectorAll('*')].some(liveContentElement))continue;
      if(card.hasAttribute('data-codex-composer-request')||card.hasAttribute('data-codex-composer-request-navigation')||props(card,p=>Array.isArray(p.questionAndOptions)&&p.questionAndOptions.length>0&&typeof p.onSubmit==='function'))return true;
    }
    return false;
  }
  function nativeSettingsOpen(){
    const path=findViewRouter()?.state?.location?.pathname||location.pathname;
    return /^\/settings(?:\/|$)/.test(path);
  }
  function syncQuickbarVisibility(){
    const settings=nativeSettingsOpen(),request=!settings&&currentThreadHasComposerRequest();
    if(settings===quickbarSettingsCollapsed&&request===quickbarRequestCollapsed)return;
    const collapsed=settings||request,wasCollapsed=quickbarSettingsCollapsed||quickbarRequestCollapsed;
    if(collapsed&&!wasCollapsed){requestQuickbarScroll=recentBar.scrollLeft;closeRecentMenu();}
    quickbarSettingsCollapsed=settings;quickbarRequestCollapsed=request;
    // Temporary native-settings/request avoidance never changes the saved preference.
    recentDock.toggleAttribute('data-diy-settings-collapsed',settings);
    recentDock.toggleAttribute('data-diy-request-collapsed',request);
    if(!collapsed&&wasCollapsed)recentBar.scrollLeft=requestQuickbarScroll;
  }
  function mountRecentBarAnchor(){
    syncQuickbarVisibility();
    if(quickbarRequestCollapsed||quickbarSettingsCollapsed)return false;
    if(!recentBarParked&&liveContentElement(cachedComposerSurface)&&cachedComposerSurface.nextElementSibling===recentDock)return true;
    const input=visibleComposer();
    const surface=input?.closest('[data-composer-surface-variant]');cachedComposerSurface=surface;
    if(surface?.parentElement){
      if(surface.nextElementSibling!==recentDock){
        const scroll=recentBar.scrollLeft;
        surface.insertAdjacentElement('afterend',recentDock);performanceStats.anchorMoves++;
        recentBar.scrollLeft=scroll;
      }
      if(recentBarParked){for(const key of ['position','left','top','width','z-index','margin-top'])recentDock.style.removeProperty(key);recentDock.style.position='relative';recentDock.style.width='100%';recentDock.style.marginTop='5px';recentBarParked=false;}
      queueAnchorRect();
      return true;
    }
    // Preserve the existing bar only while React replaces the composer subtree.
    if(!recentDock.isConnected&&recentBarLastRect){
      const r=recentBarLastRect;
      Object.assign(recentDock.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',marginTop:'0',zIndex:'30'});
      document.body.append(recentDock);recentBarParked=true;
    }
    return false;
  }
  function selectedThreadId(){
    const route=findViewRouter()?.state?.location?.pathname||location.pathname,parts=route.split('/');let routeId='';if(parts[1]==='local'&&parts[2]){try{routeId=decodeURIComponent(parts[2]);}catch{}}
    const id=routeId||document.querySelector('[data-app-action-sidebar-thread-active="true"]')?.getAttribute('data-app-action-sidebar-thread-id')?.replace(/^local:/,'')||'';
    return [...recentThreadAliases].find(([,alias])=>alias.clientThreadId===id)?.[0]||id;
  }

  // BEGIN NATIVE ACTIVITY BRIDGE
  const NATIVE_ACTIVITY_CATALOG_KEY='diy-native-activity-catalog-v1';
  let nativeActivityBridge=null,nativeActivityDiscoveryAt=0,nativeActivityProjection=null,nativeActivityCatalog=[],nativeActivityCatalogSaved='';
  try{const saved=JSON.parse(localStorage.getItem(NATIVE_ACTIVITY_CATALOG_KEY)||'null');if(saved?.version===1&&Array.isArray(saved.items)){nativeActivityCatalog=saved.items.map(nativeActivityCatalogEntry).filter(Boolean);nativeActivityCatalogSaved=JSON.stringify({version:1,items:nativeActivityCatalog});}}catch{}
  function currentNativeFiber(element){
    let fiber=element?.[Object.keys(element).find(key=>key.startsWith('__reactFiber'))];const path=[];
    for(;fiber?.return;fiber=fiber.return)path.push(fiber);
    let current=fiber?.stateNode?.current;if(!current)return null;
    for(const old of path.reverse()){
      let child=current.child;while(child&&child!==old&&child!==old.alternate)child=child.sibling;
      if(!child)return null;current=child;
    }
    return current;
  }
  function nativeActivityRowDetails(){
    const rows=[];
    for(const row of document.querySelectorAll('#app-shell-sidebar [data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-id^="local:"]')){
      const nativeId=row.getAttribute('data-app-action-sidebar-thread-id').replace(/^local:/,'');let fiber=currentNativeFiber(row),href='';
      for(let depth=0;fiber&&depth<30;depth++,fiber=fiber.return)if(typeof fiber.memoizedProps?.href==='string'){href=fiber.memoizedProps.href;break;}
      let id=nativeId;const parts=href.split('/');if(parts[1]==='local'&&parts[2])try{id=decodeURIComponent(parts[2].split(/[?#]/)[0]);}catch{}
      rows.push({id,nativeId,title:row.getAttribute('data-app-action-sidebar-thread-title')||''});
    }
    return rows;
  }
  function disposeNativeActivityBridge(){for(const cleanup of nativeActivityBridge?.cleanups||[])cleanup();nativeActivityBridge=null;}
  function nativeActivityProjectionFiber(){
    const list=document.querySelector('#app-shell-sidebar [role="list"][class*="priority-list"]');
    let fiber=currentNativeFiber(list);
    for(let depth=0;fiber&&depth<60;depth++,fiber=fiber.return)if(Array.isArray(fiber.memoizedProps?.shortcutItems))return fiber;
    return null;
  }
  function saveNativeActivityCatalog(items,replace=false){
    const incoming=items.map(nativeActivityCatalogEntry).filter(Boolean),aliases=new Map(incoming.filter(item=>item.threadEntry.conversationId).map(item=>[item.threadEntry.key,item.threadEntry.conversationId])),seen=new Set(),catalog=[];
    for(const item of replace?incoming:[...incoming,...nativeActivityCatalog]){
      const entry=item.threadEntry,id=entry.conversationId||aliases.get(entry.key)||entry.key;if(!id||seen.has(id))continue;seen.add(id);catalog.push(item);
    }
    nativeActivityCatalog=catalog;
    try{const saved=JSON.stringify({version:1,items:catalog});if(saved!==nativeActivityCatalogSaved){localStorage.setItem(NATIVE_ACTIVITY_CATALOG_KEY,saved);nativeActivityCatalogSaved=saved;}}catch{}
  }
  function nativeActivityTaskSource(source){
    if(typeof source?.atom?.read!=='function')return null;
    let found=null;
    // Follow the resolved native selector's own reads to the exact task projection
    // used by the activity view. No bundle export names, copied runtime rules or writes.
    try{source.atom.read(atom=>{
      const value=source.scope.store.get(atom);
      if(Array.isArray(value?.taskItems)&&value.remoteTaskAttentionStateById instanceof Map)found={scope:source.scope,atom};
      return value;
    });}catch{}
    return found;
  }
  // BEGIN MODERN NATIVE ACTIVITY
  let modernActivityBridge=null,modernActivityConnecting=false,modernActivityAttemptAt=0;
  function findNativeAttentionReader(module){
    // Discover the native sidebar's attention reader by its contract, never a build's
    // minified export name. Calling this function retains native precedence/semantics.
    const matches=Object.values(module).filter(value=>{
      if(typeof value!=='function'||value.length!==2)return false;
      let code;try{code=Function.prototype.toString.call(value);}catch{return false;}
      return code.includes('threadRuntimeStatus')&&(code.includes('.byKey.get(')||code.includes('.getTask('))&&code.includes('working:')&&code.includes('unread:');
    });
    return matches.length===1?matches[0]:null;
  }
  function findNativeActivityHandle(scope){
    const roots=[document.getElementById('app-shell-sidebar'),document.querySelector('[data-app-action-sidebar-thread-row]'),document.querySelector('[data-app-shell-focus-area="main"]')];
    for(const handle of nativeStoreHandles(roots))if([...handle.chain.values()].includes(scope))return handle;
    return null;
  }
  function findModernActivitySource(scopes,mode,handle){
    let fallback=null;
    for(const scope of scopes)for(const members of scope.familyBindings.values())for(const [key,member]of members){
      if(typeof key!=='string'||!key.includes('"sidebarMode":"'+mode+'"'))continue;
      const cell=member?.value,atom=(cell?.cache==='signal'?scope.signalBindings:scope.cachedBindings)?.get(cell);
      const graph=!!(handle&&scope.graph);
      if(!cell||(!graph&&!atom))continue;
      try{
        const value=graph?handle.get(cell):scope.store.get(atom);
        if(graph&&Array.isArray(value?.threads)&&Array.isArray(value.allProjectGroups)){
          const source={scope,cell,threads:true};
          if(Array.isArray(value.pinnedThreadKeys))return source;
          fallback=source;continue;
        }
        if(!Array.isArray(value?.allSidebarItems))continue;
        const source={scope,cell,atom};if(Array.isArray(value.recentRenderableThreadKeys))return source;fallback=source;
      }catch{} // A disposed, unrelated selector must not stop discovery.
    }
    return fallback;
  }
  function findModernNativePrioritySource(module,handle,scope,mode){
    // Only inspect read-only selectors from the loaded native activity module.
    // Its attention indicator depends on the ordered priority records even while
    // the activity view has never mounted. Resolve that dependency, not a DOM list.
    const groups=module.nativeModuleGroups||[Object.values(module)];
    for(const group of groups){
      if(!group.some(value=>{if(typeof value!=='function')return false;try{return /item:["']activity["']/.test(Function.prototype.toString.call(value));}catch{return false;}}))continue;
      for(const selector of group){
        if(selector?.kind!=='readable-family'||typeof selector.resolve!=='function')continue;
        try{
          const cell=selector.resolve(scope,handle.chain,mode),atom=cell.resolve(scope,handle.chain);
          let ordered=null,priority=null;
          const result=atom.read(dependency=>{
            const value=scope.store.get(dependency);
            if(Array.isArray(value)&&value.every(record=>record?.item&&typeof record.needsAttention==='boolean')){
              let taskProjection=false;
              dependency.read(child=>{const input=scope.store.get(child);if(Array.isArray(input?.taskItems)&&input.remoteTaskAttentionStateById instanceof Map)taskProjection=true;return input;});
              if(taskProjection){ordered=dependency;return [];}
            }
            // An empty indicator input allows its read-only fallback dependency
            // to be observed even when the current tasks need attention.
            if(ordered&&!dependency.write&&(value===null||Array.isArray(value)&&value.every(item=>item?.kind==='task'||item?.kind==='chatgpt')))priority=dependency;
            return value;
          });
          if(typeof result==='boolean'&&ordered&&priority)return {scope,ordered,priority};
        }catch{} // Unrelated selector parameters are not activity-mode parameters.
      }
    }
    return null;
  }
  function readModernNativePriorityKeys(source){
    if(!source)return null;
    const priority=source.scope.store.get(source.priority);
    const items=Array.isArray(priority)?priority:source.scope.store.get(source.ordered).map(record=>record.item);
    return items.map(item=>item.threadEntry?.key).filter(Boolean);
  }
  function projectModernNativeTasks(value,get,readAttention){
    const records=[],groups=value?.allProjectGroups||[],groupsByKey=new Map(),groupsById=new Map(groups.map(group=>[group.projectId,group]));
    for(const group of groups)for(const key of group.threadKeys||[])groupsByKey.set(key,group);
    for(const record of value?.allSidebarItems||[]){
      const task=record?.task;if(task?.kind!=='local'||!task.key||isSubagentConversation(task.summary))continue;
      const attentionState=readAttention(get,task.key);if(typeof attentionState!=='string')continue;
      const summary=task.summary||{},conversationId=task.conversationId||summary.conversationId||null;
      const assignments=value?.threadProjectAssignments,assignment=assignments instanceof Map?assignments.get(conversationId):assignments?.[conversationId];
      const projectGroup=summary.workspaceKind==='projectless'?null:groupsByKey.get(task.key)||groupsById.get(assignment?.projectId)||null;
      records.push({item:{kind:'task',attentionState,projectGroup:projectGroup?{projectId:projectGroup.projectId,label:projectGroup.label}:null,nativeSection:record.isPinned?'pinned':'recent',threadEntry:{...task,conversationId,
        catalogTitle:task.catalogTitle||summary.title||'',summary:{...summary,recencyAt:summary.recencyAt||task.at||0}}}});
    }
    return records;
  }
  function disposeModernActivityBridge(){
    const bridge=modernActivityBridge;modernActivityBridge=null;if(typeof bridge?.cleanup==='function')bridge.cleanup();for(const cleanup of bridge?.priorityCleanups||[])cleanup();
  }
  function ensureModernActivityBridge(scopes,mode){
    if(modernActivityBridge||modernActivityConnecting||typeof loadInitialModule!=='function'||Date.now()-modernActivityAttemptAt<2000)return;
    const source=findModernActivitySource(scopes,mode);if(!source)return;
    const handle=findNativeActivityHandle(source.scope);if(!handle)return;
    modernActivityConnecting=true;modernActivityAttemptAt=Date.now();
    loadInitialModule().then(module=>{
      if(disposed||modernActivityBridge)return;
      const readAttention=findNativeAttentionReader(module);if(!readAttention)return;
      const prioritySource=findModernNativePrioritySource(module,handle,source.scope,mode);
      const bridge={...source,prioritySource,priorityCleanups:[],records:[],signature:'',cleanup:null};modernActivityBridge=bridge;
      if(prioritySource)for(const atom of [prioritySource.ordered,prioritySource.priority])bridge.priorityCleanups.push(prioritySource.scope.store.sub(atom,scheduleUIRefresh));
      // The native watch tracks both the full catalog and every native attention
      // dependency, including new chats and background completions with no DOM change.
      bridge.cleanup=handle.watch(({get})=>{
        if(disposed||modernActivityBridge!==bridge)return;
        const records=projectModernNativeTasks(get(source.cell),get,readAttention),signature=JSON.stringify(records.map(({item})=>[item.threadEntry.key,item.threadEntry.conversationId,item.threadEntry.catalogTitle,item.threadEntry.summary.recencyAt,item.threadEntry.summary.threadRuntimeStatus?.type,item.attentionState,item.projectGroup]));
        bridge.records=records;
        if(signature!==bridge.signature){bridge.signature=signature;scheduleUIRefresh();}
      });
    }).catch(()=>{disposeModernActivityBridge();}).finally(()=>{modernActivityConnecting=false;});
  }
  function readNativePriorityKeys(){
    const list=document.querySelector('#app-shell-sidebar [role="list"][class*="priority-list"]');
    if(typeof list?.querySelectorAll==='function')return [...list.querySelectorAll('[data-app-action-sidebar-thread-row]')].map(row=>row.getAttribute('data-app-action-sidebar-thread-id')).filter(Boolean);
    const bridge=nativeActivityBridge;if(!bridge)return null;
    try{
      const read=(index,key)=>bridge.sources[index]?bridge.sources[index].scope.store.get(bridge.sources[index].atom):bridge.fallback[key];
      const priority=read(0,'priority'),pinned=read(1,'pinned'),groups=read(2,'groups');
      if(!Array.isArray(priority)||(!bridge.sources[0]&&!nativeActivityProjection))return null;
      return [...priority,...(Array.isArray(pinned)?pinned:[]),...(Array.isArray(groups)?groups:[]).flatMap(group=>group.items||[])].map(item=>item.threadEntry?.key).filter(Boolean);
    }catch{return null;}
  }
  function readModernActivitySnapshot(){
    if(!modernActivityBridge)return null;
    const records=modernActivityBridge.records,liveKeys=readModernNativePriorityKeys(modernActivityBridge.prioritySource);
    const list=document.querySelector('#app-shell-sidebar [role="list"][class*="priority-list"]');
    const keys=(typeof list?.querySelectorAll==='function'?readNativePriorityKeys():null)??liveKeys??readNativePriorityKeys();
    const items=keys!==null?selectNativePriorityItems(records,keys):limitNativeActivityItems(refreshNativeActivityCatalog(nativeActivityCatalog,records));
    saveNativeActivityCatalog(items,true);
    return {ready:true,items};
  }
  // END MODERN NATIVE ACTIVITY
  function discoverNativeActivityBridge(){
    const projection=nativeActivityProjectionFiber(),now=Date.now();
    if(nativeActivityBridge&&projection===nativeActivityProjection&&now-nativeActivityDiscoveryAt<1000)return;
    nativeActivityProjection=projection;nativeActivityDiscoveryAt=now;
    const mode=projection?.memoizedProps.sidebarMode||nativeActivityBridge?.mode||'codex',memo=(projection?.updateQueue?.memoCache?.data||[]).flat(),arrays=memo.filter(Array.isArray),scopes=[],seen=new Set();
    const roots=projection?[projection]:[currentNativeFiber(document.getElementById('app-shell-sidebar')),currentNativeFiber(document.querySelector('[data-app-shell-focus-area="main"]'))].filter(Boolean);
    for(const root of roots)for(let fiber=root,depth=0;fiber&&depth<180;depth++,fiber=fiber.return)for(let dep=fiber.dependencies?.firstContext;dep;dep=dep.next){
      const value=dep.memoizedValue;
      for(const entry of value instanceof Map?value.values():[value])for(let scope=entry;scope&&!seen.has(scope);scope=scope.parent){seen.add(scope);if(scope.familyBindings instanceof Map&&typeof scope.store?.get==='function')scopes.push(scope);}
    }
    const bindings=[];
    for(const scope of scopes)for(const members of scope.familyBindings.values()){
      const cell=members.get(mode)?.value;if(!cell||!['signal','cached'].includes(cell.cache))continue;
      try{const atom=(cell.cache==='signal'?scope.signalBindings:scope.cachedBindings)?.get(cell);if(!atom)continue;const value=scope.store.get(atom);if(Array.isArray(value))bindings.push({scope,atom,value});}catch{}
    }
    // This native attention projection belongs to the thread catalog/header, not the activity page.
    let attentionSource=bindings.find(binding=>binding.value.length&&binding.value.every(record=>typeof record?.attentionState==='string'&&record.item&&['task','chatgpt'].includes(record.item.kind)&&'recencyAt' in record))||null;
    if(!attentionSource&&scopes.includes(nativeActivityBridge?.attentionSource?.scope))attentionSource=nativeActivityBridge.attentionSource;
    let taskSource=scopes.includes(nativeActivityBridge?.taskSource?.scope)?nativeActivityBridge.taskSource:null;
    if(!taskSource)for(const source of [attentionSource,...bindings]){taskSource=nativeActivityTaskSource(source);if(taskSource)break;}
    ensureModernActivityBridge(scopes,mode);
    const isItem=item=>!!item&&['task','chatgpt'].includes(item.kind)&&typeof item.attentionState==='string';
    const groups=arrays.find(array=>array.length&&array.every(group=>typeof group.dayStart==='number'&&Array.isArray(group.items))),beforeGroups=(groups?arrays.slice(0,arrays.indexOf(groups)):arrays).slice(),shortcut=projection?.memoizedProps.shortcutItems||[],shortcutIndex=beforeGroups.indexOf(shortcut);
    if(shortcutIndex>=0)beforeGroups.splice(shortcutIndex,1);
    const projected=beforeGroups.filter(array=>array.length?array.every(isItem):bindings.some(binding=>binding.value===array));
    const priority=projected[0]||shortcut,pinned=projected[1]||[],bind=value=>bindings.find(binding=>binding.value===value)||null,sources=[bind(priority),bind(pinned),bind(groups)];
    if(nativeActivityBridge?.mode===mode)for(let i=0;i<sources.length;i++)if(!sources[i]&&scopes.includes(nativeActivityBridge.sources[i]?.scope))sources[i]=nativeActivityBridge.sources[i];
    if(nativeActivityBridge&&taskSource?.atom===nativeActivityBridge.taskSource?.atom&&taskSource?.scope===nativeActivityBridge.taskSource?.scope&&attentionSource?.atom===nativeActivityBridge.attentionSource?.atom&&attentionSource?.scope===nativeActivityBridge.attentionSource?.scope&&sources.every((source,index)=>source?.atom===nativeActivityBridge.sources[index]?.atom&&source?.scope===nativeActivityBridge.sources[index]?.scope)){
      if(projection)nativeActivityBridge.fallback={priority,pinned,groups:groups||[]};return;
    }
    if(!scopes.length&&nativeActivityBridge)return;
    disposeNativeActivityBridge();const cleanups=[],subscriptions=[...sources,attentionSource,taskSource];
    for(const [index,source]of subscriptions.entries())if(source&&!subscriptions.slice(0,index).some(prior=>prior?.atom===source.atom&&prior.scope===source.scope)){
      try{const cleanup=source.scope.store.sub(source.atom,scheduleUIRefresh);if(typeof cleanup==='function')cleanups.push(cleanup);}catch{}
    }
    nativeActivityBridge={mode,sources,attentionSource,taskSource,cleanups,fallback:{priority,pinned,groups:groups||[]}};
  }
  // Rspack clients: subscribe to the ranked records used as INPUT when native
  // activity is opened, never to the retained, click-initialized view session.
  const legacyActivityBuild=Array.from(document.scripts||[]).some(s=>/\/assets\/index-[^/]+\.js(?:$|[?#])/.test(s.src));
  let priorityStore=null,priorityRecents=null,priorityConnecting=false,priorityRetry=null,priorityRetryMs=1000;
  function* nativeStoreHandles(roots){
    const seenFibers=new Set(),seenHandles=new Set();
    for(const root of roots)if(root)for(let fiber=currentNativeFiber(root);fiber&&!seenFibers.has(fiber);fiber=fiber.return){
      seenFibers.add(fiber);
      for(let hook=fiber.memoizedState,count=0;hook&&count<200;hook=hook.next,count++){
        const state=hook.memoizedState;
        // Current Codex uses a React memo tuple [handle, deps] instead of only a ref.
        const memo=Array.isArray(state)&&state.length===2&&(state[1]===null||Array.isArray(state[1]))?state[0]:null;
        for(const handle of [state?.current,memo,state]){
          if(!(handle?.chain instanceof Map)||typeof handle.get!=='function'||typeof handle.watch!=='function'||seenHandles.has(handle))continue;
          seenHandles.add(handle);yield handle;
        }
      }
    }
  }
  function appStoreHandle(){
    const roots=[document.getElementById('app-shell-sidebar'),document.querySelector('[data-app-shell-focus-area="main"]')];
    return nativeStoreHandles(roots).next().value||null;
  }
  function rankedRecord(value){return !!value?.item&&typeof value.needsAttention==='boolean'&&typeof value.item.attentionState==='string';}
  function graphRankedFamily(groups){
    // 26.1209: both indicators now consume the unsorted catalog. The mode
    // reconciler still requests the ranked family before building a view.
    // Only match this specific synchronous dispatcher, never the open action.
    const signature=/^function [\w$]+\(([\w$]+),([\w$]+)\)\{let ([\w$]+)=\1\.get\([\w$.]+\);null!=\3&&\3\.sidebarMode!==\2&&\([\w$]+\(\1\),null!=\2&&[\w$]+\(\1,\2\)\)\}$/;
    const matches=new Set(groups.flat().filter(fn=>{
      try{return typeof fn==='function'&&fn.length===2&&signature.test(Function.prototype.toString.call(fn));}catch{return false;}
    }));
    if(matches.size!==1)return null;
    // Isolate reads and writes on a dummy node. Stop at the first ranked read:
    // no live handle, navigation, state changes or activity view required.
    const stop={},reconcile=matches.values().next().value;
    let session,phase=0,family=null;
    function captureRanked(key,mode){
      if(mode==='codex'&&key?.kind==='readable-family')family=key;
      throw stop;
    }
    function resetCell(key,value){
      if(phase===1&&key===session&&value===null){phase=2;return;}
      if(phase===2&&key!==session&&typeof value==='function'){phase=3;return;}
      throw stop;
    }
    const dummy={node:{},get(key,mode){
      if(phase===0&&mode===undefined){session=key;phase=1;return {sidebarMode:'other'};}
      if(phase===3&&mode==='codex')captureRanked(key,mode);
      // 26.1212 resolves both reset cells, reads a mode-independent option,
      // and subscribes to the ranked list inside a watch callback.
      if(phase===3&&mode===undefined&&key!==session){phase=4;return undefined;}
      throw stop;
    },set:resetCell,resolve(key){return {set(value){resetCell(key,value);}};},watch(callback){
      if(phase!==4||typeof callback!=='function')throw stop;
      callback({get:captureRanked});
      throw stop;
    }};
    try{reconcile(dummy,'codex');}catch(error){if(error===stop)return family;}
    return null;
  }
  function findRankedStore(module,handle){
    const groups=(module.nativeModuleGroups||[Object.values(module)]).filter(group=>group.some(v=>{
      try{return typeof v==='function'&&/item:["']activity["']/.test(Function.prototype.toString.call(v));}catch{return false;}
    }));
    if([...handle.chain.values()].some(scope=>scope?.graph)){
      const family=graphRankedFamily(groups);
      if(!family)return null;
      const read=()=>handle.get(family,'codex'),rows=read();
      if(!Array.isArray(rows)||!rows.every(rankedRecord))return null;
      return {read,subscribe:notify=>handle.watch(({get})=>{get(family,'codex');notify();})};
    }
    for(const kind of ['ordered','indicator'])for(const scope of new Set(handle.chain.values())){
      if(typeof scope?.store?.sub!=='function')continue;
      for(const group of groups)for(const selector of group){
        if(selector?.kind!=='readable-family')continue;
        try{
          const indicator=selector.resolve(scope,handle.chain,'codex').resolve(scope,handle.chain);
          let ranked=null;
          const result=indicator.read(dep=>{
            const value=scope.store.get(dep);
            // The unread coachmark consumes the sorted priority atom. Bypass
            // its display gates in this read-only probe, not in the real store.
            if(kind==='ordered'&&typeof value==='boolean')return false;
            if(!Array.isArray(value)||!value.every(rankedRecord))return value;
            if(kind==='ordered')return {filter(predicate){
              let touched=false;
              const yes=predicate({get isUnread(){touched=true;return true;}});
              if(!touched||yes!==true||predicate({isUnread:false})!==false)throw Error('not the unread coachmark');
              ranked=dep;return [true,true];
            }};
            // Older builds read the sorted input in the attention indicator.
            // Newer indicators query a raw catalog instead, never use it as ordered data.
            if(value.some(record=>typeof record.sourceIncluded==='boolean'))throw Error('unordered catalog');
            return {some(predicate){
              let touched=false;
              const yes=predicate({get needsAttention(){touched=true;return true;}});
              if(!touched||yes!==true||predicate({needsAttention:false})!==false)throw Error('not the priority indicator');
              ranked=dep;return true;
            }};
          });
          if(result===true&&ranked)return {read:()=>scope.store.get(ranked),subscribe:notify=>scope.store.sub(ranked,notify)};
        }catch{} // Other read-only families in the same module have different contracts.
      }
    }
    return null;
  }
  function findGraphTaskReader(module,readAttention){
    // The thread index has identity/project data only. Read the summary
    // through the sibling task selector, including its live-chat fallback.
    const groups=(module.nativeModuleGroups||[]).filter(group=>group.includes(readAttention));
    const matches=new Set(groups.flat().filter(fn=>{
      try{if(typeof fn!=='function'||fn.length!==2)return false;
        const code=Function.prototype.toString.call(fn);return code.includes('.getTask(')&&code.includes('.summary.hasUnreadTurn');
      }catch{return false;}
    }));
    return matches.size===1?matches.values().next().value:null;
  }
  function rankedRecentData(catalog,get,readAttention,readTask){
    if(readTask){
      const pinned=new Set(catalog.pinnedThreadKeys||[]),allSidebarItems=[];
      for(const thread of catalog.threads){
        if(thread?.kind!=='local'||!thread.key||isSubagentConversation(thread.summary))continue;
        const task=readTask(get,thread.key);
        if(task?.kind!=='local'||task.key!==thread.key||!task.summary)continue;
        allSidebarItems.push({task,isPinned:thread.isPinned||pinned.has(thread.key)});
      }
      catalog={...catalog,allSidebarItems};
    }
    const records=projectModernNativeTasks(catalog,get,readAttention),byKey=new Map();
    for(const {item} of records){
      const entry=item.threadEntry;
      byKey.set(entry.key,item);
      if(entry.conversationId)byKey.set('local:'+entry.conversationId,item);
    }
    // In the compact catalog, allSidebarItems already contains the native
    // recent order, with the independent pinned section flagged separately.
    const keys=catalog?.recentRenderableThreadKeys??(catalog?.allSidebarItems||[]).filter(row=>!row.isPinned).map(row=>row.task?.key);
    return {byKey,items:limitNativeActivityItems(keys.map(key=>byKey.get(key)).filter(Boolean),Infinity)};
  }
  function enrichRankedItem(item,byKey){
    const entry=item.threadEntry,detail=entry&&(byKey?.get(entry.key)||entry.conversationId&&byKey?.get('local:'+entry.conversationId));
    return {...item,nativeSection:'priority',projectGroup:item.projectGroup||detail?.projectGroup,
      threadEntry:detail?{...detail.threadEntry,...entry,summary:entry.summary||detail.threadEntry.summary,catalogTitle:entry.catalogTitle||detail.threadEntry.catalogTitle}:entry};
  }
  function connectPriorityRecents(module,handle){
    const source=findModernActivitySource([...new Set(handle.chain.values())].filter(scope=>scope?.familyBindings instanceof Map),'codex',handle);
    const readAttention=findNativeAttentionReader(module);
    if(!source||!readAttention)return;
    const readTask=source.threads?findGraphTaskReader(module,readAttention):null;
    if(source.threads&&!readTask)return;
    const recents={items:[],byKey:new Map(),cleanup:null};
    recents.cleanup=handle.watch(({get})=>{
      if(disposed)return;
      Object.assign(recents,rankedRecentData(get(source.cell),get,readAttention,readTask));
      scheduleUIRefresh();
    });
    priorityRecents=recents;
  }
  function stopPriorityStore(){
    if(priorityRetry!==null){clearTimeout(priorityRetry);priorityRetry=null;}
    const old=priorityStore,recents=priorityRecents;priorityStore=null;priorityRecents=null;old?.cleanup?.();recents?.cleanup?.();
  }
  function retryPriorityStore(){
    if(disposed||priorityRetry!==null)return;
    priorityRetry=setTimeout(()=>{priorityRetry=null;void connectPriorityStore();},priorityRetryMs);
    priorityRetryMs=Math.min(priorityRetryMs*2,15000);
  }
  async function connectPriorityStore(){
    if(disposed||(priorityStore&&priorityRecents)||priorityConnecting||priorityRetry!==null)return;
    priorityConnecting=true;
    try{
      const handle=appStoreHandle();if(!handle)return;
      const module=await loadInitialModule();if(disposed)return;
      if(!priorityStore)try{
        const source=findRankedStore(module,handle);
        if(source){source.cleanup=source.subscribe(scheduleUIRefresh);priorityStore=source;scheduleUIRefresh();}
      }catch{} // A lazy priority selector must not block the recent catalog.
      if(!priorityRecents)connectPriorityRecents(module,handle);
    }catch{}finally{
      priorityConnecting=false;
      if(priorityStore&&priorityRecents)priorityRetryMs=1000;
      else if(!disposed){initialModulePromise=null;retryPriorityStore();} // Lazy exports can appear after startup.
    }
  }
  function readRankedSnapshot(){
    let priority=[];
    if(priorityStore)try{
      const rows=priorityStore.read();
      if(!Array.isArray(rows))throw Error('priority store unavailable');
      priority=nativeActivityTaskItems(rows).map(item=>enrichRankedItem(item,priorityRecents?.byKey));
    }catch{const old=priorityStore;priorityStore=null;old.cleanup?.();}
    if(!priorityStore||!priorityRecents)void connectPriorityStore();
    // Slice only the visible cards in mountPanel, after alias resolution and
    // manual removals, so hidden items do not consume one of the 20 slots.
    const items=[...priority,...(priorityRecents?.items||[])].filter(i=>i.threadEntry?.kind==='local'&&!isSubagentConversation(i.threadEntry.summary)&&!i.threadEntry.summary?.archived);
    return {ready:!!(priorityStore||priorityRecents),items:limitNativeActivityItems(items,Infinity),fromStore:true};
  }
  function readNativeActivitySnapshot(){
    if(!legacyActivityBuild)return readRankedSnapshot();
    discoverNativeActivityBridge();const modern=readModernActivitySnapshot();if(modern)return modern;const bridge=nativeActivityBridge;let visibleItems=null,attentionItems=[],taskRecords=null;
    if(bridge){
      try{
        const read=(index,key)=>bridge.sources[index]?bridge.sources[index].scope.store.get(bridge.sources[index].atom):bridge.fallback[key],priority=read(0,'priority'),pinned=read(1,'pinned'),groups=read(2,'groups');
        if(Array.isArray(priority)&&(nativeActivityProjection||bridge.sources[0]))visibleItems=[...priority.map(item=>({...item,nativeSection:'priority'})),...(Array.isArray(pinned)?pinned:[]).map(item=>({...item,nativeSection:'pinned'})),...(Array.isArray(groups)?groups:[]).flatMap(group=>group.items.map(item=>({...item,nativeSection:'recent'})))];
      }catch{} // Unmounting the activity view must not stop the shared native task subscription.
      try{if(bridge.attentionSource){const records=bridge.attentionSource.scope.store.get(bridge.attentionSource.atom);if(Array.isArray(records))attentionItems=nativeActivityTaskItems(records).map(item=>({...item,nativeSection:'priority'}));}}catch{}
      try{if(bridge.taskSource){const value=bridge.taskSource.scope.store.get(bridge.taskSource.atom);if(Array.isArray(value?.taskItems))taskRecords=value.taskItems;}}catch{}
    }
    // Admission/order come from native activity selectors. The persisted catalog is
    // display metadata only; ALL states come from the same native item projection.
    let catalog;
    if(visibleItems){
      // The rendered activity selector owns its order, including any completed
      // slots it retains. Add newly discovered attention tasks before history,
      // but do not let the header selector reorder existing activity slots.
      catalog=[...visibleItems.filter(item=>item.nativeSection==='priority'),...attentionItems,...visibleItems.filter(item=>item.nativeSection!=='priority')];
      saveNativeActivityCatalog(catalog,true);
    }else{
      if(attentionItems.length)saveNativeActivityCatalog(attentionItems);
      if(!nativeActivityCatalog.length&&taskRecords?.length)saveNativeActivityCatalog(nativeActivityTaskItems(taskRecords));
      catalog=[...attentionItems,...nativeActivityCatalog];
    }
    // A live page projection is also a native source when the shared task selector
    // is unavailable. Never substitute threadRuntimeStatus, Goal or runtime caches.
    const records=taskRecords??[...attentionItems,...(visibleItems||[])].map(item=>({item}));
    return {ready:!!bridge||nativeActivityCatalog.length>0,items:refreshNativeActivityCatalog(catalog,records)};
  }
  // END NATIVE ACTIVITY BRIDGE

  // BEGIN SKILL UI
  const SKILL_PINS_KEY='diy-skill-pins-v1',SKILL_FAVORITES_HIDDEN_KEY='diy-skill-favorites-hidden-v1',SKILL_DRAG_TYPE='application/x-diy-global-skill';
  let globalSkills=[],skillCatalogLoadedAt=0,skillLoadPromise=null,skillLoadError=false,skillPins=readSkillPins(),skillRetryTimer=null,skillRetryDelay=1500;
  let skillFavoritesHidden=stored(SKILL_FAVORITES_HIDDEN_KEY)==='on';
  let draggingSkill=null,skillDragActive=false,favoriteSignature='',favoriteScrollTop=0;
  function readSkillPins(){try{const data=JSON.parse(stored(SKILL_PINS_KEY,'null'));return data?.version===1?normalizeSkillPins(data.ids):[];}catch{return [];}}
  function setSkillFavoritesHidden(hidden,persist=true){
    skillFavoritesHidden=!!hidden;if(persist)save(SKILL_FAVORITES_HIDDEN_KEY,skillFavoritesHidden?'on':'off');
    if(skillFavoritesHidden&&skillRetryTimer&&!skillMenuState){clearTimeout(skillRetryTimer);timers.delete(skillRetryTimer);skillRetryTimer=null;}
    renderFavoriteRail();
    if(!skillFavoritesHidden&&skillPins.length&&!skillCatalogLoadedAt&&!skillLoadPromise&&!skillRetryTimer)void loadGlobalSkills();
  }
  function toggleSkillPinned(skill){
    skillPins=toggleSkillPin(readSkillPins(),skill.id,globalSkills);save(SKILL_PINS_KEY,JSON.stringify({version:1,ids:skillPins}));renderFavoriteRail();renderSkillMenu();
  }
  async function loadGlobalSkills(force=false){
    if(skillLoadPromise)return skillLoadPromise;if(!force&&skillCatalogLoadedAt)return;
    if(skillRetryTimer){clearTimeout(skillRetryTimer);skillRetryTimer=null;}skillLoadError=false;
    skillLoadPromise=(async()=>{
      try{
        const runtime=nativeClient||findNativeRuntimeClient();
        const client=typeof runtime?.sendRequest==='function'?runtime:await findNativeRequestClient();
        if(typeof client?.sendRequest!=='function')throw Error('Skill runtime unavailable');
        const response=await client.sendRequest('skills/list',force?{forceReload:true}:{});
        if(!Array.isArray(response?.data))throw Error('Invalid skill catalog');
        const skills=normalizeGlobalSkills(response);if(!skills.length&&response.data.some(entry=>entry.errors?.length))throw Error('Skill catalog unavailable');
        if(disposed)return;globalSkills=skills;skillCatalogLoadedAt=Date.now();skillRetryDelay=1500;
      }catch{
        if(disposed)return;skillLoadError=true;
        // Only reconnect until the first catalog arrives. No recurring skill scans.
        if(!skillCatalogLoadedAt&&((!skillFavoritesHidden&&skillPins.length)||skillMenuState)){skillRetryTimer=later(()=>{skillRetryTimer=null;void loadGlobalSkills();},skillRetryDelay);skillRetryDelay=Math.min(skillRetryDelay*2,15000);}
      }
    })().finally(()=>{skillLoadPromise=null;if(!disposed){renderFavoriteRail();renderSkillMenu();}});
    return skillLoadPromise;
  }
  function skillReferenceText(skill){return '[$'+skill.name+']('+skill.path.replace(/\\/g,'/')+')';}
  function skillReferenceHtml(skill){const node=document.createElement('span');node.setAttribute('skill-mention-name',skill.name);node.setAttribute('skill-mention-display-name',skill.displayName);node.setAttribute('skill-mention-path',skill.path);node.setAttribute('title',skill.description);node.textContent='$'+skill.name;return '<p>'+node.outerHTML+' </p>';}
  async function insertSkillIntoComposer(skill,composer=visibleComposer()){
    if(disposed||!composer?.isConnected||composer.getAttribute('contenteditable')==='false'){notifySkill('请选择一个可输入的会话');return false;}
    // Only use entries from the loaded catalog. Do not send, overwrite the draft,
    // or touch the system clipboard. The native paste handler creates the token.
    if(!globalSkills.some(entry=>entry.id===skill.id&&entry.path===skill.path))return false;
    const before=composer.querySelectorAll('[skill-mention-name]').length;
    try{
      const transfer=new DataTransfer();transfer.setData('text/plain',skillReferenceText(skill));transfer.setData('text/html',skillReferenceHtml(skill));
      composer.focus({preventScroll:true});composer.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:transfer}));
      await new Promise(resolve=>setTimeout(resolve,0));
      if(disposed||!composer.isConnected)return false;
      const inserted=composer.querySelectorAll('[skill-mention-name]').length>before&&Array.from(composer.querySelectorAll('[skill-mention-path]')).some(node=>node.getAttribute('skill-mention-path')===skill.path);
      notifySkill(inserted?'已加入输入框，未发送':'当前输入框无法插入 Skill，请重试');return inserted;
    }catch{notifySkill('当前输入框无法插入 Skill，请重试');return false;}
  }
  function makeSkillAddButton(skill){
    const add=button('+',L('添加到当前会话')+' · '+skill.displayName);add.className='diy-skill-add';add.dataset.diySkillAdd=skill.id;add.setAttribute('aria-label',add.title);
    // Keep the native editor's selection when pressing + with a mouse.
    add.onpointerdown=event=>event.preventDefault();
    add.onclick=async event=>{event.preventDefault();event.stopPropagation();if(add.disabled)return;add.disabled=true;try{await insertSkillIntoComposer(skill);}finally{add.disabled=false;}};
    return add;
  }
  function bindSkillDrag(card,skill){
    card.draggable=true;
    card.ondragstart=event=>{draggingSkill=skill;skillDragActive=true;event.dataTransfer.effectAllowed='copy';event.dataTransfer.setData(SKILL_DRAG_TYPE,JSON.stringify({id:skill.id,path:skill.path}));event.dataTransfer.setData('text/plain',skillReferenceText(skill));event.dataTransfer.setData('text/html',skillReferenceHtml(skill));};
    card.ondragend=()=>{draggingSkill=null;skillDragActive=false;clearSkillDropHighlight();};
  }
  function renderFavoriteRail(){
    const favorites=selectFavoriteSkills(globalSkills,skillPins),signature=JSON.stringify([uiLanguage,skillFavoritesHidden,skillCatalogLoadedAt,skillLoadError,!!skillLoadPromise,favorites.map(skill=>[skill.id,skill.displayName])]);
    if(signature===favoriteSignature)return;favoriteSignature=signature;performanceStats.favoritePaints++;
    const scroll=favoriteList.hidden?favoriteScrollTop:favoriteList.scrollTop;favoriteScrollTop=scroll;favoriteTitle.textContent=L('收藏 Skill')+(favorites.length?' · '+favorites.length:'');favoriteRail.setAttribute('aria-label',L('收藏 Skill'));manageFavorites.title=L('管理收藏');manageFavorites.setAttribute('aria-label',manageFavorites.title);
    favoriteRail.setAttribute('data-diy-collapsed',String(skillFavoritesHidden));favoriteList.hidden=skillFavoritesHidden;manageFavorites.hidden=skillFavoritesHidden;
    favoriteToggle.textContent=L(skillFavoritesHidden?'显示':'隐藏');favoriteToggle.title=L(skillFavoritesHidden?'显示收藏 Skill':'隐藏收藏 Skill');favoriteToggle.setAttribute('aria-label',favoriteToggle.title);favoriteToggle.setAttribute('aria-expanded',String(!skillFavoritesHidden));
    // Keep a compact restore button; hidden rows do not repaint or lose scroll position.
    if(skillFavoritesHidden){queueAnchorRect();return;}
    const fragment=document.createDocumentFragment();
    for(const skill of favorites){
      const row=document.createElement('div');row.className='diy-favorite-row';row.dataset.diyFavoriteSkill=skill.id;row.title=skill.displayName+'\n'+skill.description;
      const name=document.createElement('span');name.className='diy-favorite-name';name.textContent=skill.displayName;row.append(name,makeSkillAddButton(skill));bindSkillDrag(row,skill);fragment.append(row);
    }
    if(!favorites.length){const empty=button(L(skillLoadError?'Skill 读取失败，请点击刷新重试':skillPins.length&&!skillCatalogLoadedAt?'正在读取全局 Skill…':'还没有收藏，点击“管理收藏”添加'));empty.style.cssText='border:0;background:transparent;padding:10px 2px;opacity:.7;line-height:1.6;font-size:11px;text-align:left;';empty.onclick=()=>{openSkillMenu('all');if(skillLoadError)void loadGlobalSkills(true);};fragment.append(empty);}
    favoriteList.replaceChildren(fragment);favoriteList.scrollTop=scroll;queueAnchorRect();
  }
  function openSkillMenu(view='favorites'){
    closeRecentMenu();
    const menu=document.createElement('section');menu.id='diy-global-skills';menu.setAttribute('role','dialog');menu.setAttribute('aria-label',L('全局 Skill'));
    const heading=document.createElement('header');heading.style.cssText='display:flex;align-items:center;gap:10px;flex-shrink:0';
    const title=document.createElement('strong');title.style.cssText='flex:1;font-size:15px';
    const refresh=button('↻',L('刷新 Skill'));refresh.onclick=()=>void loadGlobalSkills(true);
    const close=button('×',L('关闭'));close.onclick=closeRecentMenu;heading.append(title,refresh,close);
    const controls=document.createElement('div');controls.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-shrink:0';
    const favorites=button(L('已收藏')),all=button(L('管理收藏'));
    for(const tab of [favorites,all]){tab.style.cssText='border:1px solid #7776;border-radius:6px;background:transparent;padding:7px 10px;';controls.append(tab);}
    const search=document.createElement('input');search.type='search';search.placeholder=L('搜索 Skill 名称或说明');search.setAttribute('aria-label',search.placeholder);search.style.flex='1';controls.append(search);
    const list=document.createElement('div');list.className='diy-skill-catalog';list.setAttribute('role','list');
    const status=document.createElement('div');status.style.cssText='font-size:11px;opacity:.7;flex-shrink:0;';status.setAttribute('role','status');
    menu.append(heading,controls,list,status);document.body.append(menu);recentMenu=menu;skillMenuState={menu,title,refresh,favorites,all,search,list,status,view,signature:''};
    for(const [tab,mode]of [[favorites,'favorites'],[all,'all']])tab.onclick=()=>{if(!skillMenuState)return;skillMenuState.view=mode;list.scrollTop=0;renderSkillMenu();};
    search.oninput=()=>{list.scrollTop=0;renderSkillMenu();};skillsButton.setAttribute('aria-expanded','true');
    positionSkillMenu();renderSkillMenu();void loadGlobalSkills();search.focus({preventScroll:true});
  }
  function positionSkillMenu(){if(!skillMenuState)return;const menu=skillMenuState.menu,rect=skillsButton.getBoundingClientRect();menu.style.right=Math.max(12,window.innerWidth-rect.right)+'px';menu.style.bottom=Math.max(20,Math.min(window.innerHeight-menu.offsetHeight-20,window.innerHeight-rect.top+8))+'px';}
  listen(window,'resize',positionSkillMenu);
  function makeSkillCard(skill){
    const pinned=skillPins.includes(skill.id),card=document.createElement('article');card.className='diy-skill-card';card.dataset.diySkillId=skill.id;card.dataset.diySkillPinned=String(pinned);card.setAttribute('role','listitem');
    const head=document.createElement('header'),name=document.createElement('strong');name.textContent=skill.displayName;
    const pin=button(pinned?'★':'☆',L(pinned?'取消收藏':'收藏'));pin.className='diy-skill-pin';pin.dataset.diySkillPin=skill.id;pin.setAttribute('aria-pressed',String(pinned));pin.setAttribute('aria-label',pin.title+' · '+skill.displayName);pin.onclick=()=>toggleSkillPinned(skill);
    head.append(name,pin,makeSkillAddButton(skill));const description=document.createElement('p');description.textContent=skill.description;description.title=skill.description;card.append(head,description);bindSkillDrag(card,skill);return card;
  }
  function renderSkillMenu(){
    const state=skillMenuState;if(!state||skillDragActive)return;
    const query=state.search.value.trim().toLocaleLowerCase(),favorites=selectFavoriteSkills(globalSkills,skillPins),source=state.view==='all'?globalSkills:favorites;
    const matches=source.filter(skill=>!query||(skill.name+' '+skill.displayName+' '+skill.description).toLocaleLowerCase().includes(query));
    const signature=JSON.stringify([state.view,query,uiLanguage,skillPins,skillCatalogLoadedAt,!!skillLoadPromise,skillLoadError]);if(state.signature===signature)return;state.signature=signature;
    state.title.textContent=L('全局 Skill')+' · '+matches.length;state.refresh.disabled=!!skillLoadPromise;state.favorites.textContent=L('已收藏')+' ('+favorites.length+')';state.all.textContent=L('管理收藏')+' ('+globalSkills.length+')';
    for(const [tab,mode]of [[state.favorites,'favorites'],[state.all,'all']]){tab.setAttribute('aria-pressed',String(state.view===mode));tab.style.borderColor=state.view===mode?'#60a5fa':'#7776';}
    const scroll=state.list.scrollTop;state.list.replaceChildren(...matches.map(makeSkillCard));state.list.scrollTop=scroll;
    state.status.textContent=L(skillLoadError?'Skill 读取失败，请点击刷新重试':skillLoadPromise?'正在读取全局 Skill…':'收藏数量不限')+' · '+L('添加到当前会话')+' +';
    if(!matches.length){const empty=document.createElement('div');empty.style.cssText='grid-column:1/-1;padding:24px 6px;opacity:.65;';empty.textContent=L(skillLoadPromise?'正在读取全局 Skill…':state.view==='favorites'?'还没有收藏，点击“管理收藏”添加':'没有匹配的 Skill');state.list.append(empty);}
  }
  function skillDropComposer(target){if(!(target instanceof Element))return null;return target.closest('[data-codex-composer]')||target.closest('[data-composer-surface-variant]')?.querySelector('[data-codex-composer]')||null;}
  function isSkillDrag(event){return !!draggingSkill||Array.from(event.dataTransfer?.types||[]).includes(SKILL_DRAG_TYPE);}
  function clearSkillDropHighlight(){for(const composer of document.querySelectorAll('[data-diy-skill-drop]'))composer.removeAttribute('data-diy-skill-drop');}
  function onSkillDragOver(event){if(!isSkillDrag(event))return;const composer=skillDropComposer(event.target);if(!composer||composer.getAttribute('contenteditable')==='false')return;event.preventDefault();event.dataTransfer.dropEffect='copy';clearSkillDropHighlight();composer.setAttribute('data-diy-skill-drop','true');}
  function onSkillDragLeave(event){if(!isSkillDrag(event))return;const composer=skillDropComposer(event.target);if(composer&&!composer.closest('[data-composer-surface-variant]')?.contains(event.relatedTarget))composer.removeAttribute('data-diy-skill-drop');}
  async function onSkillDrop(event){
    if(!isSkillDrag(event))return;const composer=skillDropComposer(event.target);if(!composer)return;
    event.preventDefault();event.stopImmediatePropagation();clearSkillDropHighlight();let payload=draggingSkill;try{payload=JSON.parse(event.dataTransfer?.getData(SKILL_DRAG_TYPE)||'null')||payload;}catch{}
    const skill=globalSkills.find(item=>item.id===payload?.id&&item.path===payload?.path);if(skill)await insertSkillIntoComposer(skill,composer);draggingSkill=null;skillDragActive=false;
  }
  listen(document,'dragover',onSkillDragOver,true);listen(document,'dragleave',onSkillDragLeave,true);listen(document,'drop',onSkillDrop,true);
  // END SKILL UI
  function setQuickBarEnabled(value){quickBarEnabled=!!value;save('diy-quickbar-enabled',value?'on':'off');mountPanel();}
  function setAllowDismissedReturn(value){allowDismissedReturn=!!value;save('diy-dismissed-recent-return-on-update',value?'on':'off');}
  function setUiLanguagePreference(value){if(!['auto','zh','en'].includes(value))return;uiLanguagePreference=value;save(UI_LANGUAGE_KEY,value);uiLanguage=detectUiLanguage();recentRange='';favoriteSignature='';settingsButton.title=L('侧栏增强设置');settingsButton.setAttribute('aria-label',settingsButton.title);settingsFormRefresh?.();mountPanel();renderSkillMenu();}
  function showSettings(){
    const existing=document.getElementById(settingsId);if(existing){existing.remove();settingsFormRefresh=null;return;}
    const form=document.createElement('form');form.id=settingsId;form.style.cssText='position:fixed;right:12px;bottom:78px;z-index:2147483647;width:min(340px,calc(100vw - 24px));box-sizing:border-box;max-height:calc(100vh - 100px);overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;background:var(--color-background,#202123);color:inherit;border:1px solid #7778;border-radius:8px;box-shadow:0 8px 30px #0008;font:12px system-ui;';
    const title=document.createElement('strong');title.textContent=L('侧栏增强设置');
    const hint=document.createElement('small');hint.textContent=L(showUsageApi?'只保留快捷栏、额度、Skill 和后台恢复':'快捷会话、Skill 收藏和后台恢复');hint.style.opacity='.65';form.append(title,hint);
    function check(label,value,change){const row=document.createElement('label');row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;';row.append(document.createTextNode(L(label)));const input=document.createElement('input');input.type='checkbox';input.checked=value;input.onchange=()=>change(input.checked);row.append(input);form.append(row);}
    check('输入框下方快捷会话栏',quickBarEnabled,setQuickBarEnabled);check('移除的会话有新任务后回到快捷栏',allowDismissedReturn,setAllowDismissedReturn);
    const language=document.createElement('select');language.setAttribute('aria-label',L('界面语言'));
    for(const [value,label]of [['auto','跟随 Codex'],['zh','简体中文'],['en','English']]){const option=document.createElement('option');option.value=value;option.textContent=L(label);language.append(option);}language.value=uiLanguagePreference;language.onchange=()=>{setUiLanguagePreference(language.value);form.remove();showSettings();};form.append(language);
    const inputStyle='box-sizing:border-box;min-width:0;width:100%;padding:7px;border:1px solid #7777;border-radius:5px;background:var(--color-background,#202123);color:inherit;';
    language.style.cssText=inputStyle;
    if(showUsageApi){
      const address=document.createElement('input');address.type='url';address.required=true;address.placeholder=L('额度接口地址');address.setAttribute('aria-label',address.placeholder);address.value=window.__diyUsageConfig?.url||'';
      const key=document.createElement('input');key.type='password';key.autocomplete='new-password';key.placeholder=L(window.__diyUsageConfig?.configured?'额度密钥已保存，留空保持不变':'输入额度密钥');key.setAttribute('aria-label',L('额度密钥'));
      address.style.cssText=key.style.cssText=inputStyle;
      const submit=button(L('保存额度设置'));submit.type='submit';form.append(address,key,submit);
      form.onsubmit=event=>{event.preventDefault();try{const url=new URL(address.value);if(!['http:','https:'].includes(url.protocol))throw Error();if(!key.value.trim()&&!window.__diyUsageConfig?.configured)throw Error();window.__diyUsageConfigRequest={id:Date.now().toString(36),url:url.origin,key:key.value.trim()};key.value='';submit.disabled=true;submit.textContent=L('正在保存并刷新…');}catch{submit.textContent=L('请输入有效的 HTTP 或 HTTPS 地址。');}};
    }
    const restore=button(L('恢复已移除或隐藏的会话'));restore.onclick=()=>{restoreDismissedQuickItems();mountPanel();};
    const close=button(L('关闭'));close.onclick=()=>{form.remove();settingsFormRefresh=null;};
    form.append(restore,close);
    document.body.append(form);
  }


  function mountPanel(){
    if(disposed)return;performanceStats.uiRefreshes++;
    if(!nativeClient&&!runtimeConnecting)void connectRuntime();
    const activeId=selectedThreadId(),snapshot=readNativeActivitySnapshot(),aliases=new Map([...recentThreadAliases].map(([id,alias])=>[alias.clientThreadId,id]));
    const metadata=[];
    for(const chat of nativeClient?.getCachedConversations?.()||[])if(chat.sessionId)aliases.set(chat.id,chat.sessionId);
    for(const row of snapshot.fromStore?[]:nativeActivityRowDetails()){aliases.set(row.nativeId,row.id);if(row.title)metadata.push(row);}
    const nativeItems=projectNativeActivity(snapshot.items,metadata,activeId,aliases);
    let dismissedChanged=false,manualHidesChanged=false;
    for(const item of nativeItems){
      if(item.nativeId!==item.id){
        recentThreadAliases.set(item.id,{clientThreadId:item.nativeId,projectId:item.projectId,title:item.title});
        if(dismissedRecent.delete(item.nativeId)){dismissedRecent.add(item.id);dismissedAt[item.id]=Math.max(dismissedAt[item.id]||0,dismissedAt[item.nativeId]||0);delete dismissedAt[item.nativeId];dismissedChanged=true;}
        if(manuallyHiddenRunning.delete(item.nativeId)){manuallyHiddenRunning.add(item.id);manualHidesChanged=true;}
      }
      if(item.running){for(const id of [item.id,item.nativeId])if(dismissedRecent.delete(id)){delete dismissedAt[id];dismissedChanged=true;}}
      else if(allowDismissedReturn&&dismissedRecent.has(item.id)&&item.nativeActivityAt>(dismissedAt[item.id]||0)){dismissedRecent.delete(item.id);delete dismissedAt[item.id];dismissedChanged=true;}
    }
    if(dismissedChanged)saveDismissed();if(manualHidesChanged)saveManualQuickHides();
    allQuickItems=nativeItems;
    recentItems=limitNativeActivityCards(nativeItems.filter(item=>!manuallyHiddenRunning.has(item.id)&&(item.running||!dismissedRecent.has(item.id))));recentOrder=recentItems.map(item=>item.id);recentActiveId=activeId;
    if(!mountRecentBarAnchor())return;
    recentBar.hidden=!quickBarEnabled;mountUsageBox();renderFavoriteRail();
    if(quickBarEnabled){renderRecentWindow();revealActiveCard();}
    if(!skillFavoritesHidden&&skillPins.length&&!skillCatalogLoadedAt&&!skillLoadPromise&&!skillRetryTimer)void loadGlobalSkills();
  }
  function refreshSnapshot(keys){if(keys.includes('__diyUsage'))mountUsageBox();}
  function scheduleUIRefresh(){if(disposed||uiRefreshTimer!==null)return;uiRefreshTimer=setTimeout(()=>{uiRefreshTimer=null;if(!disposed)mountPanel();},200);}
  const layoutSelectors='#app-shell-sidebar,[data-app-action-sidebar-thread-active="true"],[data-app-shell-active-page],[data-app-shell-main-surface],[data-app-shell-focus-area="main"],[role="tabpanel"],[data-composer-surface-variant],[data-codex-composer],[data-codex-composer-request],[data-codex-composer-request-navigation],[data-request-input-other-row],[data-request-input-skip]';
  const layoutSignals=new Set(['data-app-action-sidebar-thread-active','data-app-shell-active-page','data-codex-composer-request','data-codex-composer-request-navigation','data-request-input-other-row','data-request-input-skip']);
  function affectsAddonLayout(record){
    if(pluginMutation(record))return false;if(legacyActivityBuild)return true;
    const surface=node=>node?.nodeType===1&&(node.matches(layoutSelectors)||!!node.querySelector(layoutSelectors));
    if(record.type==='attributes')return layoutSignals.has(record.attributeName)||surface(record.target);
    return [...record.addedNodes,...record.removedNodes].some(surface);
  }
  let lastUiPath=location.pathname;
  const uiObserver=new MutationObserver(records=>{
    if(disposed)return;const path=location.pathname,changed=lastUiPath!==path;lastUiPath=path;
    if(changed||records.some(affectsAddonLayout))scheduleUIRefresh();
  });
  uiObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:[...layoutSignals,'hidden','inert','aria-hidden']});
  listen(document,'visibilitychange',()=>{if(!document.hidden)scheduleUIRefresh();});
  listen(window,'storage',event=>{
    if(event.key===MANUAL_QUICK_HIDE_KEY)manuallyHiddenRunning=parseIds(event.newValue);
    else if(event.key==='diy-dismissed-recent-conversations')dismissedRecent=parseIds(event.newValue);
    else if(event.key==='diy-dismissed-recent-at')dismissedAt=parseObject(event.newValue);
    else if(event.key===SKILL_FAVORITES_HIDDEN_KEY){setSkillFavoritesHidden(event.newValue==='on',false);return;}
    else if(event.key===SKILL_PINS_KEY){skillPins=readSkillPins();renderFavoriteRail();renderSkillMenu();}
    else return;scheduleUIRefresh();
  });
  function dispose(){
    if(disposed)return;disposed=true;stopPriorityStore();disposeModernActivityBridge();disposeNativeActivityBridge();nativeUnsubscribe?.();cancelRecentBottomJump();recentNavigationRequest++;
    uiObserver.disconnect();anchorResizeObserver.disconnect();if(anchorRectFrame)cancelAnimationFrame(anchorRectFrame);if(uiRefreshTimer!==null)clearTimeout(uiRefreshTimer);
    for(const id of timers)clearTimeout(id);timers.clear();for(const cleanup of cleanups)cleanup();
    clearSkillDropHighlight();closeRecentMenu();document.getElementById(settingsId)?.remove();compactCSS.remove();recentDock.remove();skillNotice.remove();window[KEY]={version:VERSION,disposed:true};
  }
  window[KEY]={version:VERSION,dispose,refreshUI:mountPanel,refreshSnapshot,setQuickBarEnabled,setAllowDismissedReturn,setUiLanguagePreference,
    get quickBarEnabled(){return quickBarEnabled;},get allowDismissedReturn(){return allowDismissedReturn;},get uiLanguage(){return uiLanguage;},get uiLanguagePreference(){return uiLanguagePreference;},get performanceStats(){return {...performanceStats};},get runtimeConnected(){return !!nativeClient;},
    getActiveThreadId:()=>recentActiveId,getObservedRunningIds:()=>recentItems.filter(item=>item.running).map(item=>item.id),
    getQuickbarState:()=>({visible:recentItems.map(item=>({id:item.id,state:item.state,active:item.active,nativeAttention:item.nativeAttention})),nativeSubscribed:!!(priorityStore||modernActivityBridge?.cleanup||nativeActivityBridge?.cleanups.length),recentsSubscribed:!!priorityRecents,source:legacyActivityBuild?'native-activity':'native-priority-store'}),
    getSkillPanelState:()=>({favoritesHidden:skillFavoritesHidden,loaded:!!skillCatalogLoadedAt,loading:!!skillLoadPromise,error:skillLoadError,count:globalSkills.length,pinned:skillPins.slice(),favorites:selectFavoriteSkills(globalSkills,skillPins).map(skill=>({id:skill.id,name:skill.name})),limit:null})
  };
  mountPanel();void connectRuntime();
})();
