/* ==========================================================================
   updates.js: the updates box above the headline, and the bell during the tour.
   The updates themselves live in /updates.md (see the instructions at its top).
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var he = root.getAttribute('lang') === 'he';
  var base = he ? '../' : '';
  var T = he
    ? { title: 'עדכונים', all: 'כל העדכונים', close: 'סגירה', bell: 'עדכונים', hide: 'הסתרת העדכונים' }
    : { title: 'Updates', all: 'All updates', close: 'Close', bell: 'Updates', hide: 'Hide the updates' };

  var box = document.getElementById('news'), bell = document.getElementById('bell'), pop = document.getElementById('newsPop');
  if (!box || !bell || !pop) return;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/g, '<span class="t" dir="ltr">$1–$2</span>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[^)\s:]+)\)/g, '<a href="$2">$1</a>');
  }

  /* "## date" starts an update; "he:" / "en:" give its text; lines starting with "#" are notes */
  function parse(text) {
    var items = [], cur = null, field = null;
    text.split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (/^##\s+/.test(line)) { cur = { date: line.replace(/^##\s+/, ''), he: '', en: '' }; items.push(cur); field = null; return; }
      if (!line || line.charAt(0) === '#' || !cur) return;
      var m = line.match(/^(he|en)\s*:\s*(.*)$/i);
      if (m) { field = m[1].toLowerCase(); cur[field] = m[2]; return; }
      if (field) cur[field] += ' ' + line;
    });
    return items.filter(function (it) { return (he ? it.he : it.en) || it.he || it.en; });
  }

  function itemHTML(it) {
    var txt = (he ? it.he : it.en) || it.he || it.en;
    return '<li class="news__item"><time>' + esc(it.date) + '</time><p>' + inline(txt) + '</p></li>';
  }

  function render(items) {
    if (!items.length) return;
    var first = items.slice(0, 2).map(itemHTML).join('');
    box.innerHTML =
      '<div class="news__head"><span class="news__dot" aria-hidden="true"></span><h2 class="news__title">' + T.title + '</h2>' +
      '<button class="icon-btn news__x" type="button" aria-label="' + T.hide + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>' +
      '<ul class="news__list">' + first + '</ul>' +
      (items.length > 2 ? '<button class="news__all" type="button">' + T.all + ' (' + items.length + ')</button>' : '');
    box.hidden = false;
    root.classList.add('has-news'); window.dispatchEvent(new Event('news'));

    pop.innerHTML =
      '<div class="news__head"><h2 class="news__title">' + T.title + '</h2>' +
      '<button class="icon-btn news__x" type="button" aria-label="' + T.close + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>' +
      '<ul class="news__list">' + items.map(itemHTML).join('') + '</ul>';

    bell.hidden = false;
    bell.querySelector('.bell__n').textContent = items.length;
    bell.setAttribute('aria-label', T.bell + ' (' + items.length + ')');

    box.querySelector('.news__x').addEventListener('click', function () { box.classList.add('is-hidden'); root.classList.remove('has-news'); window.dispatchEvent(new Event('news')); });
    var all = box.querySelector('.news__all');
    if (all) all.addEventListener('click', function (e) { e.stopPropagation(); open(true); });
    pop.querySelector('.news__x').addEventListener('click', function () { open(false); });
    bell.addEventListener('click', function (e) { e.stopPropagation(); open(!pop.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (pop.classList.contains('is-open') && !pop.contains(e.target)) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  }

  function open(on) {
    pop.classList.toggle('is-open', on);
    bell.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) bell.classList.add('is-seen');
  }

  fetch(base + 'updates.md', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (t) { render(parse(t || '')); })
    .catch(function () {});
})();
