// Weericonen voor het studioscherm en de headlines op TV. Zonder nieuwe JavaScript-syntax (oude Chromium in CasparCG).
(function () {
  // Weericonen als SVG: wolken in de tekstkleur, zodat ze op donkere en lichte thema's werken
  function weatherIcon(code, day) {
    var sun = function (x, y, r) {
      var h = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#ffb92e"/><g stroke="#ffb92e" stroke-width="5" stroke-linecap="round">';
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; h += '<path d="M' + (x + Math.cos(a) * (r + 8)).toFixed(1) + ' ' + (y + Math.sin(a) * (r + 8)).toFixed(1) + 'L' + (x + Math.cos(a) * (r + 15)).toFixed(1) + ' ' + (y + Math.sin(a) * (r + 15)).toFixed(1) + '"/>'; }
      return h + '</g>';
    };
    var moon = function (x, y, r) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + r / 20 + ')" d="M6 -20A20 20 0 1 0 20 6A16 16 0 0 1 6 -20z" fill="#ffd76a"/>'; };
    var orb = day === false ? moon : sun;
    var cloud = function (y) { return '<path transform="translate(0 ' + y + ')" d="M28 70a17 17 0 0 1-1-34 25 25 0 0 1 48-5 20 20 0 0 1 3 39z" fill="currentColor"/>'; };
    var drops = function (n, len, color) { var h = '<g stroke="' + color + '" stroke-width="5" stroke-linecap="round">'; for (var i = 0; i < n; i++) { var x = 52 - (n - 1) * 8 + i * 16; h += '<path d="M' + x + ' 72l-' + len * .35 + ' ' + len + '"/>'; } return h + '</g>'; };
    var flakes = '<g fill="#8fd3ff"><circle cx="34" cy="78" r="4.5"/><circle cx="52" cy="88" r="4.5"/><circle cx="70" cy="78" r="4.5"/></g>';
    var b;
    if (code === 0) b = orb(50, 50, 24);
    else if (code <= 2) b = orb(66, 36, code === 1 ? 17 : 14) + cloud(14);
    else if (code === 3) b = '<g opacity=".5"><path transform="translate(34 6) scale(.62)" d="M28 70a17 17 0 0 1-1-34 25 25 0 0 1 48-5 20 20 0 0 1 3 39z" fill="currentColor"/></g>' + cloud(16);
    else if (code <= 48) b = cloud(-6) + '<g stroke="currentColor" stroke-width="6" stroke-linecap="round" opacity=".65"><path d="M20 76h56M30 90h52"/></g>';
    else if (code >= 95) b = cloud(-8) + '<path d="M54 58L38 80h12l-6 18 20-26H52l8-14z" fill="#ffb92e"/>';
    else if ((code >= 71 && code <= 77) || code === 85 || code === 86) b = cloud(-8) + flakes;
    else if (code === 80 || code === 81) b = orb(70, 30, 11) + cloud(-4) + drops(3, 16, '#4bb4ff');
    else b = cloud(-8) + drops(code <= 55 ? 3 : code === 65 || code === 82 ? 4 : 3, code <= 55 ? 9 : 20, '#4bb4ff');
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + b + '</svg>';
  }
  window.weatherIcon = weatherIcon;
})();
