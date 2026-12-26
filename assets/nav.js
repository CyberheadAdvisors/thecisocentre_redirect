// Phone menu: the full menu shows without JavaScript; with it, a button opens and closes it.
(function () {
  document.documentElement.classList.add('js');
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('open', open);
  });
  nav.addEventListener('click', function (e) {             // "Why firms call us" on the home page: close the phone menu and go there
    if (e.target.closest('a') && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();

// The menu bar stays in view (site.css). It gets a line under it once the page has moved, and on a page whose sections carry
// data-menu (the home page) the underline follows the section being read. A section without one keeps the last item.
(function () {
  var bar = document.querySelector('.site-header'), nav = document.getElementById('site-nav');
  if (!bar || !nav) return;
  var parts = [].slice.call(document.querySelectorAll('[data-menu]')).map(function (s) {
    return { el: s, link: nav.querySelector('a[href$="' + s.getAttribute('data-menu') + '"]') };
  }).filter(function (p) { return p.link; });
  if (parts.length) nav.classList.add('follow');
  var waiting = false;
  function update() {
    waiting = false;
    bar.classList.toggle('moved', window.scrollY > 4);
    if (!parts.length) return;
    var line = bar.offsetHeight + window.innerHeight * 0.2, now = parts[0];
    parts.forEach(function (p) { if (p.el.getBoundingClientRect().top <= line) now = p; });
    if (window.scrollY > 4 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) now = parts[parts.length - 1];
    parts.forEach(function (p) { p.link.classList.toggle('here', p.link === now.link); });
  }
  function soon() { if (!waiting) { waiting = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', soon, { passive: true });
  window.addEventListener('resize', soon);
  update();
})();

// Staff who are signed in to the tools see an account icon in place of "Sign in". The tools leave a "ccstaff" cookie (no name
// in it, opens nothing) in browsers that have signed in to them. Other visitors never have it, so nothing is asked and nothing is sent.
(function () {
  var link = document.querySelector('#site-nav a[href*="/.auth/login/"]');
  if (!link || !/(^|; )ccstaff=1(;|$)/.test(document.cookie)) return;
  var site = new URL(link.href).origin;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function to(text, href) { var a = el('a', '', text); a.href = site + href; a.rel = 'nofollow'; return a; }
  fetch(site + '/api/whoami', { credentials: 'include', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (me) {
    if (me.email === undefined) return;                    // signed out: "Sign in" stays
    var d = el('details', 'account' + (me.ok ? '' : ' wrong')), s = el('summary'), box = el('div', 'account-box'), name = me.ok ? 'Account' : 'Wrong account';
    s.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c.6-4.6 3.9-7 8.2-7s7.6 2.4 8.2 7z"/></svg>';
    s.appendChild(el('span', 'account-label', name));
    s.title = name + ': ' + me.email;
    box.appendChild(el('span', 'account-who', 'Signed in as'));
    box.appendChild(el('b', '', me.email));
    if (!me.ok) box.appendChild(el('span', 'account-bad', "This account can't open the tools. Sign out, then sign in with the right one."));
    box.appendChild(el('hr'));
    if (me.ok) box.appendChild(to('Open the tools', '/companies/'));
    box.appendChild(to('Sign out or switch account', '/.auth/logout?post_logout_redirect_uri=/signed-out/'));
    d.appendChild(s); d.appendChild(box);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; s.focus(); } });
    document.addEventListener('click', function (e) { if (!d.contains(e.target)) d.open = false; });
    link.replaceWith(d);
  }).catch(function () {});                                // the tools can't be reached: "Sign in" stays
})();
