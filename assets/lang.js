(function () {
  // Корневая страница: переход на язык браузера. Ничего не сохраняет.
  var supported = ['sl', 'hr', 'en', 'de'];
  var prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
  for (var i = 0; i < prefs.length; i++) {
    var code = String(prefs[i]).toLowerCase().slice(0, 2);
    if (code === 'bs' || code === 'sr') code = 'hr';
    if (supported.indexOf(code) !== -1) { window.location.replace(code + '/'); return; }
  }
  window.location.replace('en/');
})();
