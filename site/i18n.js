// Language preference is independent of the theme preference.
let language = 'en';
try { if (localStorage.getItem('um-nav-language') === 'ms') language = 'ms'; } catch {}
function tr(en, ms) { return language === 'ms' ? ms : en; }
const olderNames = {'Meeting Room':'Bilik Mesyuarat','Lecturer Rooms (upper on map)':'Bilik Pensyarah (bahagian atas)',
  'Lecturer Rooms (lower on map)':'Bilik Pensyarah (bahagian bawah)','Exit to Block A':'Keluar ke Blok A',
  'Exit':'Pintu Keluar','Pondok':'Pondok','Stairs (upper on map)':'Tangga (bahagian atas)',
  'Stairs (lower on map)':'Tangga (bahagian bawah)','Men’s Toilet':'Tandas Lelaki','Ladies’ Toilet':'Tandas Perempuan'};
function placeName(place) { return place ? tr(place.en || (place.name === 'Pondok' ? 'Shelter' : place.name),place.ms || olderNames[place.name] || place.name) : ''; }
function floorName(floor) {
  if (!floor) return tr('Unverified floor','Tingkat belum disahkan');
  return tr('Block','Blok') + ' ' + floor.block.toUpperCase() + ' · ' +
    ({ground:tr('Ground','Aras Bawah'),floor1:tr('Floor 1','Aras 1'),floor2:tr('Floor 2','Aras 2')}[floor.level]);
}
function connectorName(label) {
  const ms = {'West stairs':'Tangga barat','Central stairs':'Tangga tengah','East stairs':'Tangga timur',
    'North stairs':'Tangga utara','South stairs':'Tangga selatan','Lift':'Lif','Block B bridge':'Jambatan antara blok'};
  return tr(label,ms[label] || label);
}
function applyLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-ms]').forEach(node => {
    if (!node.dataset.en) node.dataset.en = node.textContent;
    node.textContent = tr(node.dataset.en,node.dataset.ms);
  });
  for (const attr of ['placeholder','aria-label','title']) {
    document.querySelectorAll('[data-ms-' + attr + ']').forEach(node=>{
      const en = 'data-en-'+attr;
      if (!node.hasAttribute(en)) node.setAttribute(en,node.getAttribute(attr)||'');
      node.setAttribute(attr,tr(node.getAttribute(en),node.getAttribute('data-ms-'+attr)));
    });
  }
  const control=document.getElementById('language-toggle');
  control.textContent=tr('BM','EN');
  control.setAttribute('aria-label',tr('Switch to Bahasa Melayu','Tukar ke bahasa Inggeris'));
  control.title=tr('Bahasa Melayu','English');
  document.title=tr('UM-NAV · Campus wayfinding','UM-NAV · Navigasi kampus');
  const theme=document.getElementById('theme-toggle');
  const dark=document.documentElement.dataset.theme==='dark';
  theme.setAttribute('aria-label',tr('Dark mode','Mod gelap'));
  theme.title=dark?tr('Switch to light mode','Tukar ke mod cerah'):tr('Switch to dark mode','Tukar ke mod gelap');
}
