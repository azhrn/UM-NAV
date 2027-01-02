const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const site = path.join(__dirname, '../site');
const read = file => fs.readFileSync(path.join(site, file), 'utf8');
const app = read('app.js');
const context = vm.createContext({document:{getElementById:()=>({})},console, URL});
vm.runInContext(read('places.js')+'\n'+read('map-data.js')+'\n'+read('i18n.js')+'\n'+read('graph.js')+'\n'+app.slice(0,app.indexOf('function renderRoute(')), context);
const {floors,places,roomApproaches,routingGraph,shortestPath,searchable,normalize,defaultOrigin,mapLabels,buildRouteStages} =
  vm.runInContext('({floors,places,roomApproaches,routingGraph,shortestPath,searchable,normalize,defaultOrigin,mapLabels,buildRouteStages})',context);
const entries = ['a-ground-entrance-lby','b1-main'];
const priorities = Object.keys(roomApproaches).filter(id=>!entries.includes(id));
assert.equal(priorities.length,28);
assert.equal(new Set(places.map(p=>p.id)).size,places.length);
for(const floor of floors){
  const viewBox = read(floor.map).match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  assert.deepEqual(viewBox,[0,0,floor.width,floor.height]);
  assert.equal(read(floor.map.replace('.svg','.geometry.svg')).match(/viewBox="([^"]+)"/)[1],viewBox.join(' '));
  assert.ok(mapLabels[floor.id].length > 10);
}
for(const node of routingGraph.nodes.values()){
  const floor = floors.find(f=>f.id===node.floor);
  assert.ok(floor && node.x>=0 && node.x<=floor.width && node.y>=0 && node.y<=floor.height,node.id);
}
for(const code of ['BK1','BK2','DK1','DK2','MM1','MM2','MM3','MM4','MM5','MM6','MM7','MM8','BT1','BT2','BT3','BT4','BT5','ML','CCNA']){
  assert.equal(places.filter(p=>p.code===code).length,1,code);
}
const bt2=places.find(p=>p.code==='BT2'),bt4=places.find(p=>p.code==='BT4');
assert.notEqual(bt2.x,bt4.x);
for(const query of ['BK1','BK2','CCNA Lab','Surau L','Surau P','Office (Kaunter)','Makmal Robotik','The Cube','Student Lounge','Postgraduate Lounge']){
  assert.ok(places.some(p=>searchable(p).some(s=>normalize(s).includes(normalize(query)))),query);
}
for (const [floorId, labels] of Object.entries(mapLabels)) {
  for (const label of labels) {
    assert.ok(label.en && label.ms);
    if (label.id) assert.ok(places.some(p=>p.id===label.id && p.floor===floorId));
  }
}
for (const destination of places.filter(p=>p.floor)) {
  const block = floors.find(f=>f.id===destination.floor).block;
  assert.equal(defaultOrigin(destination).id,block==='a'?'a-ground-entrance-lby':'b1-main');
}
assert.equal(defaultOrigin(null),null);
function verifyStages(route) {
  const stages=buildRouteStages(route);
  assert.equal(stages.length,route.transitions.length+1);
  assert.deepEqual(Array.from(stages.flatMap(s=>s.nodes),n=>n.id),Array.from(route.nodes,n=>n.id));
  stages.forEach((stage,i)=>{
    assert.ok(stage.nodes.every(n=>n.floor===stage.floor));
    assert.equal(stage.incoming?.from.id,i?route.transitions[i-1].from.id:undefined);
    assert.equal(stage.outgoing?.to.id,i<stages.length-1?route.transitions[i].to.id:undefined);
  });
}
let count=0;
for(const start of entries)for(const end of priorities){
  const route=shortestPath('place:'+start,'place:'+end);
  assert.ok(route,start+' → '+end);
  const origin=places.find(p=>p.id===start),dest=places.find(p=>p.id===end);
  const a=floors.find(f=>f.id===origin.floor),b=floors.find(f=>f.id===dest.floor);
  const crossings=route.transitions.filter(t=>['bridge','passage'].includes(t.type));
  assert.equal(crossings.length,a.block===b.block?0:1,start+' → '+end);
  for(const t of crossings){
    assert.equal(t.type,'passage');
    assert.deepEqual([t.from.floor,t.to.floor].sort(),['a-ground','b-ground']);
  }
  assert.deepEqual([route.nodes.at(-1).x,route.nodes.at(-1).y],Array.from(roomApproaches[end].slice(1)));
  verifyStages(route);count++;
}
for(const [start,end] of [['a-ground-entrance-lby','b1-dk1'],['b1-dk1','a-ground-entrance-lby']]){
  const route=shortestPath('place:'+start,'place:'+end);
  const stages=buildRouteStages(route);
  assert.equal(stages.length,2);
  assert.ok(stages.every(stage=>stage.floor.endsWith('-ground')));
}
let roomPairs=0;
for(const start of priorities)for(const end of priorities)if(start!==end){
  const route=shortestPath('place:'+start,'place:'+end); assert.ok(route,start+' → '+end); verifyStages(route);
  roomPairs++;
}
const upperBridge=shortestPath('place:a1-mm2','place:b2-makmal-stroustrup-1');
assert.ok(upperBridge.transitions.some(t=>t.type==='bridge'));
console.log('PASS: six SVG viewBoxes, unique room IDs/codes, search aliases, graph bounds, '+count+' entrance routes and '+roomPairs+' room-to-room routes; ground-floor crossings and entrance endpoints.');
