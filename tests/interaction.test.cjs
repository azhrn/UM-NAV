const assert = require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const site=path.join(__dirname,'../site');
const read=file=>fs.readFileSync(path.join(site,file),'utf8');
class Element {
  constructor(tag='div') {this.tagName=tag;this.children=[];this.attributes={};this.dataset={};this.style={};this.listeners={};this.value='';this.textContent='';this.hidden=false;this.clientWidth=350;this.clientHeight=400;this.scrollLeft=0;this.scrollTop=0;this.classList={add(){},remove(){}};}
  setAttribute(k,v){this.attributes[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=String(v);}
  getAttribute(k){return this.attributes[k]??null;}
  hasAttribute(k){return Object.hasOwn(this.attributes,k);}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  get childElementCount(){return this.children.length;}
  get offsetWidth(){return parseFloat(this.style.width)||350;}
  getBoundingClientRect(){return {left:0,top:0,width:this.offsetWidth,height:400};}
  addEventListener(k,v){this.listeners[k]=v;}
  querySelectorAll(selector){
    const check=e=>selector==='button'?e.tagName==='button':selector.startsWith('[')?e.hasAttribute(selector.slice(1,-1).split('=')[0]):false;
    return this.children.flatMap(e=>[...(check(e)?[e]:[]),...e.querySelectorAll(selector)]);
  }
  closest(selector){const key=selector.slice(1,-1);return this.hasAttribute(key)?this:this.parent?.closest(selector)||null;}
  scrollTo({left,top}){this.scrollLeft=left;this.scrollTop=top;}
  focus(){}
  showModal(){this.open=true;}
  close(){this.open=false;this.listeners.close?.();}
}
const html=read('index.html'),els={};
for(const m of html.matchAll(/<([a-z0-9]+)\b[^>]*\bid="([^"]+)"/g))els[m[2]]=new Element(m[1]);
for(const [container,attr,values] of [['blocks','data-block',['a','b']],['levels','data-level',['ground','floor1','floor2']],['filters','data-filter',['all','lecture','lab','toilet']]])
for(const value of values){const b=new Element('button');b.setAttribute(attr,value);els[container].append(b);}
const prefs=new Map();
const location={href:'https://test.example/',origin:'https://test.example'};
const ctx=vm.createContext({
  document:{documentElement:{dataset:{theme:'light'}},title:'',getElementById:id=>els[id]||null,
    createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag),querySelectorAll:()=>[]},
  window:{addEventListener(){},prompt(){}},
  localStorage:{getItem:key=>prefs.get(key),setItem:(key,val)=>prefs.set(key,val)},
  location,history:{replaceState:(_,__,url)=>{location.href=url.href;}},
  getComputedStyle:()=>({paddingLeft:"20px",paddingRight:"20px",paddingTop:"20px",paddingBottom:"20px"}),
  console,URL,clearTimeout,setTimeout,navigator:{}
});
vm.runInContext(['places.js','map-data.js','i18n.js','graph.js','app.js'].map(read).join('\n'),ctx);
const state=()=>vm.runInContext('({floor:floor.id,active:active?.id,origin:origin?.id,manual:manualOrigin?.id,scale,language,routeStageIndex,sheetExpanded,stages:buildRouteStages(currentRoute).map(s=>s.floor)})',ctx);
const event=(target)=>({target,preventDefault(){}});
const clickMap=id=>{
  const target=els['map-labels'].children.find(e=>e.dataset.place===id);
  assert.ok(target,'room hit target '+id);
  els['map-labels'].listeners.click(event(target));
};
assert.equal(state().floor,'b1');
assert.equal(vm.runInContext('fitWidth()',ctx),310,'Fit subtracts both map insets');
clickMap('b1-mm7');assert.equal(state().active,'b1-mm7');assert.equal(state().origin,'b1-main');
assert.ok(els.route.children.length>0 || els['route-steps'].children.length>0);
els['origin-select'].listeners.change({target:{value:'a-ground-entrance-lby'}});
assert.equal(state().origin,'a-ground-entrance-lby');assert.equal(state().manual,'a-ground-entrance-lby');
assert.ok(els['route-steps'].children.some(e=>/ground-floor passage/i.test(e.children[0].textContent)));
assert.equal(state().floor,'a-ground');
assert.equal(state().routeStageIndex,0);
assert.equal(els['stage-navigator'].hidden,false);
assert.equal(els['previous-stage'].disabled,true);
assert.equal(els['transition-marker'].hidden,false);
const stages=Array.from(state().stages);
assert.deepEqual(stages,['a-ground','b-ground','b1']);
assert.equal(els['next-stage'].textContent,'Next block');
for(let i=1;i<stages.length;i++){
  els['next-stage'].onclick();
  assert.equal(state().floor,stages[i]);assert.equal(state().routeStageIndex,i);
  assert.equal(els['arrival-marker'].hidden,false);
}
assert.equal(els['next-stage'].disabled,true);
assert.equal(els.destination.hidden,false);
assert.equal(els.destination.style.left,100 * 581.5 / 645 + '%');
els['previous-stage'].onclick();assert.equal(state().floor,stages.at(-2));
els['route-steps'].children[0].children[0].onclick();assert.equal(state().floor,'a-ground');
els.blocks.listeners.click(event(els.blocks.children[1]));
// If the browsed floor is not on the route, the resume control restores the selected stage.
if(!stages.includes(state().floor)){
  assert.equal(els['resume-stage'].hidden,false);els['resume-stage'].onclick();assert.equal(state().floor,'a-ground');
}
els['sheet-toggle'].onclick();assert.equal(state().sheetExpanded,true);
assert.equal(els['sheet-toggle'].getAttribute('aria-expanded'),'true');
els['sheet-toggle'].onclick();assert.equal(state().sheetExpanded,false);
els['origin-select'].listeners.change({target:{value:''}});
assert.equal(state().origin,'b1-main');assert.equal(state().manual,undefined);
els.blocks.listeners.click(event(els.blocks.children[0]));els.levels.listeners.click(event(els.levels.children[0]));
clickMap('a-ground-bilik-kuliah-1');assert.equal(state().origin,'a-ground-entrance-lby');
els['language-toggle'].listeners.click();assert.equal(state().language,'ms');assert.equal(prefs.get('um-nav-language'),'ms');
assert.ok(els.selected.textContent.includes('Bilik Kuliah'));
assert.ok(els['origin-hint'].textContent.includes('Pintu Masuk Utama Blok A'));
assert.ok(els['route-steps'].children.some(e=>/Ikuti/i.test(e.children[0].textContent)));
els['language-toggle'].listeners.click();assert.equal(state().language,'en');
els.viewport.listeners.wheel({deltaY:-300,deltaMode:0,clientX:150,clientY:150,preventDefault(){}});
assert.ok(state().scale>1);els.fit.onclick();assert.equal(state().scale,1);
const touch=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y});
els.viewport.listeners.pointerdown(touch(1,100,100));
els.viewport.listeners.pointerdown(touch(2,200,100));
els.viewport.listeners.pointermove(touch(2,250,100));
assert.ok(state().scale>1,'pinch zoom');
els.viewport.listeners.pointerup(touch(1,100,100));els.viewport.listeners.pointerup(touch(2,250,100));
els.fit.onclick();assert.equal(state().scale,1);
els.search.value='Robotics Lab';els.search.listeners.input();assert.ok(els.results.children.length>0);
els.search.value='Makmal Robotik';els.search.listeners.input();assert.ok(els.results.children.length>0);
assert.ok(!els.scan && !els.scanner && !els['checkpoint-form']);
assert.doesNotMatch(read('app.js'),/getUserMedia|BarcodeDetector/);
els['origin-select'].listeners.change({target:{value:'b1-main'}});
assert.equal(state().origin,'b1-main');
assert.equal(new URL(location.href).searchParams.get('start'),'b1-main');
els['clear-route'].onclick();assert.equal(state().active,undefined);assert.equal(state().origin,'b1-main');
console.log('PASS: map click, automatic block entrance, explicit start, ground-floor crossing, bilingual labels and instructions, wheel and pinch zoom, bilingual search, stage navigation, route markers, mobile sheet toggle, no QR scanner, clear destination');
