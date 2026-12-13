(function () {
  'use strict';
  var rfq = document.getElementById('rfq');
  var plate = document.getElementById('plate');
  if (!rfq) return;
  var i18n = {};
  try { i18n = JSON.parse(rfq.getAttribute('data-i18n')); } catch (e) {}

  // Табличка в первом экране переносит данные в полную форму
  if (plate) {
    plate.addEventListener('submit', function (ev) {
      ev.preventDefault();
      ['maker', 'type', 'serial', 'need'].forEach(function (n) {
        var src = document.getElementById('p-' + n);
        var dst = document.getElementById('f-' + n);
        if (src && dst && src.value.trim()) dst.value = src.value.trim();
      });
      var target = document.getElementById('h-form');
      target.scrollIntoView({ block: 'start' });
      var first = document.getElementById('f-name');
      if (first) first.focus({ preventScroll: true });
    });
  }

  function setErr(id, msg) {
    var input = document.getElementById('f-' + id);
    var err = document.getElementById('f-' + id + '-err');
    if (!input || !err) return;
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', 'f-' + id + '-err');
      err.textContent = msg; err.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      err.textContent = ''; err.hidden = true;
    }
  }
  function val(id) { var el = document.getElementById('f-' + id); return el ? el.value.trim() : ''; }

  rfq.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = [];
    setErr('name', val('name') ? '' : i18n.err_name); if (!val('name')) bad.push('name');
    var okMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'));
    setErr('email', okMail ? '' : i18n.err_email); if (!okMail) bad.push('email');
    setErr('need', val('need') ? '' : i18n.err_need); if (!val('need')) bad.push('need');
    if (bad.length) { document.getElementById('f-' + bad[0]).focus(); return; }

    var order = ['name', 'company', 'email', 'phone', 'country', 'maker', 'type', 'serial', 'qty', 'need', 'msg'];
    var lines = [];
    order.forEach(function (k) { var v = val(k); if (v) lines.push((i18n[k] || k) + ': ' + v); });
    var to = rfq.getAttribute('data-to');
    var subject = (i18n.subject || 'Request') + (val('maker') ? ' – ' + val('maker') : '');
    var href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    window.location.href = href;
    var sent = document.getElementById('rfq-sent');
    if (sent) sent.hidden = false;
  });
})();
