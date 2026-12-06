/* SirrOS · Phosh-style shell. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var screen = $('#screen');
  var store = {
    get: function (k, d, s) { try { var v = (s || localStorage).getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v, s) { try { (s || localStorage).setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var ss = (function () { try { return sessionStorage; } catch (e) { return null; } })();

  /* ---------------- Preferences (quick settings) ---------------- */
  var prefs = store.get('sirr-prefs', {});
  function savePrefs() { store.set('sirr-prefs', prefs); }
  function syncTiles() {
    $$('[data-toggle]').forEach(function (b) {
      var k = b.dataset.toggle, on = b.dataset.on || 'on';
      var v = html.dataset[k] === on ? 'true' : 'false';
      b.setAttribute(b.getAttribute('role') === 'switch' ? 'aria-checked' : 'aria-pressed', v);
    });
    $$('[data-pref]').forEach(function (r) {
      r.value = prefs[r.dataset.pref] || 1;
    });
    $$('[data-out="font"]').forEach(function (o) { o.textContent = Math.round((prefs.font || 1) * 100) + '%'; });
  }
  $$('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = Math.round(Math.min(1.3, Math.max(0.85, (prefs.font || 1) + parseFloat(b.dataset.delta))) * 100) / 100;
      prefs.font = v; savePrefs(); html.style.setProperty('--font-scale', v); syncTiles();
    });
  });
  $$('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.toggle, on = b.dataset.on || 'on', off = b.dataset.off || 'off';
      var next = html.dataset[k] === on ? off : on;
      html.dataset[k] = next;
      prefs[k] = (k === 'theme') ? next : next === 'on';
      savePrefs(); syncTiles();
    });
  });
  $$('[data-pref]').forEach(function (r) {
    r.addEventListener('input', function () {
      var k = r.dataset.pref, v = parseFloat(r.value);
      prefs[k] = v; savePrefs();
      html.style.setProperty(k === 'font' ? '--font-scale' : '--brightness', v);
    });
  });
  syncTiles();

  /* ---------------- Clock ---------------- */
  function tick() {
    var d = new Date();
    var t = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    var ds = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
    $$('[data-clock]').forEach(function (e) { e.textContent = t; });
    $$('[data-date]').forEach(function (e) { e.textContent = ds; });
  }
  tick(); setInterval(tick, 10000);

  /* ---------------- Glitch bursts ---------------- */
  function burst() {
    if (html.dataset.glitch === 'on' && !document.hidden) {
      var els = $$('[data-glitch]').filter(function (e) { return e.offsetParent !== null; });
      if (els.length) {
        var el = els[Math.floor(Math.random() * els.length)];
        el.classList.add('is-glitching');
        setTimeout(function () { el.classList.remove('is-glitching'); }, 400);
      }
    }
    setTimeout(burst, 2500 + Math.random() * 4500);
  }
  setTimeout(burst, 1200);

  /* ---------------- Lock screen ---------------- */
  var lock = $('[data-lockscreen]');
  function unlock() {
    if (!lock || html.classList.contains('unlocked')) return;
    lock.classList.remove('is-dragging', 'is-back');
    lock.classList.add('is-leaving');
    if (ss) ss.setItem('sirr-unlocked', '1');
    setTimeout(function () {
      html.classList.add('unlocked');
      lock.classList.remove('is-leaving');
      lock.style.transform = ''; lock.style.opacity = '';
      var s = $('[data-search]'); if (s && matchMedia('(hover: hover)').matches) s.focus({ preventScroll: true });
    }, html.dataset.motion === 'off' ? 0 : 340);
  }
  if (lock) {
    var y0 = null, t0 = 0, dy = 0;
    lock.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a')) return;
      y0 = e.clientY; t0 = Date.now(); dy = 0;
      lock.classList.add('is-dragging'); lock.setPointerCapture(e.pointerId);
    });
    lock.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      dy = Math.min(0, e.clientY - y0);
      lock.style.transform = 'translateY(' + dy + 'px)';
      lock.style.opacity = String(1 + dy / (lock.clientHeight * 1.2));
    });
    function end() {
      if (y0 === null) return;
      var v = -dy / Math.max(1, Date.now() - t0);
      y0 = null; lock.classList.remove('is-dragging');
      if (-dy > lock.clientHeight * 0.22 || (v > 0.5 && -dy > 30)) unlock();
      else {
        lock.classList.add('is-back');
        lock.style.transform = ''; lock.style.opacity = '';
        setTimeout(function () { lock.classList.remove('is-back'); }, 300);
      }
    }
    lock.addEventListener('pointerup', end);
    lock.addEventListener('pointercancel', end);
    $('[data-unlock]', lock).addEventListener('click', unlock);
    lock.addEventListener('wheel', function (e) { if (e.deltaY > 20) unlock(); }, { passive: true });
  }

  /* ---------------- Quick settings panel ---------------- */
  var qs = $('#qs'), scrim = $('.scrim');
  function qsOpen(open) {
    if (!qs) return;
    qs.hidden = !open; scrim.hidden = !open;
    $$('[data-qs-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', String(open)); });
    if (open) syncTiles();
  }
  $$('[data-qs-toggle]').forEach(function (b) { b.addEventListener('click', function () { qsOpen(qs.hidden); }); });
  $$('[data-qs-close]').forEach(function (b) { b.addEventListener('click', function () { qsOpen(false); }); });
  // Pull down from the status bar
  (function () {
    var bar = $('.statusbar'); if (!bar) return;
    var sy = null;
    bar.addEventListener('pointerdown', function (e) { sy = e.clientY; });
    window.addEventListener('pointerup', function (e) {
      if (sy !== null && e.clientY - sy > 40) qsOpen(true);
      sy = null;
    });
  })();
  // Swipe up inside the panel to close it
  if (qs) {
    var qy = null;
    qs.addEventListener('pointerdown', function (e) { if (!e.target.closest('input')) qy = e.clientY; });
    qs.addEventListener('pointerup', function (e) { if (qy !== null && qy - e.clientY > 60) qsOpen(false); qy = null; });
  }
  // Lock button: back to the lock screen
  $$('[data-lock]').forEach(function (a) {
    a.addEventListener('click', function () { if (ss) { ss.removeItem('sirr-unlocked'); ss.setItem('sirr-force-lock', '1'); } });
  });

  /* Notifications */
  (function () {
    var n = $('[data-notif]'); if (!n) return;
    var seen = store.get('sirr-dismissed', []);
    var empty = $('.qs__empty');
    function hide() { n.hidden = true; if (empty) empty.hidden = false; }
    if (seen.indexOf(n.dataset.notif) > -1) hide();
    function dismiss() { seen.push(n.dataset.notif); store.set('sirr-dismissed', seen.slice(-20)); hide(); }
    $('[data-notif-dismiss]').addEventListener('click', dismiss);
    $('[data-notif-clear]').addEventListener('click', dismiss);
  })();

  /* ---------------- Recent apps (cards) ---------------- */
  var RKEY = 'sirr-recent';
  var recent = ss ? store.get(RKEY, [], ss) : [];
  var win = $('[data-app-window]');
  var here = location.pathname;
  if (win) {
    recent = recent.filter(function (r) { return r.url !== here; });
    recent.unshift({ url: here, title: win.dataset.title, sub: win.dataset.sub, icon: win.dataset.icon });
    recent = recent.slice(0, 8);
    if (ss) store.set(RKEY, recent, ss);
  }
  var iconBase = (function () {
    var i = $('img[src*="/assets/icons/"]');
    return i ? i.getAttribute('src').replace(/[^/]+\.svg$/, '') : '/assets/icons/';
  })();
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function renderCards() {
    $$('[data-cards]').forEach(function (box) {
      box.innerHTML = recent.map(function (r) {
        var cur = r.url === here;
        return '<a class="wcard' + (cur ? ' is-current' : '') + '" href="' + esc(r.url) + '" data-url="' + esc(r.url) + '"' + (cur ? ' data-current' : '') + ' title="Swipe up to close">' +
          '<div class="wcard__win"><div class="wcard__hb"><span>‹</span><b>' + esc(r.title) + '</b><span>×</span></div>' +
          '<div class="wcard__body"><strong>' + esc(r.sub) + '</strong><i></i><i></i><i></i><i></i></div></div>' +
          '<div class="wcard__label"><img src="' + esc(iconBase + r.icon + '.svg') + '" alt="">' + esc(r.title) + '</div></a>';
      }).join('');
    });
  }
  function closeCard(url) {
    recent = recent.filter(function (r) { return r.url !== url; });
    if (ss) store.set(RKEY, recent, ss);
    if (url === here && win) { location.href = homeUrl; return; }
    renderCards();
  }
  var homeUrl = ($('.homebar__btn[href]') || {}).href || '/';
  document.addEventListener('click', function (e) {
    var x = e.target.closest('[data-close-app]');
    if (x && win) { recent = recent.filter(function (r) { return r.url !== here; }); if (ss) store.set(RKEY, recent, ss); return; }
    var c = e.target.closest('.wcard[data-current]');
    if (c) { e.preventDefault(); toggleOverview(false); }
  });
  // Swipe a card up to close it
  document.addEventListener('pointerdown', function (e) {
    var c = e.target.closest('.wcard'); if (!c) return;
    var y = e.clientY, moved = 0;
    function mv(ev) { moved = Math.min(0, ev.clientY - y); if (moved < -8) { c.style.transform = 'translateY(' + moved + 'px)'; c.style.opacity = 1 + moved / 200; } }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (moved < -90) { c.addEventListener('click', function (ev) { ev.preventDefault(); }, { once: true }); closeCard(c.dataset.url); }
      else { c.style.transform = ''; c.style.opacity = ''; }
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
  renderCards();

  /* ---------------- Overview (home bar on app pages) ---------------- */
  var overview = $('#overview');
  function toggleOverview(force) {
    if (!overview) return;
    var open = typeof force === 'boolean' ? force : overview.hidden;
    overview.hidden = !open;
    if (open) {
      qsOpen(false);
      var cur = $('.wcard[data-current]', overview);
      if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
  }
  $$('[data-overview-toggle]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); toggleOverview(); });
  });
  (function () { // swipe up from the home bar
    var hb = $('.homebar'); if (!hb) return;
    var y = null;
    hb.addEventListener('pointerdown', function (e) { y = e.clientY; });
    window.addEventListener('pointerup', function (e) {
      if (y !== null && y - e.clientY > 50) {
        if (overview) toggleOverview(true); else focusSearch();
      }
      y = null;
    });
  })();

  /* ---------------- App drawer search ---------------- */
  function focusSearch() {
    var s = overview && !overview.hidden ? $('[data-search]', overview) : $('[data-search]');
    if (s) { s.focus(); s.select(); }
  }
  $$('[data-focus-search]').forEach(function (b) { b.addEventListener('click', focusSearch); });
  $$('[data-drawer]').forEach(function (d) {
    var input = $('[data-search]', d), apps = $$('[data-app]', d), empty = $('.drawer__empty', d);
    var sep = $('.drawer__sep', d);
    function filter() {
      var q = input.value.trim().toLowerCase(), first = null;
      apps.forEach(function (a) {
        var hit = !q || a.dataset.k.indexOf(q) > -1;
        a.classList.toggle('is-hidden', !hit);
        a.classList.remove('is-first');
        if (hit && q && !first) first = a;
      });
      if (first) first.classList.add('is-first');
      empty.hidden = !q || !!first;
      if (sep) sep.hidden = !!q;
      return first;
    }
    input.addEventListener('input', filter);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var f = filter();
        if (f) f.click();
        else if (input.value.trim()) location.href = (homeUrl.replace(/\/$/, '') || '') + '/terminal/?q=' + encodeURIComponent(input.value.trim());
      }
      if (e.key === 'Escape') { input.value = ''; filter(); input.blur(); }
    });
  });

  /* ---------------- Opening animation ---------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-app], a.row, a.wcard, a.lock__notif');
    if (a && a.origin === location.origin && ss) ss.setItem('sirr-opening', '1');
  });
  if (win && ss && ss.getItem('sirr-opening')) {
    ss.removeItem('sirr-opening');
    if (!document.startViewTransition) win.classList.add('is-opening');
  }

  /* ---------------- Back button: use history when we came from this site ---------------- */
  $$('[data-back]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (document.referrer && document.referrer.indexOf(location.origin) === 0 && history.length > 1) {
        e.preventDefault(); history.back();
      }
    });
  });

  /* ---------------- Post: table of contents + copy buttons ---------------- */
  (function () {
    var prose = $('[data-prose]'), toc = $('[data-toc]'), list = $('[data-toc-list]');
    if (!prose) return;
    var hs = $$('h2[id], h3[id]', prose);
    if (toc && hs.length > 2) {
      list.innerHTML = hs.map(function (h) {
        return '<li class="' + (h.tagName === 'H3' ? 'l3' : 'l2') + '"><a href="#' + h.id + '">' + esc(h.textContent) + '</a></li>';
      }).join('');
      $$('[data-toc-toggle]').forEach(function (b) {
        b.hidden = false;
        b.addEventListener('click', function () {
          toc.hidden = !toc.hidden;
          $$('[data-toc-toggle]').forEach(function (x) { x.setAttribute('aria-expanded', String(!toc.hidden)); });
          if (!toc.hidden) toc.scrollIntoView({ block: 'start' });
        });
      });
      list.addEventListener('click', function (e) { if (e.target.closest('a')) toc.hidden = true; });
    }
    $$('pre', prose).forEach(function (pre) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'copy'; b.textContent = 'copy';
      b.addEventListener('click', function () {
        var code = pre.querySelector('code') || pre;
        navigator.clipboard && navigator.clipboard.writeText(code.innerText).then(function () {
          b.textContent = 'copied'; b.classList.add('is-done');
          setTimeout(function () { b.textContent = 'copy'; b.classList.remove('is-done'); }, 1500);
        });
      });
      pre.appendChild(b);
    });
  })();

  /* ---------------- Articles: tag filter ---------------- */
  (function () {
    var bar = $('[data-tag-filter]'); if (!bar) return;
    bar.hidden = false;
    var rows = $$('.row--post');
    function apply(tag) {
      $$('.chip', bar).forEach(function (c) { c.classList.toggle('is-on', c.dataset.tag === tag); });
      rows.forEach(function (r) { r.classList.toggle('is-hidden', !!tag && (' ' + r.dataset.tags).indexOf(' ' + tag + ' ') < 0); });
      $$('.list').forEach(function (l) {
        var vis = $$('.row', l).some(function (r) { return !r.classList.contains('is-hidden'); });
        l.hidden = !vis; if (l.previousElementSibling) l.previousElementSibling.hidden = !vis;
      });
    }
    bar.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) apply(c.dataset.tag); });
  })();

  /* ---------------- Lazy comments (Gitalk) ---------------- */
  $$('[data-load-comments]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.disabled = true; b.textContent = 'Loading…';
      var css = document.createElement('link'); css.rel = 'stylesheet';
      css.href = 'https://cdn.jsdelivr.net/npm/gitalk@1/dist/gitalk.css'; document.head.appendChild(css);
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/gitalk@1/dist/gitalk.min.js';
      s.onload = function () {
        b.hidden = true;
        new window.Gitalk({
          clientID: b.dataset.client, clientSecret: b.dataset.secret, repo: b.dataset.repo,
          owner: b.dataset.owner, admin: b.dataset.admin.split(','), id: b.dataset.id, distractionFreeMode: false
        }).render('gitalk');
      };
      document.body.appendChild(s);
    });
  });

  /* ---------------- Global keys ---------------- */
  document.addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName);
    if (e.key === 'Escape') {
      if (qs && !qs.hidden) return qsOpen(false);
      if (overview && !overview.hidden) return toggleOverview(false);
      var toc = $('[data-toc]'); if (toc && !toc.hidden) { toc.hidden = true; return; }
    }
    if (typing) return;
    if (lock && !html.classList.contains('unlocked') && /^(ArrowUp|Enter| |PageDown)$/.test(e.key)) { e.preventDefault(); return unlock(); }
    if (e.key === '/') {
      e.preventDefault();
      if (lock && !html.classList.contains('unlocked')) unlock();
      if (overview) toggleOverview(true);
      setTimeout(focusSearch, 60);
    }
  });

  /* ---------------- Terminal app ---------------- */
  (function () {
    var term = $('[data-term]'); if (!term) return;
    var out = $('[data-term-out]', term), form = $('[data-term-form]', term), input = $('[data-term-in]', term);
    var base = term.dataset.base.replace(/\/$/, '');
    var posts = null, hist = store.get('sirr-term-hist', []), hi = hist.length;
    var scroller = term.closest('[data-scroll]') || term;
    function print(h, cls) {
      var p = document.createElement('pre'); if (cls) p.className = cls;
      p.innerHTML = h; out.appendChild(p); scroller.scrollTop = scroller.scrollHeight;
    }
    function load() {
      if (posts) return Promise.resolve(posts);
      return fetch(term.dataset.index).then(function (r) { return r.json(); }).then(function (j) { posts = j; return j; });
    }
    var apps = {}; // name -> url, from the drawer
    $$('[data-app]').forEach(function (a) { apps[a.dataset.name.toLowerCase()] = a.getAttribute('href'); });
    function go(url) { if (ss) ss.setItem('sirr-opening', '1'); location.href = url; }
    function find(arg) {
      arg = (arg || '').toLowerCase();
      var n = parseInt(arg, 10);
      if (n && posts[n - 1]) return posts[n - 1];
      return posts.filter(function (p) { return p.slug.toLowerCase() === arg || p.app.toLowerCase() === arg; })[0] ||
             posts.filter(function (p) { return (p.title + ' ' + p.slug).toLowerCase().indexOf(arg) > -1; })[0];
    }
    var cmds = {
      help: function () {
        print('<b>ls</b> [-l]          list articles\n<b>cat</b> &lt;n|name&gt;    open an article\n<b>search</b> &lt;words&gt;  full-text search\n<b>tags</b>              list tags\n<b>open</b> &lt;app&gt;       open an app (' + Object.keys(apps).join(', ') + ')\n<b>neofetch</b>          system info\n<b>whoami</b>, <b>date</b>, <b>clear</b>, <b>exit</b>');
      },
      ls: function (a) {
        return load().then(function (ps) {
          print(ps.map(function (p, i) {
            return (a[0] === '-l' ? '<span class="muted">' + p.date + '</span>  ' : '') + '<b>' + (i + 1) + '</b>  <a href="' + p.url + '">' + esc(p.slug) + '</a>' + (a[0] === '-l' ? '  ' + esc(p.title) : '');
          }).join('\n'));
        });
      },
      cat: function (a) {
        return load().then(function () {
          var p = find(a.join(' '));
          if (!p) return print('cat: ' + esc(a.join(' ') || '') + ': No such file', 'err');
          print('opening <b>' + esc(p.title) + '</b> …'); setTimeout(function () { go(p.url); }, 250);
        });
      },
      search: function (a) {
        var q = a.join(' ').toLowerCase().trim();
        if (!q) return print('usage: search &lt;words&gt;', 'err');
        return load().then(function (ps) {
          var hits = ps.map(function (p) {
            var hay = (p.title + ' ' + p.subtitle + ' ' + p.tags.join(' ') + ' ' + p.content).toLowerCase();
            var i = hay.indexOf(q); if (i < 0) return null;
            var c = p.content, j = c.toLowerCase().indexOf(q);
            var snip = j > -1 ? '…' + esc(c.slice(Math.max(0, j - 50), j)) + '<b>' + esc(c.substr(j, q.length)) + '</b>' + esc(c.slice(j + q.length, j + q.length + 70)) + '…' : esc(p.subtitle || '');
            return '<a href="' + p.url + '">' + esc(p.title) + '</a>\n  <span class="muted">' + snip + '</span>';
          }).filter(Boolean);
          print(hits.length ? hits.join('\n') : 'no results for "' + esc(q) + '"', hits.length ? '' : 'err');
        });
      },
      grep: function (a) { return cmds.search(a); },
      tags: function () {
        return load().then(function (ps) {
          var t = {}; ps.forEach(function (p) { p.tags.forEach(function (x) { t[x] = (t[x] || 0) + 1; }); });
          print(Object.keys(t).sort().map(function (k) { return '#' + esc(k) + ' <span class="muted">(' + t[k] + ')</span>'; }).join('  '));
        });
      },
      open: function (a) {
        var k = a.join(' ').toLowerCase();
        if (apps[k]) { if (apps[k] === '#settings') { qsOpen(true); return; } print('launching <b>' + esc(k) + '</b> …'); setTimeout(function () { go(apps[k]); }, 200); }
        else print('open: unknown app "' + esc(k) + '"', 'err');
      },
      whoami: function () { print('sirros <span class="muted">· guest on sirr-os.github.io</span>'); },
      date: function () { print(new Date().toString()); },
      clear: function () { out.innerHTML = ''; },
      exit: function () { go(base + '/'); },
      sudo: function () { print('sirros is not in the sudoers file. This incident will be reported.', 'err'); },
      neofetch: function () {
        return load().then(function (ps) {
          print('<span class="accent">   ____  _\n  / __/ (_)__ ____\n _\\ \\  / / __/ __/\n/___/ /_/_/ /_/  //OS</span>', 'fetch');
          print('<b>sirros@pinephonepro</b>\n-----------\n<b>OS</b>:       Sirr OS 1.0 (Gin)\n<b>Base</b>:     Debian 13 (Mobian)\n<b>Codename</b>: gin\n<b>Host</b>:     PinePhone Pro\n<b>CPU</b>:      Rockchip RK3399S (6) @ 1.5GHz\n<b>Memory</b>:   4 GiB LPDDR4\n<b>Display</b>:  720x1440\n<b>Shell</b>:    Phosh\n<b>Home</b>:     https://sirr-os.github.io\n<b>Articles</b>: ' + ps.length);
        });
      }
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var line = input.value.trim(); input.value = '';
      print('<span class="ok">sirros@pinephonepro</span>:<span class="accent">~</span>$ <span class="cmd">' + esc(line) + '</span>');
      if (!line) return;
      hist.push(line); hist = hist.slice(-50); hi = hist.length; store.set('sirr-term-hist', hist);
      var parts = line.split(/\s+/), c = cmds[parts[0].toLowerCase()];
      if (!c) return print(esc(parts[0]) + ': command not found · try <b>help</b>', 'err');
      var r = c(parts.slice(1));
      if (r && r.catch) r.catch(function () { print('error: could not load the article index', 'err'); });
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
      if (e.key === 'ArrowDown') { e.preventDefault(); input.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
      if (e.key === 'Tab') {
        e.preventDefault();
        var m = Object.keys(cmds).filter(function (k) { return k.indexOf(input.value) === 0; });
        if (m.length === 1) input.value = m[0] + ' ';
      }
    });
    term.addEventListener('click', function (e) { if (!e.target.closest('a') && !window.getSelection().toString()) input.focus(); });
    var q = new URLSearchParams(location.search).get('q');
    if (q) { input.value = 'search ' + q; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
    else if (matchMedia('(hover: hover)').matches) input.focus();
  })();

  /* ---------------- Remove the old theme's service worker ---------------- */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); });
  }
})();
