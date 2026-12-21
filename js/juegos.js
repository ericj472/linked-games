// Link Games - catalogo
(function () {
  var input = document.getElementById('game-search');
  var chips = document.querySelectorAll('[data-filter]');
  var tagChips = document.querySelectorAll('[data-tag]');
  var grid = document.getElementById('games-grid');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.game-card'));
  var count = document.getElementById('results-count');
  var empty = document.getElementById('empty-state');
  var sortSel = document.getElementById('game-sort');
  var btnRandom = document.getElementById('btn-random');
  var category = 'Todos';
  var activeTag = null;
  var KEY_FAVS = 'lg-favs';
  var KEY_RECENT = 'lg-recent';
  function readJSON(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function writeJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function favs() { return readJSON(KEY_FAVS, []); }
  function normalize(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function updateFavButtons() {
    var list = favs();
    document.querySelectorAll('[data-fav]').forEach(function (btn) {
      var id = btn.getAttribute('data-fav');
      var on = list.indexOf(id) !== -1;
      btn.classList.toggle('is-fav', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-fav]');
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    var id = btn.getAttribute('data-fav');
    var list = favs();
    var i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    writeJSON(KEY_FAVS, list);
    updateFavButtons(); apply();
  });
  function sortCards() {
    if (!grid || !sortSel) return;
    var mode = sortSel.value;
    var sorted = cards.slice();
    if (mode === 'name-asc') sorted.sort(function (a, b) { return normalize(a.dataset.name).localeCompare(normalize(b.dataset.name)); });
    else if (mode === 'name-desc') sorted.sort(function (a, b) { return normalize(b.dataset.name).localeCompare(normalize(a.dataset.name)); });
    else if (mode === 'cat') sorted.sort(function (a, b) {
      var c = normalize(a.dataset.cat).localeCompare(normalize(b.dataset.cat));
      return c || normalize(a.dataset.name).localeCompare(normalize(b.dataset.name));
    });
    else sorted.sort(function (a, b) { return (parseInt(a.dataset.added || '0', 10)) - (parseInt(b.dataset.added || '0', 10)); });
    sorted.forEach(function (c) { grid.appendChild(c); });
    cards = sorted;
  }
  function apply() {
    var q = normalize(input ? input.value.trim() : '');
    var list = favs();
    var visible = 0;
    cards.forEach(function (card) {
      var matchCat = category === 'Todos' || (category === 'Favoritos' ? list.indexOf(card.dataset.name) !== -1 : card.dataset.cat === category);
      var label = card.dataset.name || '';
      var matchText = !q || normalize(label).indexOf(q) !== -1;
      var tags = (card.dataset.tags || '').split(',').map(function (t) { return t.trim(); });
      var matchTag = !activeTag || tags.indexOf(activeTag) !== -1;
      var show = matchCat && matchText && matchTag;
      card.hidden = !show;
      if (show) visible++;
    });
    if (count) count.textContent = visible + (visible === 1 ? ' juego' : ' juegos');
    if (empty) empty.hidden = visible !== 0;
  }
  if (input) input.addEventListener('input', apply);
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      category = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      apply();
    });
  });
  tagChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var tag = chip.getAttribute('data-tag');
      if (activeTag === tag) { activeTag = null; chip.setAttribute('aria-pressed', 'false'); }
      else { activeTag = tag; tagChips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); }); }
      apply();
    });
  });
  if (sortSel) sortSel.addEventListener('change', function () { sortCards(); apply(); });
  if (btnRandom) btnRandom.addEventListener('click', function () {
    var visible = cards.filter(function (c) { return !c.hidden; });
    if (!visible.length) return;
    var pick = visible[Math.floor(Math.random() * visible.length)];
    var link = pick.querySelector('a.btn');
    if (!link) return;
    if (link.target === '_blank') window.open(link.href, '_blank', 'noopener,noreferrer');
    else location.href = link.href;
  });
  updateFavButtons(); apply();
})();
