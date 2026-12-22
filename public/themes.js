// Thema's (kerst, oud en nieuw, winter, lente, Koningsdag, zomer, herfst) voor de luisterapp, de TV-overlay en de studioschermen.
// Eén bron voor alles: kleuren, slingers, decors en bewegende effecten. Kiezen doe je in de beheerpagina onder "Thema's".
// Programmathema's (met `show`) gaan vanzelf aan zolang dat programma volgens de programmering bezig is.
// Let op: geschreven zonder nieuwe JavaScript-syntax en zonder CSS-variabelen in de TV-delen, omdat CasparCG een oudere Chromium gebruikt.
(function () {
  var THEMES = [
    { id: 'standaard', name: 'Standaard', desc: 'De vaste huisstijl van RTV Purmerend' },
    { id: 'kerst', name: 'Kerst', desc: 'Dennengroen en rood, lampjes, sneeuw en een besneeuwd dorp', fx: 'snow', blink: true,
      tv: { deep: '#071f16', a: '#0c3324', b: '#114633', c: '#1a6147', soft: '#bfe0cf', accent: '#c4162f', ink: '#ffffff', glow: '#ffd77a' },
      light: { accent: '#b3122b', brandLight: '#fdecee', bg: '#f5f8f6', surface2: '#edf3ef', line: '#dfe9e3', teal: '#0f6b48' },
      dark: { accent: '#d32f47', brandLight: '#43141c', bg: '#07150f', surface: '#0e241a', surface2: '#173426', line: '#224836', muted: '#a3bdb0', teal: '#ffd77a' } },
    { id: 'oudennieuw', name: 'Oud en nieuw', desc: 'Middernachtblauw en goud, met vuurwerk boven de stad', fx: 'fireworks', blink: true,
      tv: { deep: '#070a20', a: '#0d1233', b: '#182052', c: '#263277', soft: '#c3caf0', accent: '#e0ac34', ink: '#17132b', glow: '#ffe08a' },
      light: { accent: '#263277', brandLight: '#e9ecfb', bg: '#f6f7fc', surface2: '#eef0f8', line: '#e0e4f2', teal: '#86610a' },
      dark: { accent: '#5a68d6', brandLight: '#1b2355', bg: '#070a1c', surface: '#101535', surface2: '#1a2149', line: '#29326a', muted: '#a5abcf', teal: '#ffe08a' } },
    { id: 'winter', name: 'Winter', desc: 'IJsblauw en wit, met schaatsers op de vaart en een molen in de sneeuw', fx: 'snow', blink: true,
      tv: { deep: '#0f2a45', a: '#1a4168', b: '#26598a', c: '#3572a3', soft: '#d3e8f5', accent: '#bfe8fa', ink: '#0c2a44', glow: '#cdf0ff' },
      light: { accent: '#23628f', brandLight: '#e4f1fa', bg: '#f4f8fb', surface2: '#e9f1f7', line: '#d9e6ef', teal: '#1d6b8f' },
      dark: { accent: '#3a7fb3', brandLight: '#143a5a', bg: '#07131f', surface: '#0e2134', surface2: '#163049', line: '#23435f', muted: '#a3bccf', teal: '#bfe8fa' } },
    { id: 'lente', name: 'Lente', desc: 'Frisgroen en bloesemroze, met tulpenvelden, lammetjes en dwarrelende blaadjes', fx: 'petals',
      tv: { deep: '#1d4419', a: '#2b5e22', b: '#38732c', c: '#478536', soft: '#e2f2d6', accent: '#ff9cc0', ink: '#4a0a28', glow: '#ffec94' },
      light: { accent: '#b32c69', brandLight: '#fdebf3', bg: '#f8fbf5', surface2: '#eff6e9', line: '#e0ecd7', teal: '#35702a' },
      dark: { accent: '#c23f7b', brandLight: '#47152d', bg: '#0a1608', surface: '#142612', surface2: '#1f371b', line: '#304f2a', muted: '#aec4a5', teal: '#ffb3d0' } },
    { id: 'koningsdag', name: 'Koningsdag', desc: 'Oranje boven, met vlaggetjes, wimpels en confetti', fx: 'confetti',
      tv: { deep: '#6b2600', a: '#963800', b: '#b34600', c: '#cc5600', soft: '#ffe3c9', accent: '#1c4a9c', ink: '#ffffff', glow: '#ffe9c4' },
      light: { accent: '#bd4a00', brandLight: '#fff0e2', bg: '#fdf8f3', surface2: '#f8efe6', line: '#f0e2d4', teal: '#1c4a9c' },
      dark: { accent: '#cf5600', brandLight: '#4a2208', bg: '#1a0d04', surface: '#2a170a', surface2: '#3b2211', line: '#54331b', muted: '#ccb29c', teal: '#ffb067' } },
    { id: 'zomer', name: 'Zomer', desc: 'Zeeblauw en zonnig geel, met lampionnen, golven en zeilbootjes', fx: 'sun', blink: true,
      tv: { deep: '#033a52', a: '#04506e', b: '#066583', c: '#0b7c93', soft: '#cdeef2', accent: '#ff8a4c', ink: '#3a1400', glow: '#ffe27a' },
      light: { accent: '#07708f', brandLight: '#e2f4f8', bg: '#f4fafb', surface2: '#e9f4f6', line: '#d8eaee', teal: '#a8480f' },
      dark: { accent: '#0c80a1', brandLight: '#0b3a4b', bg: '#04161e', surface: '#0a2530', surface2: '#113543', line: '#1b4a5b', muted: '#9fbfca', teal: '#ffe27a' } },
    { id: 'herfst', name: 'Herfst', desc: 'Warm bruin en amber, met vallende bladeren', fx: 'leaves',
      tv: { deep: '#2a1207', a: '#40200e', b: '#5d2d12', c: '#7e3f17', soft: '#efd9c3', accent: '#e0902f', ink: '#2a1204', glow: '#ffcf87' },
      light: { accent: '#98460f', brandLight: '#fbeee1', bg: '#fbf8f4', surface2: '#f4ede4', line: '#eadfd2', teal: '#7a5410' },
      dark: { accent: '#b3561a', brandLight: '#4a260f', bg: '#170c05', surface: '#27160b', surface2: '#382112', line: '#50321d', muted: '#c4ab97', teal: '#ffcf87' } },
    /* ----- Programma's ----- */
    { id: 'purmission', name: 'Purmission', desc: 'Roze neon op een paarse muur, met de neonmicrofoon en gloeiende letters', fx: 'sun', fxColors: ['#ff4fb0', '#b56bff', '#ffd0ea'], neon: '#ff4fb0',
      show: { name: 'Purmission', tagline: 'Hét jongerenprogramma van Purmerend' },
      tv: { deep: '#14061f', a: '#220c35', b: '#2f1149', c: '#431a66', soft: '#e3cdf3', accent: '#ff4fb0', ink: '#22031a', glow: '#ff9ad3' },
      light: { accent: '#bf1578', brandLight: '#fde7f3', bg: '#faf6fc', surface2: '#f4ecf8', line: '#eadff0', teal: '#a3146a' },
      dark: { accent: '#d12a8b', brandLight: '#4a1238', bg: '#0f0518', surface: '#1f0c30', surface2: '#2c1442', line: '#46245f', muted: '#bfa8cf', teal: '#ff9ad3' } }
  ];
  function get(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[0]; }

  function rgb(hex) { return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)]; }
  function rgba(hex, a) { return 'rgba(' + rgb(hex).join(',') + ',' + a + ')'; }
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + '")'; }
  function svg(w, h, body, extra) { return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"' + (extra || '') + '>' + body + '</svg>'; }
  function n1(v) { return Math.round(v * 10) / 10; }

  /* ================= Neon (Purmission) ================= */
  var NEON = '#ff4fb0';
  function neon(d, col, w) { // gloeiende buis: brede zachte lijn, smallere, en een lichte kern
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '" stroke="' + col + '" stroke-width="' + w * 5 + '" opacity=".13"/><path d="' + d + '" stroke="' + col + '" stroke-width="' + n1(w * 2.6) + '" opacity=".28"/><path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '"/><path d="' + d + '" stroke="#fff" stroke-width="' + n1(w * .32) + '" opacity=".6"/></g>';
  }
  function bricks() { // bakstenen muur, 120 × 60
    return uri(svg(120, 60, '<path d="M0 .5H120M0 30.5H120M30 0V30M90 0V30M0 30V60M60 30V60" stroke="#09020f" stroke-width="2" opacity=".5"/><path d="M0 2.5H120M0 32.5H120" stroke="#c58af0" stroke-width="1" opacity=".07"/>'));
  }

  /* ================= Slingers ================= */
  var LEAF = 'M0 -10 C6 -8 9 -2 7 4 C5 9 2 11 0 14 C-2 11 -5 9 -7 4 C-9 -2 -6 -8 0 -10Z';
  function star(r, fill) {
    var p = '';
    for (var i = 0; i < 10; i++) { var a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + n1(Math.cos(a) * q) + ' ' + n1(Math.sin(a) * q); }
    return '<path d="' + p + 'Z" fill="' + fill + '"/>';
  }
  function flake(r, w, col) { // sneeuwkristal
    var p = '', k = r * .28;
    for (var i = 0; i < 6; i++) p += '<path d="M0 0V-' + n1(r) + 'M0 -' + n1(r * .55) + 'L' + n1(k) + ' -' + n1(r * .55 + k) + 'M0 -' + n1(r * .55) + 'L-' + n1(k) + ' -' + n1(r * .55 + k) + '" transform="rotate(' + i * 60 + ')"/>';
    return '<g fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round">' + p + '</g>';
  }
  function blossom(r, col, heart) {
    var p = '';
    for (var i = 0; i < 5; i++) p += '<ellipse cx="0" cy="-' + n1(r * .58) + '" rx="' + n1(r * .4) + '" ry="' + n1(r * .5) + '" transform="rotate(' + i * 72 + ')"/>';
    return '<g fill="' + col + '">' + p + '</g><circle r="' + n1(r * .26) + '" fill="' + heart + '"/>';
  }
  function tulip(col, side) { // kelk met de onderkant op (0,0), 20 hoog
    return '<path d="M0 0C-9 0 -10 -9 -8 -19L-3.5 -13L0 -20L3.5 -13L8 -19C10 -9 9 0 0 0Z" fill="' + col + '"/><path d="M0 0C5 -4 6 -12 3.5 -13L8 -19C10 -9 9 0 0 0Z" fill="' + side + '"/>';
  }
  // Eén onderdeel van de slinger, hangend aan het punt (0,0). i = volgnummer.
  var HANG = {
    kerst: function (i) {
      var c = ['#ff5252', '#ffd25e', '#52d69a', '#6fb7ff'][i % 4];
      return '<circle cx="0" cy="13" r="15" fill="' + c + '" opacity=".22"/><rect x="-3.5" y="0" width="7" height="6" rx="1.5" fill="#2b3a33"/>' +
        '<path d="M0 25 C-8 20 -8 9 -4 5 L4 5 C8 9 8 20 0 25Z" fill="' + c + '"/><ellipse cx="-2.4" cy="12" rx="1.6" ry="4" fill="#fff" opacity=".65"/>';
    },
    oudennieuw: function (i) {
      return '<path d="M0 0V7" stroke="#e0ac34" stroke-width="1.4"/><g transform="translate(0 16)"><circle r="14" fill="#ffe08a" opacity=".14"/>' +
        (i % 2 ? '<circle r="6.5" fill="#f1f3ff"/><circle cx="-2" cy="-2" r="2" fill="#fff"/>' : star(11, i % 4 ? '#ffe08a' : '#e9b63f')) + '</g>';
    },
    winter: function (i) {
      if (i % 2) { var l = [0, 25, 0, 18][i % 4]; return '<path d="M-5 0H5L.8 ' + l + 'Q0 ' + (l + 3) + ' -.8 ' + l + 'Z" fill="#dff5ff"/><path d="M1 0H5L.8 ' + l + 'Z" fill="#8ecbe8"/>'; }
      return '<path d="M0 0V5" stroke="#e9f8ff" stroke-width="1.2"/><g transform="translate(0 16)"><circle r="14" fill="#dff5ff" opacity=".16"/>' + flake(i % 4 ? 9 : 11.5, 1.9, '#ffffff') + '</g>';
    },
    lente: function (i) {
      var c = ['#ffa9ca', '#ffffff', '#ffe27a', '#f77fae'][i % 4];
      return '<path d="M0 2Q-13 -1 -15 9Q-5 11 0 2Z" fill="#8fcf5f"/><path d="M0 2Q13 -1 15 9Q5 11 0 2Z" fill="#74b84a"/><g transform="translate(0 12) rotate(' + [8, -20, 30, -6][i % 4] + ')">' + blossom(13, c, i % 4 === 2 ? '#e8862c' : '#ffc93c') + '</g>';
    },
    koningsdag: function (i) {
      var c = ['#d22c3a', '#ffffff', '#2458b3', '#ff9a2e'][i % 4];
      return '<path d="M-13 -1L13 -1L0 27Z" fill="' + c + '"/><path d="M-13 -1L13 -1L11.5 2.5L-11.5 2.5Z" fill="#000" opacity=".13"/>';
    },
    zomer: function (i) {
      var c = ['#ffd75e', '#ff8a5c', '#ff6f91', '#7fe0c8'][i % 4];
      return '<circle cx="0" cy="15" r="18" fill="' + c + '" opacity=".18"/><path d="M0 0V5" stroke="#fff" stroke-width="1.4"/><ellipse cx="0" cy="15" rx="12" ry="10.5" fill="' + c + '"/>' +
        '<path d="M-9.5 9.5H9.5M-11.6 15H11.6M-9.5 20.5H9.5" stroke="#fff" stroke-width="1.1" opacity=".55"/><rect x="-4" y="3.5" width="8" height="2.6" rx="1" fill="#7a4a21"/>';
    },
    herfst: function (i) {
      var c = ['#e8902c', '#c8501d', '#f0bd4a', '#9c3b1a'][i % 4];
      return '<g transform="rotate(' + [18, -24, 10, -14][i % 4] + ') translate(0 12)"><path d="' + LEAF + '" transform="scale(1.05)" fill="' + c + '"/><path d="M0 -12V11M0 -2L4 -5M0 -2L-4 -5M0 4L4.4 .6M0 4L-4.4 .6" stroke="#4a200c" stroke-width="1.1" fill="none" opacity=".55"/></g>';
    }
  };
  var WIRE = { kerst: '#20352b', oudennieuw: '#e0ac34', winter: '#e9f8ff', lente: '#5f9e3c', koningsdag: '#fff4e6', zomer: '#eafcff', herfst: '#5b3a1c' };
  // Herhaalbare tegel. phase: 0/1 = om en om (voor twinkelen), null = alles in één.
  function garland(id, o) {
    if (id === 'purmission') { // geen slinger maar een neonbuis met een onderbreking
      var L = o.tile || o.w * 4, ny = n1(o.h * .3), nw = n1(4.5 * o.scale);
      return uri(svg(L, o.h, neon('M' + n1(L * .02) + ' ' + ny + 'H' + n1(L * .8), NEON, nw) + neon('M' + n1(L * .86) + ' ' + ny + 'H' + n1(L * .94), '#b56bff', nw)));
    }
    var body = '', w = o.w, n = o.n, top = o.top || 0;
    if (o.phase !== 1) body += '<path d="M0 ' + top + 'Q' + (w / 2) + ' ' + (top + o.sag * 2) + ' ' + w + ' ' + top + '" fill="none" stroke="' + WIRE[id] + '" stroke-width="' + n1(2 * o.scale) + '"/>';
    for (var i = 0; i < n; i++) {
      if (o.phase !== null && o.phase !== undefined && i % 2 !== o.phase) continue;
      var t = (i + .5) / n, y = top + 4 * o.sag * t * (1 - t), ang = Math.atan2(4 * o.sag * (1 - 2 * t), w) * 180 / Math.PI;
      body += '<g transform="translate(' + n1(w * t) + ' ' + n1(y) + ') rotate(' + n1(id === 'koningsdag' ? ang : 0) + ') scale(' + o.scale + ')">' + HANG[id](i) + '</g>';
    }
    return uri(svg(w, o.h, body));
  }
  function snowCap(w, h) { // laagje sneeuw op de rand van een balk
    var k = w / 240;
    return uri(svg(w, h, '<g transform="scale(' + k + ' ' + (h / 24) + ')"><path d="M0 15C14 5 30 4 46 9C62 2 84 3 98 9C112 4 128 5 140 10C156 2 180 2 194 8C212 4 228 7 240 15L240 19C232 24 226 18 218 19C208 25 198 23 190 18C176 21 170 25 160 19C146 18 138 24 126 19C112 18 104 25 92 19C78 19 70 24 58 19C44 18 36 25 24 19C14 18 8 23 0 19Z" fill="#fff"/><path d="M0 17C20 14 40 16 60 15S110 17 130 15S200 17 240 17L240 19C232 24 226 18 218 19C208 25 198 23 190 18C176 21 170 25 160 19C146 18 138 24 126 19C112 18 104 25 92 19C78 19 70 24 58 19C44 18 36 25 24 19C14 18 8 23 0 19Z" fill="#cfe4ee"/></g>'));
  }

  /* ================= Losse versiering (100 × 100) ================= */
  var ORN = {
    kerst: '<g transform="rotate(-14 50 50)"><path d="M16 72C18 36 40 12 66 14C84 16 94 32 92 50C84 40 76 40 72 46C77 54 80 63 80 72Z" fill="#d11a34"/><path d="M58 26C68 30 74 38 72 46C77 54 80 63 80 72H66C68 54 66 38 58 26Z" fill="#9f1026" opacity=".7"/><circle cx="92" cy="54" r="9.5" fill="#fff"/><circle cx="89.5" cy="51.5" r="4" fill="#e3eef3"/><rect x="8" y="66" width="80" height="19" rx="9.5" fill="#fff"/><path d="M12 78Q48 84 84 78Q80 85 74 85H18Q13 84 12 78Z" fill="#d5e4eb"/></g>',
    oudennieuw: '<g transform="translate(47 50)">' + star(36, '#ffd35c') + '' + star(22, '#ffe9a6') + '</g><g transform="translate(84 22)">' + star(11, '#fff2c4') + '</g><g transform="translate(14 82)">' + star(9, '#fff2c4') + '</g>',
    winter: '<path d="M22 84Q50 98 78 84L74 70H26Z" fill="#d6343f"/><path d="M62 80L80 98L68 100L54 84Z" fill="#b3212e"/><circle cx="50" cy="52" r="29" fill="#fff"/><path d="M68 29A29 29 0 0 1 41 79.5A34 34 0 0 0 68 29Z" fill="#cfe3ef"/><circle cx="40" cy="46" r="3.8" fill="#1d2c3a"/><circle cx="60" cy="46" r="3.8" fill="#1d2c3a"/><path d="M48 52L76 58L48 61Q44 56 48 52Z" fill="#ff8a2a"/><path d="M36 66Q46 74 57 69" fill="none" stroke="#1d2c3a" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-10 50 26)"><rect x="29" y="-2" width="42" height="28" rx="4" fill="#23384d"/><rect x="29" y="16" width="42" height="8" fill="#5fb4dc"/><rect x="16" y="23" width="68" height="8" rx="4" fill="#1a2b3c"/></g>',
    lente: '<path d="M50 98Q48 70 30 46M50 98Q50 60 52 36M50 98Q54 72 74 50" fill="none" stroke="#4f9a35" stroke-width="5" stroke-linecap="round"/><path d="M49 98Q20 88 18 62Q42 70 49 98Z" fill="#69b545"/><path d="M51 98Q80 90 86 66Q58 72 51 98Z" fill="#3f8a2b"/><g transform="translate(29 47) rotate(-20) scale(1.75)">' + tulip('#ffd84a', '#f2b41f') + '</g><g transform="translate(75 51) rotate(20) scale(1.75)">' + tulip('#e23b4e', '#b81f36') + '</g><g transform="translate(52 39) scale(2)">' + tulip('#ff86b3', '#ea5a92') + '</g>',
    koningsdag: '<g transform="rotate(-12 50 50)"><path d="M12 76L6 34L30 52L50 18L70 52L94 34L88 76Z" fill="#ffb21f"/><path d="M50 18L70 52L94 34L88 76H50Z" fill="#f08c00" opacity=".55"/><rect x="11" y="72" width="78" height="14" rx="4" fill="#ffc94d"/><circle cx="6" cy="32" r="6" fill="#d22c3a"/><circle cx="50" cy="15" r="7" fill="#fff"/><circle cx="94" cy="32" r="6" fill="#2458b3"/><circle cx="30" cy="79" r="4" fill="#d22c3a"/><circle cx="50" cy="79" r="4" fill="#fff"/><circle cx="70" cy="79" r="4" fill="#2458b3"/></g>',
    zomer: (function () {
      var r = '';
      for (var i = 0; i < 12; i++) r += '<path d="M46 14L50 1L54 14Z" transform="rotate(' + (i * 30) + ' 50 50)" fill="#ffb52e"/>';
      return r + '<circle cx="50" cy="50" r="33" fill="#ffd84d"/><circle cx="50" cy="50" r="33" fill="none" stroke="#ffbf2e" stroke-width="3"/><path d="M22 41H78V46C78 55 72 58 66 58C58 58 54 53 53 47H47C46 53 42 58 34 58C28 58 22 55 22 46Z" fill="#20303a"/><path d="M27 44H35L30 52Q27 50 27 44ZM58 44H66L61 53Q58 50 58 44Z" fill="#fff" opacity=".35"/><path d="M38 66Q50 76 62 66" fill="none" stroke="#a85a00" stroke-width="4" stroke-linecap="round"/>';
    })(),
    herfst: '<g transform="translate(36 52) rotate(-32) scale(2.9)"><path d="' + LEAF + '" fill="#e8902c"/><path d="M0 -8V17M0 0L4.5 -4M0 0L-4.5 -4M0 6L4.5 2M0 6L-4.5 2" stroke="#7a3410" stroke-width="1" fill="none"/></g><g transform="translate(66 50) rotate(28) scale(2.5)"><path d="' + LEAF + '" fill="#c8451a"/><path d="M0 -8V17M0 0L4.5 -4M0 0L-4.5 -4M0 6L4.5 2M0 6L-4.5 2" stroke="#6b2208" stroke-width="1" fill="none"/></g><g transform="translate(50 78)"><path d="M-10 -4C-10 8 -4 14 0 17C4 14 10 8 10 -4Z" fill="#c98a45"/><path d="M-13 -3C-13 -13 13 -13 13 -3Z" fill="#6d4320"/><path d="M0 -11V-17" stroke="#6d4320" stroke-width="3"/></g>'
  };
  ORN.purmission = '<g transform="rotate(-17 50 50)"><rect x="29" y="6" width="42" height="64" rx="18" fill="#260d3b" opacity=".92"/><path d="M42 70H58V80H42Z" fill="#260d3b" opacity=".92"/>' +
    neon('M47 6H53Q71 6 71 24V52Q71 70 53 70H47Q29 70 29 52V24Q29 6 47 6Z', NEON, 3.4) + neon('M42 12V17M50 11V17M58 12V17M36 24H64M36 31H64M36 38H64M36 45H64M36 52H64M42 59V64M50 59V65M58 59V64', NEON, 2.6) +
    neon('M39 71V75Q39 82 46 82H54Q61 82 61 75V71M45 83V93H55V83', NEON, 3) + '</g>';
  function ornament(id) { return ORN[id] ? svg(100, 100, ORN[id], ' style="overflow:visible"') : ''; }

  /* ================= Decor onderaan (1920 × 220) ================= */
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function houses(o) { // rij Hollandse gevels
    var r = seeded(o.seed), x = o.from, out = '';
    while (x < o.to) {
      var w = 54 + Math.round(r() * 34), h = 62 + Math.round(r() * 52), y = o.base - h, type = Math.floor(r() * 3), g = '', cap = '';
      if (type === 0) { g = 'M' + x + ' ' + o.base + 'V' + y + 'L' + (x + w / 2) + ' ' + (y - w * .62) + 'L' + (x + w) + ' ' + y + 'V' + o.base + 'Z'; cap = 'M' + (x - 4) + ' ' + (y + 3) + 'L' + (x + w / 2) + ' ' + (y - w * .62 - 7) + 'L' + (x + w + 4) + ' ' + (y + 3) + 'L' + (x + w - 3) + ' ' + (y + 5) + 'L' + (x + w / 2) + ' ' + (y - w * .62 + 6) + 'L' + (x + 3) + ' ' + (y + 5) + 'Z'; }
      else if (type === 1) { var s = w / 7; g = 'M' + x + ' ' + o.base + 'V' + y; for (var i = 0; i < 3; i++) g += 'h' + n1(s) + 'v-13'; g += 'h' + n1(s); for (i = 0; i < 3; i++) { g += 'v13h' + n1(s); cap += 'M' + n1(x + i * s) + ' ' + (y - i * 13 - 4) + 'h' + n1(s) + 'v5h-' + n1(s) + 'ZM' + n1(x + w - (i + 1) * s) + ' ' + (y - i * 13 - 4) + 'h' + n1(s) + 'v5h-' + n1(s) + 'Z'; } g += 'V' + o.base + 'Z'; cap += 'M' + n1(x + 3 * s) + ' ' + (y - 43) + 'h' + n1(s) + 'v5h-' + n1(s) + 'Z'; }
      else { g = 'M' + x + ' ' + o.base + 'V' + y + 'C' + (x + w * .2) + ' ' + y + ' ' + (x + w * .24) + ' ' + (y - 16) + ' ' + (x + w * .26) + ' ' + (y - 30) + 'Q' + (x + w / 2) + ' ' + (y - 48) + ' ' + (x + w * .74) + ' ' + (y - 30) + 'C' + (x + w * .76) + ' ' + (y - 16) + ' ' + (x + w * .8) + ' ' + y + ' ' + (x + w) + ' ' + y + 'V' + o.base + 'Z'; cap = 'M' + n1(x + w * .22) + ' ' + (y - 29) + 'Q' + (x + w / 2) + ' ' + (y - 53) + ' ' + n1(x + w * .78) + ' ' + (y - 29) + 'Q' + (x + w / 2) + ' ' + (y - 43) + ' ' + n1(x + w * .22) + ' ' + (y - 29) + 'Z'; }
      out += '<path d="' + g + '" fill="' + o.fill[Math.floor(r() * o.fill.length)] + '"/>';
      if (o.snow) out += '<path d="' + cap + '" fill="#fff"/>';
      for (var wy = y + 12; wy < o.base - 18; wy += 24) for (var k = 0; k < 2; k++) out += '<rect x="' + n1(x + w * (k ? .6 : .2)) + '" y="' + wy + '" width="' + n1(w * .2) + '" height="13" rx="1.5" fill="' + (r() < o.lit ? o.win : o.dim) + '"/>';
      if (o.flag && r() < .55) { // vlag met oranje wimpel
        var fx = x + w / 2, fy = y - 58;
        out += '<path d="M' + fx + ' ' + (y - 20) + 'V' + (fy - 14) + '" stroke="#5b2a08" stroke-width="2.5"/><path d="M' + fx + ' ' + (fy - 14) + 'q20 5 40 0v4q-20 5 -40 0z" fill="#ffa53a"/><path d="M' + fx + ' ' + fy + 'q18 -5 36 0v8q-18 -5 -36 0z" fill="#d22c3a"/><path d="M' + fx + ' ' + (fy + 8) + 'q18 -5 36 0v8q-18 -5 -36 0z" fill="#fff"/><path d="M' + fx + ' ' + (fy + 16) + 'q18 -5 36 0v8q-18 -5 -36 0z" fill="#2458b3"/>';
      }
      x += w + (o.gap ? Math.round(r() * o.gap) : 0);
    }
    return out;
  }
  function pine(x, y, s, snow) {
    var p = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-4" y="-10" width="8" height="12" fill="#3a2717"/>';
    for (var i = 0; i < 3; i++) { var ty = -34 - i * 24, w = 34 - i * 8; p += '<path d="M0 ' + ty + 'L' + w + ' ' + (ty + 28) + 'H-' + w + 'Z" fill="' + ['#0f4a33', '#13593e', '#186a4a'][i] + '"/>' + (snow ? '<path d="M0 ' + ty + 'L' + (w * .5) + ' ' + (ty + 14) + 'Q' + (w * .2) + ' ' + (ty + 11) + ' 0 ' + (ty + 16) + 'Q-' + (w * .2) + ' ' + (ty + 11) + ' -' + (w * .5) + ' ' + (ty + 14) + 'Z" fill="#fff"/>' : ''); }
    return p + '</g>';
  }
  function mill(x, y, s, o) { // poldermolen
    var a = '';
    for (var i = 0; i < 4; i++) a += '<g transform="rotate(' + (i * 90 + 22) + ')"><path d="M0 0V-56" stroke="' + o.sail + '" stroke-width="3"/><path d="M2 -54H13V-14H2ZM2 -44H13M2 -34H13M2 -24H13M7.5 -54V-14" fill="' + o.cloth + '" stroke="' + o.sail + '" stroke-width="1.2"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-21 0L-12 -66H12L21 0Z" fill="' + o.body + '"/><path d="M3 -66H12L21 0H6Z" fill="#000" opacity=".16"/><rect x="-26" y="-25" width="52" height="4" fill="' + o.sail + '"/><path d="M-23 -21L-18 -8M23 -21L18 -8" stroke="' + o.sail + '" stroke-width="2"/><rect x="-5" y="-15" width="10" height="15" fill="' + o.sail + '"/><rect x="-4" y="-46" width="8" height="9" rx="1" fill="' + o.win + '"/><path d="M-15 -65Q-13 -84 1 -84Q14 -83 15 -65Z" fill="' + o.cap + '"/>' +
      (o.snow ? '<path d="M-15 -70Q-13 -86 1 -86Q14 -85 15 -70Q8 -76 0 -73Q-8 -76 -15 -70Z" fill="#fff"/><rect x="-27" y="-28" width="54" height="4" rx="2" fill="#fff"/>' : '') + '<g transform="translate(0 -72)">' + a + '<circle r="4" fill="' + o.sail + '"/></g></g>';
  }
  function willow(x, y, s, o) { // knotwilg
    var p = '';
    for (var i = -4; i <= 4; i++) p += 'M' + n1(i * 1.6) + ' -34Q' + n1(i * 4.4) + ' -46 ' + n1(i * 5.6) + ' -' + (74 - Math.abs(i) * 3);
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="' + p + '" fill="none" stroke="' + o.twig + '" stroke-width="2" stroke-linecap="round"/><path d="M-7 2Q-4 -18 -9 -34Q0 -44 9 -34Q4 -18 7 2Z" fill="' + o.trunk + '"/>' + (o.snow ? '<path d="M-10 -34Q0 -47 10 -34Q0 -39 -10 -34Z" fill="#fff"/>' : '') + '</g>';
  }
  function skater(x, y, s, coat, scarf, dir) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s * dir + ' ' + s + ')"><path d="M-2 -20L6 -10L4 0M-2 -20L-10 -9L-20 -6" fill="none" stroke="#1b2f44" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1 1.5H11M-25 -3L-15 -4" stroke="#0c1d2e" stroke-width="1.6" stroke-linecap="round"/><path d="M-3 -19L6 -35" stroke="' + coat + '" stroke-width="9" stroke-linecap="round"/><path d="M4 -33L-6 -27L-12 -31" fill="none" stroke="' + coat + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 -38L-7 -41" stroke="' + scarf + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="10" cy="-44" r="5.5" fill="#f3c9a5"/><path d="M4 -45Q5 -52 11 -51Q16 -50 15.5 -45Z" fill="' + scarf + '"/></g>';
  }
  function lamb(x, y, s, dir) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s * dir + ' ' + s + ')"><path d="M-9 -8V1M-4 -7V1M5 -7V1M10 -8V1" stroke="#4a3b33" stroke-width="2.5"/><g fill="#fff"><circle cx="-9" cy="-14" r="7"/><circle cx="-2" cy="-17" r="8"/><circle cx="6" cy="-16" r="8"/><circle cx="10" cy="-12" r="6"/><circle cx="0" cy="-10" r="8"/></g><ellipse cx="17" cy="-19" rx="6" ry="4.5" transform="rotate(25 17 -19)" fill="#4a3b33"/><circle cx="13" cy="-23" r="3.5" fill="#fff"/></g>';
  }
  var SCENE = {
    winter: function () {
      var w = { trunk: '#3d4f60', twig: '#4c6275', snow: true };
      return '<path d="M0 134Q300 96 640 128T1290 118T1920 134V220H0Z" fill="#6ea6cb" opacity=".45"/><path d="M0 152Q240 128 520 148T1080 142T1560 146T1920 152V220H0Z" fill="#a9cfe4"/>' +
        houses({ seed: 13, from: 960, to: 1330, base: 158, fill: ['#3f5f7d', '#53718c', '#6b4a4a', '#35536f'], win: '#ffe3a0', dim: '#ffe3a0', lit: 1, snow: true, gap: 10 }) +
        mill(430, 156, 1.05, { body: '#5a4334', sail: '#33271f', cloth: '#f4ead8', cap: '#3c2d23', win: '#ffe3a0', snow: true }) +
        willow(90, 162, .95, w) + willow(190, 160, .8, w) + willow(640, 160, .85, w) + willow(1470, 160, .95, w) + willow(1590, 161, .8, w) + willow(1790, 162, .9, w) +
        '<path d="M0 158Q200 150 480 158T960 156T1440 158T1920 158V220H0Z" fill="#fff"/><path d="M0 172Q260 164 560 172T1160 170T1920 172V220H0Z" fill="#b9dcec"/><path d="M60 184H340M520 192H760M900 182H1220M1380 193H1610M1700 183H1850" stroke="#fff" stroke-width="2" opacity=".75" stroke-linecap="round"/>' +
        skater(300, 200, .92, '#c8323f', '#ffd25e', 1) + skater(720, 194, .8, '#2f7d6b', '#ff8a5c', -1) + skater(800, 197, .84, '#e08a2a', '#ffffff', -1) + skater(1390, 200, .92, '#5a4aa8', '#7fe0c8', 1) + skater(1680, 194, .78, '#c8323f', '#ffffff', 1) +
        '<path d="M0 206Q320 196 720 207T1420 204T1920 206V220H0Z" fill="#fff"/>';
    },
    lente: function () {
      var r = seeded(17), t = '', x, i;
      function green(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 0V-34" stroke="#6a4a32" stroke-width="6"/><ellipse cx="0" cy="-54" rx="21" ry="29" fill="#93d163"/><path d="M4 -83C16 -80 21 -68 21 -54C21 -38 12 -26 0 -25C12 -38 13 -64 4 -83Z" fill="#76b949"/></g>'; }
      function tree(x, y, s) { var o = '<path d="M' + x + ' ' + y + 'v-' + n1(38 * s) + '" stroke="#6a4632" stroke-width="' + n1(6 * s) + '"/>', q = [[0, -58, 24, '#f58fb8'], [-20, -46, 18, '#ffb3d0'], [20, -46, 18, '#f7a0c4'], [-8, -64, 15, '#ffd0e2'], [10, -40, 14, '#ffc2d9']]; for (var j = 0; j < q.length; j++) o += '<circle cx="' + n1(x + q[j][0] * s) + '" cy="' + n1(y + q[j][1] * s) + '" r="' + n1(q[j][2] * s) + '" fill="' + q[j][3] + '"/>'; return o; }
      var col = [['#e8404f', '#bd2438'], ['#ffd94d', '#eeb01f'], ['#ff8db8', '#e9608f'], ['#fff6f0', '#f3cfd9'], ['#a45fc4', '#7f3fa0']];
      for (i = 0; i < 80; i++) { x = i * 24 + 6 + r() * 8; var c = col[Math.floor(i / 8) % 5], y = 206 + r() * 7; t += '<path d="M' + n1(x) + ' 222V' + n1(y - 8) + '" stroke="#3f8a2b" stroke-width="3"/><g transform="translate(' + n1(x) + ' ' + n1(y - 6) + ') scale(.95)">' + tulip(c[0], c[1]) + '</g>'; }
      return '<path d="M0 132Q300 92 640 126T1290 114T1920 132V220H0Z" fill="#7cc256" opacity=".45"/><path d="M0 154Q240 130 520 150T1080 144T1560 148T1920 154V220H0Z" fill="#6cb548"/>' +
        mill(1420, 154, 1.05, { body: '#8a4a34', sail: '#4a2f22', cloth: '#fff6e6', cap: '#5b3a28', win: '#fff0b8' }) +
        tree(120, 164, 1) + tree(230, 160, .8) + tree(760, 158, .95) + tree(1000, 156, .8) + tree(1090, 158, 1) + tree(1700, 160, 1) + tree(1810, 162, .82) + green(560, 160, .8) + green(625, 159, .62) + green(1250, 158, .85) +
        '<path d="M0 162Q300 150 700 160T1400 158T1920 162V220H0Z" fill="#58a339"/>' + lamb(380, 178, 1, 1) + lamb(450, 174, .72, -1) + lamb(880, 176, .95, -1) + lamb(1590, 177, 1, 1) + lamb(1540, 174, .7, 1) +
        '<path d="M0 186Q320 178 720 187T1420 184T1920 186V220H0Z" fill="#478f2d"/>' + t;
    },
    kerst: function () {
      var r = seeded(21), t = '';
      for (var i = 0; i < 26; i++) { var x = i < 13 ? r() * 620 : 1300 + r() * 620; t += pine(Math.round(x), 168 + Math.round(r() * 16), n1(.75 + r() * .7), true); }
      return '<path d="M0 150Q280 90 620 146T1260 140T1920 120V220H0Z" fill="#2b7a5c" opacity=".55"/>' + houses({ seed: 7, from: 640, to: 1270, base: 182, fill: ['#7d2430', '#5c3a2a', '#31493f', '#8a4a2c'], win: '#ffdf8a', dim: '#ffdf8a', lit: 1, snow: true, gap: 14 }) + t +
        '<path d="M0 178Q240 156 520 176T1060 174T1540 172T1920 166V220H0Z" fill="#fff"/><path d="M0 200Q300 184 700 200T1400 196T1920 194V220H0Z" fill="#dcebf1"/>';
    },
    oudennieuw: function () {
      return '<path d="M0 160Q480 120 960 156T1920 146V220H0Z" fill="#1d2660" opacity=".8"/>' + houses({ seed: 11, from: -20, to: 1930, base: 220, fill: ['#0a0e2a', '#0e1336', '#121841'], win: '#ffd76a', dim: '#1d2555', lit: .6 });
    },
    koningsdag: function () {
      return '<path d="M0 160Q480 124 960 156T1920 146V220H0Z" fill="#e06a10" opacity=".5"/>' + houses({ seed: 29, from: -20, to: 1930, base: 220, fill: ['#6e2a05', '#7f3306', '#5c2305', '#8e3c0a'], win: '#ffe2ae', dim: '#a9561f', lit: .7, flag: true });
    },
    zomer: function () {
      function wave(y, h, len, fill, op) { var p = 'M0 ' + y; for (var x = 0; x < 1920; x += len) p += 'q' + (len / 4) + ' -' + h + ' ' + (len / 2) + ' 0t' + (len / 2) + ' 0'; return '<path d="' + p + 'V220H0Z" fill="' + fill + '" opacity="' + op + '"/>'; }
      function boat(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 -76V0" stroke="#5a3a1c" stroke-width="3"/><path d="M4 -74Q40 -44 40 -12H4Z" fill="#fff"/><path d="M-4 -66Q-28 -38 -28 -12H-4Z" fill="' + c + '"/><path d="M-40 -6H46L32 14H-28Z" fill="#8a4b20"/></g>'; }
      return '<circle cx="1560" cy="130" r="126" fill="#ffd75e" opacity=".12"/><circle cx="1560" cy="130" r="104" fill="#ffd75e" opacity=".18"/><circle cx="1560" cy="130" r="82" fill="#ffd75e"/>' + wave(130, 14, 320, '#1795ab', 1) + boat(330, 146, 1.1, '#ff8a5c') + boat(1190, 142, .85, '#ffd75e') + wave(158, 16, 240, '#0e7f99', 1) + wave(186, 14, 192, '#0a6a86', 1);
    },
    herfst: function () {
      var r = seeded(5), t = '', c = ['#c8501d', '#e08a2a', '#9c3b1a', '#d9a53a', '#b5651d'];
      for (var i = 0; i < 24; i++) { var x = Math.round(i * 82 + r() * 40), y = 176 + Math.round(r() * 12), s = 26 + r() * 26, f = c[Math.floor(r() * c.length)]; t += '<path d="M' + x + ' ' + y + 'v-' + n1(s * 1.1) + '" stroke="#2c1407" stroke-width="' + n1(s * .2) + '"/><circle cx="' + x + '" cy="' + n1(y - s * 1.6) + '" r="' + n1(s) + '" fill="' + f + '"/><circle cx="' + n1(x + s * .5) + '" cy="' + n1(y - s * 1.2) + '" r="' + n1(s * .7) + '" fill="' + f + '"/><circle cx="' + n1(x - s * .3) + '" cy="' + n1(y - s * 1.9) + '" r="' + n1(s * .45) + '" fill="#fff" opacity=".1"/>'; }
      return '<path d="M0 140Q300 96 660 138T1300 128T1920 116V220H0Z" fill="#8e4a1b" opacity=".5"/>' + t + '<path d="M0 176Q300 154 680 174T1360 170T1920 164V220H0Z" fill="#54290f"/><path d="M0 200Q360 184 760 200T1920 192V220H0Z" fill="#3b1c0a"/>';
    }
  };
  SCENE.purmission = function () { // neonskyline van Purmerend met de boogbrug
    var r = seeded(23), out = '', line = '', win = '', x = -10, i;
    function house() {
      var w = 58 + Math.round(r() * 30), h = 62 + Math.round(r() * 50), y = 190 - h, k = Math.floor(r() * 3), p = 'M' + x + ' 190V' + y, st = w / 7;
      if (k === 0) p += 'L' + n1(x + w / 2) + ' ' + n1(y - w * .55) + 'L' + (x + w) + ' ' + y + 'V190';
      else if (k === 1) { for (i = 0; i < 3; i++) p += 'h' + n1(st) + 'v-12'; p += 'h' + n1(st); for (i = 0; i < 3; i++) p += 'v12h' + n1(st); p += 'V190'; }
      else p += 'Q' + n1(x + w * .1) + ' ' + (y - 26) + ' ' + n1(x + w / 2) + ' ' + (y - 30) + 'Q' + n1(x + w * .9) + ' ' + (y - 26) + ' ' + (x + w) + ' ' + y + 'V190';
      line += p; out += '<path d="' + p + 'Z" fill="#1b0929"/>';
      for (var wy = y + 14; wy < 172; wy += 26) for (i = 0; i < 2; i++) if (r() < .62) win += 'M' + n1(x + w * (i ? .66 : .24)) + ' ' + wy + 'v9';
      x += w + 6;
    }
    while (x < 600) house();
    x = 1318; while (x < 1900) house();
    var lamps = ''; for (i = 0; i <= 12; i++) { var t = i / 12, lx = 660 + 600 * t, ly = 186 - 4 * 118 * t * (1 - t); lamps += '<circle cx="' + n1(lx) + '" cy="' + n1(ly - 7) + '" r="9" fill="#ffb44d" opacity=".25"/><circle cx="' + n1(lx) + '" cy="' + n1(ly - 7) + '" r="3.4" fill="#ffd48a"/>'; }
    var hang = ''; for (i = 1; i < 10; i++) { var q = i / 10, hx = 660 + 600 * q; hang += 'M' + n1(hx) + ' ' + n1(186 - 472 * q * (1 - q)) + 'V' + n1(186 - 150 * q * (1 - q)); }
    return out + '<path d="M0 190H1920V220H0Z" fill="#12051c"/>' + '<path d="' + hang + '" stroke="#b56bff" stroke-width="2" opacity=".55"/>' + neon(line, NEON, 2.6) + '<path d="' + win + '" stroke="#ffc46b" stroke-width="9" opacity=".8"/>' +
      neon('M660 186Q960 -50 1260 186', NEON, 5) + neon('M620 190Q960 111 1300 190', '#b56bff', 4) + lamps + neon('M0 191H600M1320 191H1920', '#b56bff', 3) +
      '<path d="M90 203H240M330 210H420M700 202H860M930 210H1130M1190 203H1260M1420 209H1560M1660 203H1790" stroke="#ff4fb0" stroke-width="3" opacity=".45" stroke-linecap="round"/><path d="M760 212H820M1010 202H1080M1500 201H1540M250 213H300" stroke="#ffb44d" stroke-width="3" opacity=".5" stroke-linecap="round"/>';
  };
  function scene(id) { return SCENE[id] ? uri(svg(1920, 220, SCENE[id](), ' preserveAspectRatio="xMidYMax slice"')) : 'none'; }

  /* ================= Bewegende effecten (canvas) ================= */
  function startFx(canvas, kind, density, colors) {
    var ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, unit = W / 1920 < .5 ? .62 : 1, P = [], raf = 0, last = 0, stopped = false, nextBurst = 0;
    function R(a, b) { return a + Math.random() * (b - a); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    var COL = { confetti: ['#ff9a2e', '#ffffff', '#d22c3a', '#2f6bd0', '#ffc44d'], petals: ['#ffc2d9', '#ffffff', '#ff9cc0', '#ffe0ec'], leaves: ['#e8902c', '#c8501d', '#f0bd4a', '#a8421c'], sun: ['#ffe27a', '#ffffff', '#ffb98a'], fireworks: ['#ffe08a', '#ff7aa8', '#8ad0ff', '#a6ffcf', '#ffffff', '#ffb04d'] };
    function make(first) {
      var p = { x: R(-20, W + 20), y: first ? R(-20, H) : -30, s: R(0, 6.28), k: R(.4, 1.3) };
      if (kind === 'snow') { p.r = R(1.8, 6) * unit; p.v = (18 + p.r * 11) * (unit < 1 ? .8 : 1); p.o = R(.45, .95); }
      if (kind === 'confetti') { p.r = R(6, 12) * unit; p.v = R(55, 120) * unit; p.c = pick(COL.confetti); p.spin = R(1.5, 5); }
      if (kind === 'leaves') { p.r = R(.9, 2) * unit; p.v = R(38, 80) * unit; p.c = pick(COL.leaves); p.spin = R(.5, 1.6); }
      if (kind === 'petals') { p.r = R(4.5, 9) * unit; p.v = R(30, 66) * unit; p.c = pick(COL.petals); p.spin = R(.6, 1.8); p.o = R(.65, .95); }
      if (kind === 'sun') { p.r = R(5, 26) * unit; p.v = -R(8, 26) * unit; p.c = pick(colors || COL.sun); p.o = R(.08, .3); if (!first) p.y = H + 30; }
      return p;
    }
    if (kind !== 'fireworks') for (var i = 0; i < density; i++) P.push(make(true));
    function burst() {
      var x = R(W * .08, W * .92), y = R(H * .1, H * .5), c = pick(COL.fireworks), c2 = pick(COL.fireworks), n = Math.round(density * .7), sp = R(260, 470) * unit;
      for (var i = 0; i < n; i++) { var a = 6.283 * i / n + R(-.05, .05), v = sp * R(.75, 1.05) * (i % 3 ? 1 : .55); P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: R(1.6, 2.6), c: i % 3 ? c : c2, r: R(2.6, 4.6) * unit }); }
    }
    function frame(ts) {
      if (stopped) return;
      raf = requestAnimationFrame(frame);
      if (!canvas.offsetWidth) { last = ts; return; }            // niet zichtbaar: niets tekenen
      if (last && ts - last < 15) return;
      var dt = Math.min(.06, (ts - (last || ts)) / 1000); last = ts;
      ctx.clearRect(0, 0, W, H);
      var i, p;
      if (kind === 'fireworks') {
        if (ts > nextBurst) { burst(); nextBurst = ts + R(500, 1500); }
        for (i = P.length - 1; i >= 0; i--) {
          p = P[i]; p.life += dt; if (p.life > p.max) { P.splice(i, 1); continue; }
          var drag = Math.pow(.22, dt); p.vx *= drag; p.vy = p.vy * drag + 42 * unit * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          var q = 1 - p.life / p.max; ctx.globalAlpha = Math.min(1, q * 1.5); ctx.strokeStyle = p.c; ctx.lineWidth = p.r; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .11, p.y - p.vy * .11); ctx.stroke();
        }
        ctx.globalAlpha = 1; return;
      }
      for (i = 0; i < P.length; i++) {
        p = P[i]; p.s += dt * p.k; p.y += p.v * dt; p.x += Math.sin(p.s) * (kind === 'leaves' || kind === 'petals' ? 46 : 14) * unit * dt;
        if (p.y > H + 34 || p.y < -34 && kind === 'sun') { P[i] = make(false); continue; }
        if (kind === 'snow' || kind === 'sun') {
          ctx.globalAlpha = kind === 'sun' ? p.o * (.6 + .4 * Math.sin(p.s * 2)) : p.o; ctx.fillStyle = p.c || '#fff';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        } else {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.s * p.spin); ctx.fillStyle = p.c;
          if (kind === 'confetti') { ctx.scale(1, Math.cos(p.s * p.spin * 1.3)); ctx.fillRect(-p.r / 2, -p.r * .32, p.r, p.r * .64); }
          else if (kind === 'petals') { ctx.globalAlpha = p.o; ctx.scale(p.r, p.r * (.45 + .55 * Math.abs(Math.cos(p.s)))); ctx.beginPath(); ctx.moveTo(0, 1.1); ctx.bezierCurveTo(-1.2, .3, -.9, -1.1, -.15, -1); ctx.lineTo(0, -.75); ctx.lineTo(.15, -1); ctx.bezierCurveTo(.9, -1.1, 1.2, .3, 0, 1.1); ctx.fill(); }
          else { ctx.scale(p.r, p.r * (.55 + .45 * Math.abs(Math.cos(p.s)))); ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(6, -8, 9, -2, 7, 4); ctx.bezierCurveTo(5, 9, 2, 11, 0, 14); ctx.bezierCurveTo(-2, 11, -5, 9, -7, 4); ctx.bezierCurveTo(-9, -2, -6, -8, 0, -10); ctx.fill(); }
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(frame);
    return function () { stopped = true; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); };
  }

  /* ================= Hulpjes voor de pagina's ================= */
  function el(cls, parent, first) {
    var d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true');
    if (first && parent.firstChild) parent.insertBefore(d, parent.firstChild); else parent.appendChild(d);
    return d;
  }
  var made = [], stopFx = null;
  function clear() { for (var i = 0; i < made.length; i++) if (made[i].parentNode) made[i].parentNode.removeChild(made[i]); made = []; if (stopFx) stopFx(); stopFx = null; }
  function keep(node) { made.push(node); return node; }
  function style(css) { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); return keep(s); }
  function canvasIn(parent, w, h, kind, density, cls, colors) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; c.className = cls; c.setAttribute('aria-hidden', 'true');
    parent.insertBefore(c, parent.firstChild); keep(c); stopFx = startFx(c, kind, density, colors);
  }
  function twinkle(name) {
    return '@-webkit-keyframes ' + name + '{0%,100%{opacity:1}50%{opacity:.42}}@keyframes ' + name + '{0%,100%{opacity:1}50%{opacity:.42}}';
  }

  // Neemt de eigen opmaak van de pagina en zet alle huisstijlkleuren om naar de themakleuren. Zo loopt nooit iets uit de pas.
  var baseCss = null;
  function recolor(t, skip) {
    if (baseCss === null) { baseCss = ''; var ss = document.querySelectorAll('style[data-base]'); for (var i = 0; i < ss.length; i++) baseCss += ss[i].textContent; }
    var c = t.tv, hex = { '#0f0833': c.deep, '#160b48': c.deep, '#1b0f52': c.deep, '#22155f': c.a, '#2c2068': c.b, '#3f327e': c.c, '#06a099': c.accent, '#5fe3d9': c.glow, '#b9b2e6': c.soft };
    var tri = { '27,15,82': c.deep, '44,32,104': c.b, '63,50,126': c.c, '6,160,153': c.accent, '123,107,224': c.glow };
    return baseCss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{([^{}]*)\}/g, function (all, sel, body) {
      if (skip && skip.test(sel)) return sel.indexOf('@') > -1 ? all : '';
      var alpha = /blob\.b/.test(sel) ? .4 : 1;
      return sel + '{' + body.replace(/#[0-9a-f]{6}/gi, function (h) { return hex[h.toLowerCase()] || h; })
        .replace(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g, function (a, r, g, b, o) { var h = tri[r + ',' + g + ',' + b]; return h ? rgba(h, o * alpha) : a; }) + '}';
    });
  }

  // Gloeiende letters in de stijl van het programma. Anton is een vrij lettertype dat dicht bij dat van Purmission ligt.
  function neonType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:Anton,Impact,"Arial Black",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.015em;text-shadow:0 0 .12em rgba(255,255,255,.75),0 0 .45em rgba(255,79,176,.75)}';
  }
  function neonBox(w, blur) { return '0 0 0 ' + w + 'px ' + NEON + ',0 0 ' + blur + 'px ' + rgba(NEON, .75) + ',inset 0 0 ' + blur + 'px ' + rgba(NEON, .28); }

  /* ----- TV-overlay (CasparCG kanaal 1). Het schermvullende nieuws blijft bewust in de vaste huisstijl. ----- */
  function tv(id, fx) {
    clear(); var t = get(id); if (!t.tv) return;
    var stage = document.getElementById('stage'), bar = document.getElementById('bar'), card = document.getElementById('card');
    var c = t.tv, e = { w: 192, h: 46, n: 4, sag: 5, scale: .72, top: 8 };
    function g(ph) { return garland(id, { w: e.w, h: e.h, n: e.n, sag: e.sag, scale: e.scale, top: e.top, phase: ph }); }
    style(recolor(t, /\.news|#debug/) +
      '.label,.shout-label{color:' + c.ink + '}.item .src{color:' + c.a + '}' +
      '.look-edge{position:absolute;left:0;right:0;top:-14px;height:46px;z-index:1;pointer-events:none}' +
      '.look-edge i{position:absolute;left:0;right:0;top:0;height:46px;background-repeat:repeat-x}' +
      '.look-edge .g0{background-image:' + g(t.blink ? 0 : null) + '}' + (t.blink ? '.look-edge .g1{background-image:' + g(1) + '}' : '') +
      (t.blink ? twinkle('lookTw') + '.look-edge .g0{-webkit-animation:lookTw 2.4s ease-in-out infinite;animation:lookTw 2.4s ease-in-out infinite}.look-edge .g1{-webkit-animation:lookTw 2.4s ease-in-out -1.2s infinite;animation:lookTw 2.4s ease-in-out -1.2s infinite}' : '') +
      '.look-edge .cap{top:-3px;height:24px;background-image:' + (id === 'kerst' || id === 'winter' ? snowCap(240, 24) : 'none') + '}' +
      '.bar{overflow:visible}.bar .label{border-radius:14px 0 0 14px}.bar .scroller{border-radius:0 14px 14px 0}.item,.clock,.label{padding-top:12px}.sep{margin-top:12px}' +
      '.card{overflow:visible}.card:before{top:18px;bottom:18px;border-radius:0 4px 4px 0}' +
      '.look-orn{position:absolute;left:-34px;top:-40px;width:92px;height:92px;z-index:3}.look-orn svg{width:100%;height:100%;display:block}' +
      '.social-wrap,.shout-wrap{z-index:2}.look-fx{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none}' +
      (t.neon ? neonType('.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0}.np-title,.shout-text,.soon-text,.soon-time,.social-handle{text-shadow:0 0 14px rgba(255,79,176,.6);letter-spacing:.03em}.label{font-size:29px;text-shadow:none;letter-spacing:.04em;padding-left:26px;padding-right:26px}.np-title{line-height:1.3;margin-top:2px;padding:0 6px;margin-left:-6px}.shout-text{line-height:1.4}' +
        '.bar,.card,.soon{box-shadow:' + neonBox(3, 26) + ',0 14px 44px rgba(10,2,18,.5)}.shout,.social{border:3px solid ' + NEON + ';border-bottom:0}.card:before,.soon:before{display:none}.clock{border-right-color:' + NEON + '}' : ''));
    var edge = keep(el('look-edge', bar));
    edge.innerHTML = '<i class="cap"></i><i class="g0"></i>' + (t.blink ? '<i class="g1"></i>' : '');
    keep(el('look-orn', card)).innerHTML = ornament(id);
    if (fx) canvasIn(stage, 1920, 1080, t.fx, t.fx === 'fireworks' ? 50 : 64, 'look-fx', t.fxColors);
  }

  /* ----- Studioschermen (CasparCG kanaal 2) ----- */
  function studio(id, fx) {
    clear(); var t = get(id); if (!t.tv) return;
    var stage = document.getElementById('stage'), c = t.tv;
    function g(ph) { return garland(id, { w: 480, h: 96, n: 8, sag: 17, scale: 1.2, top: 2, phase: ph }); }
    style(recolor(t) + '.prog-chip.own,.prog-chip.own b{color:' + c.ink + '}' +
      '.look-top{position:absolute;left:0;right:0;top:0;height:96px;z-index:3;pointer-events:none}.look-top i{position:absolute;left:0;right:0;top:0;height:96px;background-repeat:repeat-x}' +
      '.look-top .g0{background-image:' + g(t.blink ? 0 : null) + '}' + (t.blink ? '.look-top .g1{background-image:' + g(1) + '}' + twinkle('lookTw') + '.look-top .g0{-webkit-animation:lookTw 3s ease-in-out infinite;animation:lookTw 3s ease-in-out infinite}.look-top .g1{-webkit-animation:lookTw 3s ease-in-out -1.5s infinite;animation:lookTw 3s ease-in-out -1.5s infinite}' : '') +
      '.look-scene{position:absolute;left:0;bottom:0;width:1920px;height:220px;background:' + scene(id) + ' center bottom / 1920px 220px no-repeat;opacity:.9;-webkit-transition:-webkit-transform .8s ease,opacity .8s ease;transition:transform .8s ease,opacity .8s ease}' +
      '.full .look-scene{opacity:.5;-webkit-transform:translateY(120px);transform:translateY(120px)}' +
      '.look-fx{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none}.rings{display:none}.dots i{box-shadow:0 0 0 2px ' + rgba(c.deep, .55) + ';background:' + rgba('#ffffff', .6) + '}.dots i.on{background:' + c.accent + '}' +
      '.look-orn{position:absolute;right:-6px;top:-10px;width:190px;height:190px;-webkit-transform:rotate(10deg);transform:rotate(10deg)}.look-orn svg{width:100%;height:100%}.greet .g-label{padding-right:180px}' +
      (t.neon ? neonType('.s-program .big,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.custom .big,.greet .g-name,.prog') + '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + bricks() + '}' +
        '.s-program .big{display:inline-block;position:relative;font-size:190px;line-height:1.24;padding:4px 70px 8px 130px;margin-left:90px;border-radius:34px;box-shadow:' + neonBox(7, 46) + '}' +
        '.s-program .big:before{content:"";position:absolute;left:-150px;top:-60px;width:330px;height:370px;background:' + uri(ornament(id)) + ' center / contain no-repeat}.s-program .when{margin-top:64px}' +
        '.np-title{line-height:1.3;max-height:232px;padding:0 10px;margin-left:-10px}.req-text .big{line-height:1.2}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:700;text-shadow:none}.prog{letter-spacing:.03em}' +
        '.cover,.prow.own{box-shadow:' + neonBox(4, 30) + '}.look-top i{background-position:0 0}' : ''));
    keep(el('look-scene', stage, true)); if (t.neon) keep(el('look-wall', stage, true));
    if (fx) canvasIn(stage, 1920, 1080, t.fx, t.fx === 'fireworks' ? 60 : t.fx === 'sun' ? 34 : 80, 'look-fx', t.fxColors);
    // volgorde: achtergrondvlekken, decor, effect, inhoud
    var blobs = stage.querySelectorAll('.blob'); for (var i = blobs.length - 1; i >= 0; i--) stage.insertBefore(blobs[i], stage.firstChild);
    var wall = stage.querySelector('.look-wall'); if (wall) stage.insertBefore(wall, stage.firstChild);
    keep(el('look-top', stage)).innerHTML = '<i class="g0"></i>' + (t.blink ? '<i class="g1"></i>' : '');
    keep(el('look-orn', stage.querySelector('.greet'))).innerHTML = ornament(id);
  }

  /* ----- Luisterapp ----- */
  function appVars(t, m) {
    var c = t.tv, v = t[m], dark = m === 'dark';
    return '--brand:' + c.c + ';--brand-dark:' + c.a + ';--brand-light:' + v.brandLight + ';--teal:' + c.accent + ';--teal-ink:' + v.teal + ';--bg:' + v.bg + ';--surface-2:' + v.surface2 + ';--line:' + v.line + ';--accent:' + v.accent + ';' +
      (dark ? '--surface:' + v.surface + ';--muted:' + v.muted + ';' : '') +
      '--hero:linear-gradient(135deg,' + (dark ? c.deep : c.a) + ' 0%,' + c.b + ' 55%,' + (dark ? c.b : c.c) + ' 100%);';
  }
  function app(id, fx) {
    clear(); var t = get(id), root = document.documentElement;
    root.setAttribute('data-look', t.id);
    if (!t.tv) { root.removeAttribute('data-bar'); return; }
    var c = t.tv; root.setAttribute('data-bar', c.a);
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', c.a);
    function g(ph) { return garland(id, { w: 220, h: 52, n: 6 + (id === 'koningsdag' ? 2 : 0), sag: 8, scale: .68, top: 1, phase: ph }); }
    var r = ':root[data-look="' + id + '"]';
    style(r + '{' + appVars(t, 'light') + '}@media (prefers-color-scheme:dark){' + r + ':not([data-theme="light"]){' + appVars(t, 'dark') + '}}' + r + '[data-theme="dark"]{' + appVars(t, 'dark') + '}' +
      '.hero-eyebrow,.hero-next span{color:' + c.glow + '}.play{color:' + c.ink + '}.hero::after{display:none}' +
      '.hero,.lock-hero{position:relative;overflow:hidden;padding-top:46px}.hero{padding-bottom:118px}.lock-hero{padding-bottom:128px;padding-top:70px}.lock-hero>*{position:relative;z-index:1}' +
      '.look-top{position:absolute!important;left:0;right:0;top:0;height:52px;z-index:0!important;pointer-events:none}.look-top i{position:absolute;left:0;right:0;top:0;height:52px;background-repeat:repeat-x;background-position:top center}' +
      '.look-top .g0{background-image:' + g(t.blink ? 0 : null) + '}' + (t.blink ? '.look-top .g1{background-image:' + g(1) + '}' + twinkle('lookTw') + '@media (prefers-reduced-motion:no-preference){.look-top .g0{animation:lookTw 3s ease-in-out infinite}.look-top .g1{animation:lookTw 3s ease-in-out -1.5s infinite}}' : '') +
      '.look-scene{position:absolute!important;left:0;right:0;bottom:44px;height:64px;z-index:0!important;background:' + scene(id) + ' center bottom / auto 64px repeat-x;pointer-events:none}.look-scene:after{content:"";position:absolute;left:0;right:0;top:100%;height:50px;background:' + ({ kerst: 'linear-gradient(#dcebf1,var(--bg))', oudennieuw: '#0e1336', winter: 'linear-gradient(#ffffff,var(--bg))', lente: '#478f2d', koningsdag: '#6e2a05', zomer: '#0a6a86', herfst: '#3b1c0a', purmission: '#12051c' })[id] + '}' +
      '.look-fx{position:absolute!important;left:0;top:0;width:100%;height:100%;z-index:0!important;pointer-events:none}' +
      '.show-strip{position:relative}.look-orn{position:absolute;left:-9px;top:-17px;width:38px;height:38px;pointer-events:none;-webkit-filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45));filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45))}.look-orn svg{width:100%;height:100%;display:block}' +
      (t.neon ? neonType('.hero h1') + '.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;background:' + bricks() + ' 0 0 / 84px 42px;pointer-events:none}' +
        '.hero h1{display:inline-block;position:relative;font-size:clamp(1.7rem,8.4vw,2.5rem);line-height:1.3;margin:20px 0 12px 32px;padding:3px 18px 4px 46px;border-radius:13px;box-shadow:' + neonBox(3, 18) + '}' +
        '.hero h1:before{content:"";position:absolute;left:-40px;top:50%;width:92px;height:102px;margin-top:-53px;background:' + uri(ornament(id)) + ' center / contain no-repeat}' : ''));
    function mount() {
      var hero = document.querySelector('.hero, .lock-hero'); if (!hero || root.getAttribute('data-look') !== id) return;
      keep(el('look-scene', hero, true)); if (t.neon) keep(el('look-wall', hero, true));
      if (fx && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        var w = Math.max(320, hero.offsetWidth || 390), h = hero.offsetHeight || 260;
        canvasIn(hero, w, h, t.fx, Math.round(Math.min(70, w / (t.fx === 'sun' ? 22 : 11))), 'look-fx', t.fxColors);
      }
      keep(el('look-top', hero, true)).innerHTML = '<i class="g0"></i>' + (t.blink ? '<i class="g1"></i>' : '');
      var strip = document.querySelector('.show-strip'); if (strip && !t.show) keep(el('look-orn', strip)).innerHTML = ornament(id);
    }
    if (document.querySelector('.hero, .lock-hero')) mount(); else document.addEventListener('DOMContentLoaded', mount);
  }

  // Klein voorbeeldplaatje voor de beheerpagina
  function thumb(id) {
    var t = get(id), c = t.tv || { a: '#22155f', b: '#2c2068', c: '#3f327e', accent: '#06a099', ink: '#fff', glow: '#5fe3d9' };
    var bg = 'linear-gradient(135deg,' + c.a + ',' + c.c + ')';
    if (t.tv) bg = garland(id, { w: 150, h: 40, n: 4, sag: 6, scale: .62, top: 1, phase: null, tile: 150 }) + ' top center / 150px 40px repeat-x,' + scene(id) + ' center bottom / auto 46px repeat-x,' + bg;
    return { background: bg, ornament: ornament(id), accent: c.accent, ink: c.ink, glow: c.glow };
  }

  // Alleen opnieuw opbouwen als er echt iets verandert. ?look=<id> in het adres wint (voorbeelden in de beheerpagina).
  var m = location.search.match(/[?&]look=([\w-]+)/), FORCED = m ? m[1] : null, current = null;
  function use(kind, look) {
    var id = get(FORCED || (look && look.id)).id, fx = !!(look && look.fx), key = id + '|' + fx;
    if (key === current) return; current = key;
    ({ app: app, tv: tv, studio: studio })[kind](id, fx);
  }
  // Het programma waarvan nu de look aan staat (of null): de pagina's tonen dan die naam
  function show() { return current === null ? null : get(current.split('|')[0]).show || null; }
  window.RadioThemes = { list: THEMES, show: show, get: get, use: use, thumb: thumb };
  // Luisterapp: de server zet het thema al in <html>, zodat er geen flits van de gewone kleuren is
  var h = document.documentElement;
  if (h.getAttribute('data-page') === 'app') use('app', { id: h.getAttribute('data-look') || 'standaard', fx: h.getAttribute('data-look-fx') === '1' });
})();
