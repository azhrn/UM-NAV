const el = id => document.getElementById(id);
const viewport = el('viewport');
const drawing = el('drawing');

function hasMapPosition(place) {
  const placeFloor = floors.find(item => item.id === place.floor);
  return Boolean(placeFloor &&
    Number.isFinite(place.x) && place.x >= 0 && place.x <= placeFloor.width &&
    Number.isFinite(place.y) && place.y >= 0 && place.y <= placeFloor.height);
}

let floor = floors.find(item => item.id === 'b1');
let active = null;
let origin = null;
let manualOrigin = null;
let filter = 'all';
let scale = 1;
let currentRoute = null;
let routeStageIndex = 0;
let sheetExpanded = false;

function searchable(place) {
  return [place.code, place.name, place.en || place.name, place.ms || place.name, ...(place.aliases || [])];
}

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function category(place) {
  if (/^(DK|BK|BT)/.test(place.code) || /(?:Dewan|Bilik) Kuliah/i.test(place.name)) return 'lecture';
  if (place.code.startsWith('MM') || /makmal|lab/i.test(place.name)) return 'lab';
  if (/toilet|tandas/i.test(place.name)) return 'toilet';
  return 'other';
}

function list(container, entries) {
  container.replaceChildren();
  for (const place of entries) {
    const button = document.createElement('button');
    if (active === place) button.setAttribute('aria-current', 'true');
    const badge = place.id === 'b1-main' ? 'ENT' : place.code;
    if (badge) {
      const code = document.createElement('span');
      code.className = 'place-code';
      code.textContent = badge;
      button.append(code);
    }
    const name = document.createElement('span');
    name.className = 'place-name';
    name.textContent = placeName(place);
    if (floors.length > 1) {
      const level = document.createElement('small');
      level.textContent = floorName(floors.find(item => item.id === place.floor));
      name.append(level);
    }
    button.append(name);
    button.onclick = () => select(place, true);
    container.append(button);
  }
}

function renderResults() {
  const query = normalize(el('search').value);
  const showResults = query || filter !== 'all';
  const matches = showResults ? places.filter(place =>
    hasMapPosition(place) && (filter === 'all' || category(place) === filter) &&
    searchable(place).some(value => normalize(value).includes(query))
  ) : [];
  el('results-status').textContent = !showResults ? '' : matches.length
    ? `${matches.length} ${tr(matches.length === 1 ? 'place found' : 'places found','tempat dijumpai')}`
    : tr('No matching places. Try a different search or filter.','Tiada tempat sepadan. Cuba carian atau penapis lain.');
  list(el('results'), matches);
}

function renderFloor() {
  el('floor').textContent = floorName(floor);
  el('blocks').querySelectorAll('[data-block]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.block === floor.block));
  });
  el('levels').querySelectorAll('[data-level]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.level === floor.level));
  });
  const mapSource = floor.map.replace('.svg','.geometry.svg');
  if (el('map').getAttribute('src') !== mapSource) el('map').src = mapSource;
  el('map').alt = floorName(floor) + tr(' floor plan',' pelan lantai');
  drawing.style.aspectRatio = floor.width + '/' + floor.height;
  el('route').setAttribute('viewBox', `0 0 ${floor.width} ${floor.height}`);
  list(el('directory'), places.filter(place => place.floor === floor.id));
  renderMapLabels();
}

