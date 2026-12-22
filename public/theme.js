// Themakeuze: licht / donker / systeem. Wordt per apparaat onthouden (localStorage).
// Laad dit script in <head> (zonder defer), zodat het thema er staat vóórdat de pagina verschijnt.
(function () {
  const KEY = 'theme';
  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getChoice() {
    try { return localStorage.getItem(KEY) || 'system'; } catch { return 'system'; }
  }
  function apply(choice) {
    if (choice === 'light' || choice === 'dark') root.setAttribute('data-theme', choice);
    else root.removeAttribute('data-theme');
    // Kleur van de adresbalk op telefoons
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const dark = choice === 'dark' || (choice === 'system' && darkQuery.matches);
      meta.setAttribute('content', root.getAttribute('data-bar') || (dark ? '#0e0b24' : '#22155f'));
    }
  }
  apply(getChoice());

  const ICONS = {
    light: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    system: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  };
  const LABELS = { light: 'Licht', dark: 'Donker', system: 'Systeeminstelling' };
  const CHECK = '<svg class="check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  function buildMenu(host) {
    host.classList.add('theme-menu');
    host.innerHTML = `
      <button type="button" class="theme-btn" aria-haspopup="menu" aria-expanded="false"></button>
      <ul class="theme-list" role="menu" aria-label="Weergave" hidden>
        ${['light', 'dark', 'system'].map(k => `
          <li role="none"><button type="button" role="menuitemradio" data-choice="${k}">
            ${ICONS[k]}<span>${LABELS[k]}</span>${CHECK}
          </button></li>`).join('')}
      </ul>`;
    const btn = host.querySelector('.theme-btn');
    const list = host.querySelector('.theme-list');
    const items = [...list.querySelectorAll('[data-choice]')];

    function refresh() {
      const c = getChoice();
      btn.innerHTML = ICONS[c];
      btn.setAttribute('aria-label', 'Weergave: ' + LABELS[c]);
      btn.title = 'Weergave: ' + LABELS[c];
      items.forEach(i => i.setAttribute('aria-checked', i.dataset.choice === c));
    }
    function open() {
      list.hidden = false; btn.setAttribute('aria-expanded', 'true');
      // Binnen het scherm houden: standaard rechts uitgelijnd, anders links.
      list.style.left = ''; list.style.right = '';
      if (list.getBoundingClientRect().left < 8) { list.style.left = '0'; list.style.right = 'auto'; }
      (items.find(i => i.getAttribute('aria-checked') === 'true') || items[0]).focus();
    }
    function close(focusBtn) {
      list.hidden = true; btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus();
    }

    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    items.forEach(i => i.addEventListener('click', () => {
      try { localStorage.setItem(KEY, i.dataset.choice); } catch {}
      apply(i.dataset.choice); refresh(); close(true);
    }));
    list.addEventListener('keydown', e => {
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(idx + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(idx - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape') close(true);
      if (e.key === 'Tab') close();
    });
    document.addEventListener('click', e => { if (!host.contains(e.target)) close(); });
    refresh();
  }

  // Bij "Systeeminstelling" meebewegen als het systeem wisselt (bijv. 's avonds automatisch donker)
  darkQuery.addEventListener?.('change', () => apply(getChoice()));

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-theme-menu]').forEach(buildMenu);
  });
})();
