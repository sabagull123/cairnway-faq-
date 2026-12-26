(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const form = $('search-form');
  const input = $('faq-search');
  const status = $('search-status');
  const list = $('faq-list');
  const noResults = $('no-results');
  const items = [...document.querySelectorAll('[data-item]')];
  const triggers = items.map((item) => item.querySelector('.faq-trigger'));

  // Ignore case, accents and curly apostrophes when matching.
  const normalise = (text) =>
    text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase();
  const haystacks = items.map((item) => normalise(item.textContent));

  const setOpen = (button, open) => {
    button.setAttribute('aria-expanded', String(open));
    $(button.getAttribute('aria-controls')).classList.toggle('is-open', open);
  };

  const filter = () => {
    const query = input.value.trim();
    const words = normalise(query).split(/\s+/).filter(Boolean);
    let count = 0;

    items.forEach((item, i) => {
      const match = words.every((word) => haystacks[i].includes(word));
      item.hidden = !match;
      if (match) count += 1;
    });

    document.querySelectorAll('[data-category]').forEach((section) => {
      section.hidden = !section.querySelector('[data-item]:not([hidden])');
    });

    list.hidden = count === 0;
    noResults.hidden = count !== 0;
    $('no-results-term').textContent = query;
    status.textContent = !words.length ? ''
      : count === 0 ? 'No matching questions.'
      : `${count} ${count === 1 ? 'question matches' : 'questions match'}.`;
  };

  const clearSearch = () => {
    input.value = '';
    filter();
    input.focus();
  };

  const root = document.documentElement;
  const toggle = $('theme-toggle');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);
  const syncToggle = () => toggle.setAttribute('aria-pressed', String(isDark()));

  toggle.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('cairnway-theme', root.dataset.theme); } catch {}
  });
  systemDark.addEventListener('change', syncToggle);
  new MutationObserver(syncToggle).observe(root, { attributeFilter: ['data-theme'] });
  toggle.hidden = false;
  syncToggle();

  triggers.forEach((button) => {
    button.addEventListener('click', () => {
      setOpen(button, button.getAttribute('aria-expanded') !== 'true');
    });

    // Enter, Space and Tab are native button behaviour. These keys are extras.
    button.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const visible = triggers.filter((t) => !t.closest('[data-item]').hidden);
      const index = visible.indexOf(button);
      const target = {
        ArrowDown: visible[(index + 1) % visible.length],
        ArrowUp: visible[(index - 1 + visible.length) % visible.length],
        Home: visible[0],
        End: visible[visible.length - 1],
      }[event.key];
      if (target) {
        event.preventDefault();
        target.focus();
      }
    });
  });

  input.addEventListener('input', filter);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      clearSearch();
    }
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('clear-search').addEventListener('click', clearSearch);

  document.documentElement.classList.add('js');
  form.hidden = false;
  filter(); // Covers a search value restored by the browser.
})();