// Labels and hit regions share the same viewBox as the original floor geometry.
const svgNS = 'http://www.w3.org/2000/svg';
function svgNode(tag, attrs) {
  const element = document.createElementNS(svgNS, tag);
  for (const [key,value] of Object.entries(attrs)) element.setAttribute(key, value);
  return element;
}
function wrapMapLabel(value, width, fontSize) {
  const max = Math.max(3, Math.floor(width / (fontSize * .53)));
  const lines = [];
  let line = '';
  for (const word of value.split(/\s+/)) {
    const trial = line ? line + ' ' + word : word;
    if (line && trial.length > max) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}
function renderMapLabels() {
  const overlay = el('map-labels');
  overlay.replaceChildren();
  overlay.setAttribute('viewBox', `0 0 ${floor.width} ${floor.height}`);
  // Draw hit areas first, then labels, so text is always visible above the selection.
  const textLayer = svgNode('g', {'class':'map-text-layer','aria-hidden':'true'});
  for (const label of mapLabels[floor.id] || []) {
    const place = places.find(p => p.id === label.id);
    const name = tr(label.en,label.ms);
    let font = Math.min(10, Math.max(6.3,label.w / 5));
    let lines = wrapMapLabel(name,label.w,font);
    while (lines.length > 4 && font > 5.5) {
      font -= .4;
      lines = wrapMapLabel(name,label.w,font);
    }
    const lineHeight = font * 1.15;
    if (place) {
      const group = svgNode('g', {'class':'map-room','data-place':place.id,role:'button',tabindex:'0',
        'aria-label':placeName(place),'aria-pressed':String(active?.id === place.id)});
      let hit;
      if (label.path) hit = svgNode('path', {d:label.path, 'fill-rule':'evenodd'});
      else hit = svgNode('rect', {x:label.x-label.w/2-3,y:label.y-Math.max(9,lines.length*lineHeight/2+3),
        width:label.w+6,height:Math.max(18,lines.length*lineHeight+6),rx:2});
      hit.setAttribute('class','map-hit');
      group.append(hit);
      overlay.append(group);
    }
    const node = svgNode('text', {x:label.x,y:label.y-(lines.length-1)*lineHeight/2,
      'font-size':font,'text-anchor':'middle','dominant-baseline':'middle','class':'map-label'});
    if (place) node.setAttribute('data-place',place.id);
    lines.forEach((line,index)=>{
      const span = svgNode('tspan', {x:label.x,dy:index ? lineHeight : 0});
      // Long words fit their labeled room without spilling into a neighboring room.
      if (line.length * font * .53 > label.w) {
        span.setAttribute('textLength',label.w);
        span.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
      span.textContent=line;
      node.append(span);
    });
    textLayer.append(node);
  }
  overlay.append(textLayer);
}
function defaultOrigin(destination) {
  const targetFloor = floors.find(f => f.id === destination?.floor);
  if (!targetFloor) return null;
  return places.find(p => p.id === (targetFloor.block === 'a' ? 'a-ground-entrance-lby' : 'b1-main'));
}
function updateEffectiveOrigin() { origin = manualOrigin || defaultOrigin(active); }
function renderOriginOptions() {
  const select = el('origin-select');
  select.replaceChildren();
  const auto = document.createElement('option');
  auto.value = '';
  auto.textContent = tr('Automatic — block entrance','Automatik — pintu masuk blok');
  select.append(auto);
  const entries = ['a-ground-entrance-lby','b1-main'];
  const available = places.filter(p => roomApproaches[p.id] || p.id === manualOrigin?.id);
  available.sort((a,b) => (entries.includes(a.id)?0:1)-(entries.includes(b.id)?0:1) || placeName(a).localeCompare(placeName(b)));
  for (const place of available) {
    const option = document.createElement('option');
    option.value = place.id;
    const name = placeName(place);
    option.textContent = (place.code && !name.includes(place.code) ? place.code+' · ' : '') + name + ' · ' +
      floorName(floors.find(f=>f.id===place.floor));
    select.append(option);
  }
  select.value = manualOrigin?.id || '';
  el('origin-hint').textContent = origin
    ? (manualOrigin ? tr('Selected: ','Dipilih: ') : tr('Automatic: ','Automatik: ')) + placeName(origin)
    : tr('The entrance of your destination block will be used.','Pintu masuk blok destinasi akan digunakan.');
}
function euclidean(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function buildRoutingGraph() {
  const nodes = new Map();
  const edges = new Map();
  const addNode = node => {
    if (nodes.has(node.id)) throw new Error(`Duplicate route node: ${node.id}`);
    nodes.set(node.id, node);
    edges.set(node.id, []);
  };
  const addEdge = (fromId, toId, weight, transition = null) => {
    const edge = { to: toId, weight, transition };
    const reverse = { to: fromId, weight, transition };
    edges.get(fromId).push(edge);
    edges.get(toId).push(reverse);
  };

  for (const [floorId, graph] of Object.entries(navigationGraphData.floors)) {
    const localNodes = new Map();
    for (const [id, x, y] of graph.nodes) {
      const nodeId = `${floorId}:corridor:${id}`;
      const node = { id: nodeId, floor: floorId, x, y, kind: 'corridor' };
      addNode(node);
      localNodes.set(id, node);
    }
    for (const path of graph.paths) {
      for (let index = 1; index < path.length; index++) {
        const from = localNodes.get(path[index - 1]);
        const to = localNodes.get(path[index]);
        if (!from || !to) throw new Error(`Unknown corridor node on ${floorId}`);
        addEdge(from.id, to.id, euclidean(from, to));
      }
    }
  }

  for (const connector of navigationGraphData.connectors) {
    addNode({ ...connector, kind: 'connector' });
    const approach = nodes.get(`${connector.floor}:corridor:${connector.approach}`);
    if (!approach) throw new Error(`Missing connector approach: ${connector.id}`);
    // Transition markers use the corridor-side approach rather than drawing into a stair core.
    nodes.set(connector.id, { ...connector, x: approach.x, y: approach.y, kind: 'connector' });
    addEdge(connector.id, approach.id, 0);
  }

  for (const place of places.filter(hasMapPosition)) {
    const approachData = roomApproaches[place.id];
    if (!approachData) continue;
    const [approachId, x, y] = approachData;
    const approach = nodes.get(`${place.floor}:corridor:${approachId}`);
    if (!approach) throw new Error(`Missing room approach: ${place.id}`);
    const placeNode = { id: `place:${place.id}`, floor: place.floor, x, y, kind: 'place', place };
    addNode(placeNode);
    addEdge(placeNode.id, approach.id, euclidean(placeNode, approach));
  }

  for (const transition of navigationGraphData.transitions) {
    if (!nodes.has(transition.from) || !nodes.has(transition.to)) {
      throw new Error(`Unknown ${transition.type} transition endpoint`);
    }
    addEdge(transition.from, transition.to, transition.weight, transition);
  }

  return { nodes, edges };
}

const routingGraph = buildRoutingGraph();

function shortestPath(startId, targetId) {
  const start = routingGraph.nodes.get(startId);
  const target = routingGraph.nodes.get(targetId);
  if (!start || !target) return null;
  const groundEndpoints = [start, target].filter(node => node.floor.endsWith('-ground')).length;
  const distances = new Map([...routingGraph.nodes.keys()].map(id => [id, Infinity]));
  const previous = new Map();
  const visited = new Set();
  distances.set(startId, 0);

  while (visited.size < routingGraph.nodes.size) {
    let current = null;
    let currentDistance = Infinity;
    for (const [id, distance] of distances) {
      if (!visited.has(id) && distance < currentDistance) {
        current = id;
        currentDistance = distance;
      }
    }
    if (current === null || current === targetId) break;
    visited.add(current);
    for (const edge of routingGraph.edges.get(current)) {
      if (visited.has(edge.to)) continue;
      if (edge.transition && groundEndpoints === 2 && edge.transition.type !== 'passage') continue;
      if (edge.transition?.type === 'bridge' && groundEndpoints === 1) continue;
      const nextDistance = currentDistance + edge.weight;
      if (nextDistance < distances.get(edge.to)) {
        distances.set(edge.to, nextDistance);
        previous.set(edge.to, { id: current, edge });
      }
    }
  }

  if (!Number.isFinite(distances.get(targetId))) return null;
  const pathIds = [targetId];
  while (pathIds[0] !== startId) {
    const step = previous.get(pathIds[0]);
    if (!step) return null;
    pathIds.unshift(step.id);
  }
  const pathNodes = pathIds.map(id => routingGraph.nodes.get(id));
  const transitions = [];
  for (let index = 1; index < pathIds.length; index++) {
    const step = previous.get(pathIds[index]);
    if (step.edge.transition) {
      transitions.push({
        ...step.edge.transition,
        from: pathNodes[index - 1],
        to: pathNodes[index]
      });
    }
  }
  return { nodes: pathNodes, distance: distances.get(targetId), transitions };
}

// Preserve consecutive floor runs, not a set of unique floor IDs: a route may
// visit the same floor twice. Each run has its own incoming/outgoing connector.
function buildRouteStages(route) {
  if (!route?.nodes?.length) return [];
  const stages = [];
  for (const node of route.nodes) {
    let stage = stages[stages.length-1];
    if (!stage || stage.floor !== node.floor) {
      stage = {floor:node.floor,nodes:[],incoming:null,outgoing:null};
      stages.push(stage);
    }
    stage.nodes.push(node);
  }
  for (let i=0;i<stages.length-1;i++) {
    const from = stages[i].nodes[stages[i].nodes.length-1];
    const to = stages[i+1].nodes[0];
    const transfer=route.transitions.find(t=>t.from.id===from.id && t.to.id===to.id);
    stages[i].outgoing=transfer || null;
    stages[i+1].incoming=transfer || null;
  }
  return stages;
}
function stageInstruction(stage) {
  if (!stage.outgoing) {
    return tr(`Follow the highlighted route to the entrance of ${placeName(active)}.`,
      `Ikuti laluan yang ditanda ke pintu masuk ${placeName(active)}.`);
  }
  const via=connectorName(stage.outgoing.label);
  const next=floorName(floors.find(f=>f.id===stage.outgoing.to.floor));
  if (stage.outgoing.type === 'passage') {
    return tr(`Follow the highlighted route to the exit, then take the ground-floor passage to ${next}.`,
      `Ikuti laluan yang ditanda ke pintu keluar, kemudian ikut laluan aras bawah ke ${next}.`);
  }
  return tr(`Follow the highlighted route to ${via}, then continue to ${next}.`,
    `Ikuti laluan yang ditanda ke ${via}, kemudian teruskan ke ${next}.`);
}
function renderRoute(route) {
  const svg = el('route');
  svg.replaceChildren();
  const stage=buildRouteStages(route)[routeStageIndex];
  if (!stage || stage.floor!==floor.id || stage.nodes.length<2) return;
  const points=stage.nodes.map(node=>`${node.x},${node.y}`).join(' ');
  for (const className of ['route-halo','route-dots']) {
    const line=svgNode('polyline',{'class':className,points});
    svg.append(line);
  }
}
function renderRouteSteps(route) {
  const list=el('route-steps');
  list.replaceChildren();
  const stages=buildRouteStages(route);
  list.hidden=!stages.length;
  el('stage-navigator').hidden=!stages.length;
  el('transition-marker').hidden=true;
  el('arrival-marker').hidden=true;
  if (!stages.length) return;
  routeStageIndex=Math.max(0,Math.min(routeStageIndex,stages.length-1));
  const stage=stages[routeStageIndex];
  const onStage=stage.floor===floor.id;
  el('stage-progress').textContent=tr(`Floor ${routeStageIndex+1} of ${stages.length}`,
    `Aras ${routeStageIndex+1} daripada ${stages.length}`);
  el('stage-floor').textContent=floorName(floors.find(f=>f.id===stage.floor));
  el('stage-instruction').textContent=onStage?(routeStageIndex===0
    ? tr('From ','Dari ')+placeName(origin)+'. '+stageInstruction(stage) : stageInstruction(stage)):
    tr('You are viewing another floor. Return to the route to continue.','Anda sedang melihat aras lain. Kembali ke laluan untuk meneruskan.');
  const nextIsPassage = stage.outgoing?.type === 'passage';
  const previousIsPassage = stage.incoming?.type === 'passage';
  el('next-stage').textContent = nextIsPassage ? tr('Next block','Blok seterusnya') : tr('Next floor','Aras seterusnya');
  el('previous-stage').textContent = previousIsPassage ? tr('Previous block','Blok sebelumnya') : tr('Previous floor','Aras sebelumnya');
  el('previous-stage').hidden=!onStage;
  el('next-stage').hidden=!onStage;
  el('resume-stage').hidden=onStage;
  el('previous-stage').disabled=routeStageIndex===0;
  el('next-stage').disabled=routeStageIndex===stages.length-1;
  if (onStage && stage.outgoing) {
    const marker=el('transition-marker');
    marker.textContent=nextIsPassage ? tr('Cross to next block','Lintas ke blok seterusnya') : tr('Next floor','Aras seterusnya');
    positionMarker('transition-marker',stage.outgoing.from);
  }
  if (onStage && stage.incoming) {
    const marker=el('arrival-marker');
    marker.textContent=tr('Continue here','Sambung di sini');
    positionMarker('arrival-marker',stage.incoming.to);
  }
  stages.forEach((step,i)=>{
    const item=document.createElement('li');
    const button=document.createElement('button');
    button.type='button';
    if(i===routeStageIndex && onStage)button.setAttribute('aria-current','step');
    button.textContent=`${i+1}. ${floorName(floors.find(f=>f.id===step.floor))} — ${stageInstruction(step)}`;
    button.onclick=()=>showRouteStage(i);
    item.append(button);list.append(item);
  });
}
function showRouteStage(index) {
  const stages=buildRouteStages(currentRoute);
  if (!Number.isInteger(index) || index<0 || index>=stages.length)return;
  routeStageIndex=index;
  floor=floors.find(f=>f.id===stages[index].floor);
  renderFloor();
  renderLocation();
  resize(1);
}
function routeForSelection() {
  return origin && active && origin.id!==active.id
    ? shortestPath(`place:${origin.id}`,`place:${active.id}`) : null;
}
function updateSheetLabel() {
  el('navigation-sheet').dataset.expanded=String(sheetExpanded);
  el('sheet-toggle').setAttribute('aria-expanded',String(sheetExpanded));
  el('sheet-toggle-label').textContent=sheetExpanded
    ? tr('Hide route details','Sembunyikan butiran laluan')
    : tr('Starting point & route details','Titik permulaan & butiran laluan');
}
function setSheetExpanded(expanded) {
  sheetExpanded=expanded;
  updateSheetLabel();
  resize(scale);
}

function positionMarker(id, place) {
  const marker = el(id);
  marker.hidden = !place || place.floor !== floor.id ||
    !Number.isFinite(place.x) || !Number.isFinite(place.y) ||
    place.x < 0 || place.x > floor.width || place.y < 0 || place.y > floor.height;
  if (marker.hidden) return;
  marker.style.left = 100 * place.x / floor.width + '%';
  marker.style.top = 100 * place.y / floor.height + '%';
}

function renderLocation() {
  updateEffectiveOrigin();
  renderOriginOptions();
  currentRoute=routeForSelection();
  if (!currentRoute) routeStageIndex=0;
  renderRoute(null);
  renderRouteSteps(null);
  updateSheetLabel();
  el('navigation-sheet').dataset.hasRoute=String(Boolean(currentRoute));
  el('navigation-sheet').dataset.hasDestination=String(Boolean(active));
  positionMarker('destination', null);
  positionMarker('origin', routingGraph.nodes.get(`place:${origin?.id}`) || origin);
  el('origin').dataset.label = tr('Starting point','Titik permulaan');
  positionMarker('pin', active);
  el('pin').textContent = active?.code || placeName(active);
  const name = placeName(active);
  el('selected').textContent = active ? (active.code && !name.includes(active.code) ? active.code+' · ' : '')+name : tr('Floor overview','Gambaran aras');
  el('share').hidden = !active;
  el('clear-route').hidden = !active;
  el('share').textContent = tr('Copy link','Salin pautan');
  const status = el('location-status');
  if (origin) {
    const from = floorName(floors.find(f=>f.id===origin.floor));
    let guidance;
    if (!hasMapPosition(origin)) {
      guidance=tr('This starting point has no verified map position.','Titik permulaan ini tiada kedudukan peta yang disahkan.');
    } else if (!active) {
      guidance=tr('Select a destination to calculate a route.','Pilih destinasi untuk mengira laluan.');
    } else if (!hasMapPosition(active)) {
      guidance=tr('The destination has no verified floor or map position.','Destinasi tiada aras atau kedudukan peta yang disahkan.');
    } else if (origin.id === active.id) {
      guidance=tr('Origin and destination are the same place.','Titik permulaan dan destinasi adalah tempat yang sama.');
    } else {
      const route = currentRoute;
      if (!route) {
        guidance=tr('Route unavailable for this room. Its location can still be viewed on the map.','Laluan ke bilik ini belum tersedia. Lokasinya masih boleh dilihat pada peta.');
      } else {
        renderRouteSteps(route);
        renderRoute(route);
        const onRoute = buildRouteStages(route)[routeStageIndex]?.floor===floor.id;
        const isFinalStage = onRoute && routeStageIndex === route.transitions.length;
        positionMarker('destination', isFinalStage ? route.nodes.at(-1) : null);
        if (active.floor===floor.id) el('pin').hidden=true;
        const preview = onRoute ? tr(`Showing the ${floorName(floor)} route segment.`,`Menunjukkan segmen laluan ${floorName(floor)}.`)
          : tr('Return to the route to continue.','Kembali ke laluan untuk meneruskan.');
        guidance=tr('Approximate route. Door positions and walking distances are not verified.','Laluan anggaran. Kedudukan pintu dan jarak berjalan belum disahkan.')+' '+preview;
      }
    }
    status.textContent = tr('Starting point','Titik permulaan')+' · '+placeName(origin)+' ('+from+'). '+guidance;
  } else {
    status.textContent = active
      ? tr('Room floor and map position pending verification.','Aras dan kedudukan bilik belum disahkan.')
      : tr('Tap a room or search for a destination.','Ketik bilik atau cari destinasi.');
  }
  el('map-labels').querySelectorAll('[role="button"]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.place===active?.id)));
}

function fitWidth() {
  if (!viewport.clientWidth || !viewport.clientHeight) return 0;
  const style = getComputedStyle(viewport);
  const width = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  return Math.max(0, Math.min(width, height * floor.width / floor.height));
}

function resize(next, target) {
  const baseWidth = fitWidth();
  if (!baseWidth) return;
  const oldWidth = drawing.offsetWidth || baseWidth;
  const oldHeight = oldWidth * floor.height / floor.width;
  const targetHasCoordinates = target && Number.isFinite(target.x) && Number.isFinite(target.y);
  const oldBounds = drawing.getBoundingClientRect();
  const viewportBounds = viewport.getBoundingClientRect();
  const centerX = viewportBounds.left + viewport.clientWidth / 2;
  const centerY = viewportBounds.top + viewport.clientHeight / 2;
  const cx = targetHasCoordinates ? target.x / floor.width : (centerX - oldBounds.left) / oldWidth;
  const cy = targetHasCoordinates ? target.y / floor.height : (centerY - oldBounds.top) / oldHeight;
  scale = Math.max(1, Math.min(6, next));
  drawing.style.width = `${baseWidth * scale}px`;
  const bounds = drawing.getBoundingClientRect();
  viewport.scrollTo({
    left: viewport.scrollLeft + bounds.left + cx * bounds.width - centerX,
    top: viewport.scrollTop + bounds.top + cy * bounds.height - centerY,
    behavior: 'smooth'
  });
  el('out').disabled = scale === 1;
  el('zoom').disabled = scale === 6;
}

function switchFloor(block, level) {
  const next = floors.find(item => item.block === block && item.level === level);
  if (!next) return;
  floor = next;
  const stages=buildRouteStages(currentRoute);
  const matches=stages.map((stage,i)=>stage.floor===floor.id?i:-1).filter(i=>i>=0);
  if (matches.length && !matches.includes(routeStageIndex)) routeStageIndex=matches.reduce((a,b)=>Math.abs(a-routeStageIndex)<=Math.abs(b-routeStageIndex)?a:b);
  scale = 1;
  renderFloor();
  renderLocation();
  resize(1);
}

function select(place, moveFocus = false, preserveZoom = false) {
  active=place;
  updateEffectiveOrigin();
  routeStageIndex=0;
  const route=routeForSelection();
  // Start the guided journey at its first floor, while retaining the chosen destination.
  const next=floors.find(f=>f.id===(route?.nodes[0]?.floor || place.floor)) || floor;
  const sameFloor=next.id===floor.id;
  floor=next;
  if (sheetExpanded) setSheetExpanded(false);
  renderFloor();
  renderResults();
  renderLocation();
  const url=new URL(location.href);
  url.searchParams.set('room',place.id);
  if (!manualOrigin) url.searchParams.delete('start');
  history.replaceState(null,'',url);
  if (!preserveZoom || !sameFloor || moveFocus) resize(1);
  if (moveFocus) el('selected').focus({preventScroll:true});
}
function setOrigin(place) {
  manualOrigin=place && roomApproaches[place.id] ? place : null;
  updateEffectiveOrigin();
  const url=new URL(location.href);
  if (manualOrigin) url.searchParams.set('start',manualOrigin.id);
  else url.searchParams.delete('start');
  url.searchParams.delete('checkpoint');
  history.replaceState(null,'',url);
  routeStageIndex=0;
  const route=routeForSelection();
  const next=floors.find(f=>f.id===(route?.nodes[0]?.floor || (!active?manualOrigin?.floor:active.floor)));
  if (next && next.id!==floor.id) { floor=next;renderFloor();resize(1); }
  renderLocation();
}

el('search').addEventListener('input', renderResults);
el('filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  el('filters').querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  renderResults();
});
el('blocks').addEventListener('click', event => {
  const button = event.target.closest('[data-block]');
  if (!button) return;
  switchFloor(button.dataset.block, floor.level);
});
el('levels').addEventListener('click', event => {
  const button = event.target.closest('[data-level]');
  if (!button) return;
  switchFloor(floor.block, button.dataset.level);
});

el('origin-select').addEventListener('change',event=>{
  setOrigin(places.find(p=>p.id===event.target.value) || null);
});
el('language-toggle').addEventListener('click',()=>{
  language=tr('ms','en');
  try { localStorage.setItem('um-nav-language',language); } catch {}
  applyLanguage();
  renderFloor();
  renderResults();
  renderLocation();
});
el('sheet-toggle').onclick=()=>setSheetExpanded(!sheetExpanded);
el('previous-stage').onclick=()=>showRouteStage(routeStageIndex-1);
el('next-stage').onclick=()=>showRouteStage(routeStageIndex+1);
el('resume-stage').onclick=()=>showRouteStage(routeStageIndex);

el('zoom').onclick = () => resize(scale * 1.5);
el('out').onclick = () => resize(scale / 1.5);
el('fit').onclick = () => resize(1);
// Wheel and pinch zoom anchor on the pointer; a drag never selects a room.
function zoomAt(next, clientX, clientY) {
  const before = drawing.getBoundingClientRect();
  if (!before.width || !before.height) return;
  const x=(clientX-before.left)/before.width;
  const y=(clientY-before.top)/before.height;
  scale=Math.max(1,Math.min(6,next));
  drawing.style.width=`${fitWidth()*scale}px`;
  const after=drawing.getBoundingClientRect();
  viewport.scrollLeft += after.left+x*after.width-clientX;
  viewport.scrollTop += after.top+y*after.height-clientY;
  el('out').disabled=scale===1;
  el('zoom').disabled=scale===6;
}
viewport.addEventListener('wheel',event=>{
  event.preventDefault();
  zoomAt(scale*Math.exp(-event.deltaY*(event.deltaMode===1?.045:.0015)),event.clientX,event.clientY);
},{passive:false});
const pointers = new Map();
let dragged=false, suppressClick=false, pinchDistance=0;
viewport.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse' && event.button!==0)return;
  if(!pointers.size){dragged=false;suppressClick=false;}
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY});
  if(pointers.size===2){
    const [a,b]=[...pointers.values()];
    pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);
    dragged=true;
    viewport.classList.add('is-panning');
  }
});
viewport.addEventListener('pointermove',event=>{
  const point=pointers.get(event.pointerId);
  if(!point)return;
  const oldX=point.x,oldY=point.y;
  point.x=event.clientX;point.y=event.clientY;
  if(pointers.size===2){
    const [a,b]=[...pointers.values()];
    const distance=Math.hypot(a.x-b.x,a.y-b.y);
    if(pinchDistance>0)zoomAt(scale*distance/pinchDistance,(a.x+b.x)/2,(a.y+b.y)/2);
    pinchDistance=distance;
  }else if(pointers.size===1){
    if(!dragged && Math.hypot(point.x-point.startX,point.y-point.startY)<6)return;
    dragged=true;
    viewport.classList.add('is-panning');
    if(!viewport.hasPointerCapture(event.pointerId))viewport.setPointerCapture(event.pointerId);
    viewport.scrollLeft-=point.x-oldX;
    viewport.scrollTop-=point.y-oldY;
  }
});
function endPointer(event){
  pointers.delete(event.pointerId);
  if(pointers.size<2)pinchDistance=0;
  if(!pointers.size){
    suppressClick=dragged;
    viewport.classList.remove('is-panning');
  }
}
viewport.addEventListener('pointerup',endPointer);
viewport.addEventListener('pointercancel',endPointer);
viewport.addEventListener('lostpointercapture',endPointer);
el('map-labels').addEventListener('click',event=>{
  if(suppressClick){suppressClick=false;return;}
  const target=event.target.closest('[data-place]');
  const place=target && places.find(p=>p.id===target.dataset.place);
  if(place)select(place,false,true);
});
el('map-labels').addEventListener('keydown',event=>{
  if(event.key!=='Enter' && event.key!==' ')return;
  const place=places.find(p=>p.id===event.target.dataset.place);
  if(place){event.preventDefault();select(place,false,true);}
});
viewport.addEventListener('keydown',event=>{
  if(event.key==='+' || event.key==='='){event.preventDefault();resize(scale*1.3);}
  else if(event.key==='-'){event.preventDefault();resize(scale/1.3);}
});
el('share').onclick = async () => {
  const url = new URL(location.href);
  url.searchParams.delete('start');
  url.searchParams.delete('checkpoint');
  try {
    await navigator.clipboard.writeText(url.href);
    el('share').textContent = tr('Copied','Disalin');
  } catch {
    window.prompt(tr('Copy this room link','Salin pautan bilik ini'), url.href);
  }
};
el('clear-route').onclick = () => {
  active = null;
  routeStageIndex=0;
  renderResults();
  renderLocation();
  const url = new URL(location.href);
  url.searchParams.delete('room');
  history.replaceState(null, '', url);
};
window.addEventListener('resize', () => resize(scale));
// Mobile sheet expansion and browser chrome can change map height without a window resize.
if (typeof ResizeObserver !== 'undefined') {
  let lastWidth=0,lastHeight=0;
  new ResizeObserver(()=>{
    if (viewport.clientWidth===lastWidth && viewport.clientHeight===lastHeight) return;
    lastWidth=viewport.clientWidth;lastHeight=viewport.clientHeight;
    resize(scale);
  }).observe(viewport);
}

applyLanguage();
renderFloor();
renderLocation();
resize(1);
const params = new URL(location.href).searchParams;
// Existing bookmarked checkpoint URLs are accepted as an ordinary starting room,
// but no scanner, checkpoint signage, camera permissions or code entry remain.
const initialStart=places.find(p=>p.id===(params.get('start') || params.get('checkpoint')) && roomApproaches[p.id]);
const initial=places.find(p=>p.id===params.get('room'));
if (initialStart) setOrigin(initialStart);
if (initial) select(initial);
if (params.has('room') && !initial) el('location-status').textContent=tr('Unknown room link. Search for a room in the planner.','Pautan bilik tidak dikenali. Cari bilik dalam perancang.');
