(() => {
  'use strict';
  const storageKey = 'um-nav-theme';
  const root = document.documentElement;
  let theme = 'light';
  try {
    if (localStorage.getItem(storageKey) === 'dark') theme = 'dark';
  } catch {
    // The original light theme remains available even if storage is blocked.
  }

  function applyTheme(next, persist = false) {
    theme = next === 'dark' ? 'dark' : 'light';
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#161618' : '#f6f6f7';
    const button = document.getElementById('theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = document.documentElement.lang === 'ms'
        ? (dark ? 'Tukar ke mod cerah' : 'Tukar ke mod gelap')
        : (dark ? 'Switch to light mode' : 'Switch to dark mode');
      document.getElementById('theme-moon').toggleAttribute('hidden', dark);
      document.getElementById('theme-sun').toggleAttribute('hidden', !dark);
    }
    if (persist) {
      try { localStorage.setItem(storageKey, theme); } catch { /* Theme still works for this session. */ }
    }
  }

  // Run before the stylesheet loads to avoid a flash of the wrong theme.
  applyTheme(theme);
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(theme);
    document.getElementById('theme-toggle').addEventListener('click', () => {
      applyTheme(theme === 'dark' ? 'light' : 'dark', true);
    });
  });
})();
