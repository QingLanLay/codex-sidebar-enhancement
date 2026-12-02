'use strict';
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/sidebar-toggle.js','utf8');
function section(from,to){const start=source.indexOf(from),end=source.indexOf(to,start);assert(start>=0&&end>start);return source.slice(start,end);}
const setter=section('  function setSkillFavoritesHidden(','  function toggleSkillPinned(');
function context(extra={}){
  const calls={saved:[],cleared:[],renders:0,loads:0};
  const c=vm.createContext({skillFavoritesHidden:false,SKILL_FAVORITES_HIDDEN_KEY:'diy-skill-favorites-hidden-v1',skillPins:['favorite'],skillCatalogLoadedAt:1,skillLoadPromise:null,skillRetryTimer:null,skillMenuState:null,timers:new Set(),save:(...x)=>calls.saved.push(x),clearTimeout:x=>calls.cleared.push(x),renderFavoriteRail:()=>calls.renders++,loadGlobalSkills:()=>calls.loads++,...extra});
  vm.runInContext(setter,c);return {c,calls};
}
test('收藏栏默认显示，重新初始化沿用已保存的隐藏开关',()=>{
  for(const [value,expected]of [[null,false],['off',false],['on',true]]){
    const keys=[];const c=vm.createContext({stored:key=>{keys.push(key);return value;},readSkillPins:()=>[]});
    vm.runInContext(section('  const SKILL_PINS_KEY=','  function readSkillPins('),c);
    assert.equal(vm.runInContext('skillFavoritesHidden',c),expected);
    assert.deepEqual(keys,['diy-skill-favorites-hidden-v1']);
  }
});
test('显示隐藏仅保存自己的开关，不修改收藏或重复请求已缓存目录',()=>{
  const {c,calls}=context();c.setSkillFavoritesHidden(true);c.setSkillFavoritesHidden(false);
  assert.deepEqual(calls.saved,[['diy-skill-favorites-hidden-v1','on'],['diy-skill-favorites-hidden-v1','off']]);
  assert.deepEqual(c.skillPins,['favorite']);assert.equal(calls.renders,2);assert.equal(calls.loads,0);assert.equal(c.skillFavoritesHidden,false);
});
test('跨窗口同步开关不回写存储，显示未加载的收藏时才读取目录',()=>{
  const {c,calls}=context({skillCatalogLoadedAt:0});c.setSkillFavoritesHidden(true,false);assert.equal(calls.loads,0);
  c.setSkillFavoritesHidden(false,false);assert.equal(calls.loads,1);assert.deepEqual(calls.saved,[]);
  assert(source.includes("else if(event.key===SKILL_FAVORITES_HIDDEN_KEY){setSkillFavoritesHidden(event.newValue==='on',false);return;}"));
  assert(source.includes('if(!skillFavoritesHidden&&skillPins.length&&!skillCatalogLoadedAt&&!skillLoadPromise&&!skillRetryTimer)'));
});
test('隐藏收藏栏取消专用重试，但不妨碍已打开的完整 Skill 面板',()=>{
  const first=context({skillCatalogLoadedAt:0,skillRetryTimer:42,timers:new Set([42])});
  first.c.setSkillFavoritesHidden(true);assert.deepEqual(first.calls.cleared,[42]);assert.equal(first.c.skillRetryTimer,null);assert.equal(first.c.timers.size,0);assert.equal(first.calls.loads,0);
  const second=context({skillCatalogLoadedAt:0,skillRetryTimer:42,skillMenuState:{},timers:new Set([42])});
  second.c.setSkillFavoritesHidden(true);assert.deepEqual(second.calls.cleared,[]);assert.equal(second.c.skillRetryTimer,42);
});
test('隐藏后保留显示按钮、停止列表重绘，重新显示恢复滚动位置',()=>{
  const element=()=>({attrs:{},setAttribute(key,value){this.attrs[key]=value;}});
  let scroll=47,paints=0,anchors=0;
  const favoriteList={hidden:false,get scrollTop(){return this.hidden?0:scroll;},set scrollTop(value){scroll=value;},replaceChildren(){paints++;}};
  const c=vm.createContext({uiLanguage:'zh',skillFavoritesHidden:false,skillCatalogLoadedAt:1,skillLoadError:false,skillLoadPromise:null,skillPins:[],globalSkills:[],favoriteSignature:'',favoriteScrollTop:0,performanceStats:{favoritePaints:0},L:x=>x,selectFavoriteSkills:()=>[],favoriteList,favoriteRail:element(),favoriteTitle:element(),manageFavorites:element(),favoriteToggle:element(),queueAnchorRect:()=>anchors++,document:{createDocumentFragment:()=>({append(){}})},button:()=>({style:{}})});
  vm.runInContext(section('  function renderFavoriteRail(','  function openSkillMenu('),c);
  c.renderFavoriteRail();assert.equal(paints,1);
  c.skillFavoritesHidden=true;c.renderFavoriteRail();
  assert.equal(favoriteList.hidden,true);assert.equal(c.manageFavorites.hidden,true);assert.equal(c.favoriteToggle.textContent,'显示');assert.equal(c.favoriteToggle.attrs['aria-expanded'],'false');assert.equal(c.favoriteRail.attrs['data-diy-collapsed'],'true');assert.equal(paints,1);
  c.skillLoadError=true;c.renderFavoriteRail();assert.equal(paints,1);assert.equal(c.favoriteScrollTop,47);
  c.skillFavoritesHidden=false;c.renderFavoriteRail();
  assert.equal(favoriteList.hidden,false);assert.equal(c.manageFavorites.hidden,false);assert.equal(c.favoriteToggle.textContent,'隐藏');assert.equal(c.favoriteToggle.attrs['aria-expanded'],'true');assert.equal(favoriteList.scrollTop,47);assert.equal(paints,2);assert.equal(anchors,4);
  assert(source.includes('#diy-quickbar-dock #diy-skill-favorites[data-diy-collapsed="true"]{height:auto;}'));
});
