'use strict';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#primary-nav');
if (menu && nav) {
  const small = matchMedia('(max-width:850px)');
  function setMenu(open) {
    menu.hidden = !small.matches;
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
    menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    nav.dataset.mobileClosed = String(small.matches && !open);
  }
  setMenu(false);
  small.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
}
const controls = document.querySelector('[data-filters]');
if (controls) {
  const search = controls.querySelector('[data-service-search]');
  const filters = [...controls.querySelectorAll('[data-category]')];
  const cards = [...document.querySelectorAll('[data-filter-item]')];
  const result = document.querySelector('[data-service-count]');
  const empty = document.querySelector('[data-empty]');
  let category = 'All';
  const refresh = () => {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const visible = (category === 'All' || card.dataset.filterItem === category) &&
        words.every(word => card.dataset.search.toLowerCase().includes(word));
      card.hidden = !visible;
      n += Number(visible);
    }
    result.textContent = n + (n === 1 ? ' service' : ' services');
    empty.hidden = n !== 0;
  };
  search.addEventListener('input', refresh);
  filters.forEach((button) => button.addEventListener('click', () => {
    category = button.dataset.category;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    refresh();
  }));
}
