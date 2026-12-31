const el = id => document.getElementById(id);
const viewport = el('viewport');
const drawing = el('drawing');
const scanner = el('scanner');
const video = el('video');

function hasMapPosition(place) {
  const placeFloor = floors.find(item => item.id === place.floor);
  return Boolean(placeFloor &&
    Number.isFinite(place.x) && place.x >= 0 && place.x <= placeFloor.width &&
    Number.isFinite(place.y) && place.y >= 0 && place.y <= placeFloor.height);
}

const checkpoints = new Set(places.filter(hasMapPosition).map(place => place.id));

let floor = floors.find(item => item.id === 'b1');
let active = null;
let origin = null;
let checkpointPickerMode = 'origin';
let filter = 'all';
let scale = 1;
let stream = null;
let scanSession = 0;
let scanTimer;

function searchable(place) {
  return [place.code, place.name, ...(place.aliases || [])];
}

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function category(place) {
  if (place.code.startsWith('DK') || /(?:Dewan|Bilik) Kuliah/i.test(place.name)) return 'lecture';
  if (place.code.startsWith('MM') || /makmal|lab/i.test(place.name)) return 'lab';
  if (place.name.endsWith('Toilet') || place.name.startsWith('Tandas')) return 'toilet';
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
    name.textContent = place.name;
    if (floors.length > 1) {
      const level = document.createElement('small');
      level.textContent = floors.find(item => item.id === place.floor)?.name || 'Floor not verified';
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
    (filter === 'all' || category(place) === filter) &&
    searchable(place).some(value => normalize(value).includes(query))
  ) : [];
  el('results-status').textContent = !showResults ? '' : matches.length
    ? `${matches.length} ${matches.length === 1 ? 'place' : 'places'} found`
    : 'No matching places. Try a different search or filter.';
  list(el('results'), matches);
}

function renderFloor() {
  el('floor').textContent = floor.name;
  el('blocks').querySelectorAll('[data-block]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.block === floor.block));
  });
  el('levels').querySelectorAll('[data-level]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.level === floor.level));
  });
  el('map').src = floor.map;
  el('map').alt = floor.name + ' floor plan. Browse places for available room names.';
  drawing.style.aspectRatio = floor.width + '/' + floor.height;
  el('route').setAttribute('viewBox', `0 0 ${floor.width} ${floor.height}`);
  list(el('directory'), places.filter(place => place.floor === floor.id));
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
  if (!routingGraph.nodes.has(startId) || !routingGraph.nodes.has(targetId)) return null;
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

function renderRoute(route) {
  const svg = el('route');
  svg.replaceChildren();
  if (!route) return;
  const runs = [];
  for (const node of route.nodes) {
    let run = runs[runs.length - 1];
    if (!run || run.floor !== node.floor) {
      run = { floor: node.floor, nodes: [] };
      runs.push(run);
    }
    run.nodes.push(node);
  }
  const points = runs
    .filter(run => run.floor === floor.id && run.nodes.length > 1)
    .map(run => run.nodes.map(node => `${node.x},${node.y}`).join(' '));
  for (const className of ['route-halo', 'route-dots']) {
    for (const segment of points) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('class', className);
      line.setAttribute('points', segment);
      svg.append(line);
    }
  }
}

function renderRouteSteps(route) {
  const list = el('route-steps');
  list.replaceChildren();
  if (!route) {
    list.hidden = true;
    return;
  }
  const addStep = text => {
    const item = document.createElement('li');
    item.textContent = text;
    list.append(item);
  };
  if (!route.transitions.length) {
    addStep(`Follow the highlighted route to ${active.name} on ${floors.find(item => item.id === active.floor).name}.`);
  } else {
    let currentFloor = origin.floor;
    for (const transition of route.transitions) {
      const fromFloor = floors.find(item => item.id === currentFloor);
      const toFloor = floors.find(item => item.id === transition.to.floor);
      addStep(`Follow the highlighted path to the ${transition.label} on ${fromFloor.name}.`);
      addStep(`Take the ${transition.label} to ${toFloor.name}.`);
      currentFloor = transition.to.floor;
    }
    const destinationFloor = floors.find(item => item.id === active.floor);
    addStep(`Continue on ${destinationFloor.name} to ${active.name}.`);
  }
  list.hidden = false;
}

