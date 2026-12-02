/* Theme switcher: Black (default) / White. Choice is saved in this browser only. */
(function () {
  'use strict';
  var KEY = 'gtv-theme', root = document.documentElement;
  var COLORS = { dark: '#0b0f0d', light: '#ffffff' };

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

  function paintButton() {
    var b = document.getElementById('themeBtn');
    if (!b) return;
    var light = current() === 'light';
    b.setAttribute('aria-label', light ? 'Switch to black theme' : 'Switch to white theme');
    b.setAttribute('title', light ? 'Black theme' : 'White theme');
    b.setAttribute('aria-pressed', light ? 'true' : 'false');
  }

  function apply(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', COLORS[t]);
    paintButton();
  }

  /* 1. apply immediately (script sits in <head>) so there is no white/black flash */
  var saved = read();
  apply(saved === 'light' ? 'light' : 'dark');

  /* 2. toggle button in the header */
  var SUN = '<svg class="ic i-sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg class="ic i-moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function toggle() {
    var next = current() === 'light' ? 'dark' : 'light';
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) {
      root.classList.add('theme-anim');
      setTimeout(function () { root.classList.remove('theme-anim'); }, 380);
    }
    apply(next);
    write(next);
  }

  function mount() {
    if (document.getElementById('themeBtn')) return;
    var host = document.querySelector('.hact');
    if (!host) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'themeBtn';
    b.className = 'sbtn tbtn';
    b.innerHTML = SUN + MOON;
    b.addEventListener('click', toggle);
    var before = document.getElementById('sbtn');
    host.insertBefore(b, before && before.parentNode === host ? before : host.firstChild);
    paintButton();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  /* 3. keep several open tabs in sync */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue);
  });
})();
