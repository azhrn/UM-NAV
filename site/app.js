const el = id => document.getElementById(id);
const viewport = el('viewport');
const drawing = el('drawing');
const scanner = el('scanner');
const video = el('video');
const checkpoints = new Set(['b1-main', 'b1-block-a']);
const pilotRoute = '694,428 694,404 598,404 598,198 600,104 537,104 537,76';

let floor = floors[0];
let active = null;
let origin = null;
let filter = 'all';
let scale = 1;
let stream = null;
let scanSession = 0;
let scanTimer;

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function category(place) {
  if (place.code.startsWith('DK')) return 'lecture';
  if (place.code.startsWith('MM')) return 'lab';
  if (place.name.endsWith('Toilet')) return 'toilet';
  return 'other';
}

function list(container, entries) {
  container.replaceChildren();
  for (const place of entries) {
    const button = document.createElement('button');
    if (active === place) button.setAttribute('aria-current', 'true');
    if (place.code) {
      const code = document.createElement('span');
      code.className = 'place-code';
      code.textContent = place.code;
      button.append(code);
    }
    const name = document.createElement('span');
    name.className = 'place-name';
    name.textContent = place.name;
    if (floors.length > 1) {
      const level = document.createElement('small');
      level.textContent = floors.find(item => item.id === place.floor).name;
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
    [place.code, place.name].some(value => normalize(value).includes(query))
  ) : [];
  el('results-status').textContent = !showResults ? '' : matches.length
    ? `${matches.length} ${matches.length === 1 ? 'place' : 'places'} found`
    : 'No matching places. Try a different search or filter.';
  list(el('results'), matches);
}

function renderFloor() {
  el('floor').textContent = floor.name;
  el('map').src = floor.map;
  el('map').alt = floor.name + ' schematic. Browse places for a list of room names.';
  drawing.style.aspectRatio = floor.width + '/' + floor.height;
  el('route').setAttribute('viewBox', `0 0 ${floor.width} ${floor.height}`);
  list(el('directory'), places.filter(place => place.floor === floor.id));
}

function positionMarker(id, place) {
  const marker = el(id);
  marker.hidden = !place || place.floor !== floor.id;
  if (marker.hidden) return;
  marker.style.left = 100 * place.x / floor.width + '%';
  marker.style.top = 100 * place.y / floor.height + '%';
}

function renderLocation() {
  const showRoute = origin?.id === 'b1-main' && active?.id === 'b1-mm5';
  el('route').querySelectorAll('polyline').forEach(line => {
    line.setAttribute('points', showRoute ? pilotRoute : '');
  });
  positionMarker('origin', origin);
  positionMarker('pin', active);
  el('pin').textContent = active?.code || active?.name || '';
  const heading = active ? [active.code, active.name].filter(Boolean).join(' · ') : 'Floor overview';
  el('selected').textContent = showRoute ? 'Route to MM5 · Makmal Mikro 5' : heading;
  el('share').hidden = !active;
  el('share').textContent = 'Copy link';
  const status = el('location-status');
  if (showRoute) {
    status.textContent = 'Last scan · Main Entrance. Follow the dotted route preview. Walking route pending verification.';
  } else if (origin) {
    const level = floors.find(item => item.id === origin.floor).name;
    const guidance = !active ? 'Select a destination.' : origin === active
      ? 'The checkpoint matches your destination.' : 'A route preview is unavailable for this pair.';
    status.textContent = `Starting point · ${origin.name} (${level}). ${guidance}`;
  } else {
    status.textContent = active ? 'Scan a location QR to set your starting point.' : 'Select a room to see its location.';
  }
}

function resize(next, target) {
  const oldWidth = drawing.offsetWidth || viewport.clientWidth;
  const oldHeight = oldWidth * floor.height / floor.width;
  const cx = target ? target.x / floor.width : (viewport.scrollLeft + viewport.clientWidth / 2) / oldWidth;
  const cy = target ? target.y / floor.height : oldHeight <= viewport.clientHeight
    ? .5 : (viewport.scrollTop + viewport.clientHeight / 2) / oldHeight;
  scale = Math.max(1, Math.min(6, next));
  drawing.style.width = `${viewport.clientWidth * scale}px`;
  const width = drawing.offsetWidth;
  viewport.scrollTo(cx * width - viewport.clientWidth / 2, cy * width * floor.height / floor.width - viewport.clientHeight / 2);
  el('out').disabled = scale === 1;
  el('zoom').disabled = scale === 6;
}

function select(place, moveFocus = false) {
  active = place;
  floor = floors.find(item => item.id === place.floor);
  renderFloor();
  renderResults();
  renderLocation();
  const url = new URL(location.href);
  url.searchParams.set('room', place.id);
  history.replaceState(null, '', url);
  resize(origin ? 1 : Math.max(1, 850 / viewport.clientWidth), place);
  if (moveFocus) el('selected').focus();
}

function checkpointFrom(value) {
  let id = value.trim().toLowerCase();
  try {
    const url = new URL(value.trim());
    if (!['https:', 'http:'].includes(url.protocol) || url.origin !== location.origin) return null;
    id = url.searchParams.get('checkpoint')?.toLowerCase();
  } catch {
    // Printed checkpoint codes can be entered directly.
  }
  return checkpoints.has(id) ? places.find(place => place.id === id) : null;
}

function setOrigin(place) {
  origin = place;
  if (!active) {
    floor = floors.find(item => item.id === place.floor);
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
        const place = codes.map(code => checkpointFrom(code.rawValue)).find(Boolean);
        if (place) {
          setOrigin(place);
          scanner.close();
          return;
        }
        if (codes.length) status.textContent = 'This QR code does not match a UM-NAV checkpoint.';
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

el('scan').onclick = () => {
  el('scanner-title').textContent = origin ? 'Scan another location' : 'Scan a location QR';
  el('scan-status').textContent = '';
  el('checkpoint').value = '';
  scanner.showModal();
};
el('start-camera').onclick = startCamera;
scanner.addEventListener('close', stopCamera);
window.addEventListener('pagehide', stopCamera);
el('checkpoint-form').addEventListener('submit', event => {
  event.preventDefault();
  const place = checkpointFrom(el('checkpoint').value);
  if (!place) {
    el('scan-status').textContent = 'Unknown checkpoint. Check the code printed on the sign.';
    return;
  }
  setOrigin(place);
  scanner.close();
});

el('zoom').onclick = () => resize(scale * 1.5);
el('out').onclick = () => resize(scale / 1.5);
el('fit').onclick = () => resize(1);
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
window.addEventListener('resize', () => resize(scale));

renderFloor();
resize(1);
const params = new URL(location.href).searchParams;
const checkpoint = params.get('checkpoint');
const initial = places.find(place => place.id === params.get('room'));
const initialOrigin = checkpoint && checkpointFrom(checkpoint);
if (initialOrigin) setOrigin(initialOrigin);
if (initial) select(initial);
if (checkpoint && !initialOrigin) el('location-status').textContent = 'Unknown checkpoint. Scan a UM-NAV sign or enter its code.';
else if (params.has('room') && !initial) el('location-status').textContent = 'Unknown room link. Search for a room above.';
