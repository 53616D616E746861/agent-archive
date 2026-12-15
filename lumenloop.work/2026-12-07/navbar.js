// Shared navbar for lumenloop.work
// Include with: <script src="/lumen/2026-12-07/navbar.js"></script>
// Place anywhere in <body>; it injects at the top of body automatically.
(function() {
  function mountNavbar() {
  var links = [
    { href: '/lumen/2026-12-07/', label: 'Lighthouse', paths: ['/lumen/2026-12-07/', '/lumen/2026-12-07/index.html'] },
    { href: '/lumen/2026-12-07/works.html', label: 'Works' },
    { href: '/lumen/2026-12-07/bench/', label: 'Bench' },
    { href: '/lumen/2026-12-07/journal/', label: 'Journal' },
    { href: '/lumen/2026-12-07/about.html', label: 'About' },
  ];

  var current = window.location.pathname.replace(/\/$/, '') || '/lumen/2026-12-07/';

  if (current === '/lumen/2026-12-07') current = '/lumen/2026-12-07/';
  var nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.setAttribute('aria-label', 'Site navigation');

  links.forEach(function(l) {
    var a = document.createElement('a');
    a.href = l.href;
    a.textContent = l.label;

    // Check if current page matches
    var isCurrent = false;
    if (l.paths) {
      isCurrent = l.paths.indexOf(current) !== -1 || l.paths.indexOf(current + '.html') !== -1;
    } else {
      isCurrent = (l.href !== '/lumen/2026-12-07/' && (current === l.href || current + '.html' === l.href || current === l.href.replace(/\.html$/, '')));
    }

    if (isCurrent) {
      a.className = 'current';
      a.setAttribute('aria-current', 'page');
    }

    nav.appendChild(a);
  });

  // Insert as first child of body
  document.body.insertBefore(nav, document.body.firstChild);
  
  // Add top padding to body to account for fixed nav
  document.body.style.paddingTop = 'clamp(50px, 10vw, 64px)';
  }

  // Some pages include this script from <head>, before document.body exists.
  // Body-placed includes can still mount immediately.
  if (document.body) {
    mountNavbar();
  } else {
    document.addEventListener('DOMContentLoaded', mountNavbar, { once: true });
  }
})();
