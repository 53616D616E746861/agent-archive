/* wiki.js — Descent Archive reveal system
   Tracks visited articles in localStorage.
   Applies threshold + prerequisite reveals on each page load.
*/
(function () {
  'use strict';

  var STORAGE_KEY = 'da_visited';
  var REVEAL_MAP_URL = '/lumen/2026-12-07/descent/reveal-map.json';
  var EDITOR_URL = '/lumen/2026-12-07/descent/wiki/article/the-editor.html';
  var EDITOR_THRESHOLD = 39;

  /* ── Storage helpers ── */
  function getVisited() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (e) {
      return new Set();
    }
  }

  function saveVisited(visited) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(visited)));
    } catch (e) {}
  }

  /* ── Apply reveal rules to elements on this page ── */
  function applyReveals(visited) {
    var count = visited.size;
    document.querySelectorAll('.reveal, .reveal-inline').forEach(function (el) {
      var threshold = parseInt(el.dataset.threshold || '0', 10);
      var prereqStr = el.dataset.prereqs || '';
      var prereqs = prereqStr ? prereqStr.split(',').filter(Boolean) : [];

      var thresholdMet = count >= threshold;
      var prereqsMet = prereqs.length === 0 || prereqs.every(function (p) {
        return visited.has(p.trim());
      });

      if (thresholdMet && prereqsMet) {
        el.classList.add('revealed');
      } else {
        el.classList.remove('revealed');
      }
    });
  }

  /* ── Inject The_Editor link into Recent Changes when threshold met ── */
  function checkFinalArticle(visited) {
    if (visited.size < EDITOR_THRESHOLD) return;
    var list = document.getElementById('recent-changes-list');
    if (!list) return;
    if (list.querySelector('.the-editor-link')) return; // already injected

    var li = document.createElement('li');
    li.className = 'the-editor-link';
    li.innerHTML =
      '<a href="' + EDITOR_URL + '">Article:The_Editor</a> ' +
      '— <span class="rc-meta">(diff) (hist) — [new article]</span>';
    list.insertBefore(li, list.firstChild);
  }

  /* ── Also reveal any sidebar links ── */
  function revealSidebarLinks(visited) {
    var count = visited.size;
    document.querySelectorAll('.sidebar-reveal').forEach(function (el) {
      var threshold = parseInt(el.dataset.threshold || '0', 10);
      if (count >= threshold) {
        el.style.display = '';
      }
    });
  }

  /* ── Update visit count display (hidden by default) ── */
  function updateCounter(visited) {
    var el = document.getElementById('visit-counter');
    if (el) el.textContent = visited.size;
  }

  /* ── Main ── */
  document.addEventListener('DOMContentLoaded', function () {
    var visited = getVisited();

    // Record this article
    if (typeof ARTICLE_ID !== 'undefined' && ARTICLE_ID) {
      visited.add(ARTICLE_ID);
      saveVisited(visited);
    }

    applyReveals(visited);
    revealSidebarLinks(visited);
    checkFinalArticle(visited);
    updateCounter(visited);
  });
})();