function renderCheckpointPicker() {
  const container = el('checkpoint-list');
  const query = normalize(el('checkpoint-search').value);
  const selectionLabel = checkpointPickerMode === 'destination' ? 'destination' : 'starting point';
  el('checkpoint-picker-title').textContent = `Choose a ${selectionLabel}`;
  el('checkpoint-list').setAttribute('aria-label', `Available ${selectionLabel}s`);
  el('checkpoint-modes').querySelectorAll('[data-picker-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.pickerMode === checkpointPickerMode));
  });
  const matches = places.filter(place => {
    const floorName = floors.find(item => item.id === place.floor)?.name || 'unassigned';
    return [...searchable(place), place.id, floorName]
      .some(value => normalize(value).includes(query));
  });
  container.replaceChildren();

  for (const placeFloor of floors) {
    const entries = matches.filter(place =>
      place.floor === placeFloor.id && checkpoints.has(place.id) && roomApproaches[place.id]
    );
    if (!entries.length) continue;

    const group = document.createElement('section');
    group.className = 'checkpoint-group';
    const heading = document.createElement('h3');
    heading.textContent = placeFloor.name;
    group.append(heading);
    for (const place of entries) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'checkpoint-option';
      button.dataset.checkpointId = place.id;
      button.setAttribute('aria-label', `Set ${place.name} on ${placeFloor.name} as ${selectionLabel}`);
      const name = document.createElement('span');
      name.textContent = [place.code, place.name].filter(Boolean).join(' · ');
      const id = document.createElement('small');
      id.textContent = place.id;
      button.append(name, id);
      group.append(button);
    }
    container.append(group);
  }

  const unassigned = matches.filter(place => !checkpoints.has(place.id) || !roomApproaches[place.id]);
  if (unassigned.length) {
    const group = document.createElement('section');
    group.className = 'checkpoint-group';
    const heading = document.createElement('h3');
    heading.textContent = 'Routing not yet available';
    group.append(heading);
    for (const place of unassigned) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'checkpoint-option';
      button.disabled = true;
      const name = document.createElement('span');
      name.textContent = place.name;
      const status = document.createElement('small');
      status.textContent = `${place.id} · Route unavailable`;
      button.append(name, status);
      group.append(button);
    }
    container.append(group);
  }

  if (!container.childElementCount) {
    const empty = document.createElement('p');
    empty.className = 'checkpoint-empty muted';
    empty.textContent = 'No places match that search.';
    container.append(empty);
  }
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
  renderRoute(null);
  renderRouteSteps(null);
  positionMarker('destination', null);
  positionMarker('origin', origin);
  positionMarker('pin', active);
  el('pin').textContent = active?.code || active?.name || '';
  const heading = active ? [active.code, active.name].filter(Boolean).join(' · ') : 'Floor overview';
  el('selected').textContent = heading;
  el('share').hidden = !active;
  el('clear-route').hidden = !active;
  el('share').textContent = 'Copy link';
  const status = el('location-status');
  if (origin) {
    const originFloor = floors.find(item => item.id === origin.floor);
    const originMapped = hasMapPosition(origin);
    let guidance;
    if (!originMapped) {
      guidance = 'This checkpoint has no verified map position, so its starting marker cannot be shown.';
    } else if (!active) {
      guidance = 'Select a destination to calculate a route.';
    } else if (!hasMapPosition(active)) {
      guidance = 'The destination has no verified floor and map position.';
    } else if (origin.id === active.id) {
      guidance = 'Origin and destination are the same place.';
    } else {
      const route = shortestPath(`place:${origin.id}`, `place:${active.id}`);
      if (!route) {
        guidance = 'Route unavailable for this location. Choose a main entrance or a supported priority room.';
      } else {
        renderRoute(route);
        renderRouteSteps(route);
        const routeFloors = [...new Set(route.nodes.map(node => node.floor))];
        const onRouteFloor = routeFloors.includes(floor.id);
        positionMarker('destination', active);
        if (active.floor === floor.id) el('pin').hidden = true;
        const preview = routeFloors.length > 1
          ? onRouteFloor
            ? `Showing the ${floor.name} segment; switch floors to preview the rest.`
            : `No segment is on ${floor.name}; switch to a floor in the route to preview it.`
          : onRouteFloor
            ? `Showing the ${floor.name} route.`
            : `No segment is on ${floor.name}; switch to the route floor to preview it.`;
        guidance = `Approximate route · room door positions and walking distances are not verified. ${preview}`;
      }
    }
    status.textContent = `Starting point · ${origin.name}${originFloor ? ` (${originFloor.name})` : ''}. ${guidance}`;
  } else {
    status.textContent = active
      ? (hasMapPosition(active) ? 'Room located. Choose a starting point to preview an approximate route.' : 'Room floor and map position pending verification.')
      : 'Select a room to see its location.';
  }
}

