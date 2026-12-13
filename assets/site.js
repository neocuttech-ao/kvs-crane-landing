(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Появление блоков при прокрутке */
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); });
    } else { items.forEach(function (el) { el.classList.add('in'); }); }

    /* Подсветка под курсором */
    document.querySelectorAll('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        el.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
    });

    /* Переключатель вариантов детали (ARIA tabs) */
    var wrap = document.getElementById('opts');
    if (wrap) {
      var tabs = Array.prototype.slice.call(wrap.querySelectorAll('[role="tab"]'));
      var thumb = wrap.querySelector('.seg-thumb');
      var select = function (idx, focus) {
        tabs.forEach(function (tb, i) {
          var on = i === idx;
          tb.setAttribute('aria-selected', on ? 'true' : 'false');
          tb.tabIndex = on ? 0 : -1;
          var p = document.getElementById(tb.getAttribute('aria-controls'));
          p.hidden = !on;
          if (on) { p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); }
        });
        if (thumb) thumb.style.left = 'calc(4px + ' + idx + ' * (100% - 8px) / 3)';
        if (focus) tabs[idx].focus();
      };
      tabs.forEach(function (tb, i) {
        tb.addEventListener('click', function () { select(i, false); });
        tb.addEventListener('keydown', function (ev) {
          var n = null;
          if (ev.key === 'ArrowRight') n = (i + 1) % tabs.length;
          if (ev.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
          if (ev.key === 'Home') n = 0;
          if (ev.key === 'End') n = tabs.length - 1;
          if (n !== null) { ev.preventDefault(); select(n, true); }
        });
      });
      var def = tabs.findIndex(function (tb) { return tb.getAttribute('aria-selected') === 'true'; });
      select(def < 0 ? 0 : def, false);
    }

    /* Калькулятор простоя */
    var calc = document.getElementById('calc');
    if (calc) {
      var lang = calc.getAttribute('data-lang') || 'en';
      var loc = { sl: 'sl-SI', hr: 'hr-HR', en: 'en-IE', de: 'de-DE' }[lang] || 'en-IE';
      var fmt = new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
      var rate = document.getElementById('c-rate'), hours = document.getElementById('c-hours'), days = document.getElementById('c-days');
      var oR = document.getElementById('o-rate'), oH = document.getElementById('o-hours'), oD = document.getElementById('o-days');
      var rDay = document.getElementById('r-day'), rTot = document.getElementById('r-total');
      var shown = 0, raf = null;
      var animate = function (to) {
        if (reduce) { rTot.textContent = fmt.format(to); shown = to; return; }
        var from = shown, t0 = null;
        cancelAnimationFrame(raf);
        var step = function (ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / 450), ease = 1 - Math.pow(1 - k, 3);
          shown = from + (to - from) * ease;
          rTot.textContent = fmt.format(Math.round(shown));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };
      var fill = function (el) {
        var p = (el.value - el.min) / (el.max - el.min) * 100;
        el.style.background = 'linear-gradient(90deg, #F5B700 ' + p + '%, rgba(255,255,255,.1) ' + p + '%)';
      };
      var update = function () {
        var r = +rate.value, h = +hours.value, d = +days.value;
        oR.textContent = fmt.format(r);
        oH.textContent = h + ' ' + hours.getAttribute('data-unit');
        oD.textContent = d + ' ' + days.getAttribute('data-unit');
        rDay.textContent = fmt.format(r * h);
        animate(r * h * d);
        [rate, hours, days].forEach(fill);
      };
      [rate, hours, days].forEach(function (el) { el.addEventListener('input', update); });
      calc.addEventListener('submit', function (ev) { ev.preventDefault(); });
      update();
    }

    /* Шильдик → форма запроса */
    var plate = document.getElementById('plate');
    var rfq = document.getElementById('rfq');
    if (plate && rfq) {
      plate.addEventListener('submit', function (ev) {
        ev.preventDefault();
        ['maker', 'type', 'serial', 'need'].forEach(function (n) {
          var s = document.getElementById('p-' + n), d = document.getElementById('f-' + n);
          if (s && d && s.value.trim()) d.value = s.value.trim();
        });
        document.getElementById('h-form').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
        var first = document.getElementById('f-name');
        if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, reduce ? 0 : 500);
      });
    }

    /* Форма запроса → письмо */
    if (rfq) {
      var i18n = {};
      try { i18n = JSON.parse(rfq.getAttribute('data-i18n')); } catch (e) {}
      var val = function (id) { var el = document.getElementById('f-' + id); return el ? el.value.trim() : ''; };
      var setErr = function (id, msg) {
        var input = document.getElementById('f-' + id), err = document.getElementById('f-' + id + '-err');
        if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id); err.textContent = msg; err.hidden = false; }
        else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); err.textContent = ''; err.hidden = true; }
      };
      rfq.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var bad = [];
        if (!val('name')) bad.push('name'); setErr('name', val('name') ? '' : i18n.err_name);
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'));
        if (!ok) bad.push('email'); setErr('email', ok ? '' : i18n.err_email);
        if (!val('need')) bad.push('need'); setErr('need', val('need') ? '' : i18n.err_need);
        if (bad.length) { document.getElementById('f-' + bad[0]).focus(); return; }
        var lines = [];
        ['name', 'company', 'email', 'phone', 'country', 'maker', 'type', 'serial', 'qty', 'need', 'msg'].forEach(function (k) {
          var v = val(k); if (v) lines.push((i18n[k] || k) + ': ' + v);
        });
        var subject = (i18n.subject || 'Request') + (val('maker') ? ' – ' + val('maker') : '');
        window.location.href = 'mailto:' + rfq.getAttribute('data-to') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        var sent = document.getElementById('rfq-sent'); if (sent) sent.hidden = false;
      });
    }
  });
})();
