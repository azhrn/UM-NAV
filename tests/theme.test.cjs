const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../site/theme.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../site/style.css'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../site/index.html'), 'utf8');

function launch(preference, blocked = false) {
  const root = { dataset: {} }, meta = {}, listeners = {};
  const makeElement = () => ({
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    toggleAttribute(name, force) {
      if (force) this.attributes[name] = '';
      else delete this.attributes[name];
    },
    addEventListener(name, fn) { this[name] = fn; }
  });
  const elements = {'theme-toggle': makeElement(), 'theme-moon': makeElement(), 'theme-sun': makeElement()};
  const doc = {
    documentElement: root,
    querySelector: () => meta,
    getElementById: id => listeners.ready ? elements[id] : null,
    addEventListener: (name, fn) => { listeners[name] = fn; }
  };
  const storage = {
    getItem() { if (blocked) throw Error('unavailable'); return preference; },
    setItem(_, value) { if (blocked) throw Error('unavailable'); preference = value; }
  };
  vm.runInNewContext(source, {document: doc, localStorage: storage});
  listeners.ready = true;
  listeners.DOMContentLoaded();
  return {
    root, meta, elements,
    get preference() { return preference; },
    click() { elements['theme-toggle'].click(); }
  };
}
function check(state, dark) {
  assert.equal(state.root.dataset.theme, dark ? 'dark' : 'light');
  assert.equal(state.meta.content, dark ? '#111923' : '#fff7ef');
  assert.equal(state.elements['theme-toggle'].attributes['aria-pressed'], String(dark));
  assert.equal('hidden' in state.elements['theme-moon'].attributes, dark);
  assert.equal('hidden' in state.elements['theme-sun'].attributes, !dark);
}
const fresh = launch(null);
check(fresh, false);
fresh.click(); check(fresh, true); assert.equal(fresh.preference, 'dark');
const restored = launch(fresh.preference);
check(restored, true);
restored.click(); check(restored, false); assert.equal(restored.preference, 'light');
check(launch('unknown'), false);
const restricted = launch(null, true);
check(restricted, false); restricted.click(); check(restricted, true);
for (const [variable,value] of Object.entries({
  ink:'#162a41', muted:'#53687e',accent:'#b5440c',pale:'#fff0e5',line:'#ecd6c6',surface:'#fff',paper:'#fff7ef'
})) assert.ok(css.split('}')[0].includes('--'+variable+': '+value+';'));
assert.ok(css.includes(':root[data-theme="dark"]'));
assert.ok(html.indexOf('src="theme.js"') < html.indexOf('href="style.css"'));
console.log('PASS: original default palette, dark toggle, stored preference, icon state, browser theme color, blocked storage fallback');