function fitWidth() {
  if (!viewport.clientWidth || !viewport.clientHeight) return 0;
  return Math.min(viewport.clientWidth, viewport.clientHeight * floor.width / floor.height);
}

function resize(next, target) {
  const baseWidth = fitWidth();
  if (!baseWidth) return;
  const oldWidth = drawing.offsetWidth || baseWidth;
  const oldHeight = oldWidth * floor.height / floor.width;
  const targetHasCoordinates = target && Number.isFinite(target.x) && Number.isFinite(target.y);
  const cx = targetHasCoordinates ? target.x / floor.width : (viewport.scrollLeft + viewport.clientWidth / 2) / oldWidth;
  const cy = targetHasCoordinates ? target.y / floor.height : oldHeight <= viewport.clientHeight
    ? .5 : (viewport.scrollTop + viewport.clientHeight / 2) / oldHeight;
  scale = Math.max(1, Math.min(6, next));
  drawing.style.width = `${baseWidth * scale}px`;
  const width = drawing.offsetWidth;
  viewport.scrollTo({
    left: cx * width - viewport.clientWidth / 2,
    top: cy * width * floor.height / floor.width - viewport.clientHeight / 2,
    behavior: 'smooth'
  });
  el('out').disabled = scale === 1;
  el('zoom').disabled = scale === 6;
}

function switchFloor(block, level) {
  const next = floors.find(item => item.block === block && item.level === level);
  if (!next) return;
  floor = next;
  scale = 1;
  renderFloor();
  renderLocation();
  resize(1);
}

function select(place, moveFocus = false) {
  active = place;
  floor = floors.find(item => item.id === place.floor) || floor;
  renderFloor();
  renderResults();
  renderLocation();
  const url = new URL(location.href);
  url.searchParams.set('room', place.id);
  history.replaceState(null, '', url);
  resize(origin || !Number.isFinite(place.x) || !Number.isFinite(place.y)
    ? 1 : Math.max(1, 850 / viewport.clientWidth), place);
  if (moveFocus) el('selected').focus();
}

function checkpointLookup(value) {
  let id = value.trim().toLowerCase();
  try {
    const url = new URL(value.trim());
    if (!['https:', 'http:'].includes(url.protocol) || url.origin !== location.origin) {
      return { status: 'unknown' };
    }
    id = url.searchParams.get('checkpoint')?.toLowerCase();
  } catch {
    // Printed checkpoint codes can be entered directly.
  }
  const place = places.find(item => item.id === id);
  if (!place) return { status: 'unknown' };
  return hasMapPosition(place)
    ? { status: 'mapped', place }
    : { status: 'unverified', place };
}

function setOrigin(place) {
  origin = place;
  const url = new URL(location.href);
  url.searchParams.set('checkpoint', place.id);
  history.replaceState(null, '', url);
  const checkpointFloor = floors.find(item => item.id === place.floor);
  if (checkpointFloor) {
    floor = checkpointFloor;
    renderFloor();
  }
  renderLocation();
  resize(1);
}

function stopCamera() {
  scanSession++;
  clearTimeout(scanTimer);
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  video.srcObject = null;
  el('camera').hidden = true;
  el('start-camera').hidden = false;
  el('start-camera').disabled = false;
}

async function startCamera() {
  const status = el('scan-status');
  if (!window.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) {
    status.textContent = 'In-app scanning is unavailable here. Scan the sign with your phone camera or enter its checkpoint code.';
    return;
  }

  const session = ++scanSession;
  el('start-camera').disabled = true;
  status.textContent = 'Opening camera…';

  try {
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    const cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    if (session !== scanSession) {
      cameraStream.getTracks().forEach(track => track.stop());
      return;
    }
    stream = cameraStream;
    video.srcObject = stream;
    await video.play();
    if (session !== scanSession) return;
    el('camera').hidden = false;
    el('start-camera').hidden = true;
    status.textContent = 'Hold the QR code inside the frame.';

    async function scanFrame() {
      try {
        const codes = await detector.detect(video);
        if (session !== scanSession) return;
        const lookups = codes.map(code => checkpointLookup(code.rawValue));
        const checkpoint = lookups.find(item => item.status === 'mapped');
        if (checkpoint) {
          setOrigin(checkpoint.place);
          scanner.close();
          return;
        }
        if (lookups.some(item => item.status === 'unverified')) {
          status.textContent = 'This checkpoint has no verified floor or map position, so it cannot be used as a starting point.';
        } else if (codes.length) {
          status.textContent = 'This QR code does not match a UM-NAV checkpoint.';
        }
        scanTimer = setTimeout(scanFrame, 200);
      } catch {
        if (session !== scanSession) return;
        stopCamera();
        status.textContent = 'The QR reader could not read the camera feed. Try again or enter the checkpoint code.';
      }
    }

    scanFrame();
  } catch {
    if (session !== scanSession) return;
    stopCamera();
    status.textContent = 'Could not open the QR camera. Check camera access or enter the checkpoint code.';
  }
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

el('scan').onclick = () => {
  el('scanner-title').textContent = origin ? 'Choose another starting point' : 'Choose starting point';
  el('scan-status').textContent = '';
  el('checkpoint').value = '';
  el('checkpoint-search').value = '';
  checkpointPickerMode = 'origin';
  renderCheckpointPicker();
  scanner.showModal();
};
el('checkpoint-modes').addEventListener('click', event => {
  const button = event.target.closest('[data-picker-mode]');
  if (!button) return;
  checkpointPickerMode = button.dataset.pickerMode;
  renderCheckpointPicker();
});
el('checkpoint-search').addEventListener('input', renderCheckpointPicker);
el('checkpoint-list').addEventListener('click', event => {
  const button = event.target.closest('[data-checkpoint-id]');
  if (!button || !checkpoints.has(button.dataset.checkpointId)) return;
  const place = places.find(item => item.id === button.dataset.checkpointId);
  if (!place) return;
  if (checkpointPickerMode === 'destination') select(place);
  else setOrigin(place);
  scanner.close();
});
el('start-camera').onclick = startCamera;
scanner.addEventListener('close', stopCamera);
window.addEventListener('pagehide', stopCamera);
el('checkpoint-form').addEventListener('submit', event => {
  event.preventDefault();
  const checkpoint = checkpointLookup(el('checkpoint').value);
  if (checkpoint.status === 'unverified') {
    el('scan-status').textContent = `${checkpoint.place.name} has no verified floor or map position, so it cannot be used as a starting point.`;
    return;
  }
  if (checkpoint.status !== 'mapped') {
    el('scan-status').textContent = 'Unknown checkpoint. Check the code printed on the sign.';
    return;
  }
  setOrigin(checkpoint.place);
  scanner.close();
});

el('zoom').onclick = () => resize(scale * 1.5);
el('out').onclick = () => resize(scale / 1.5);
el('fit').onclick = () => resize(1);
let panStart = null;
viewport.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  panStart = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
  viewport.classList.add('is-panning');
  viewport.setPointerCapture(event.pointerId);
});
viewport.addEventListener('pointermove', event => {
  if (!panStart) return;
  viewport.scrollLeft = panStart.left - (event.clientX - panStart.x);
  viewport.scrollTop = panStart.top - (event.clientY - panStart.y);
});
function endPan() {
  panStart = null;
  viewport.classList.remove('is-panning');
}
viewport.addEventListener('pointerup', endPan);
viewport.addEventListener('pointercancel', endPan);
el('share').onclick = async () => {
  const url = new URL(location.href);
  url.searchParams.delete('checkpoint');
  try {
    await navigator.clipboard.writeText(url.href);
    el('share').textContent = 'Copied';
  } catch {
    window.prompt('Copy this room link', url.href);
  }
};
el('clear-route').onclick = () => {
  active = null;
  renderResults();
  renderLocation();
  const url = new URL(location.href);
  url.searchParams.delete('room');
  history.replaceState(null, '', url);
};
window.addEventListener('resize', () => resize(scale));

renderFloor();
resize(1);
const params = new URL(location.href).searchParams;
const checkpoint = params.get('checkpoint');
const initial = places.find(place => place.id === params.get('room'));
const initialCheckpoint = checkpoint && checkpointLookup(checkpoint);
if (initialCheckpoint?.status === 'mapped') setOrigin(initialCheckpoint.place);
if (initial) select(initial);
if (initialCheckpoint?.status === 'unverified') {
  el('location-status').textContent = `${initialCheckpoint.place.name} has no verified floor or map position, so it cannot be used as a starting point.`;
} else if (checkpoint && initialCheckpoint?.status !== 'mapped') {
  el('location-status').textContent = 'Unknown checkpoint. Scan a UM-NAV sign or enter its code.';
} else if (params.has('room') && !initial) {
  el('location-status').textContent = 'Unknown room link. Search for a room above.';
}
