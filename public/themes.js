// Thema's (kerst, oud en nieuw, winter, lente, Koningsdag, zomer, herfst) voor de luisterapp, de TV-overlay en de studioschermen.
// Eén bron voor alles: kleuren, slingers, decors en bewegende effecten. Kiezen doe je in de beheerpagina onder "Thema's".
// Programmathema's (met `show`) gaan vanzelf aan zolang dat programma volgens de programmering bezig is.
// Let op: geschreven zonder nieuwe JavaScript-syntax en zonder CSS-variabelen in de TV-delen, omdat CasparCG een oudere Chromium gebruikt.
(function () {
  var THEMES = [
    { id: 'standaard', name: 'Standaard', desc: 'De vaste huisstijl van RTV Purmerend' },
    // `station`: met dit thema heet de omroep overal zo, ook als er een programma met een eigen look bezig is
    { id: 'wld', name: 'Streekomroep WLD', desc: 'De huisstijl van WLD: petrol en helderblauw, met het logo, golven en herkenningspunten uit de streek', fx: 'sun', fxColors: ['#4897e7', '#9fd3f0', '#ffffff'], wld: true,
      station: { name: 'Streekomroep WLD', short: 'WLD', line: 'Streekomroep voor de regio Waterland', logo: true },
      tv: { deep: '#082a37', a: '#0d3747', b: '#154253', c: '#1d4c5d', soft: '#d5ebf4', accent: '#4897e7', ink: '#04202c', glow: '#9fd3f0' },
      light: { accent: '#1d4c5d', brandLight: '#e3f1f8', bg: '#f6f9fa', surface2: '#edf3f5', line: '#dde7ea', teal: '#1d6aa8' },
      dark: { accent: '#2b73bc', brandLight: '#14405a', bg: '#061820', surface: '#0d2a36', surface2: '#153947', line: '#23505f', muted: '#a3bdc7', teal: '#9fd3f0' } },
    { id: 'sinterklaas', name: 'Sinterklaas', desc: 'Bordeauxrood en goud, met mijters, pakjes, de stoomboot en vallende kruidnoten', fx: 'nuts', blink: true,
      tv: { deep: '#33070f', a: '#520d1a', b: '#701425', c: '#8f1f33', soft: '#f3d3d6', accent: '#f2b632', ink: '#331402', glow: '#ffdf8a' },
      light: { accent: '#98182e', brandLight: '#fbeaec', bg: '#fbf7f5', surface2: '#f5eeea', line: '#ecdfda', teal: '#86600a' },
      dark: { accent: '#c22f47', brandLight: '#44121c', bg: '#17060a', surface: '#280d14', surface2: '#38141d', line: '#54222e', muted: '#cdabb0', teal: '#ffdf8a' } },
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
    { id: 'pasen', name: 'Pasen', desc: 'Lila en paasgeel, met versierde eieren, een kuikentje, paashazen en bloesem', fx: 'petals', fxColors: ['#fff0a0', '#ffffff', '#ffc2d9', '#d9c8ff'],
      tv: { deep: '#33245f', a: '#463480', b: '#58449a', c: '#6d57b3', soft: '#e6ddfb', accent: '#ffd84a', ink: '#33260a', glow: '#fff0a0' },
      light: { accent: '#6247ad', brandLight: '#efeafc', bg: '#faf8fd', surface2: '#f3effa', line: '#e6e0f3', teal: '#7a5a00' },
      dark: { accent: '#7d63cc', brandLight: '#33265e', bg: '#120c22', surface: '#1f1738', surface2: '#2b2049', line: '#41326a', muted: '#b9aed4', teal: '#ffe27a' } },
    { id: 'koningsdag', name: 'Koningsdag', desc: 'Oranje boven, met vlaggetjes, wimpels en confetti', fx: 'confetti',
      tv: { deep: '#6b2600', a: '#963800', b: '#b34600', c: '#cc5600', soft: '#ffe3c9', accent: '#1c4a9c', ink: '#ffffff', glow: '#ffe9c4' },
      light: { accent: '#bd4a00', brandLight: '#fff0e2', bg: '#fdf8f3', surface2: '#f8efe6', line: '#f0e2d4', teal: '#1c4a9c' },
      dark: { accent: '#cf5600', brandLight: '#4a2208', bg: '#1a0d04', surface: '#2a170a', surface2: '#3b2211', line: '#54331b', muted: '#ccb29c', teal: '#ffb067' } },
    { id: 'voetbal', name: 'EK / WK voetbal', desc: 'Grasgroen en oranje, met voetballen, vlaggen, supporters en confetti', fx: 'confetti', fxColors: ['#ff7a1a', '#ffa14a', '#ffffff', '#ff7a1a', '#ffd0a0'],
      tv: { deep: '#052e17', a: '#0a4724', b: '#105c2d', c: '#187539', soft: '#cdeed6', accent: '#ff7a1a', ink: '#2a1000', glow: '#ffc68a' },
      light: { accent: '#b84700', brandLight: '#fff0e4', bg: '#f6faf6', surface2: '#ecf4ed', line: '#dcebde', teal: '#14692f' },
      dark: { accent: '#cc5400', brandLight: '#47200a', bg: '#06150b', surface: '#0d2615', surface2: '#163620', line: '#214c2f', muted: '#a5c2ad', teal: '#ffb067' } },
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
      dark: { accent: '#d12a8b', brandLight: '#4a1238', bg: '#0f0518', surface: '#1f0c30', surface2: '#2c1442', line: '#46245f', muted: '#bfa8cf', teal: '#ff9ad3' } },
    { id: 'purmerendsport', name: 'Purmerend Sport', desc: 'Moderne sportuitzending: petrol en fel oranje, schuine lijnen, stadionlicht en een ledscorebord', fx: 'sun', fxColors: ['#ff7a1f', '#ffc04d', '#ffffff'], sport: true,
      show: { name: 'Purmerend Sport', tagline: 'Het sportnieuws uit Purmerend en de regio' },
      tv: { deep: '#05191f', a: '#08262e', b: '#0c3641', c: '#124b58', soft: '#cfe4e6', accent: '#ff7a1f', ink: '#1f0d00', glow: '#ffc04d' },
      light: { accent: '#b5430b', brandLight: '#fdebdf', bg: '#f4f8f9', surface2: '#e9f1f2', line: '#d8e5e7', teal: '#a83f0b' },
      dark: { accent: '#c24d10', brandLight: '#3a1c0c', bg: '#041318', surface: '#0a262d', surface2: '#10343d', line: '#1d4a55', muted: '#a3bfc4', teal: '#ffc04d' } },
    // Licht thema (`lite`): witte tekst op de TV-pagina's wordt vanzelf de kleur `text`
    { id: 'koffielokaal', name: 'Koffie Lokaal', desc: 'Licht en modern: crème met espresso, caramel en een vleugje roze, met de kop koffie en geluidsgolven', fx: 'sun', fxColors: ['#eba3ae', '#d9a55c', '#ffffff'], lite: true, cafe: true,
      show: { name: 'Koffie Lokaal', tagline: 'De halverwege de week ochtendshow' },
      tv: { deep: '#fef8ef', a: '#fdf1e2', b: '#fae8d5', c: '#f7e2d0', soft: '#6b4a33', accent: '#c08a3e', ink: '#23150c', glow: '#87500f', text: '#23150c' },
      light: { accent: '#8a4b16', brandLight: '#fbe6e3', bg: '#fdf8f1', surface2: '#f8efe3', line: '#eedfcd', teal: '#87500f' },
      dark: { accent: '#a55d20', brandLight: '#4a2a26', bg: '#140c07', surface: '#24170e', surface2: '#322115', line: '#4a3422', muted: '#c9b29c', teal: '#e8b46a' } }
    // Uitzenddag op locatie (`event`): gaat op die datum vanzelf aan, zie EVENT_LOOKS in server.js
    ,{ id: 'wherevogels', name: 'Uitzenddag De Wherevogels', desc: 'Voor de uitzenddag bij VV De Wherevogels: het clublogo op rustig groen, met het sportpark in groentinten', fx: 'sun', fxColors: ['#2fc45a', '#ffffff', '#7df09a'], club: true,
      show: { name: 'De Wherevogels', tagline: 'RTV Purmerend live bij de club', extra: 'Steun de crowdfunding!', event: true, solo: true },
      tv: { deep: '#165c33', a: '#1a6637', b: '#1f7543', c: '#2a874c', soft: '#dff3e5', accent: '#9ee2b3', ink: '#0b3a1e', glow: '#c4f2d1' },
      light: { accent: '#17713a', brandLight: '#e4f6ea', bg: '#f6faf7', surface2: '#ecf4ee', line: '#dbe9df', teal: '#17713a' },
      dark: { accent: '#23874a', brandLight: '#1d4a30', bg: '#0c2417', surface: '#143422', surface2: '#1c432d', line: '#2b5a3e', muted: '#b4d1be', teal: '#8fe6ab' } }
    ,{ id: 'zaterdagochtend', name: 'De ZaterdagOchtend', desc: 'De eigen stijl van DZO: het logo in paars en turquoise, voor een licht en wazig beeld van de Koemarkt', lite: true, dzo: true, shade: '40,31,84',
      show: { name: 'De ZaterdagOchtend', tagline: 'Met Wesley Dekker en Björn Hekke' },
      tv: { deep: '#f6f6fc', a: '#ffffff', b: '#fbfbfe', c: '#f1f0f9', soft: '#5b4f92', accent: '#12a399', ink: '#0d2b2a', glow: '#08776f', text: '#40327d' },
      light: { accent: '#40327d', brandLight: '#eceaf7', bg: '#f8f8fc', surface2: '#f1f0f8', line: '#e3e1ef', teal: '#08776f' },
      dark: { accent: '#6553b8', brandLight: '#2c2358', bg: '#0f0b20', surface: '#1b1536', surface2: '#272049', line: '#3a3166', muted: '#b5aed2', teal: '#4fd8cd' } }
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

  /* ================= Sport (Purmerend Sport) ================= */
  var SPORT = ['#ff7a1f', '#ffc04d', '#ffffff']; // oranje, amber, wit
  function slants() { // brede schuine banen over de achtergrond
    var p = '', q = [[180, 260], [520, 60], [1240, 380], [1700, 90], [1860, 40]];
    for (var i = 0; i < q.length; i++) p += 'M' + q[i][0] + ' 1080L' + (q[i][0] + 390) + ' 0H' + (q[i][0] + 390 + q[i][1]) + 'L' + (q[i][0] + q[i][1]) + ' 1080Z';
    return uri(svg(1920, 1080, '<path d="' + p + '" fill="#fff" opacity=".045"/><path d="M640 1080L1030 0H1036L646 1080ZM1130 1080L1520 0H1526L1136 1080Z" fill="' + SPORT[0] + '" opacity=".4"/>', ' preserveAspectRatio="xMidYMid slice"'));
  }
  /* ================= Koffie Lokaal ================= */
  var CAFE = { esp: '#23150c', gold: '#b07a2c', rose: '#eba3ae', cream: '#fdf1e2' };
  var BARS = [[540, 307, 308], [565, 304, 311], [589, 291, 325], [614, 271, 341], [639, 248, 362], [665, 270, 341], [690, 280, 314], [773, 303, 323], [798, 271, 341], [825, 248, 362], [851, 271, 341], [876, 291, 325], [901, 304, 311], [925, 307, 308]];
  // Het beeldmerk uit hun logo, nagetekend: kop koffie, damp en geluidsgolven (395 × 307)
  function cup(ink, gold) {
    var p = '', i;
    for (i = 0; i < BARS.length; i++) p += 'M' + BARS[i][0] + ' ' + BARS[i][1] + 'V' + BARS[i][2];
    return '<g transform="translate(-535 -180)"><path d="' + p + '" fill="none" stroke="' + gold + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M727 182C700 182 692 195 693 210C695 228 712 235 730 243C748 251 757 258 756 270C755 283 735 292 720 300C706 308 702 318 705 328C709 342 735 347 741 358C744 365 741 372 738 377C755 377 763 366 761 355C758 341 735 333 727 324C722 317 727 310 742 302C760 293 777 283 777 264C776 243 755 235 735 226C715 217 706 213 707 205C708 195 715 186 727 182Z" fill="' + gold + '"/>' +
      '<path d="M645 383C660 394 700 399 733 399S806 394 821 383C821 447 782 486 733 486S645 447 645 383Z" fill="' + ink + '"/><path d="M817 394C835 384 851 394 851 412C851 431 833 443 811 440" fill="none" stroke="' + ink + '" stroke-width="11"/><path d="M737 369C700 369 662 371 660 378Q661 381 668 383M768 370C790 371 806 374 807 378Q806 381 799 383" fill="none" stroke="' + ink + '" stroke-width="8" stroke-linecap="round"/></g>';
  }
  function emblem(ink, gold) { return uri(svg(395, 307, cup(ink, gold))); }
  function cafeWall(dark) { // grote zachte vormen en een lijn damp
    return uri(svg(1920, 1080, '<circle cx="1660" cy="210" r="430" fill="#f3bcc2" opacity="' + (dark ? .04 : .17) + '"/><circle cx="170" cy="900" r="480" fill="#fff" opacity="' + (dark ? .03 : .55) + '"/><path d="M1180 -40C1010 120 1330 260 1190 430S1010 640 1160 780S1240 990 1130 1120" fill="none" stroke="#c08a3e" stroke-width="3" opacity=".28"/><path d="M1240 -40C1070 120 1390 260 1250 430S1070 640 1220 780S1300 990 1190 1120" fill="none" stroke="#eba3ae" stroke-width="3" opacity=".55"/>', ' preserveAspectRatio="xMidYMid slice"'));
  }

  /* ================= Uitzenddag De Wherevogels ================= */
  function heron(x, y, s, col, beak) { // reiger, poten op (0,0), ongeveer 112 hoog, kijkt naar links
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-3 0L-1 -40M9 0L7 -40M-9 0H1M3 0H13" fill="none" stroke="' + beak + '" stroke-width="2.600" stroke-linecap="round"/><path d="M-13 -54C-12 -74 12 -74 32 -50L50 -33C32 -31 14 -33 4 -37C-6 -40 -13 -45 -13 -54Z" fill="' + col + '"/><path d="M-8 -56C-26 -68 2 -84 -7 -98C-9 -102 -13 -104 -17 -103" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round"/><circle cx="-15" cy="-104" r="6" fill="' + col + '"/><path d="M-18 -108.500L-47 -100L-17 -99Z" fill="' + beak + '"/><path d="M-14 -109Q0 -112 12 -101" fill="none" stroke="' + col + '" stroke-width="2.600" stroke-linecap="round"/><path d="M6 -56Q20 -52 34 -38" fill="none" stroke="#000" stroke-width="2" opacity=".25"/></g>';
  }
  function hoops(w, h, n, col, op) { // het shirt: banen die in het midden een halve slag verspringen
    var p = '', b = h / n;
    for (var i = 0; i < n; i++) p += '<rect x="' + (i % 2 ? w / 2 : 0) + '" y="' + n1(i * b) + '" width="' + w / 2 + '" height="' + n1(b) + '" fill="' + col + '" opacity="' + op + '"/>';
    return p;
  }
  function clubWall() { return uri(svg(1920, 1080, hoops(1920, 1080, 8, '#2fc45a', .11) + '<path d="M0 0H1920V1080H0Z" fill="none"/>', ' preserveAspectRatio="none"')); }
  // Studioscherm: hetzelfde sportpark, maar rustig. Alle kleuren van het decor worden tinten van één groen.
  function calm(str) {
    return str.replace(/#([0-9a-f]{3}|[0-9a-f]{6})\b/gi, function (m, h) {
      if (h.length === 3) h = h.replace(/./g, '$&$&');
      var n = parseInt(h, 16), l = (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255, a = [32, 116, 68], b = [132, 201, 155];
      return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * l); }).join(',') + ')';
    });
  }
  function clouds() {
    function c(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M0 60Q-6 26 34 26Q46 -8 92 0Q128 -22 158 12Q206 6 204 44Q222 60 200 60Z"/></g>'; }
    return uri(svg(1920, 640, '<g fill="#fff" opacity=".07">' + c(110, 250, 1.5) + c(560, 110, .9) + c(1330, 190, 1.2) + c(1520, 400, 1.7) + c(300, 500, .9) + '</g>'));
  }
  // Luisterapp: dezelfde rustige, lichte kleuren als het studioscherm
  function clubApp(id, fx) {
    return '.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;overflow:hidden;background:linear-gradient(to bottom,#1f7a44 0%,#2f8c52 100%);pointer-events:none}.look-wall:before{content:"";position:absolute;left:0;top:8px;width:1920px;height:320px;background:' + clouds() + ' 0 0 / 960px 320px repeat-x}' +
      (fx ? '@keyframes wvApp{to{transform:translateX(-960px)}}@media (prefers-reduced-motion:no-preference){.look-wall:before{animation:wvApp 110s linear infinite}}' : '') +
      '.look-scene{height:76px;background-image:' + uri(calm(svg(1920, 220, SCENE.wherevogels(), ' preserveAspectRatio="xMidYMax slice"'))) + ';background-size:auto 76px}.look-scene:after{background:rgb(70,148,101)}.look-top{opacity:.75;z-index:1!important}' +
      '.hero h1{font-size:clamp(2rem,9.4vw,3rem);line-height:1.04;text-transform:none}.hero .when,.hero-desc{color:rgba(255,255,255,.94)}.hero-next{background:rgba(6,40,20,.28)}.hero-eyebrow,.hero-next span{color:#e2f5e8}' +
      // dit is een dag, geen programma: de programmanaam blijft staan, met de uitzenddag erboven
      '.hero-eyebrow:before{content:"Uitzenddag De Wherevogels";display:table;margin-bottom:12px;padding:5px 12px;border:1.5px solid rgba(255,255,255,.45);border-radius:999px;color:#fff;letter-spacing:.02em;text-transform:none;font-size:.82rem}' +
      '.look-orn{left:auto;right:12px;top:-30px;width:68px;height:68px}.now-card .card-head{padding-right:74px}';
  }
  function clubStudio(id, fx) {
    var move = fx ? '@-webkit-keyframes wvCl{from{-webkit-transform:translateX(0)}to{-webkit-transform:translateX(-1920px)}}@keyframes wvCl{from{transform:translateX(0)}to{transform:translateX(-1920px)}}@-webkit-keyframes wvLt{0%,100%{opacity:.45}50%{opacity:1}}@keyframes wvLt{0%,100%{opacity:.45}50%{opacity:1}}' +
      '@-webkit-keyframes wvBl{0%{-webkit-transform:translateX(-60px) rotate(0)}55%,100%{-webkit-transform:translateX(1980px) rotate(4320deg)}}@keyframes wvBl{0%{transform:translateX(-60px) rotate(0)}55%,100%{transform:translateX(1980px) rotate(4320deg)}}' +
      '.wv-cl{-webkit-animation:wvCl 160s linear infinite;animation:wvCl 160s linear infinite}.wv-lt{-webkit-animation:wvLt 9s ease-in-out infinite;animation:wvLt 9s ease-in-out infinite}.wv-bl{-webkit-animation:wvBl 48s linear infinite;animation:wvBl 48s linear infinite}' : '.wv-bl{display:none}';
    function beam(x) { return '<path d="M' + (x - 24) + ' 116L' + (x - 230) + ' 300H' + (x + 230) + 'L' + (x + 24) + ' 116Z" fill="url(#b)"/>'; }
    return move + '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden;background:linear-gradient(to bottom,#1f7a44 0%,#3a9a5c 100%)}.look-wall i{position:absolute;display:block}.blob,.look-scene{display:none}' +
      '.wv-cl{left:0;top:60px;width:3840px;height:640px;background:' + clouds() + ' 0 0 / 1920px 640px repeat-x}' +
      '.wv-lt{left:0;bottom:0;width:1920px;height:300px;background:' + uri(svg(1920, 300, '<defs><linearGradient id="b" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' + beam(330) + beam(1477) + beam(1800))) + '}' +
      '.wv-sc{left:0;bottom:0;width:1920px;height:220px;background:' + uri(calm(svg(1920, 220, SCENE.wherevogels()))) + '}' +
      '.wv-bl{left:0;bottom:6px;width:26px;height:26px;background:' + uri(svg(26, 26, '<circle cx="13" cy="13" r="12.500" fill="#d8efdf"/><path d="M13 7.500L18 11L16 17H10L8 11ZM13 0V5M2 10L6 11M24 10L20 11M6 23L9 19M20 23L17 19" fill="#3d8a59" stroke="#3d8a59" stroke-width="1.500"/>')) + '}' +
      '.look-top i{opacity:.75}' +
      '.head{top:92px;height:70px}.station{color:#fff;font-size:32px;font-weight:700;letter-spacing:0;text-transform:none}.prog{font-size:34px;margin-top:2px;opacity:.8;text-transform:none}.clock{font-size:54px;letter-spacing:0}.clock small{display:none}' +
      '.onair,.onair.on{padding:0;border:0;background:none;box-shadow:none;font-size:25px;font-weight:700;letter-spacing:.08em}.onair .lamp{width:16px;height:16px}.onair.on .lamp{background:#ff4d6d;-webkit-animation:none;animation:none}' +
      '.s-program{margin-top:-60px}.s-program .big{position:relative;padding-top:336px;font-size:150px;line-height:1;letter-spacing:.005em;text-transform:none;white-space:nowrap}.s-program .big:before{content:"";position:absolute;left:50%;top:0;width:300px;height:300px;margin-left:-150px;background:' + uri(ornament(id)) + ' center / contain no-repeat}' +
      '.s-program .when{margin-top:18px;font-size:42px;font-weight:600;color:#e2f5e8}.s-program .where{display:inline-block;margin-top:26px;padding:9px 28px 11px;border:2px solid rgba(255,255,255,.4);border-radius:999px;color:#fff;font-weight:600;font-size:30px}.s-program .chip{display:none}';
  }
  /* ================= De ZaterdagOchtend (DZO) ================= */
  // Hun logo, nagetekend: letters, het turquoise pijltje en de naam eronder (1415 × 345, met naam 1415 × 512)
  var DZO = { p: '#40327d', t: '#12a399', letters: 'M10 6L139 80L106 136L81 121Q67 114 67 127V222Q67 234 80 227L171 175L134 153L168 97L303 175L13 342Q0 349 0 336V13Q0 0 10 6ZM228 99H326V345H228V230L323 175L228 120ZM179 0H480C567 0 597 45 597 115V230C597 300 567 345 480 345H351V271H475Q498 271 498 248V97Q498 74 475 74H228ZM597 0H870L812 74H646ZM902 0H1030L760 345H631ZM848 271H1015V345H791ZM1267 0V74H1168Q1145 74 1145 97V248Q1145 271 1168 271H1169V345C1078 345 1046 300 1046 230V115C1046 45 1078 0 1169 0ZM1292 0C1383 0 1415 45 1415 115V230C1415 300 1383 345 1292 345H1194V271H1294Q1317 271 1317 248V97Q1317 74 1294 74H1292Z', mark: 'M10 6L139 80L106 136L81 121Q67 114 67 127V222Q67 234 80 227L171 175L134 153L168 97L303 175L13 342Q0 349 0 336V13Q0 0 10 6Z', arrow: 'M228 120L323 175L228 230V219L303 175L228 131Z', name: 'M818 476.5L823.9 473.4L828.8 468.3L830.9 461.4L830.9 455.6L830.2 454.3L822.7 455.2L817.4 456.9L810.7 457.2L802.7 460.2L800.2 462.7L798.2 466.7L798.2 469.3L800.6 472.9L803.1 475.4L806.6 476.9ZM903.3 505.8L898.3 508.8L890.4 510.9L877.6 510.9L869.7 508.8L865.1 506.4L860.6 501.9L858.2 497.3L858.3 490.8L860.4 490.1L867.9 491.6L869.4 493.1L872.2 498.3L876.7 500.8L891.3 500.8L895.3 498.8L897.8 496.3L899.8 493.3L901.8 487.3L901.9 480.6L901.3 479.3L898.7 480.2L895.3 482.8L889.4 484.9L877.6 484.9L871.7 482.8L867.5 480L862 474.5L858.2 468.3L856 460.5L856.1 444.6L858.2 436.7L862.6 429.1L866.5 425L872 421.5L878.7 419.2L889.3 419.2L895.9 421.6L902.4 426.5L903.8 421.3L912.4 421.1L913.9 422.6L913.9 482.4L911.8 495.3L909 500.5ZM1074 479.5L1069.3 482.8L1062.3 485.8L1057.4 486.9L1051.6 486.9L1041.1 484.4L1034.5 480L1030.6 475.9L1026.1 466.4L1025 459.5L1025.1 446.6L1026.2 439.7L1028.2 434.7L1031.6 429.1L1035.1 425.6L1042 421.5L1048.7 419.2L1059.5 419L1067.3 421.2L1071.9 423.6L1075.4 427.1L1079.8 433.7L1079.9 438.4L1078.7 440.2L1075.5 441L1070.1 440.4L1066 433.5L1060.3 429.2L1048.7 429.2L1044.1 431.6L1040.2 435.7L1037.2 442.7L1036 449.5L1036.1 456.4L1037.2 462.3L1040.2 469.3L1044.1 473.4L1050.7 476.8L1057.4 476.9L1063.9 474.4L1069.4 466.9L1070.3 462.8L1072 461.5L1073.5 461.1L1079.9 462.6L1081.6 464.5L1079.8 470.3L1077.8 474.3ZM1144.4 483.9L1142.4 484.9L1135.5 485L1133.8 484.7L1133.1 483.4L1133 441.5L1130.8 433.7L1129.5 432L1125.3 429.2L1116.5 429L1114 429.5L1110.1 431.6L1104.2 437.7L1102 449.5L1102 475.5L1102.9 479.6L1102.8 483.3L1101.9 484.4L1100.4 484.9L1092.6 484.9L1091.3 484.2L1091 399.5L1092.1 396.6L1099.5 396L1101.7 396.8L1102 423.5L1102.7 425.7L1114.7 420.2L1119.6 419.1L1124.4 419.1L1133.9 421.6L1137.5 424L1141.4 428.1L1143.8 433.7L1144.1 439.4L1145 443.5L1145 481.5ZM324 477.5L320.6 472.9L318.2 468.3L316 459.5L316.2 445.7L318.2 437.7L322.6 430.1L326.5 426L330.7 423.2L336.7 420.2L341.6 419.1L353.3 419.2L360.3 421.2L363.9 423.6L371.4 431.1L374.8 437.7L376.9 447.6L376.9 453.4L375.9 455.4L373.5 456L329.6 456.1L328.3 456.8L328.2 458.3L330.5 466L333.6 470.9L336.7 473.8L342.7 476.8L351.4 476.9L358.3 473.8L360.4 471.9L364.6 465.1L366.6 464.1L374.4 465.1L375.7 465.8L375.8 468.3L372.4 474.9L365.9 481.4L360 484.5L347.5 486.9L335 484.5L329.7 481.8ZM420.8 484.7L419.1 477.5L420.6 472.1L473.5 407.6L471.5 407L425.7 406.8L424.6 405.9L424.1 404.4L424.6 397.1L427.5 396L486.5 396L488.9 396.6L490 399.5L489.4 406.9L435.3 472.7L435.8 473.7L437.5 474L489.3 474.2L490.4 475.1L490.9 476.6L490.7 484.2L488.5 485ZM581.7 484.8L576.6 480.9L574.1 471.4L573.9 430.6L572.4 429.1L566.8 428.7L566.1 427.4L566 423.5L566.8 421.3L572.3 420.8L573.8 419.3L574.1 407.6L575.6 404.1L584.3 399.3L585.4 400.1L585.9 401.6L586 417.5L586.6 419.9L588.6 420.9L595.3 421.2L596.4 422.1L597 424.5L596.8 427.3L595.9 428.4L587.7 429.2L586.2 430.7L586.1 471.4L586.6 472.9L588.7 474.8L596.2 475.3L597.8 479.7L598 482.5L597.2 484.7L592.4 485.9L586.6 485.9ZM1375.8 469.3L1378.9 459.4L1379 448.5L1377.8 441.7L1375.4 436.1L1371.5 432L1367.3 429.2L1360.7 428.3L1355.1 429.6L1351.5 432L1348.2 435.7L1346.2 439.7L1344.1 449.6L1344.2 457.3L1346.2 465.3L1348.2 469.3L1353.1 474.4L1357.7 476.8L1364.5 477L1367 476.5L1370.9 474.4ZM1389.8 483.3L1388.9 484.4L1387.4 484.9L1380.7 484.8L1379.2 483.3L1378.7 480.8L1377.5 480.1L1370.3 484.8L1362.3 486.8L1350.7 484.8L1344.5 481L1338.2 474.3L1334.2 466.3L1332.1 455.4L1332.1 449.6L1334.2 438.7L1336.2 433.7L1340.2 427.7L1348.1 421.6L1356.6 419.1L1364.4 419.1L1372.3 422.2L1376.1 425.4L1377.7 425.2L1378.1 398.6L1378.6 397.1L1380.6 396.1L1388.2 396.3L1389.9 399.6ZM1005 471.5L997.9 478.4L990.3 482.8L985.3 484.8L973.5 487L967.6 486.9L956.7 484.8L951.7 482.8L942.7 476.8L938.2 472.3L933.8 465.7L929.2 454.3L928 448.5L928 433.5L930.2 422.7L932.2 417.7L941.1 405.6L949.1 399.6L953.7 397.2L962.5 395L981.3 395.2L988 397.5L995.3 401.2L1001 405.5L1006.4 412.1L1010.5 420L1013.9 432.6L1013.8 450.3L1011.8 458.3L1009.5 464ZM230.3 484.2L230.3 396.8L232.5 396L269.4 396.1L272.6 396.9L278.3 397.2L287.3 401.2L290.9 403.6L295 407.5L298.4 412.1L301.5 418L303.8 423.7L305.9 435.6L305.9 445.4L303.8 456.3L301.5 463L295.4 472.9L290.5 478L286.9 480.4L281.3 482.8L273.4 484.9L232.5 485ZM747.4 476.9L752.3 474.8L755.3 472.8L759.8 467.3L761.9 459.4L761.9 446.6L759.4 438.1L754.5 432L750.3 429.2L743.5 428.4L738.7 429.2L735.1 431.6L732.6 434.1L730.2 437.7L728.1 443.6L728.1 461.4L730.6 467.9L733 471.5L736.1 474.4L741.7 476.8ZM329.3 445.2L331.5 446L358.5 446L361.5 446.6L364.2 445.7L364.7 444.7L362.4 437.1L360.4 434.1L355.9 430.6L352.4 429.1L342.5 429L338.7 430.2L333.6 434.1L330.2 439.7L329.1 443.6ZM845.2 484.7L834.8 484.7L832.4 480.1L830.7 479.3L825.3 482.8L814.3 486.8L804.6 486.9L796.7 484.8L790.2 480.3L786.2 473.3L786.1 463.6L788.6 458.1L792.7 453.2L795.7 451.2L800.7 449.2L805.3 448.8L810.6 447.1L818.4 446.9L824.7 445.2L829.3 444.8L831 443.5L831.9 441.4L830.8 435.7L828.5 432L823.3 429.2L817.4 428.1L807.1 429.6L803 432.5L800.2 436.7L799.7 439.2L797.3 440.8L788.8 438.7L788.1 437.4L788.5 435L791.6 429.1L795.5 425L801.7 421.2L811.6 419.1L821.5 419L832 421.5L835.9 423.6L839 426.5L841.8 431.7L842.9 437.6L843 450.5L844 455.5L844 477.5L845.8 482.7ZM1319.7 484.2L1318.4 484.9L1310.6 484.9L1309.1 484.4L1308.2 483.3L1307.9 438.6L1304.5 432L1300 429.5L1297.5 429L1289 429.5L1282.7 433.2L1280.6 436.1L1278 444.5L1277.7 484.2L1276.4 484.9L1269.5 485L1266.6 483.9L1266 481.5L1266 432.5L1266.9 428.4L1267.1 422.6L1267.8 421.3L1275.2 421.3L1275.9 422.6L1276.3 426.2L1277.5 426.9L1286.7 421.2L1294.6 419.1L1300.4 419.1L1309 421.5L1312.9 423.6L1315 425.5L1317.8 429.7L1319.9 435.6ZM1239.4 445.9L1239.9 440.6L1237.4 435.1L1234.5 432L1230.9 429.6L1225.4 428.1L1220.7 428.2L1214.1 430.6L1210.2 433.7L1208.2 436.7L1206.1 441.6L1206.2 445.3L1207.5 446.6L1218.5 446L1222.6 446.9L1226.5 447L1230.5 446.1L1236.5 447ZM995 464.5L997.4 460.9L999.8 455.3L1001.9 446.4L1002 436.5L999.8 425.7L994 415.5L990.5 412L986.3 409.2L982.3 407.2L974.4 405.1L965.7 405.2L959 407.5L951.5 412L946.6 417.1L942.5 425L940.1 436.6L940.2 447.3L942.5 456L944.6 460.9L947 464.5L952.5 470L956.1 472.4L960.7 474.8L968.5 476L979.4 474.9L985.3 472.8L990.5 469ZM509.1 484.4L503.7 480.8L500.6 476.9L498.3 469.3L499.2 462.7L502.6 456.1L505.7 453.2L514.7 449.2L542.3 444.8L543.8 443.3L543.9 437.6L542.4 434.1L538.3 430.2L535.4 429.1L527.6 428.1L520.7 429.2L516.1 431.6L511.2 439.7L505.6 439.9L501.8 438.7L501.1 437.4L503.6 430.1L507.1 425.6L510.7 423.2L514.7 421.2L523.6 419.1L536.4 419.1L544.3 421.2L548.9 423.6L552 426.5L553.5 429L555.9 439.6L556 476.5L557.8 481.7L557.7 484.2L555.5 485L547.7 484.8L546.6 483.9L544.4 478.5L533 484.5L527.4 485.9L520.7 486.7ZM627.7 485.8L618.1 482.4L614.5 480L609.2 474.3L606.5 469L604.1 461.4L604.1 444.6L606.2 436.7L608.2 432.7L610.2 429.7L617.1 423.6L621.7 421.2L629.6 419.1L640.4 419.1L647.3 421.2L652.3 424.2L658.4 430.1L661.8 435.7L663.8 441.7L663.7 455.2L661.5 456L617.6 456.1L616.1 457.6L616.1 461.4L618.2 467.3L622.1 472.4L629 476.5L631.5 477L638.4 476.9L644.3 474.8L648.4 470.9L651.2 465.7L652.7 464.2L662.4 465.1L663.7 465.8L663.8 467.3L661.8 472.3L659.4 475.9L655.5 480L651.3 482.8L647.3 484.8L642.4 485.9ZM1187.7 484.3L1183.4 485.9L1172.7 485.8L1168.5 484L1165.6 480.9L1164.1 477.4L1163.9 472.6L1163 468.5L1163 438.5L1163.9 431.6L1163.4 430.1L1162.3 429.2L1157.6 428.9L1156.3 428.2L1156.1 422.6L1156.8 421.3L1162.3 420.8L1163.4 419.9L1164 417.5L1164.2 405.7L1166.1 403.6L1172.7 399.3L1173.9 400.6L1174.3 420.2L1175.6 420.9L1184.3 421.2L1185.4 422.1L1186 424.5L1185.8 427.3L1184.9 428.4L1175.7 429.2L1174.2 430.7L1174.1 467.4L1175.5 472L1177.1 474.4L1184.4 475.1L1185.7 475.8ZM771.3 484.8L762.8 484.7L761.8 480.7L760.6 479.5L757.3 482.8L751.3 485.8L746.4 486.9L741.6 486.9L732.1 484.4L725.5 480L720.2 473.3L716.2 463.3L715.9 456.6L715.1 453.4L715.9 448.4L716.1 442.6L718.5 435L720.6 431.1L724.2 426.7L728.7 423.2L734 420.5L738.7 419.2L746.4 419.1L753.3 421.2L758.7 424.8L760.8 425.2L762 418.5L761.1 399.6L762.2 396.7L763.6 396.1L770.3 396.2L771.4 397.1L771.9 398.6L772 438.5L773 443.5L773 481.5L772.4 483.9ZM1249.8 473.3L1247 477.5L1241.9 482.4L1237.3 484.8L1229.4 486.9L1217.7 486.8L1210 484.5L1203.1 480.4L1196.2 471.3L1194.2 466.3L1192.1 455.4L1192.1 450.6L1194.2 439.7L1196.6 434.1L1199 430.5L1203.5 426L1207.7 423.2L1211.7 421.2L1221.6 419.1L1225.4 419.1L1231.3 420.2L1238.3 423.2L1242.5 426L1247.4 431.1L1249.8 434.7L1251.8 439.7L1253 446.5L1252.9 453.4L1252.3 454.8L1248.5 456L1206.6 456.1L1205.3 456.8L1205.1 460.4L1206.2 465.3L1210.2 471.3L1214.1 474.4L1219.7 476.8L1228.3 476.8L1234.3 473.8L1237.4 470.9L1240.6 465.1L1242.5 464.1L1245.6 464.9L1250.4 465.1L1251.7 465.8L1251.8 469.3ZM243.2 473.3L245.5 474L270.3 473.8L279.9 470.4L285 466.5L287.8 462.3L291.9 451.4L292.1 445.6L293 441.5L292.1 435.4L291.9 428.6L289.8 421.7L286.4 416.1L282.5 412L278.9 409.6L270.5 407L245.5 407L243.3 407.8L243 461.5L242.1 465.6L242.2 471.3ZM894.9 472.4L899.2 467.7L901.8 462.3L902.9 456.4L902.9 448.6L900.8 439.7L897 433.5L891 429.5L884.5 428.4L879.7 429.2L875.1 431.6L872 434.5L868.2 441.7L867.4 452.5L868.2 461.3L870.2 466.3L872.6 469.9L879.7 474.8L889.4 474.9ZM515.7 475.8L523.5 477.9L530.3 476.8L535.9 474.4L541.8 468.3L543.9 461.4L543.7 453.8L542.7 453.3L538.3 454.8L527.4 456.9L522.7 457.2L515.1 459.6L511.5 464L511 469.5L511.6 471.9ZM616.8 445.7L649.4 445.9L650.9 445.4L651.9 443.5L649.4 437.1L644.9 431.6L639.4 429.1L629.6 429.1L624.1 431.6L620.6 435.1L618.2 438.7L616.2 443.7ZM679.6 484.9L677.6 483.9L677 481.5L677 437.5L677.9 433.4L678.3 421.8L680.5 421L687.2 421.3L687.9 422.6L688.3 426.2L689.3 426.7L694.1 421.6L698.7 419.2L704.4 419.1L709 420.5L712.3 422.2L712.9 423.5L709.7 432.2L708.7 432.7L704.4 431.1L697.7 431.2L693.6 434.1L690.5 440L689 448.5L688.9 483.4L687.4 484.9Z', photo: 'url(/img/dzo-koemarkt.jpg)' };
  function dzo(col, teal, full, size) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1415 ' + (full ? 512 : 345) + '" width="' + (size || 1415) + '" height="' + Math.round((size || 1415) * (full ? 512 : 345) / 1415) + '"><path d="' + DZO.letters + '" fill="' + col + '"/><path d="' + DZO.arrow + '" fill="' + teal + '"/>' + (full ? '<path d="' + DZO.name + '" fill="' + teal + '" fill-rule="evenodd"/>' : '') + '</svg>';
  }
  get('zaterdagochtend').show.svg = dzo('#fff', '#3fd0c5', false, 152); // in plaats van de naam in de tickertape
  function veil(a, b, c, rgb3) { return 'linear-gradient(to bottom,rgba(' + rgb3 + ',' + a + ') 0%,rgba(' + rgb3 + ',' + b + ') 45%,rgba(' + rgb3 + ',' + c + ') 100%),' + DZO.photo; }
  /* ================= Streekomroep WLD ================= */
  // Het logo van wld.nl als vectorvorm (400 × 217)
  var WLD = 'M145.6 0L154.4 0L154.7 0.3L161 0.6L173.8 3.4L185.7 7.8L194.5 12.2L208.6 20.7L219 25.4L225.2 27.6L232.4 29.5L239.7 30.7L246.9 31L247.2 31.3L252.8 31.3L262.5 30.4L276.6 27L285.4 23.5L294.2 19.1L304.9 12.5L310.8 9.4L319.6 5.6L327.1 3.1L335.3 1.3L345.6 0L354.4 0L362.9 0.9L372.6 3.1L382.6 6.6L392.6 11.3L400 15.8L400 43.7L398.9 43.6L391.1 38.9L384.5 35.7L379.8 33.9L368.5 30.4L356.6 28.5L340.3 28.8L329.9 30.7L316.8 35.1L305.8 40.4L297.3 45.8L288.6 50.5L281.3 53.6L274.1 56.1L268.2 57.7L259.1 59.2L244.4 59.6L231.8 57.7L220.2 54.2L207.1 48.3L193.6 40.1L186.1 36.4L174.5 32L167.2 30.1L159.7 28.8L143.4 28.5L131.5 30.4L119.3 34.2L107.7 39.5L94.2 47.6L86.7 51.4L73.2 56.4L65.4 58.3L56 59.6L44.4 59.6L35 58.3L24 55.5L16.5 52.7L6.1 47.6L0 43.7L0.2 15.7L6.4 19.4L13.9 23.2L20.8 26L28.7 28.5L42.5 31L46.9 31L47.2 31.3L57.8 31L71.6 28.5L84.2 24.1L93.3 19.7L106.7 11.6L120.5 5.3L133.7 1.6ZM0.5 92.8L31.7 92.9L50.6 178.1L51.1 177.9L51.7 175.7L73.7 92.9L107.7 92.8L108.8 95.5L109.4 98.9L130.9 178.4L131.3 177.6L150.2 92.9L181.3 92.8L181.5 93.6L180.6 97L179.3 100.5L178.1 106.1L175.2 115.2L174 120.8L172.7 124.3L147.3 216.8L116 216.8L91.5 125.9L90.8 124.5L65.8 216.8L34.6 216.9L1.9 99.5L0.3 93.6ZM196.1 92.8L226.6 92.9L226.6 192.6L272.3 192.8L272.3 216.9L195.9 216.8ZM287.9 92.8L332.8 92.8L346.6 94.7L357.5 97.8L368.2 102.5L377 108.2L385.6 116.1L389.3 120.8L393.1 126.8L396.9 135.3L398.4 140.6L399.7 147.5L400 158.8L398.4 169.1L395 179.2L389.3 188.9L385.6 193.6L380.4 198.7L371.9 205L364.4 209.1L353.8 213.2L343.4 215.7L332.8 216.9L287.8 216.8ZM318.7 116.9L318.5 192.6L334.6 192.5L344.7 190.3L352.2 186.8L357.8 182.8L363 177L366.5 170.7L368.3 164.7L369.3 158.2L369 148.4L367.1 140.6L364.6 135.3L360.8 129.9L356 125.4L352.2 122.9L347.8 120.7L342.5 118.8L334.6 117.2Z';
  function logo(col, extra) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 217" width="400" height="217"' + (extra || '') + '><path d="' + WLD + '" fill="' + col + '" fill-rule="evenodd"/></svg>'; }
  function swell(y, amp, len, to) { // golflijn van links naar rechts
    var p = 'M0 ' + y + 'q' + len / 4 + ' ' + -amp * 2 + ' ' + len / 2 + ' 0';
    for (var x = len / 2; x < to; x += len / 2) p += 't' + len / 2 + ' 0';
    return p;
  }
  function wldWall() { // brede golven over de hele achtergrond
    return uri(svg(1920, 1080, '<path d="M0 560C340 380 620 420 960 560S1580 720 1920 520V1080H0Z" fill="#4897e7" opacity=".09"/><path d="M0 720C300 860 640 840 980 700S1620 560 1920 720V1080H0Z" fill="#9fd3f0" opacity=".07"/><path d="M0 250C360 90 640 130 960 250S1600 390 1920 210" fill="none" stroke="#9fd3f0" stroke-width="3" opacity=".2"/><path d="M0 290C360 130 640 170 960 290S1600 430 1920 250" fill="none" stroke="#4897e7" stroke-width="3" opacity=".3"/>', ' preserveAspectRatio="xMidYMid slice"'));
  }

  // Sporters: voeten op (0,0), ongeveer 52 hoog, kijken naar rechts
  var SKIN = ['#f3c9a5', '#c98f62', '#8a5a3a'];
  function athlete(kind, x, y, s, dir, shirt, skin) {
    var L = 'fill="none" stroke-linecap="round" stroke-linejoin="round" ', o, C = '#ffffff', D = '#05191f';
    function line(d, c, w) { return '<path d="' + d + '" ' + L + 'stroke="' + c + '" stroke-width="' + w + '"/>'; }
    function head(hx, hy) { return '<circle cx="' + hx + '" cy="' + hy + '" r="5.8" fill="' + skin + '"/><path d="M' + (hx - 6.5) + ' ' + (hy + 2) + 'Q' + (hx - 8) + ' ' + (hy - 8) + ' ' + hx + ' ' + (hy - 7.5) + 'Q' + (hx + 6) + ' ' + (hy - 7) + ' ' + (hx + 5) + ' ' + (hy - 2.5) + 'H' + (hx - 2) + 'V' + (hy + 3) + 'Z" fill="#2a1a12"/>'; }
    if (kind === 'loper') o = line('M-1 -22L-9 -12L-19 -14M1 -22L11 -17L9 -4', skin, 4.4) + line('M-15 -13L-20 -14.500M10 -11L9 -3', C, 4.4) + line('M-20 -15L-21 -11M8 -1.500H14', D, 3.4) + line('M-1 -23L-5 -17M1 -23L7 -19', C, 6.5) + line('M0 -24L4 -36', shirt, 9) + line('M3 -35L-6 -30L-10 -36M5 -35L11 -28L17 -32', skin, 3.6) + head(7, -45);
    else if (kind === 'voetballer') o = line('M-2 -22L-5 -11L-7 -1M1 -22L11 -16L20 -9', skin, 4.4) + line('M-5.5 -9L-7 -2M14 -14L19 -10', C, 4.6) + line('M-8 -1H-2M20 -9L24 -12', D, 3.6) + line('M-2 -23L-3 -17M1 -23L7 -19', C, 6.8) + line('M-1 -24L-3 -36', shirt, 9.5) + line('M-4 -35L-14 -29M-2 -35L8 -31L13 -36', shirt, 3.8) + head(-2, -46) + '<g transform="translate(34 -13)">' + ball(6.5) + '</g>';
    else if (kind === 'keeper') o = line('M-4 -20L-12 -11L-13 -1M4 -20L12 -11L13 -1', skin, 4.4) + line('M-12.5 -9L-13 -2M12.5 -9L13 -2', C, 4.6) + line('M-14 0H-9M14 0H9', D, 3.4) + line('M-4 -21L-7 -16M4 -21L7 -16', D, 6.8) + line('M0 -23V-35', shirt, 10) + line('M-3 -34L-15 -40M3 -34L15 -40', shirt, 3.8) + '<circle cx="-17" cy="-42" r="3.4" fill="' + C + '"/><circle cx="17" cy="-42" r="3.4" fill="' + C + '"/>' + head(0, -45);
    else o = '<g fill="none" stroke="#eaf6f7" stroke-width="2"><circle cx="-16" cy="-10" r="10"/><circle cx="17" cy="-10" r="10"/></g>' + line('M-16 -10L-7 -24H11L0 -10ZM-7 -24L0 -10M11 -26L17 -10M9 -27H15Q18 -24 14 -22M-10 -26H-4', SPORT[0], 2.4) + line('M-6 -28L4 -20L1 -8', skin, 4.2) + line('M-6 -28L1 -23', D, 6) + line('M-5 -30L7 -39', shirt, 8.5) + line('M7 -38L9 -30L14 -27', skin, 3.4) + '<circle cx="13" cy="-44" r="5.4" fill="' + skin + '"/><path d="M6.5 -45Q8 -52 14 -51Q19 -50 19 -46L22 -45L18.5 -44Z" fill="' + C + '"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s * dir + ' ' + s + ')">' + o + '</g>';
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
  function egg(col, deco, i) { // versierd paasei, midden op (0,0)
    var d = [
      '<path d="M-11.5 1L-7.6 -4L-3.8 1L0 -4L3.8 1L7.6 -4L11.5 1V6L7.6 1L3.8 6L0 1L-3.8 6L-7.6 1L-11.5 6Z" fill="' + deco + '"/>',
      '<g fill="' + deco + '"><circle cx="0" cy="-9" r="2.2"/><circle cx="-6" cy="-2" r="2.2"/><circle cx="6" cy="-2" r="2.2"/><circle cx="0" cy="5" r="2.2"/><circle cx="-6" cy="10" r="1.8"/><circle cx="6" cy="10" r="1.8"/></g>',
      '<path d="M-10 -4Q0 -1 10 -4L11.6 0Q0 4 -11.6 0ZM-11.8 5Q0 9 11.8 5L10.6 9.500Q0 13 -10.6 9.5Z" fill="' + deco + '"/>'][i % 3];
    return '<path d="M0 -16C7 -16 12 -5 12 3C12 11 7 16 0 16C-7 16 -12 11 -12 3C-12 -5 -7 -16 0 -16Z" fill="' + col + '"/>' + d + '<ellipse cx="-5" cy="-7" rx="2" ry="4" transform="rotate(20 -5 -7)" fill="#fff" opacity=".55"/>';
  }
  var MIJTER = '<path d="M50 3C75 20 85 48 80 86Q50 95 20 86C15 48 25 20 50 3Z" fill="#c4162f"/><path d="M50 3C75 20 85 48 80 86Q72 89 62 90C68 56 64 26 50 3Z" fill="#940f22"/><path d="M50 3C75 20 85 48 80 86Q50 95 20 86C15 48 25 20 50 3Z" fill="none" stroke="#f2b632" stroke-width="5" stroke-linejoin="round"/><path d="M19 74Q50 84 81 74L80 87Q50 96 20 87Z" fill="#f2b632"/><path d="M45 26H55V38H66V48H55V68H45V48H34V38H45Z" fill="#ffd970"/>';
  function gift(w, col, rib) { // pakje, midden op (0,0)
    var h = w / 2, b = w * .1;
    return '<rect x="' + -h + '" y="' + n1(-h * .8) + '" width="' + w + '" height="' + n1(w * .9) + '" rx="2" fill="' + col + '"/><path d="M' + n1(-b) + ' ' + n1(-h * .8) + 'H' + n1(b) + 'V' + h + 'H' + n1(-b) + 'ZM' + -h + ' ' + n1(-b) + 'H' + h + 'V' + n1(b) + 'H' + -h + 'Z" fill="' + rib + '"/><path d="M0 ' + n1(-h * .8) + 'Q' + n1(-h * .9) + ' ' + n1(-h * 1.7) + ' ' + n1(-h * .7) + ' ' + n1(-h * .85) + 'ZM0 ' + n1(-h * .8) + 'Q' + n1(h * .9) + ' ' + n1(-h * 1.7) + ' ' + n1(h * .7) + ' ' + n1(-h * .85) + 'Z" fill="' + rib + '"/>';
  }
  function ball(r) { // voetbal, midden op (0,0)
    var c = '', l = '', p = '', i, a;
    function pt(an, d) { return n1(Math.cos(an) * d) + ' ' + n1(Math.sin(an) * d); }
    for (i = 0; i < 5; i++) { a = Math.PI * 2 * i / 5 - Math.PI / 2; c += (i ? 'L' : 'M') + pt(a, r * .36); l += 'M' + pt(a, r * .36) + 'L' + pt(a, r * .72) + 'M' + pt(a - .3, r * .8) + 'L' + pt(a - Math.PI / 5, r * .62) + 'L' + pt(a - Math.PI * 2 / 5 + .3, r * .8); p += 'M' + pt(a, r * .7) + 'L' + pt(a - .3, r * .8) + 'L' + pt(a - .3, r * .97) + 'A' + r + ' ' + r + ' 0 0 1 ' + pt(a + .3, r * .97) + 'L' + pt(a + .3, r * .8) + 'Z'; }
    return '<circle r="' + r + '" fill="#fff"/><path d="' + c + 'Z' + p + '" fill="#1d2420"/><path d="' + l + '" fill="none" stroke="#1d2420" stroke-width="' + n1(r * .06) + '"/><circle r="' + r + '" fill="none" stroke="#1d2420" stroke-width="' + n1(r * .05) + '" opacity=".5"/>';
  }
  // Eén onderdeel van de slinger, hangend aan het punt (0,0). i = volgnummer.
  var HANG = {
    voetbal: function (i) {
      if (i % 4 === 1) return '<path d="M0 0V5" stroke="#fff" stroke-width="1.4"/><g transform="translate(0 16)">' + ball(10.5) + '</g>';
      return '<path d="M-13 -1L13 -1L0 27Z" fill="' + ['#ff7a1a', '', '#ffffff', '#ffa14a'][i % 4] + '"/><path d="M-13 -1L13 -1L11.5 2.5L-11.5 2.5Z" fill="#000" opacity=".13"/>';
    },
    sinterklaas: function (i) {
      if (i % 4 === 0) return '<path d="M0 0V5" stroke="#f2b632" stroke-width="1.4"/><g transform="translate(0 16)">' + gift(20, '#6a3fa0', '#f2b632') + '</g>';
      if (i % 4 === 2) return '<path d="M0 0V4" stroke="#f2b632" stroke-width="1.4"/><g transform="translate(0 16) scale(.27) translate(-50 -48)">' + MIJTER + '</g>';
      return '<path d="M0 0V7" stroke="#f2b632" stroke-width="1.4"/><circle cx="0" cy="15" r="13" fill="#ffd77a" opacity=".16"/><circle cx="0" cy="15" r="8" fill="#b06a2c"/><circle cx="-2.5" cy="12.5" r="2.6" fill="#d89350"/><path d="M1 17l3 -1M-3 19l2 1M3 12l1 1" stroke="#7a4318" stroke-width="1.2" stroke-linecap="round"/>';
    },
    pasen: function (i) {
      var c = [['#ffd84a', '#e8862c'], ['#ff9cc0', '#ffffff'], ['#8fd6f2', '#ffffff'], ['#a8dc7a', '#ffd84a']][i % 4];
      return '<path d="M0 0V4" stroke="#fff" stroke-width="1.4"/><path d="M0 4Q-9 -1 -8 6Q-5 8 0 4Q9 -1 8 6Q5 8 0 4Z" fill="#fff"/><g transform="translate(0 20) scale(.82)">' + egg(c[0], c[1], i) + '</g>';
    },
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
  var WIRE = { voetbal: '#ffffff', sinterklaas: '#f2b632', pasen: '#e6ddfb', kerst: '#20352b', oudennieuw: '#e0ac34', winter: '#e9f8ff', lente: '#5f9e3c', koningsdag: '#fff4e6', zomer: '#eafcff', herfst: '#5b3a1c' };
  // Herhaalbare tegel. phase: 0/1 = om en om (voor twinkelen), null = alles in één.
  function garland(id, o) {
    if (id === 'wherevogels') { // groen-witte vlaggetjes
      var vw = o.tile || o.w, vn = 2 * Math.max(1, Math.round(vw / (o.h * 1.1))), vg = vw / vn, vp = '', vq = '', vt = n1(o.h * .05), vb = n1(o.h * .36);
      for (var vi = 0; vi < vn; vi++) { var vd = 'M' + n1(vg * (vi + .1)) + ' ' + vt + 'H' + n1(vg * (vi + .9)) + 'L' + n1(vg * (vi + .5)) + ' ' + vb + 'Z'; if (vi % 2) vq += vd; else vp += vd; }
      return uri(svg(vw, o.h, '<path d="M0 0H' + vw + 'V' + vt + 'H0Z" fill="#fff"/><path d="' + vp + '" fill="#2fc45a"/><path d="' + vq + '" fill="#fff"/>'));
    }
    if (id === 'zaterdagochtend') return 'none'; // geen slinger: strak en open
    if (id === 'purmission') { // geen slinger maar een neonbuis met een onderbreking
      var L = o.tile || o.w * 4, ny = n1(o.h * .3), nw = n1(4.5 * o.scale);
      return uri(svg(L, o.h, neon('M' + n1(L * .02) + ' ' + ny + 'H' + n1(L * .8), NEON, nw) + neon('M' + n1(L * .86) + ' ' + ny + 'H' + n1(L * .94), '#b56bff', nw)));
    }
    if (id === 'koffielokaal') { // geluidsgolf die vanaf de bovenrand hangt
      var bw = o.tile || o.w, nb = Math.round(bw / (o.h * .3)), gp = bw / nb, pg = '', pr = '';
      for (var z = 0; z < nb; z++) { var bh = n1(o.h * (.05 + .3 * Math.pow(Math.sin(Math.PI * (z + .5) / nb), 2) * (z % 2 ? .62 : 1))), bp = 'M' + n1(gp * (z + .5)) + ' 0V' + bh; if (z % 4 === 2) pr += bp; else pg += bp; }
      return uri(svg(bw, o.h, '<g fill="none" stroke-width="' + n1(gp * .3) + '" stroke-linecap="round"><path d="' + pg + '" stroke="' + CAFE.gold + '"/><path d="' + pr + '" stroke="' + CAFE.rose + '"/></g>'));
    }
    if (id === 'wld') { // golvende rand langs de bovenkant
      var gw = o.tile || o.w, gy = n1(o.h * .14), ga = n1(o.h * .11);
      return uri(svg(gw, o.h, '<path d="M0 0V' + gy + 'Q' + gw / 4 + ' ' + n1(gy - ga * 1.6) + ' ' + gw / 2 + ' ' + gy + 'T' + gw + ' ' + gy + 'V0Z" fill="#4897e7"/><path d="M0 ' + n1(gy + ga) + 'Q' + gw / 4 + ' ' + n1(gy - ga * .6) + ' ' + gw / 2 + ' ' + n1(gy + ga) + 'T' + gw + ' ' + n1(gy + ga) + '" fill="none" stroke="#d5ebf4" stroke-width="' + n1(o.h * .03) + '"/>'));
    }
    if (id === 'purmerendsport') { // strakke lijn met schuine onderbrekingen
      var sh = n1(o.h * .1), sw = o.tile || o.w, a = n1(sw * .7), k = sh * .5;
      return uri(svg(sw, o.h, '<path d="M0 0H' + n1(a + k) + 'L' + a + ' ' + sh + 'H0Z" fill="' + SPORT[0] + '"/><path d="M' + n1(a + k * 2.4) + ' 0h' + n1(sw * .1) + 'l-' + n1(k) + ' ' + sh + 'h-' + n1(sw * .1) + 'z" fill="' + SPORT[1] + '"/><path d="M' + n1(a + sw * .1 + k * 3.8) + ' 0h' + n1(sw * .04) + 'l-' + n1(k) + ' ' + sh + 'h-' + n1(sw * .04) + 'z" fill="' + SPORT[2] + '"/><path d="M' + n1(a + sw * .14 + k * 5.2) + ' 0H' + sw + 'V' + sh + 'H' + n1(a + sw * .14 + k * 4.2) + 'Z" fill="' + SPORT[0] + '"/>'));
    }
    var body = '', w = o.w, n = o.n, top = o.top || 0;
    if (o.phase !== 1) body += '<path d="M0 ' + top + 'Q' + (w / 2) + ' ' + (top + o.sag * 2) + ' ' + w + ' ' + top + '" fill="none" stroke="' + WIRE[id] + '" stroke-width="' + n1(2 * o.scale) + '"/>';
    for (var i = 0; i < n; i++) {
      if (o.phase !== null && o.phase !== undefined && i % 2 !== o.phase) continue;
      var t = (i + .5) / n, y = top + 4 * o.sag * t * (1 - t), ang = Math.atan2(4 * o.sag * (1 - 2 * t), w) * 180 / Math.PI;
      body += '<g transform="translate(' + n1(w * t) + ' ' + n1(y) + ') rotate(' + n1(id === 'koningsdag' || (id === 'voetbal' && i % 4 !== 1) ? ang : 0) + ') scale(' + o.scale + ')">' + HANG[id](i) + '</g>';
    }
    return uri(svg(w, o.h, body));
  }
  function snowCap(w, h) { // laagje sneeuw op de rand van een balk
    var k = w / 240;
    return uri(svg(w, h, '<g transform="scale(' + k + ' ' + (h / 24) + ')"><path d="M0 15C14 5 30 4 46 9C62 2 84 3 98 9C112 4 128 5 140 10C156 2 180 2 194 8C212 4 228 7 240 15L240 19C232 24 226 18 218 19C208 25 198 23 190 18C176 21 170 25 160 19C146 18 138 24 126 19C112 18 104 25 92 19C78 19 70 24 58 19C44 18 36 25 24 19C14 18 8 23 0 19Z" fill="#fff"/><path d="M0 17C20 14 40 16 60 15S110 17 130 15S200 17 240 17L240 19C232 24 226 18 218 19C208 25 198 23 190 18C176 21 170 25 160 19C146 18 138 24 126 19C112 18 104 25 92 19C78 19 70 24 58 19C44 18 36 25 24 19C14 18 8 23 0 19Z" fill="#cfe4ee"/></g>'));
  }

  /* ================= Losse versiering (100 × 100) ================= */
  var ORN = {
    voetbal: '<g transform="translate(50 54) rotate(12)">' + ball(37) + '</g><g transform="translate(50 20) rotate(-6) scale(.52) translate(-50 -52)"><path d="M12 76L6 34L30 52L50 18L70 52L94 34L88 76Z" fill="#ff7a1a"/><path d="M50 18L70 52L94 34L88 76H50Z" fill="#d95a00" opacity=".6"/><circle cx="6" cy="32" r="6" fill="#fff"/><circle cx="50" cy="15" r="7" fill="#fff"/><circle cx="94" cy="32" r="6" fill="#fff"/></g>',
    sinterklaas: '<g transform="rotate(-10 50 50)">' + MIJTER + '</g>',
    pasen: '<circle cx="50" cy="40" r="27" fill="#ffd84a"/><path d="M44 14Q42 4 48 8Q50 0 54 8Q60 4 56 14Z" fill="#ffd84a"/><path d="M25 44Q12 40 15 54Q22 58 29 52ZM75 44Q88 40 85 54Q78 58 71 52Z" fill="#f7c22e"/><circle cx="40" cy="38" r="4" fill="#2a1f10"/><circle cx="60" cy="38" r="4" fill="#2a1f10"/><circle cx="41.5" cy="36.5" r="1.3" fill="#fff"/><circle cx="61.5" cy="36.5" r="1.3" fill="#fff"/><path d="M43 46H57L50 55Z" fill="#ff8a2a"/><circle cx="32" cy="46" r="4" fill="#ff9c8a" opacity=".6"/><circle cx="68" cy="46" r="4" fill="#ff9c8a" opacity=".6"/><path d="M19 60L28 52L36 62L44 52L52 62L60 52L68 62L75 52L81 60C82 84 68 97 50 97C32 97 18 84 19 60Z" fill="#fff"/><path d="M20 72Q50 84 80 72L79 79Q50 91 21 79Z" fill="#ff9cc0"/><circle cx="34" cy="68" r="3" fill="#8fd6f2"/><circle cx="50" cy="72" r="3" fill="#a8dc7a"/><circle cx="66" cy="68" r="3" fill="#8fd6f2"/>',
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
  ORN.purmerendsport = '<path d="M14 26H60L56 36H10ZM2 45H50L46 55H-2ZM8 64H56L52 74H4Z" fill="' + SPORT[0] + '"/><path d="M-2 26H9L5 36H-6ZM-18 45H-3L-7 55H-22ZM-6 64H3L-1 74H-10Z" fill="' + SPORT[1] + '"/><g transform="translate(62 50) rotate(14)">' + ball(35) + '</g>';
  ORN.koffielokaal = '<circle cx="50" cy="50" r="48" fill="#fdf1e2"/><circle cx="50" cy="50" r="48" fill="none" stroke="#eba3ae" stroke-width="4"/><g transform="translate(13 20) scale(.187)">' + cup(CAFE.esp, CAFE.gold) + '</g>';
  ORN.zaterdagochtend = '<rect x="3" y="3" width="94" height="94" rx="12" fill="' + DZO.p + '"/><g transform="translate(20 16) scale(.2)"><path d="' + DZO.mark + '" fill="#fff"/><path d="' + DZO.arrow + '" fill="#3fd0c5"/></g>';
  // Het echte clublogo, omgezet naar vectorvorm (uitvoering van het shirt 2025/2026).
  ORN.wherevogels = '<g transform="scale(.25)"><circle cx="200" cy="200" r="200" fill="#fff"/><circle cx="200.500" cy="200.500" r="187" fill="none" stroke="#2db357" stroke-width="9.500"/><path d="M63 269C105 288 155 291.500 200.500 291.500S296 288 338 269V361C300 372 250 375.500 200.500 375.500S101 372 63 361Z" fill="#2db357"/><path d="M180.4 193.2L187 204.2L186.1 205.8L184.2 206.1L182.5 205.4L181.4 203.9L178.2 196.9L174.5 187.2L172.4 184.6L170.9 177.7L166 171.4L160.5 162.4L158.8 156.8L158.1 152.1L157 142.9L157 140.4L158.2 135.9L160.1 132.1L163.7 127.1L166.2 124.7L169.2 123.2L172.7 122.6L177.8 122.4L186.5 123.1L189.7 121.8L194.8 118.6L197.4 115.9L198.2 114.1L197.4 110.6L196.4 108.7L194.3 107.3L191.6 107.9L190 109L187.2 113L185.5 114.6L181.5 116.3L178.6 116.4L176.9 116L174.8 114.9L172.3 113.1L171 113L169.3 113.6L160.6 119.9L144.9 129.5L134.7 135.1L132.7 135.6L132.4 135.2L132.4 134.3L136.5 127.8L145.2 117L163.3 97.9L166.3 81.7L168.7 75.5L170.6 72.6L172.5 70.6L174.7 69.1L177.9 67.8L183.3 67.5L186.1 68L188.9 65.2L192.4 63.8L194.2 63.8L194.8 64.5L192.6 68L192.6 68.5L193.2 68.9L205.9 66.3L211 66.1L213.8 66.5L218.3 68L219.6 69.2L219.7 69.9L214.2 69.3L211 69.5L207.8 70.5L207.5 71.3L208.5 72L214.8 73.5L217.5 74.8L220.6 77L221.2 78.2L220.1 78.2L213.8 76.5L209.1 75.8L203.7 76.1L199.2 77.6L196.4 77.9L195.3 79L195.7 80.3L202.7 86.9L209 95.9L212.4 103.7L214.7 112.8L214.6 117.6L213.8 120.5L212.3 123.5L209.4 127.8L206.1 131.2L199.7 136.5L199.3 137.2L199.3 138.5L200.1 139.6L202.5 140.4L205 140.2L207.4 138.9L210.5 137.9L216.7 137.6L219.1 138L223.9 140.8L227.1 144L230 147.7L231 149.1L231.2 150.1L230.2 155.2L233.8 163.9L236.8 173.7L238.2 182.2L239 191L240.4 197.9L241.4 200.6L242.8 202.8L244.5 202.9L247.3 199.9L247.8 200.7L247.4 202.5L245.6 205.2L244.5 205.9L243.2 206.1L241.4 205.3L239 202L237.1 194.4L233.5 171.6L232.4 166.9L229.6 159.8L226.2 153.8L225 149.5L224.5 145.3L223.8 143.8L221.6 142.4L219.1 141.7L216.7 141.3L210.5 141.6L208.8 142.1L204.9 144.6L200.3 145.2L198.6 144.9L191.5 141.6L187.3 139L186.3 137.9L186.9 137.3L192.9 136.2L199.6 132.3L202.8 129.9L207.9 124.8L210.1 121.7L211.6 118.3L212.1 115.1L211.7 110.4L210.6 105.3L207.1 97.5L200.9 88.5L194.4 82.1L191.5 81.1L188 81.1L184.8 82.1L181.5 84L179.7 86L178.9 87.8L179.2 89.2L180.8 91.6L180.9 93.6L180.5 94.8L179.4 90.9L176.3 88.6L175.6 86.8L176.4 84.3L177.5 82L186.3 70.8L186.5 69.7L185.8 69L181.6 69.5L177.3 71.3L173.9 73.6L171.3 76.3L168.8 80.5L166.9 85.8L165.8 90.2L165.3 96.5L164.8 97.8L148.9 115.4L138.6 128.1L137.5 129.9L137.8 130.4L139.1 130L166.3 112.4L170.1 110.6L176 109.5L176.7 109.9L177.1 110.8L175.2 111.9L175.6 112.9L177.9 113.5L181.2 113.3L182.9 112.8L184.3 112L186.6 109.7L188.6 105.7L190.1 103.8L193 102.2L195 102.2L197.6 103.4L201.8 107.1L202.9 109.3L203.3 112.3L200.7 117.3L197 120.8L194.6 122.5L190.4 124.4L185.8 125.7L171.3 126L168.4 126.9L164.4 130.1L162.1 133.4L160 138.1L159.9 142.4L160.4 145.2L162 149.8L166 156.3L169.1 162.6L169.9 165.8L170 170.1L171.1 172.3L176.2 178.3L179.8 183.8L180 185.5L178.8 187L178.5 188.2L179 190.2ZM191 175.8L191.8 177.8L196.3 178.7L199.7 179.9L201.6 181.1L201.3 181.9L197.7 184.2L198.2 188.1L199.6 189.9L200.4 192.1L205 196.4L206.5 196.7L208.7 196.3L208.9 195.2L208 192.7L208.5 191.3L209.2 191.2L215.5 197.2L217 199.7L218 202.7L218.6 203.2L219.4 203.2L220.5 202.4L221.3 201.3L222.1 198.7L221.9 197.4L220.8 195.7L220.5 193.7L219.3 191L219.4 190.1L220 189.7L222.3 191.9L225 192.7L226.7 193.9L228.3 194L230.5 193.3L231.3 193.5L231.9 194.3L232.1 196.7L231.4 197.5L230.1 197.7L227.5 196.4L224.6 195.7L223.8 195.9L223.4 197L225.2 199.9L226 204.8L225.6 205.6L224.5 206.3L221.7 206.6L217.5 205.5L212.5 201.1L210.8 201.1L208.9 201.8L206.4 201.9L204 201.2L201.5 198.3L196.5 190.2L195.7 190.6L195.6 191.6L195.6 194.5L196.3 197.1L202 202.6L203.4 205.3L202.6 206L201.4 205.7L199.8 203L193.8 197.8L192.7 193.2L192.7 182.8L189.6 179.5L188.6 177.5L187.4 176.1L186.7 173.3L186.7 171.2L188.1 168.1L187.8 158.1L188.3 154.5L190 152.4L194 151.1L196.1 151.1L198.8 152.1L200.6 153.5L203.5 154.7L195.5 154.9L193.7 156.1L192.1 157.8L191.4 159.8L191.3 164.9L189.9 169.5L190 170.8L191.3 173.2ZM158.3 114.3L149.1 120.9L148.2 120.9L148.8 119.9L156.9 112.9L168.9 103.8L173.8 101.1L176.6 100.2L178.3 100.1L181.1 100.9L181.1 101.6L179.7 102.5L174.1 104.1L168.3 107.3ZM161.9 203L161.7 205.6L160.8 206.2L159.9 205.8L158.8 202.6L158.8 200.9L159.3 199.9L160.1 199.8L160.8 200.5ZM176.3 92L178 92.4L178.3 93L177.9 94L177.2 94.2L176 93.4L175.7 92.5ZM141.4 188.9L142.2 187.8L143.5 187.4L147.5 188.7L147.8 189.4L147.6 190.1L144.8 191.5L144.3 192.4L145.9 195.5L146.5 200L148.9 201.9L156.8 205.1L156.9 206.1L154.7 206.5L150.5 205.5L147.2 203.7L143.9 200.9L140.3 195.5L139.4 191.3L138.7 189.8L136.5 187.7L133.3 186.3L132.5 185.4L132.9 184.5L133.6 184.4L138.3 187.2L140.2 189.3L140.9 189.4ZM176.5 97.2L175.6 96.7L174.9 95.6L176.6 96.3L178.9 96.2L178.7 96.7L177.5 97.3ZM163.7 104.7L161.1 106.5L160.3 106.3L162.4 103.7L164.7 101.8L165.4 101.9L165.4 102.3ZM172.7 92.2L174.3 92.5L174.7 93.2L174.4 93.9L173.3 94.3L171.8 94L171.9 92.9ZM207.9 260.2L209.1 260.4L210.6 258.2L211.5 262L208.7 278L208.4 278.6L207.5 276.9L204.4 261.3L202.1 252.7L202.8 251.7L204.2 252.7L206.5 258ZM251.2 255.6L248.9 259L245.4 262.2L245.1 263.5L246.4 264L250 263.5L254.3 264.6L259 266.6L261.9 268.4L264.1 270.5L265.5 273L266 275.1L265.6 277L264.6 277.3L263.6 276.9L258.6 271.8L256.1 270.4L252.1 269.4L248.3 269.6L243.9 270.9L239.5 273.3L235.5 278.3L230.5 287.4L230 287.1L229 284.9L225.7 286L226.2 284.1L229.3 279.3L236.4 270.3L235.5 269.7L231.4 271.2L227.2 274.5L222.8 279.1L224.5 274.5L229.4 267.3L239.4 259.7L242.3 256.6L243.8 253.9L244.1 252.3L244.8 251.6L251.2 251.2L252.4 251.4L252.9 252L252.9 252.8ZM162.8 264.2L155.1 264.2L152.2 265.5L150.4 268.2L149.4 273.1L146.9 279L144.3 282.3L143.1 282.6L142.9 280.6L144.1 272.8L144.1 266.8L143.2 262.8L143.9 261L145.3 259.4L147.6 257.9L151.9 255.8L156.2 255.2L164.1 255.2L164.5 254.5L164.5 251.8L167.1 251.4L168.5 251.8L170.2 255.2L171.6 256.7L177.9 257.8L183 259.6L183.3 258.7L182.4 256.8L179 252.3L179.3 251.5L180.2 251.3L182.3 252L185.7 257L188.4 263.7L188.7 265.4L188.1 266.1L186.8 266.1L185.6 265.6L181.8 262.9L176.8 260.5L169.6 258.8L164.5 258.6L154.3 259L151.6 259.6L148.6 261.9L147.9 263.4L147.5 266.2L148.2 267.2L149 266.8L150.8 263.3L152.3 262.2L154.4 261.6L159.8 261.4L166.2 262.4L171.6 264.5L179.6 266.7L184.4 269.1L188.4 272.6L192 277.7L193.7 281.4L194 283.6L193.2 283.4L189.4 278.9L185.4 275.4L182.3 273.1L177.6 271.2L176.7 272.3L176.9 275.5L178.3 282.4L179.9 287.3L179.6 287.6L178.8 287.5L176.9 285.4L174.7 285.2L174 283.7L170.9 273L168.5 267.7L166.2 265.3ZM197.1 266L189.5 253L189.4 252.1L189.9 251.4L191.1 251.3L192.8 251.7L194.9 254L195.9 254.6L196.8 253.8L196.7 252.5L197.1 251.9L198.1 252L199 253.3L202.2 263.2L203.7 269.4L204.1 274.1L203.5 274.7L202.4 273.8ZM214.2 285.3L213.5 278.3L213.6 270.1L212.7 264.6L213.3 264.5L215.1 268.1L215.7 268.4L217.1 266.5L217.9 263.3L217.1 260.8L214.7 259.7L213.8 258.4L213.8 252.7L214.9 251.5L217 251.7L217.5 256L218.4 257.1L219.1 256L219.3 252.5L219.8 251.8L220.6 251.7L221.7 252.7L222.1 257.9L220.1 270.9L218.5 278.3L216.3 284.7L215.2 286.6L214.5 286.4ZM226 252.8L226.8 251.7L227.9 251.3L230.3 251.4L231.4 251.7L231.8 252.3L227 262.3L226.2 260.9L225.7 258.1ZM197.9 219L203.1 219L203.2 219.4L203.2 221.7L202.9 221.9L195.9 221.9L195.8 222.2L195.8 224.3L196.1 224.5L202.6 224.5L202.8 224.9L202.7 227.1L202.7 227.3L202.4 227.4L195.9 227.4L195.8 227.8L195.8 231.1L196.1 231.2L203.1 231.3L203.2 231.6L203.2 234L202.9 234.1L191.9 234.1L191.8 233.8L191.8 219.2L192.1 219ZM173.1 221L173.1 219.3L173.3 219L177.1 219L177.2 219.4L177.3 224.4L183.1 224.5L183.3 224.4L183.4 224.1L183.5 219.1L187.4 219.1L187.4 234L183.5 234L183.4 227.6L183.3 227.5L183 227.4L177.3 227.5L177.2 234L173.2 234ZM125.4 231.4L125.5 219.1L136.9 219.1L137 221.5L136.8 221.8L129.9 221.9L129.6 222L129.5 222.2L129.5 224.2L129.7 224.5L136.1 224.5L136.4 224.6L136.5 224.9L136.5 227L136.3 227.3L129.6 227.5L129.6 231.2L136.8 231.3L137 231.6L136.9 234L125.5 234.1L125.4 233.8ZM312.4 219.8L312.4 231.1L312.8 231.2L319.6 231.3L319.8 231.6L319.8 233.8L319.6 234.1L308.6 234.1L308.3 234L308.3 219.2L308.6 219L312.1 219L312.3 219.2ZM234.4 219L235.5 219L235.7 219.2L235.7 221.8L228.4 221.9L228.2 222.2L228.3 224.2L228.3 224.4L228.6 224.5L235.1 224.5L235.2 224.9L235.2 227.2L234.9 227.4L228.4 227.4L228.2 227.8L228.3 231L228.3 231.2L228.6 231.2L235.6 231.3L235.8 231.6L235.7 234L224.3 234L224.3 219.1ZM107 221.8L107 219.3L107.3 219L114.1 219L115.2 219.1L117.8 219.8L119.2 220.5L120.3 221.5L121.3 222.9L122.1 225.3L122.1 227.9L121.6 229.6L121 230.7L120.5 231.3L119 232.7L117.5 233.5L116.2 233.8L114 234.1L107.1 234ZM112.4 231.2L114.5 231.1L116.1 230.5L116.6 230.1L117.2 229.3L117.8 227.7L117.9 225.6L117.2 223.9L116.8 223.3L116.2 222.8L114.6 222L113.5 221.9L111.5 221.9L111.2 222L111.1 231L111.4 231.2ZM260 219.2L262.8 218.6L264.6 218.6L266.7 219L268.1 219.6L269.6 220.7L271 222.5L271.6 224L271.9 225.6L271.9 227.5L271.6 229.1L271 230.6L270 232.1L268.1 233.5L266.7 234.1L264.6 234.5L262.6 234.5L260.9 234.2L259.5 233.7L258 232.8L257 231.8L256.1 230.5L255.7 229.3L255.4 227.9L255.4 225.1L255.8 223.4L256.2 222.4L256.9 221.4L258.5 219.9ZM164.9 223.7L166.1 219.1L169.9 219L170.2 219.1L170.2 219.2L165.9 234.1L161.8 234.1L161.4 234L158.5 224.6L155.7 234L155.4 234.1L151.3 234.1L151 233.9L146.8 219.1L147.1 219L150.8 219L151.1 219.1L153.5 229.1L153.8 228.6L156.4 219.4L156.7 219L160.7 219.1L163.4 229.1L163.6 229ZM67.8 234.1L66.6 234.1L66.4 234L66.5 230.2L70.4 230.2L70.4 234ZM275.6 221.8L276.7 220.7L277.9 219.8L279.7 219L281.9 218.6L285.5 218.8L287.2 219.2L289.2 220L289.2 223.1L289.1 223.5L288.6 223.4L286.3 222L284.2 221.5L282.9 221.5L281.5 221.8L280.2 222.5L279.4 223.3L278.9 224.2L278.5 225.6L278.5 227.4L278.9 229L279.5 230.1L280 230.6L280.9 231.1L282.2 231.6L283.2 231.8L284.9 231.7L285.1 231.5L285.1 228.8L284.9 228.6L282 228.5L282 225.8L289.2 225.8L289.4 226.1L289.4 232.9L289.3 233.3L288.1 233.7L285.2 234.4L281.8 234.5L280 234.2L278.5 233.7L277.5 233.2L276.4 232.3L275.5 231.3L274.9 230.2L274.3 228.3L274.1 227L274.4 224.3L274.9 222.9ZM88 221.9L83.2 234L82.9 234.1L78.8 234.1L78.5 234L77.8 232.2L72.8 219.1L73.1 219L77 219.1L80.9 229.4L81.2 229L84.8 219.1L88.9 219.1L89 219.3ZM58.8 222L59.9 219.1L63.8 219L64 219.1L64.1 219.2L58.5 233.7L58.3 234L58 234.1L53.7 234.1L47.8 219.1L48.1 219L51.8 219L52.1 219.1L56 229.4ZM212.2 228.6L211.3 228.6L211 228.8L210.9 234L207.2 234.1L206.9 234L207 219.1L215.2 219L217 219.3L218.2 219.9L219.5 220.9L220 221.8L220.1 222.6L220.1 224.1L219.7 225.3L219.1 226.2L218.1 227.1L217.1 227.6L217.1 227.8L222 233.7L222.1 234.1L217.3 234.1L213.2 229L212.8 228.7ZM245.4 228.6L245.7 229.4L245.9 229.3L249.6 219.1L250 219L253.8 219.1L248.1 234L247.6 234.1L243.8 234.1L243.4 234L243 233.3L237.6 219.1L241.5 219L241.9 219.1ZM330.7 229.5L330.2 229L329.6 228.8L326.7 228.2L324.5 227.6L323.2 226.8L322.3 226L321.7 224.7L321.5 223.3L321.9 221.8L322.8 220.5L324.8 219.3L327.6 218.6L331 218.8L334.3 219.6L334.5 220L334.5 222.8L334.3 223.1L334.1 223.1L332.2 222L329.5 221.4L328.1 221.4L326.9 221.7L326 222.3L325.8 223L326.1 223.7L326.7 224.1L331.3 225.2L333.7 226.3L334.6 227.2L335 227.9L335.1 228.6L335.1 230.1L335 230.8L334.5 231.8L333.3 233L332.1 233.7L330.6 234.2L328.9 234.5L326.3 234.5L323.3 234L321.6 233.3L321.5 230.1L321.7 229.8L321.9 229.8L323.4 230.7L325 231.3L327 231.7L328.4 231.8L329.5 231.6L330.5 231.1L330.9 230.5ZM92.1 230.1L95.3 230.2L95.3 234L91.5 234L91.4 230.4L91.5 230.2ZM293.1 226.5L293.2 219.1L304.5 219.1L304.6 221.5L304.5 221.8L297.5 221.9L297.2 222L297.1 222.2L297.1 224.2L297.3 224.5L303.8 224.5L304 224.6L304.1 224.9L304.1 227L304 227.3L297.2 227.5L297.2 231.2L304.5 231.3L304.6 231.6L304.5 234L293.2 234ZM263.4 221.5L261.6 222L261 222.4L260.4 223.2L259.9 224.3L259.6 225.5L259.6 227.5L260 229.2L261 230.7L262.4 231.5L264.1 231.6L264.8 231.5L265.8 231L266.8 229.8L267.5 228L267.6 226.3L267.3 224.5L267 223.5L266.5 222.8L265.2 221.8L264.2 221.5ZM211 224.9L211 225.7L211.3 225.9L213.4 225.9L214.7 225.6L215.5 225L215.8 224.2L215.9 223.4L215.6 222.6L214.9 222.1L214 221.8L211.2 221.8L211 222.1Z" fill="#111" fill-rule="evenodd"/><path d="M150.8 323L150.2 322.6L149.7 322L149.3 321.2L149 320.1L149.1 311.3L152.2 311.2L152.6 311.4L152.6 318.6L153.2 320L154.2 320.4L155.7 320.2L156.7 319.6L156.8 311.3L160.4 311.3L160.4 323L156.9 323.1L156.6 322L154.8 323.1L153.6 323.5L152.3 323.5ZM198.2 322.5L197.4 322L196.4 320.8L195.9 319.8L195.6 318.9L195.5 316.4L195.9 314.7L196.5 313.4L197.2 312.7L198 311.9L199.3 311.3L200.3 311L201.2 310.9L203 310.9L204.6 311.3L205.6 311.8L206.6 312.8L207.3 314.3L207.6 316L207.5 317.8L199.5 317.9L199.3 318L199.3 318.5L200 320L201 320.6L202.3 320.9L203.6 320.9L205 320.6L207.2 319.5L207.4 319.9L207.3 322.4L205.8 323.1L203.6 323.5L200.6 323.4L199.2 323ZM187.5 332L188.8 331.4L190.3 331.1L191.9 331.1L193.3 331.4L194.3 331.8L195.2 332.4L196.3 333.7L197 335L197.4 337.3L197.4 339L196.7 342.3L196 343.8L194.7 345.2L193.1 346.2L191.7 346.7L190 347L188 347L186.6 346.9L186.2 346.6L186.2 343.8L186.5 343.8L188.2 344.2L189.6 344.2L191.2 343.8L192 343.3L192.6 342.7L193 342.1L193.3 340.9L193.2 340.7L191.8 341.3L190.7 341.6L189 341.6L187 341L186.5 340.6L185.5 339.5L185.2 338.7L184.9 337.2L185 335.2L185.8 333.5ZM192.5 323.1L189.6 323.1L189.3 323L189.2 315.3L188.8 314.4L187.8 314L187 314L186.2 314.3L185.5 314.8L185.4 323L182.1 323.1L181.8 323L181.7 315.4L181.3 314.4L180.9 314.1L180.2 314L179.5 314L178.7 314.3L178.2 314.5L177.9 314.9L177.8 323L174.3 323L174.3 311.3L177.7 311.3L177.9 311.5L177.9 312.2L178.1 312.3L180 311.2L181.1 310.9L182.1 310.9L183.7 311.4L185.1 312.8L187 311.5L188.6 310.9L189.9 310.9L191.3 311.4L192.4 312.7L192.8 313.8L193 314.9L193 322.8L192.9 323ZM213 323.1L210.5 323.1L210.2 323L210.2 311.4L210.5 311.2L213.7 311.3L213.9 311.5L213.9 312.6L214 312.8L215 312L216 311.5L217.1 311.3L218.3 311.3L218.5 311.6L218.4 314.8L215.6 314.8L214.3 315L213.9 315.3L213.9 322.9L213.7 323.1ZM231.8 316L231.7 317.6L231.6 317.8L223.8 317.9L223.4 318L223.7 319.1L224.4 320.1L225 320.5L226.4 320.9L227.8 320.9L228.7 320.7L231.2 319.5L231.5 319.6L231.6 322.4L231.4 322.6L230.5 323L227.8 323.5L225.8 323.5L223.7 323.1L221.8 322.1L220.8 321.1L220 319.7L219.8 318.5L219.8 316.2L220.2 314.5L220.9 313.2L221.8 312.3L222.9 311.5L223.9 311.2L225.4 310.9L227 310.9L228.5 311.2L229.6 311.7L230.5 312.4L231.1 313.3L231.6 314.5ZM141.5 317.9L138 318.1L137.8 323L134.1 323L134.1 307.3L141.4 307.2L142.4 307.4L144.2 308L145.1 308.7L145.8 309.5L146.3 310.8L146.5 311.8L146.5 313L145.8 315.1L145.3 315.8L144 317.1L143 317.6ZM254.7 323.2L253.4 323.5L252.4 323.5L251.4 323.2L250.5 322.7L249.3 321.2L248.7 319.7L248.4 317.8L248.5 315.6L248.9 314.3L249.8 312.8L250.7 311.9L251.7 311.3L253 310.9L254.2 310.9L256.6 311.5L256.7 306.7L260.2 306.7L260.4 307L260.3 323L260 323.1L256.8 323.1L256.5 322.1ZM245.9 317.4L245.8 323L242.4 323.1L242.2 322.8L242.2 317.4L242 314.9L241.5 314.3L240.7 314L239.6 314L238.5 314.4L238.2 314.7L238 315L238 323L237.6 323.1L234.5 323.1L234.4 322.8L234.4 311.4L234.8 311.2L237.8 311.3L238.1 312.4L239.7 311.4L241.3 310.9L242.6 310.9L243.8 311.3L244.8 312L245.6 313.3L245.9 314.8ZM193.4 336.3L193 335L192.3 334.2L191.5 333.8L190.6 333.8L189.9 334L189.2 334.8L188.9 335.9L188.9 337.2L189.3 338.1L190.3 338.8L191.1 339L192.7 338.9L193.3 338.6L193.5 338.2ZM207.5 337.4L208.2 336.6L208.4 336L208.4 334.9L208 334.3L207.3 333.9L206.5 333.8L205.2 333.9L204.5 334.3L204.1 335L204.2 335.7L204.4 336.1L205.7 336.8ZM220.2 344L220.7 344.2L221.4 344.2L222.5 343.8L223.1 342.8L223.5 341L223.5 337.2L223.2 335.7L222.6 334.4L221.5 333.9L220.4 334L219.7 334.5L219.2 335.7L218.9 337.3L218.9 340.8L219 341.9L219.5 343.2ZM178.6 337.5L178.7 343.8L178.9 344L181.7 344.1L181.7 346.5L171.7 346.5L171.7 344.1L174.6 344L174.8 343.9L174.9 343.6L174.8 336.3L174.6 336.1L171.7 336L171.7 333.7L173.4 333.5L174.4 333.1L175 332.6L175.4 331.5L178.5 331.5L178.6 331.9ZM228.1 315.2L227.9 314.2L227.3 313.7L226.6 313.3L225.6 313.2L224.8 313.4L224 313.9L223.6 314.5L223.4 315.4L223.5 315.5L223.8 315.6L227.8 315.6L228 315.5ZM227.5 338.2L227.4 341.4L226.7 344L226.1 345L224.6 346.2L223.6 346.7L222.1 347L219.4 346.9L218.2 346.5L217.3 346L216 344.5L215.3 342.8L215 341.4L214.9 338L215 336.6L215.3 335.3L216 333.5L217.2 332.3L218 331.8L220.3 331.1L222 331.1L223.6 331.4L225.1 332.2L226.1 333.2L226.8 334.5L227.4 336.5ZM211.2 345.5L210.3 346.1L208.8 346.7L207.2 347L205.2 347L202.7 346.5L201.3 345.7L200.5 345L200 344.1L199.8 342.9L199.8 342.1L200 341.2L200.9 340L202.7 339L201.2 337.8L200.6 337.1L200.3 336.1L200.3 334.5L200.4 333.9L200.9 333.2L201.7 332.4L203.3 331.5L204.3 331.3L205.4 331.1L207.2 331.1L209 331.4L210 331.8L211 332.4L211.8 333.3L212.2 334.5L212.1 336.1L211.2 337.3L209.6 338.4L211.2 339.3L211.7 339.8L212.3 340.8L212.6 341.6L212.6 343.1L212.3 344.1L211.8 344.8ZM137.9 313L138 314.9L140.1 315L141.4 314.6L142 314.1L142.3 313.5L142.5 312.1L142.1 311.2L141.2 310.5L140.2 310.3L138.1 310.3L137.9 310.5ZM167.8 315.1L167.6 315.5L167.6 323L167.2 323.1L164 323.1L163.9 322.8L163.9 311.4L164.2 311.2L167.5 311.3L167.6 311.5L167.7 312.8L168.9 312L170.2 311.4L171 311.2L172.1 311.4L172.2 311.8L172.2 314.8L169.4 314.8ZM254.2 313.7L253.3 314.2L252.6 315L252.3 316L252.1 317.5L252.3 318.7L252.8 319.8L253.5 320.5L255 320.6L256.1 320.2L256.6 319.8L256.6 314.1L256.4 313.8L255.6 313.6ZM208.6 343.3L208.8 342.8L208.6 341.8L208.3 341.4L207.3 340.8L204.9 339.9L204.5 340L203.9 341L203.6 341.9L203.8 343L204 343.3L204.9 344.1L205.9 344.4L206.9 344.4L207.9 344ZM201.8 313.2L201 313.3L200 313.8L199.4 314.5L199.3 315.1L199.3 315.5L203.9 315.5L203.8 314.7L203.5 313.9L202.7 313.4Z" fill="#fff" fill-rule="evenodd"/></g>';
  ORN.wld = '<circle cx="50" cy="50" r="48" fill="#fff"/><circle cx="50" cy="50" r="48" fill="none" stroke="#4897e7" stroke-width="4"/><g transform="translate(14 30.5) scale(.18)"><path d="' + WLD + '" fill="#1d4c5d" fill-rule="evenodd"/></g>';
  function ornament(id) { return ORN[id] ? svg(100, 100, ORN[id], ' style="overflow:visible"') : ''; }

  /* ================= Decor onderaan (1920 × 220) ================= */
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function houses(o) { // rij Hollandse gevels
    var r = seeded(o.seed), x = o.from, out = '';
    while (x < o.to) {
      var w = 54 + Math.round(r() * 34), h = Math.round((62 + r() * 52) * (o.k || 1)), y = o.base - h, type = Math.floor(r() * 3), g = '', cap = '';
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
  /* ================= Herkenningspunten van Purmerend ================= */
  // Melkwegbrug: hoge ronde boog met trappen die klokvormig uitlopen, en daaronder het lage fietsdek. (0,0) = waterlijn in het midden.
  var BELL = 'M-204 -6C-150 -10 -122 -44 -94 -80C-70 -110 -36 -127 0 -127C36 -127 70 -110 94 -80C122 -44 150 -10 204 -6',
      ARCH = 'M-100 8C-96 -60 -54 -112 0 -112C54 -112 96 -60 100 8', DECK = 'M-236 -12Q0 -34 236 -12';
  function bridge(x, y, s, o) {
    var l = '', i, t, p = '';
    for (i = 0; i <= 14; i++) { t = i / 14 * 2 - 1; l += '<circle cx="' + n1(t * 214) + '" cy="' + n1(-23 + 10.5 * t * t) + '" r="2.6" fill="' + o.lamp + '"/>'; }
    for (i = -2; i <= 2; i++) if (i) p += 'M' + i * 66 + ' -18V12';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="none" stroke-linecap="round"><path d="' + p + '" stroke="' + o.dark + '" stroke-width="7"/><path d="' + ARCH + '" stroke="' + o.dark + '" stroke-width="14"/>' +
      '<path d="' + BELL + '" stroke="' + o.steel + '" stroke-width="9"/><path d="' + BELL + '" stroke="' + o.rail + '" stroke-width="9" stroke-dasharray="1.6 7" stroke-linecap="butt" transform="translate(0 -8)"/><path d="' + BELL + '" stroke="' + o.rail + '" stroke-width="2" transform="translate(0 -13)"/>' +
      '<path d="' + DECK + '" stroke="' + o.steel + '" stroke-width="9"/><path d="' + DECK + '" stroke="' + o.rail + '" stroke-width="1.8" transform="translate(0 -11)"/>' + (o.snow ? '<path d="' + BELL + '" stroke="#fff" stroke-width="4.5" transform="translate(0 -4)"/><path d="' + DECK + '" stroke="#fff" stroke-width="4" transform="translate(0 -5)"/>' : '') +
      '<path d="M0 -118l5.5 5.5l-5.5 5.5l-5.5 -5.5z" fill="#ffd21f"/>' + l + (o.extra || '') + '</g>';
  }
  // Koeienbeeld op de Koemarkt: een koe op een zuil, met op de ronde trappen een liggende koe, een stier en een kalf.
  var LEGS = 'L20 -13L21 0H16.5L15 -11Q13 -9 12 -11L12 0H8L7 -12Q-3 -9 -10 -13L-10 0H-14L-15 -12L-17 -11L-18 0H-22.5L-23 -15Q-28 -22 -26 -28Z', // poten en buik, van voor naar achter
      COW = 'M-26 -28Q-22 -33 -8 -31Q4 -31 13 -34L20 -37L19 -41L23 -39Q27 -43 26 -37L37 -29Q38 -25 34 -24L26 -26L22 -20' + LEGS,
      COWUP = 'M-26 -28Q-22 -33 -8 -31Q4 -31 11 -35L18 -43L15 -48L20 -47Q20 -53 23 -48L34 -53Q38 -52 36 -48L28 -40L23 -26' + LEGS,
      COWLIE = 'M-38 -1Q-42 -18 -26 -24Q-8 -28 10 -25L18 -32L17 -36L21 -34Q25 -38 24 -32L35 -25Q36 -20 32 -20L26 -21L24 -14L28 -5L38 -4V0H-34Z', TAIL = 'M-25 -28Q-33 -22 -30 -9';
  function cow(d, x, y, sx, sy, fill, extra) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')"><path d="' + d + '" fill="' + fill + '"/>' + (d === COWLIE ? '' : '<path d="' + TAIL + '" fill="none" stroke="' + fill + '" stroke-width="2.2" stroke-linecap="round"/>') + (extra || '') + '</g>'; }
  function statue(x, y, s, o) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-9 -84H9V-20H-9Z" fill="' + o.stone + '"/><path d="M2 -84H9V-20H2Z" fill="#000" opacity=".18"/><path d="M-14 -90H14V-83H-14ZM-13 -26H13V-18H-13Z" fill="' + o.stone2 + '"/><g fill="' + o.bronze + '"><circle cx="-6" cy="-94" r="4.5"/><circle cx="5" cy="-94" r="4.5"/><circle cx="0" cy="-99" r="4"/></g>' +
      cow(COWUP, 0, -101, .88, .88, o.bronze, o.hat) + cow(COW, 46, -18, 1.05, 1.05, o.bronze) + cow(COWLIE, -44, -18, -1.05, 1.05, o.bronze2) +
      '<path d="M-72 -18H72V-9H-72ZM-94 -9H94V1H-94Z" fill="' + o.stone + '"/><path d="M-72 -18H72V-15H-72ZM-94 -9H94V-6H-94Z" fill="' + o.stone2 + '"/>' + cow(COW, 6, -8, .58, .58, o.bronze) + '</g>';
  }
  // Oude stadhuis aan de Kaasmarkt (Purmerends Museum): trapgevel, leien dak, bordes en groene klokkentoren.
  function hall(x, y, s, o) {
    var w = '', i, q = [-76, -50, 50, 76];
    for (i = 0; i < 4; i++) w += '<rect x="' + (q[i] - 7) + '" y="-41" width="14" height="17" fill="' + o.shut + '"/><rect x="' + (q[i] - 4.5) + '" y="-39" width="9" height="13" fill="' + o.win + '"/><rect x="' + (q[i] - 9) + '" y="-17" width="18" height="10" fill="' + o.red + '"/><rect x="' + (q[i] - 4.5) + '" y="-17" width="9" height="10" fill="' + o.win + '"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-20 -84V-116H0V-84Z" fill="' + o.brick + '"/><path d="M-21 -118H1V-113H-21Z" fill="' + o.trim + '"/><path d="M-20 -137H0V-118H-20Z" fill="' + o.dark + '"/><path d="M-20 -137V-118M-13.5 -137V-118M-6.5 -137V-118M0 -137V-118" stroke="' + o.green + '" stroke-width="2.4"/>' +
      '<path d="M-23 -136Q-21 -145 -15 -147Q-19 -157 -10 -164Q-1 -157 -5 -147Q1 -145 3 -136Z" fill="' + o.green + '"/><path d="M-10 -164V-178" stroke="' + o.green + '" stroke-width="1.8"/><circle cx="-10" cy="-167" r="2.6" fill="#f0b93a"/><path d="M-16 -178L-4 -181L-7 -176Z" fill="#f0b93a"/>' +
      '<path d="M-94 -47L-90 -86H90L94 -47Z" fill="' + o.roof + '"/><path d="M-94 0V-48H94V0Z" fill="' + o.brick + '"/><path d="M-100 1V-90H-97V-97H-92V-90H-89V1ZM100 1V-90H97V-97H92V-90H89V1Z" fill="' + o.brick + '"/><path d="M-94 -48H94" stroke="' + o.trim + '" stroke-width="2.2"/><path d="M-62 -60V-67L-56 -74L-50 -67V-60ZM50 -60V-67L56 -74L62 -67V-60Z" fill="' + o.green + '"/>' + w +
      '<path d="M-34 0V-58H-27V-70H-19V-82H-10V-95H10V-82H19V-70H27V-58H34V0Z" fill="' + o.brick2 + '"/><path d="M-34 -58H-27V-70H-19V-82H-10V-95H10V-82H19V-70H27V-58H34" fill="none" stroke="' + o.trim + '" stroke-width="2.6"/><path d="M-6 -60V-73Q0 -79 6 -73V-60Z" fill="' + o.win + '"/>' +
      '<path d="M-10 -20V-42L0 -49L10 -42V-20Z" fill="' + o.trim + '"/><path d="M-6 -20V-35Q0 -41 6 -35V-20Z" fill="' + o.door + '"/><path d="M-36 0L-12 -20H12L36 0Z" fill="' + o.stair + '"/><path d="M-36 0L-12 -20H12L36 0" fill="none" stroke="' + o.trim + '" stroke-width="1.8"/><path d="M-6 0V-9Q0 -14 6 -9V0Z" fill="' + o.dark + '"/>' +
      (o.snow ? '<path d="M-90 -87H90L91 -79Q70 -73 50 -80Q20 -74 0 -80Q-30 -73 -52 -80Q-74 -73 -91 -79ZM-34 -61H-27V-57H-34ZM-27 -73H-19V-69H-27ZM-19 -85H-10V-81H-19ZM-10 -99H10V-94H-10ZM10 -85H19V-81H10ZM19 -73H27V-69H19ZM27 -61H34V-57H27Z" fill="#fff"/><path d="M-19 -151Q-17 -160 -10 -165Q-3 -160 -1 -151Q-10 -156 -19 -151Z" fill="#fff"/>' : '') + (o.extra || '') + '</g>';
  }
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  var DAYHALL = { brick: '#8a4636', brick2: '#99503d', roof: '#7d8790', trim: '#efe2cc', green: '#4fa88c', shut: '#2f8a5b', win: '#fff3c9', red: '#c23a35', door: '#e08a2a', stair: '#7a3c2e', dark: '#2e2320' };
  // Het hele stadsbeeld: stadhuis links, Melkwegbrug in het midden over het kanaal, Koemarkt rechts.
  function city(o) {
    var h = o.h, B = 182, st = mix({ stone: '#8d8f96', stone2: '#b3b6bc', bronze: '#3c3a40', bronze2: '#4b484f' }, o.statue), br = mix({ steel: '#5d6670', dark: '#353c45', rail: '#c7ced6', lamp: '#ffd68a' }, o.bridge);
    function row(seed, from, to) { return houses(mix(mix({ base: B, k: .78 }, h), { seed: seed, from: from, to: to })); }
    return (o.back || '') + (o.left !== undefined ? o.left : row(o.seed, -20, 300)) + (o.mid !== undefined ? o.mid : row(o.seed + 6, 590, 690)) + (o.right !== undefined ? o.right : row(o.seed + 14, 1462, 1900)) +
      hall(470, B + 1, 1, mix(DAYHALL, o.hall)) + '<path d="M0 ' + (B - 3) + 'Q300 ' + (B - 9) + ' 760 ' + (B - 2) + 'V220H0ZM1160 ' + (B - 2) + 'Q1500 ' + (B - 9) + ' 1920 ' + (B - 3) + 'V220H1160Z" fill="' + o.ground + '"/>' + statue(1318, B + 3, 1.05, st) + (o.onGround || '') +
      '<path d="M752 ' + (B - 1) + 'H1168L1206 220H714Z" fill="' + o.water + '"/><path d="M790 194H870M905 201H985M1030 194H1120M800 208H850M1050 209H1130" stroke="' + o.ripple + '" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' + (o.onWater || '') +
      bridge(960, 189, 1.02, br) + '<path d="M0 206Q320 197 720 208T1420 205T1920 206V220H0Z" fill="' + o.front + '"/>' + (o.onFront || '');
  }
  function flagAt(x, y, c) { // vlag met oranje wimpel
    return '<path d="M' + x + ' ' + (y + 24) + 'V' + (y - 14) + '" stroke="#5b2a08" stroke-width="2.5"/><path d="M' + x + ' ' + (y - 14) + 'q20 5 40 0v4q-20 5 -40 0z" fill="#ffa53a"/><path d="M' + x + ' ' + (y - 7) + 'q18 -5 36 0v8q-18 -5 -36 0z" fill="#d22c3a"/><path d="M' + x + ' ' + (y + 1) + 'q18 -5 36 0v8q-18 -5 -36 0z" fill="#fff"/><path d="M' + x + ' ' + (y + 9) + 'q18 -5 36 0v8q-18 -5 -36 0z" fill="#2458b3"/>';
  }
  function boat(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 -76V0" stroke="#5a3a1c" stroke-width="3"/><path d="M4 -74Q40 -44 40 -12H4Z" fill="#fff"/><path d="M-4 -66Q-28 -38 -28 -12H-4Z" fill="' + c + '"/><path d="M-42 -6H48L36 12H-30Z" fill="#8a4b22"/></g>'; }
  function tree(x, y, s, c) { // boom met ronde kroon; c = [basis, licht, licht, donker, licht]
    var o = '<path d="M' + x + ' ' + y + 'v-' + n1(38 * s) + '" stroke="#5a3a26" stroke-width="' + n1(6 * s) + '"/>', q = [[0, -58, 24], [-20, -46, 18], [20, -46, 18], [-8, -64, 15], [10, -40, 14]];
    for (var j = 0; j < 5; j++) o += '<circle cx="' + n1(x + q[j][0] * s) + '" cy="' + n1(y + q[j][1] * s) + '" r="' + n1(q[j][2] * s) + '" fill="' + c[j] + '"/>';
    return o;
  }
  var PINK = ['#f58fb8', '#ffb3d0', '#f7a0c4', '#ffd0e2', '#ffc2d9'], GREEN = ['#6cb548', '#8fcf5f', '#7cc256', '#a5dc78', '#84c95a'];
  // Hoofddeksels voor de koe op de zuil (kop zit rond 32,-58)
  var HAT = {
    oranje: '<path d="M12 -37L26 -29L23 -22L9 -31Z" fill="#ff7a1a"/><path d="M12 -33L7 -16L13 -15L18 -30Z" fill="#ff7a1a"/><path d="M10.5 -26L9 -21L14.8 -20L16.5 -25Z" fill="#fff"/><path d="M13 -47L7 -59L15 -57L17 -65L22 -58L29 -62L26 -50Z" fill="#ff7a1a"/>',
    mijter: '<g transform="translate(18 -48) rotate(-28) scale(.24) translate(-50 -92)">' + MIJTER + '</g>',
    oren: '<g transform="rotate(-24 20 -48)"><ellipse cx="17" cy="-59" rx="3.4" ry="10" fill="#fff"/><ellipse cx="25" cy="-58" rx="3.4" ry="10" transform="rotate(14 25 -58)" fill="#fff"/><ellipse cx="17" cy="-58" rx="1.5" ry="6.5" fill="#ff9cc0"/></g>',
    muts: '<g transform="translate(18 -48) rotate(-30)"><path d="M-8 0Q-6 -15 5 -17Q12 -16 14 -7Q9 -10 7 0Z" fill="#d11a34"/><rect x="-10" y="-2" width="19" height="5" rx="2.5" fill="#fff"/><circle cx="14" cy="-6" r="3.2" fill="#fff"/></g>',
    kroon: '<path d="M14 -47L9 -58L16 -56L18 -64L23 -57L30 -61L27 -50Z" fill="#ffc22e"/>',
    sjaal: '<path d="M12 -37L26 -29L23 -22L9 -31Z" fill="#d6343f"/><path d="M12 -33L7 -16L13 -15L18 -30Z" fill="#b3212e"/>',
    zon: '<path d="M20 -49L33 -53L34 -49Q31 -45 28 -48Q25 -43 22 -46Z" fill="#14202a"/>'
  };
  var SCENE = {
    standaard: function () { // vaste huisstijl: rustig, toon op toon
      var v = '#33287a', d = '#1c1150';
      return city({ seed: 11, h: { fill: ['#2a1f6b', '#30257a', '#261b62'], win: '#5fe3d9', dim: '#3b2f86', lit: .3 }, ground: '#1c1150', water: '#281d6a', ripple: '#5fe3d9', front: '#170c45',
        hall: { brick: '#372b80', brick2: '#41348f', roof: '#2c2170', trim: '#7466c4', green: '#2f9c97', shut: '#2f9c97', win: '#a9f0ea', red: '#54469f', door: '#5fe3d9', stair: v, dark: d },
        statue: { stone: '#4a3d99', stone2: '#6557b3', bronze: '#8d80d6', bronze2: '#7a6cc6' }, bridge: { steel: '#6d5fc0', dark: '#493c98', rail: '#a89de6', lamp: '#5fe3d9' } });
    },
    sinterklaas: function () {
      var i, p = '', q = [[60, 26, '#6a3fa0', '#f2b632'], [98, 18, '#2f7d6b', '#ffffff'], [388, 20, '#f2b632', '#98182e'], [560, 24, '#2f6fb0', '#ffffff'], [590, 16, '#c8324a', '#f2b632'], [690, 20, '#f2b632', '#6a3fa0'], [1452, 26, '#c8324a', '#f2b632'], [1484, 18, '#2f6fb0', '#f2b632'], [1690, 22, '#2f7d6b', '#f2b632'], [1722, 28, '#6a3fa0', '#ffffff'], [1860, 20, '#f2b632', '#98182e']];
      for (i = 0; i < q.length; i++) p += '<g transform="translate(' + q[i][0] + ' ' + n1(201 - q[i][1] / 2) + ')">' + gift(q[i][1], q[i][2], q[i][3]) + '</g>';
      var steam = '<g transform="translate(905 208)"><g fill="#fbe9e4"><circle cx="-6" cy="-84" r="9" opacity=".85"/><circle cx="-20" cy="-98" r="12" opacity=".65"/><circle cx="-40" cy="-112" r="15" opacity=".42"/><circle cx="-66" cy="-122" r="18" opacity=".24"/></g><path d="M-6 -74H8V-40H-6Z" fill="#c8324a"/><path d="M-6 -74H8V-67H-6Z" fill="#1d1216"/><path d="M-6 -60H8V-54H-6Z" fill="#fff"/><path d="M-44 -44H38V-26H-44Z" fill="#fff4e4"/><path d="M14 -58H36V-44H14Z" fill="#fff4e4"/><path d="M10 -62H40V-57H10ZM-48 -47H42V-43H-48Z" fill="#f2b632"/><g fill="#ffcf5e"><circle cx="-32" cy="-35" r="4.5"/><circle cx="-15" cy="-35" r="4.5"/><circle cx="2" cy="-35" r="4.5"/><circle cx="19" cy="-35" r="4.5"/><rect x="19" y="-54" width="12" height="7"/></g><path d="M-74 -28H78L62 -4H-58Z" fill="#8a1428"/><path d="M-74 -28H78L75 -23H-71Z" fill="#f2b632"/><path d="M60 -28V-62" stroke="#f2b632" stroke-width="2.4"/><path d="M60 -62q12 -4 24 0v14q-12 -4 -24 0z" fill="#98182e"/><path d="M71 -60v9M67 -56h9" stroke="#f2b632" stroke-width="2"/></g>';
      return city({ seed: 37, h: { fill: ['#3d1420', '#4a1a26', '#331019', '#5a2430'], win: '#ffcf6a', dim: '#6d3440', lit: .75 }, back: '<circle cx="1650" cy="72" r="70" fill="#ffe9b0" opacity=".1"/><circle cx="1650" cy="72" r="56" fill="#ffe9b0" opacity=".16"/><circle cx="1650" cy="72" r="44" fill="#ffefc2"/><circle cx="1636" cy="60" r="7" fill="#eccf8c" opacity=".6"/><circle cx="1664" cy="84" r="9" fill="#eccf8c" opacity=".5"/><path d="M0 156Q480 116 960 152T1920 142V220H0Z" fill="#5c1422" opacity=".55"/>', ground: '#3a0a14', water: '#3d3a63', ripple: '#ffcf6a', front: '#2b060d',
        hall: { win: '#ffd77a', brick: '#74302a', brick2: '#863a31', roof: '#5b545c' }, statue: { hat: HAT.mijter, stone: '#7d6a72', stone2: '#a08d95', bronze: '#1c1014', bronze2: '#2b1a20' }, bridge: { steel: '#7a6570', dark: '#42303a', rail: '#d8c3c8', lamp: '#ffd25e' }, onGround: p, onFront: steam + '<path d="M700 212Q960 202 1220 212V220H700Z" fill="#2b060d"/>' });
    },
    kerst: function () {
      var r = seeded(21), t = '', i, x;
      for (i = 0; i < 7; i++) t += pine(Math.round(1480 + r() * 420), 176 + Math.round(r() * 8), n1(.7 + r() * .6), true);
      for (i = 0; i < 4; i++) t += pine(Math.round(10 + r() * 330), 176 + Math.round(r() * 8), n1(.7 + r() * .5), true);
      return city({ seed: 7, h: { fill: ['#7d2430', '#5c3a2a', '#31493f', '#8a4a2c'], win: '#ffdf8a', dim: '#ffdf8a', lit: 1, snow: true, gap: 8 }, back: '<path d="M0 150Q280 90 620 146T1260 140T1920 120V220H0Z" fill="#2b7a5c" opacity=".55"/>', ground: '#ffffff', water: '#9cc9da', ripple: '#ffffff', front: '#dcebf1',
        hall: { snow: true, win: '#ffe08a' }, statue: { hat: HAT.muts, stone: '#a7b3ba', stone2: '#ffffff' }, bridge: { snow: true, lamp: '#ffd25e' }, onGround: t + pine(715, 184, 1, true) + pine(1210, 184, .9, true) });
    },
    oudennieuw: function () {
      return city({ seed: 11, h: { fill: ['#0a0e2a', '#0e1336', '#121841'], win: '#ffd76a', dim: '#1d2555', lit: .6 }, back: '<path d="M0 160Q480 120 960 156T1920 146V220H0Z" fill="#1d2660" opacity=".8"/>', ground: '#0a0e2a', water: '#1a2360', ripple: '#e0ac34', front: '#0e1336',
        hall: { brick: '#1a2050', brick2: '#222a62', roof: '#121741', trim: '#5e69ad', green: '#3f7f86', shut: '#2c3672', win: '#ffd76a', red: '#33306b', door: '#ffb73a', stair: '#171d4a', dark: '#070a20' }, statue: { stone: '#323b78', stone2: '#4d58a0', bronze: '#8590d2', bronze2: '#6f7abf' }, bridge: { steel: '#4a57a6', dark: '#2c367c', rail: '#8c98de', lamp: '#ffd76a' } });
    },
    winter: function () {
      var w = { trunk: '#3d4f60', twig: '#4c6275', snow: true };
      return city({ seed: 13, h: { fill: ['#3f5f7d', '#53718c', '#6b4a4a', '#35536f'], win: '#ffe3a0', dim: '#ffe3a0', lit: 1, snow: true, gap: 10 }, back: '<path d="M0 134Q300 96 640 128T1290 118T1920 134V220H0Z" fill="#6ea6cb" opacity=".45"/>', ground: '#ffffff', water: '#b9dcec', ripple: '#ffffff', front: '#ffffff',
        left: willow(40, 181, .9, w) + mill(190, 181, 1.05, { body: '#5a4334', sail: '#33271f', cloth: '#f4ead8', cap: '#3c2d23', win: '#ffe3a0', snow: true }) + willow(325, 181, .8, w), mid: willow(620, 181, .85, w) + willow(690, 181, .7, w),
        hall: { snow: true }, statue: { hat: HAT.sjaal, stone: '#9fb0bd', stone2: '#ffffff' }, bridge: { snow: true }, onWater: skater(835, 207, .8, '#c8323f', '#ffd25e', 1) + skater(1062, 205, .78, '#5a4aa8', '#7fe0c8', -1) + skater(965, 211, .84, '#e08a2a', '#ffffff', 1) });
    },
    lente: function () {
      var r = seeded(17), t = '', i, x, y, c, col = [['#e8404f', '#bd2438'], ['#ffd94d', '#eeb01f'], ['#ff8db8', '#e9608f'], ['#fff6f0', '#f3cfd9'], ['#a45fc4', '#7f3fa0']];
      for (i = 0; i < 80; i++) { x = i * 24 + 6 + r() * 8; y = 208 + r() * 6; c = col[Math.floor(i / 8) % 5]; if (x < 716 || x > 1204) t += '<path d="M' + n1(x) + ' 222V' + n1(y - 8) + '" stroke="#3f8a2b" stroke-width="3"/><g transform="translate(' + n1(x) + ' ' + n1(y - 6) + ') scale(.9)">' + tulip(c[0], c[1]) + '</g>'; }
      return city({ seed: 5, back: '<path d="M0 132Q300 92 640 126T1290 114T1920 132V220H0Z" fill="#7cc256" opacity=".45"/>', ground: '#58a339', water: '#5fb4cf', ripple: '#d9f3fa', front: '#478f2d',
        left: tree(50, 182, .95, PINK) + mill(200, 181, 1.05, { body: '#8a4a34', sail: '#4a2f22', cloth: '#fff6e6', cap: '#5b3a28', win: '#fff0b8' }) + tree(330, 182, .8, PINK), mid: tree(630, 182, 1, PINK) + tree(700, 182, .75, GREEN),
        right: tree(1480, 182, .9, GREEN) + tree(1570, 182, 1.05, PINK) + tree(1720, 182, .85, PINK) + tree(1840, 182, 1, PINK), onGround: lamb(110, 197, .9, 1) + lamb(1640, 196, 1, -1) + lamb(1700, 198, .68, 1), onFront: t });
    },
    pasen: function () {
      var r = seeded(41), t = '', i, x, c = [['#ffd84a', '#e8862c'], ['#ff9cc0', '#ffffff'], ['#8fd6f2', '#ffffff'], ['#c9a6f5', '#ffd84a'], ['#ff8a6a', '#fff0a0']];
      function bunny(x, y, s, d, col) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s * d + ' ' + s + ')"><ellipse cx="15" cy="-40" rx="3.6" ry="12" transform="rotate(-8 15 -40)" fill="' + col + '"/><ellipse cx="22" cy="-39" rx="3.6" ry="12" transform="rotate(12 22 -39)" fill="' + col + '"/><ellipse cx="22" cy="-39" rx="1.6" ry="8" transform="rotate(12 22 -39)" fill="#ffb3c8"/><ellipse cx="0" cy="-12" rx="17" ry="13" fill="' + col + '"/><circle cx="18" cy="-23" r="9.5" fill="' + col + '"/><circle cx="-17" cy="-11" r="5" fill="#fff"/><path d="M-10 0H8M10 -3V0H17" stroke="' + col + '" stroke-width="5" stroke-linecap="round"/><circle cx="21" cy="-25" r="1.7" fill="#2a1f10"/><circle cx="27" cy="-22" r="1.6" fill="#ff8aa8"/></g>'; }
      for (i = 0; i < 34; i++) { x = i * 58 + r() * 22; if (x > 716 && x < 1200) continue; t += '<g transform="translate(' + n1(x) + ' ' + n1(206 + r() * 5) + ') rotate(' + n1(-14 + r() * 28) + ') scale(' + n1(.7 + r() * .3) + ')">' + egg(c[i % 5][0], c[i % 5][1], i) + '</g><path d="M' + n1(x - 15) + ' 222l3 -12l3 9l4 -13l4 13l4 -11l4 14l4 -10l2 10z" fill="#3f8a2b"/>'; }
      return city({ seed: 19, h: { fill: ['#8f7cc9', '#b083c4', '#d38fae', '#7a8fd0'], win: '#fff0a0', dim: '#c9bdf0', lit: .6 }, back: '<path d="M0 134Q300 94 640 128T1290 116T1920 134V220H0Z" fill="#8a75cf" opacity=".55"/>', ground: '#63ad48', water: '#6fc0dc', ripple: '#e3f6fc', front: '#4f9a3c',
        left: houses({ seed: 19, from: -20, to: 190, base: 182, k: .75, fill: ['#8f7cc9', '#b083c4', '#d38fae'], win: '#fff0a0', dim: '#c9bdf0', lit: .6 }) + tree(235, 182, .95, PINK) + tree(320, 182, .8, GREEN), mid: tree(630, 182, 1, PINK) + tree(700, 182, .75, GREEN),
        statue: { hat: HAT.oren }, onGround: bunny(120, 200, .95, 1, '#c9a27e') + bunny(660, 199, .8, -1, '#fff6ee') + bunny(1500, 199, 1, -1, '#b98d68') + bunny(1720, 200, .85, 1, '#fff6ee'), onFront: t });
    },
    koningsdag: function () {
      var bunt = '', i, c = ['#d22c3a', '#ffffff', '#2458b3', '#ff9a2e'];
      for (i = -7; i <= 7; i++) bunt += '<path d="M' + (i * 28 - 8) + ' ' + n1(-30 + i * i * .14) + 'h16l-8 15z" fill="' + c[(i + 8) % 4] + '"/>';
      return city({ seed: 29, h: { fill: ['#6e2a05', '#7f3306', '#5c2305', '#8e3c0a'], win: '#ffe2ae', dim: '#a9561f', lit: .7, flag: true }, back: '<path d="M0 160Q480 124 960 156T1920 146V220H0Z" fill="#e06a10" opacity=".5"/>', ground: '#6e2a05', water: '#2f62b0', ripple: '#cfe0ff', front: '#6e2a05',
        hall: { brick: '#8c3a1c', brick2: '#a04622', roof: '#5b4a48', extra: flagAt(-94, -108) + flagAt(58, -100) }, statue: { hat: HAT.kroon, stone: '#c98a5a', stone2: '#e8b888', bronze: '#3a1c0c', bronze2: '#4a2611' }, bridge: { steel: '#4a3a3a', dark: '#2c1f1f', rail: '#ffd9b0', extra: bunt } });
    },
    voetbal: function () {
      var r = seeded(53), i, x, fans = '', g = '', bunt = '';
      function goal(x, d) { var n = ''; for (var k = 1; k < 8; k++) n += 'M' + k * 13 + ' -52V0'; for (k = 1; k < 5; k++) n += 'M0 ' + -k * 11 + 'H104'; return '<g transform="translate(' + x + ' 206) scale(' + d + ' 1)"><path d="' + n + '" stroke="#fff" stroke-width="1" opacity=".55"/><path d="M0 0V-54H104V0" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g>'; }
      function lamp(x) { var o = '<path d="M' + x + ' 182V70" stroke="#33453a" stroke-width="6"/><circle cx="' + x + '" cy="60" r="58" fill="#fffbe0" opacity=".1"/><circle cx="' + x + '" cy="60" r="42" fill="#fffbe0" opacity=".16"/><rect x="' + (x - 30) + '" y="44" width="60" height="32" rx="4" fill="#24332a"/>'; for (var k = 0; k < 8; k++) o += '<circle cx="' + (x - 21 + (k % 4) * 14) + '" cy="' + (53 + (k > 3 ? 14 : 0)) + '" r="4.6" fill="#fffde8"/>'; return o; }
      function fan(x, y) { var up = r() < .5, sk = ['#f3c9a5', '#c98f62', '#8a5a3a'][Math.floor(r() * 3)], c = r() < .8 ? '#ff7a1a' : '#ffffff'; return '<g transform="translate(' + n1(x) + ' ' + y + ')"><path d="' + (up ? 'M-6 -21L-12 -36M6 -21L12 -36' : 'M-7 -20L-10 -8M7 -20L11 -34') + '" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/><path d="M-7 -23H7L6 0H-6Z" fill="' + c + '"/><circle cx="0" cy="-30" r="6" fill="' + sk + '"/>' + (r() < .5 ? '<path d="M-6.5 -32Q0 -43 6.5 -32Z" fill="#ff7a1a"/>' : '') + (up && r() < .7 ? '<path d="M-14 -39H14V-34H-14Z" fill="#fff"/><path d="M-14 -39H-7V-34H-14ZM0 -39H7V-34H0Z" fill="#ff7a1a"/>' : '') + '</g>'; }
      for (i = 0; i < 9; i++) fans += fan(585 + i * 15, 187 + Math.round(r() * 5));
      for (i = 0; i < 12; i++) fans += fan(1445 + i * 15, 187 + Math.round(r() * 5));
      for (i = 0; i < 6; i++) fans += fan(330 + i * 14 - (i > 2 ? 0 : 0), 187 + Math.round(r() * 5));
      for (i = 0; i < 16; i += 2) if (i < 6 || i > 9) g += '<path d="M' + i * 120 + ' 200H' + (i + 1) * 120 + 'V220H' + i * 120 + 'Z" fill="#1f9445"/>';
      for (i = -7; i <= 7; i++) bunt += '<path d="M' + (i * 28 - 8) + ' ' + n1(-30 + i * i * .14) + 'h16l-8 15z" fill="' + ['#ff7a1a', '#ffffff'][(i + 8) % 2] + '"/>';
      return city({ seed: 43, h: { fill: ['#7a3b1c', '#8f4a22', '#a85a26', '#6a3218'], win: '#ffe2ae', dim: '#b5713c', lit: .7, flag: true }, back: '<path d="M0 150Q480 112 960 148T1920 138V220H0Z" fill="#0c5227" opacity=".7"/>' + lamp(705) + lamp(1452), ground: '#22873f', water: '#3f9fc4', ripple: '#e1f5fb', front: '#17813a',
        mid: '', hall: { extra: flagAt(-94, -108) + flagAt(58, -100) }, statue: { hat: HAT.oranje }, bridge: { extra: bunt }, onGround: fans, onFront: g + '<path d="M0 201H722M1198 201H1920" stroke="#fff" stroke-width="2.5" opacity=".8"/>' + goal(60, 1) + goal(1860, -1) + '<g transform="translate(262 205)">' + ball(9) + '</g>' });
    },
    zomer: function () {
      function wave(y, h, len, fill, op) { var p = 'M0 ' + y; for (var x = 0; x < 1920; x += len) p += 'q' + (len / 4) + ' -' + h + ' ' + (len / 2) + ' 0t' + (len / 2) + ' 0'; return '<path d="' + p + 'V220H0Z" fill="' + fill + '" opacity="' + op + '"/>'; }
      return city({ seed: 9, h: { fill: ['#0c5a73', '#0a4f68', '#12687f', '#a8583a'], win: '#ffe9a8', dim: '#5fb0c0', lit: .5 }, back: '<circle cx="1660" cy="98" r="96" fill="#ffd75e" opacity=".14"/><circle cx="1660" cy="98" r="76" fill="#ffd75e" opacity=".2"/><circle cx="1660" cy="98" r="58" fill="#ffd75e"/>', ground: '#e6c98a', water: '#1795ab', ripple: '#d6f6fb', front: '#0a6a86',
        mid: tree(625, 182, 1, GREEN) + tree(695, 182, .8, GREEN), right: tree(1475, 182, .95, GREEN) + houses({ seed: 31, from: 1540, to: 1880, base: 182, k: .7, fill: ['#0c5a73', '#12687f', '#a8583a'], win: '#ffe9a8', dim: '#5fb0c0', lit: .5 }), statue: { hat: HAT.zon, stone: '#b7a482', stone2: '#d8c7a2' },
        bridge: { rail: '#e6f4f7' }, onFront: boat(900, 203, .62, '#ff8a5c') + wave(207, 9, 240, '#0a6a86', 1) + boat(250, 206, .5, '#ffd75e') + boat(1580, 207, .55, '#ff6f91') + wave(213, 6, 320, '#075a74', 1) });
    },
    herfst: function () {
      var r = seeded(5), c = [['#c8501d', '#e08a2a', '#b54518', '#eda24a', '#d2601f'], ['#d9a53a', '#eec25a', '#c78f28', '#f4d47c', '#e2b044'], ['#9c3b1a', '#b84a20', '#85300f', '#cc6030', '#a8421c']], l = '', i, x;
      for (i = 0; i < 26; i++) { x = Math.round(r() * 1900); l += '<path d="' + LEAF + '" transform="translate(' + x + ' ' + n1(207 + r() * 8) + ') rotate(' + Math.round(r() * 180) + ') scale(.6)" fill="' + ['#e8902c', '#c8501d', '#f0bd4a'][i % 3] + '"/>'; }
      return city({ seed: 5, h: { fill: ['#5e2f18', '#70391c', '#4c2613'], win: '#ffcf87', dim: '#7e4a26', lit: .7 }, back: '<path d="M0 140Q300 96 660 138T1300 128T1920 116V220H0Z" fill="#8e4a1b" opacity=".5"/>', ground: '#54290f', water: '#4b6a72', ripple: '#f0c48a', front: '#3b1c0a',
        left: tree(40, 182, 1.1, c[0]) + tree(125, 182, .9, c[1]) + tree(215, 182, 1.15, c[2]) + tree(315, 182, .9, c[0]), mid: tree(625, 182, 1.05, c[1]) + tree(700, 182, .8, c[2]), right: tree(1475, 182, .95, c[2]) + tree(1560, 182, 1.15, c[0]) + tree(1650, 182, .9, c[1]) + tree(1745, 182, 1.1, c[2]) + tree(1850, 182, 1, c[0]),
        statue: { stone: '#8a7a6c', stone2: '#b09c88', bronze: '#2a211c', bronze2: '#382c25' }, hall: { roof: '#6a5f5c' }, onFront: l });
    }
  };
  SCENE.purmission = function () { // dezelfde plekken, maar dan als neonlijnen
    var r = seeded(23), out = '', line = '', win = '', i, V = '#b56bff';
    function row(x, to) {
      while (x < to) {
        var w = 58 + Math.round(r() * 30), h = Math.round((62 + r() * 50) * .8), y = 190 - h, k = Math.floor(r() * 3), p = 'M' + x + ' 190V' + y, st = w / 7;
        if (k === 0) p += 'L' + n1(x + w / 2) + ' ' + n1(y - w * .5) + 'L' + (x + w) + ' ' + y + 'V190';
        else if (k === 1) { for (i = 0; i < 3; i++) p += 'h' + n1(st) + 'v-11'; p += 'h' + n1(st); for (i = 0; i < 3; i++) p += 'v11h' + n1(st); p += 'V190'; }
        else p += 'Q' + n1(x + w * .1) + ' ' + (y - 24) + ' ' + n1(x + w / 2) + ' ' + (y - 28) + 'Q' + n1(x + w * .9) + ' ' + (y - 24) + ' ' + (x + w) + ' ' + y + 'V190';
        line += p; out += '<path d="' + p + 'Z" fill="#1b0929"/>';
        for (var wy = y + 14; wy < 172; wy += 24) for (i = 0; i < 2; i++) if (r() < .62) win += 'M' + n1(x + w * (i ? .66 : .24)) + ' ' + wy + 'v8';
        x += w + 6;
      }
    }
    row(-10, 290); row(590, 690); row(1470, 1880);
    var HG = 'M-34 0V-58H-27V-70H-19V-82H-10V-95H10V-82H19V-70H27V-58H34V0', HB = 'M-100 0V-92H-90V-86H-27M27 -86H90V-92H100V0M-94 -48H-34M34 -48H94', HT = 'M-20 -86V-136M0 -95V-136M-23 -136Q-21 -145 -15 -147Q-19 -157 -10 -164Q-1 -157 -5 -147Q1 -145 3 -136ZM-10 -164V-178M-10 -118V-136', HW = '', q = [-76, -50, 50, 76], lamps = '';
    for (i = 0; i < 4; i++) HW += 'M' + q[i] + ' -40v14M' + q[i] + ' -16v8';
    for (i = 0; i <= 14; i++) { var t = i / 14 * 2 - 1; lamps += '<circle cx="' + n1(t * 214) + '" cy="' + n1(-23 + 10.5 * t * t) + '" r="8" fill="#ffb44d" opacity=".25"/><circle cx="' + n1(t * 214) + '" cy="' + n1(-23 + 10.5 * t * t) + '" r="3" fill="#ffd48a"/>'; }
    function at(x, y, sx, sy, b) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')">' + b + '</g>'; }
    return out + '<path d="M0 190H1920V220H0Z" fill="#12051c"/>' + neon(line, NEON, 2.6) + '<path d="' + win + '" stroke="#ffc46b" stroke-width="9" opacity=".8"/>' +
      at(470, 190, 1, 1, '<path d="' + HG + 'ZM-100 0V-92H100V0Z" fill="#1b0929"/>' + neon(HT, '#4fe0d0', 2.2) + neon(HB, NEON, 2.6) + neon(HG, V, 2.8) + '<path d="' + HW + '" stroke="#ffc46b" stroke-width="9"/><path d="M0 -20V-36" stroke="#ffb44d" stroke-width="11"/>') +
      at(1318, 190, 1.05, 1.05, neon('M-94 0V-9H-72V-18H72V-9H94V0M-9 -18V-84M9 -18V-84M-14 -87H14', V, 2.6) + at(0, -96, .88, .88, '<path d="' + COWUP + '" fill="#2a0f3a"/>' + neon(COWUP, NEON, 2.6)) + at(46, -18, 1.05, 1.05, '<path d="' + COW + '" fill="#2a0f3a"/>' + neon(COW, NEON, 2.4)) + at(-44, -18, -1.05, 1.05, '<path d="' + COWLIE + '" fill="#2a0f3a"/>' + neon(COWLIE, NEON, 2.4))) +
      at(960, 192, 1.02, 1.02, neon(ARCH, V, 4) + neon(BELL, NEON, 5) + neon(DECK, V, 3.6) + lamps) + neon('M0 191H700M1220 191H1920', V, 2.6) +
      '<path d="M90 203H240M330 210H420M700 202H860M930 210H1130M1190 203H1260M1420 209H1560M1660 203H1790" stroke="#ff4fb0" stroke-width="3" opacity=".45" stroke-linecap="round"/><path d="M760 212H820M1010 202H1080M1500 201H1540M250 213H300" stroke="#ffb44d" stroke-width="3" opacity=".5" stroke-linecap="round"/>';
  };
  SCENE.purmerendsport = function () {
    var i, k, g = '', win = { fill: ['#0b2f38', '#0e3843', '#0a2830'], win: '#ffc978', dim: '#1b5562', lit: .55 };
    function row(seed, from, to) { return houses(mix({ base: 182, k: .78 }, mix(win, { seed: seed, from: from, to: to }))); }
    function mast(x, d) { // lichtmast met schuine bundel
      var o = '<path d="M' + (x - 22) + ' 62L' + (x + d * 330 - 150) + ' 190H' + (x + d * 330 + 150) + 'L' + (x + 22) + ' 62Z" fill="#fff" opacity=".07"/><path d="M' + x + ' 182V72" stroke="#1d5563" stroke-width="5"/><rect x="' + (x - 28) + '" y="42" width="56" height="30" rx="2" fill="#1d5563"/>';
      for (k = 0; k < 8; k++) o += '<rect x="' + (x - 24 + (k % 4) * 12.5) + '" y="' + (46 + (k > 3 ? 12 : 0)) + '" width="10" height="9" rx="1" fill="#fff"/>';
      return o;
    }
    // Ledscorebord: cijfers uit losse streepjes
    var SEG = { a: 'M3 0H19', b: 'M22 3V17', c: 'M22 23V37', d: 'M3 40H19', e: 'M0 23V37', f: 'M0 3V17', g: 'M3 20H19' }, ON = { 1: 'bc', 2: 'abged', 3: 'abgcd' };
    function digit(x, y, n) { var on = '', off = '', q; for (q in SEG) { if (ON[n].indexOf(q) > -1) on += SEG[q]; else off += SEG[q]; } return '<g transform="translate(' + x + ' ' + y + ')" fill="none" stroke-width="5.5" stroke-linecap="round"><path d="' + off + '" stroke="#123a45"/><path d="' + on + '" stroke="' + SPORT[0] + '"/></g>'; }
    var board = '<path d="M1640 184V150M1760 184V150" stroke="#1d5563" stroke-width="7"/><rect x="1586" y="64" width="228" height="92" rx="4" fill="#1d5563"/><rect x="1591" y="69" width="218" height="82" rx="2" fill="#04151a"/><path d="M1591 69H1640L1634 75H1591Z" fill="' + SPORT[0] + '"/><g font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#cfe4e6" text-anchor="middle"><text x="1651" y="93">THUIS</text><text x="1749" y="93">UIT</text></g>' + digit(1640, 102, 3) + digit(1738, 102, 1) + '<path d="M1700 114v5M1700 129v5" stroke="' + SPORT[1] + '" stroke-width="6"/>';
    for (i = 0; i < 2; i++) g += '<path d="M0 ' + (210.5 + i * 5) + 'H1920" stroke="#fff" stroke-width="1.6" opacity=".85"/>';
    return city({ seed: 61, h: win, back: '<ellipse cx="960" cy="186" rx="420" ry="120" fill="' + SPORT[0] + '" opacity=".1"/><ellipse cx="960" cy="186" rx="270" ry="86" fill="' + SPORT[1] + '" opacity=".12"/>' + mast(705, 1) + mast(1452, -1), ground: '#12604f', water: '#0f6c80', ripple: '#ffc04d', front: '#c9500f', mid: '',
      right: row(77, 1490, 1530) + board + row(83, 1830, 1900),
      statue: { stone: '#7f959b', stone2: '#b6c8cc', bronze: '#04151a', bronze2: '#0a222a', hat: '<path d="M9 -34L15 -21L20 -33" fill="none" stroke="' + SPORT[0] + '" stroke-width="2.6"/><circle cx="15" cy="-18" r="4.5" fill="' + SPORT[1] + '"/>' },
      hall: { brick: '#7c4238', brick2: '#8c4c40', roof: '#5f7780', trim: '#e6eef0', shut: '#1a7f86' }, bridge: { steel: '#dfeaec', dark: '#5f8089', rail: '#ffffff', lamp: SPORT[1], extra: athlete('fiets', -48, -27, .8, 1, SPORT[0], SKIN[0]) + athlete('fiets', 8, -28, .8, 1, SPORT[1], SKIN[1]) },
      onFront: g + athlete('loper', 90, 211, 1.150, 1, SPORT[0], SKIN[0]) + athlete('loper', 160, 214, 1.150, 1, '#17a2b0', SKIN[2]) + athlete('loper', 238, 211, 1.150, 1, SPORT[1], SKIN[1]) + athlete('voetballer', 612, 211, 1.150, 1, SPORT[0], SKIN[1]) + athlete('keeper', 1536, 211, 1.150, -1, SPORT[1], SKIN[0]) });
  };
  SCENE.koffielokaal = function () {
    var i, x, wave = '', win = { fill: ['#e3bd95', '#efc9b4', '#d7a97c', '#ecb9ba', '#f0d3b2'], win: '#fff8ee', dim: '#b98556', lit: .7 }, R = CAFE.rose, E = '#4a2e1b', G = CAFE.gold;
    function row(seed, from, to) { return houses(mix({ base: 182, k: .78 }, mix(win, { seed: seed, from: from, to: to }))); }
    // Geluidsgolf als skyline achter de stad
    for (i = 0; i < 64; i++) { x = 15 + i * 30; var h = 22 + Math.abs(Math.sin(i * .52) * Math.cos(i * .19)) * 118; wave += 'M' + x + ' ' + n1(176 - h) + 'V186'; }
    function parasol(x, c) { return '<path d="M' + x + ' 186V136" stroke="' + E + '" stroke-width="3"/><path d="M' + (x - 34) + ' 146Q' + x + ' 112 ' + (x + 34) + ' 146Z" fill="' + c + '"/><path d="M' + (x - 11) + ' 146Q' + (x - 9) + ' 128 ' + x + ' 129Q' + (x + 9) + ' 128 ' + (x + 11) + ' 146Z" fill="#fff8ee"/>'; }
    function table(x) { return '<path d="M' + (x - 13) + ' 168H' + (x + 13) + 'M' + x + ' 168V186M' + (x - 8) + ' 186H' + (x + 8) + 'M' + (x - 30) + ' 156V186M' + (x - 30) + ' 173H' + (x - 19) + 'V186M' + (x + 30) + ' 156V186M' + (x + 30) + ' 173H' + (x + 19) + 'V186" fill="none" stroke="' + E + '" stroke-width="3" stroke-linecap="round"/><path d="M' + (x - 6) + ' 160H' + (x + 4) + 'Q' + (x + 4) + ' 167 ' + (x - 1) + ' 167Q' + (x - 6) + ' 167 ' + (x - 6) + ' 160Z" fill="#fff8ee"/>'; }
    // Koffiezaakje met luifel en uithangbord
    var aw = '';
    for (i = 0; i < 8; i++) aw += '<path d="M' + (1494 + i * 22) + ' 112h22v18q-11 11 -22 0z" fill="' + (i % 2 ? '#fff8ee' : R) + '"/>';
    var shop = '<path d="M1500 184V66H1664V184Z" fill="#f6e2cb"/><path d="M1492 58H1672V68H1492Z" fill="' + E + '"/><g transform="translate(1551 71) scale(.155)">' + cup(CAFE.esp, G) + '</g><path d="M1512 184V136H1580V184ZM1626 184V136H1654V184Z" fill="' + E + '"/><path d="M1516 140H1576V170H1516ZM1630 140H1650V166H1630Z" fill="#ffe3b0"/>' + aw;
    return city({ seed: 91, h: win, back: '<path d="' + wave + '" stroke="' + G + '" stroke-width="10" stroke-linecap="round" opacity=".2"/>', ground: '#c9966a', water: '#9cc3c4', ripple: '#fff8ee', front: E, mid: row(97, 590, 690),
      left: row(91, -20, 300), right: shop + parasol(1712, R) + table(1712) + parasol(1800, G) + table(1800) + row(101, 1850, 1900),
      statue: { stone: '#b59878', stone2: '#dcc4a4', bronze: '#6e472c', bronze2: '#7d5436', hat: '<path d="M14 -72H31Q31 -60 22.5 -60Q14 -60 14 -72Z" fill="' + R + '"/><path d="M31 -70Q37 -69 30 -63" fill="none" stroke="' + R + '" stroke-width="2"/><path d="M20 -76q-3 -4 0 -7t0 -7M26 -76q-3 -4 0 -7t0 -7" fill="none" stroke="' + G + '" stroke-width="1.8" stroke-linecap="round"/>' }, hall: { brick: '#a5604a', brick2: '#b56d55', roof: '#8f8078', shut: '#6f8f7c', red: '#d98591', trim: '#fff1dd' },
      bridge: { steel: '#7a5136', dark: '#4a2e1b', rail: '#fff1dd', lamp: '#ffd9a0' }, onFront: '<path d="M0 206Q320 197 720 208T1420 205T1920 206V210Q1600 210 1420 209T720 212T0 210Z" fill="#d9a55c"/>' });
  };
  SCENE.zaterdagochtend = function () { // alleen een gesneden band onderin, zoals de letters van het logo
    return '<path d="M0 198H1296L1280 220H0ZM1536 198H1920V220H1520Z" fill="' + DZO.p + '"/><path d="M1326 198H1506L1490 220H1310Z" fill="' + DZO.t + '"/>';
  };
  SCENE.wherevogels = function () { // sportpark: velden, lichtmasten, clubhuis, de tafel van RTV en een reiger langs de Where
    var i, r = seeded(37), G = '#2fc45a', D = '#0a2212', W = '#ffffff', fans = '', win = { fill: ['#0f3a1e', '#124524', '#0c3019'], win: '#d6f7df', dim: '#1a5a31', lit: .4 };
    function row(seed, from, to) { return houses(mix({ base: 176, k: .6 }, mix(win, { seed: seed, from: from, to: to }))); }
    function mast(x) { var o = '<path d="M' + (x - 24) + ' 56L' + (x - 190) + ' 184H' + (x + 190) + 'L' + (x + 24) + ' 56Z" fill="#fff" opacity=".06"/><path d="M' + x + ' 184V60" stroke="#6b8f78" stroke-width="5"/><rect x="' + (x - 28) + '" y="34" width="56" height="28" rx="2" fill="#6b8f78"/>'; for (var k = 0; k < 8; k++) o += '<rect x="' + (x - 24 + (k % 4) * 12.500) + '" y="' + (37 + (k > 3 ? 12 : 0)) + '" width="10" height="9" rx="1" fill="#fff"/>'; return o; }
    function goal(x, d) { var n = ''; for (var k = 1; k < 8; k++) n += 'M' + k * 13 + ' -52V0'; for (k = 1; k < 5; k++) n += 'M0 ' + -k * 11 + 'H104'; return '<g transform="translate(' + x + ' 192) scale(' + d + ' 1)"><path d="' + n + '" stroke="#fff" stroke-width="1" opacity=".5"/><path d="M0 0V-54H104V0" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g>'; }
    // Supporters met sjaals achter het hek
    for (i = 0; i < 27; i++) { var x = 604 + i * 17, up = r() < .4, sk = SKIN[Math.floor(r() * 3)], c = r() < .6 ? G : r() < .5 ? W : '#12181a', y = 158 - (i % 2) * 5; fans += '<path d="M' + (x - 7) + ' 182V' + (y + 6) + 'Q' + x + ' ' + (y - 3) + ' ' + (x + 7) + ' ' + (y + 6) + 'V182Z" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y - 6) + '" r="5.500" fill="' + sk + '"/>' + (up ? '<path d="M' + (x - 6) + ' ' + (y + 6) + 'L' + (x - 11) + ' ' + (y - 14) + 'M' + (x + 6) + ' ' + (y + 6) + 'L' + (x + 11) + ' ' + (y - 14) + '" stroke="' + sk + '" stroke-width="3" stroke-linecap="round"/><path d="M' + (x - 14) + ' ' + (y - 18) + 'h28v6h-28z" fill="' + G + '"/><path d="M' + (x - 7) + ' ' + (y - 18) + 'h7v6h-7zM' + (x + 7) + ' ' + (y - 18) + 'h7v6h-7z" fill="#fff"/>' : ''); }
    var fence = '<path d="M590 172H1078V188H590Z" fill="#fff"/>', b; for (b = 0; b < 8; b++) fence += '<path d="M' + (590 + b * 61) + ' 172h30.500v16h-30.500z" fill="' + G + '"/>';
    var hut = '<path d="M1180 184V104H1452V184Z" fill="#f3f8f4"/><path d="M1168 92H1464V108H1168Z" fill="' + D + '"/><path d="M1180 112H1452V134H1180Z" fill="' + G + '"/><text x="1316" y="129.500" font-family="Arial,sans-serif" font-weight="700" font-size="17" letter-spacing="1.500" fill="' + D + '" text-anchor="middle">DE WHEREVOGELS</text><path d="M1196 144H1262V172H1196ZM1274 144H1340V172H1274ZM1400 144H1440V172H1400Z" fill="#12502a"/><path d="M1200 148H1258V168H1200ZM1278 148H1336V168H1278ZM1404 148H1436V168H1404Z" fill="#fff1c4"/><path d="M1354 142H1386V184H1354Z" fill="' + D + '"/>';
    var tent = '', t; for (t = 0; t < 8; t++) tent += '<path d="M' + (1500 + t * 21) + ' 112h21v11q-10.500 10 -21 0z" fill="' + (t % 2 ? W : G) + '"/>';
    function mic(mx) { return '<path d="M' + mx + ' 156V143" stroke="' + D + '" stroke-width="3"/><rect x="' + (mx - 4) + '" y="130" width="8" height="15" rx="4" fill="' + D + '"/>'; }
    tent = '<path d="M1507 186V112M1661 186V112" stroke="#fff" stroke-width="4.500"/><path d="M1500 113L1584 72L1668 113Z" fill="#fff"/><path d="M1584 72L1668 113H1600Z" fill="#d5e6da"/>' + tent + '<path d="M1526 156H1642V163H1526Z" fill="' + D + '"/><path d="M1532 163H1636V186H1532Z" fill="' + G + '"/><text x="1584" y="180" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="' + D + '" text-anchor="middle">LIVE</text>' + mic(1560) + mic(1608);
    var reed = ''; for (i = 0; i < 15; i++) { var rx = 20 + i * 11 + (i % 3) * 3, rh = 28 + r() * 26; reed += '<path d="M' + n1(rx) + ' 200q' + n1(r() * 6 - 3) + ' ' + n1(-rh / 2) + ' ' + n1(r() * 8 - 3) + ' ' + n1(-rh) + '" fill="none" stroke="' + (i % 2 ? '#5fae5a' : '#83c96f') + '" stroke-width="2.600" stroke-linecap="round"/>' + (i % 4 === 1 ? '<rect x="' + n1(rx - 1) + '" y="' + n1(196 - rh) + '" width="5" height="14" rx="2.500" fill="#8a5a34"/>' : ''); }
    var lines = '<path d="M250 196H1920M1000 196L980 220M1420 196Q1440 208 1430 220" fill="none" stroke="#fff" stroke-width="2.600" opacity=".8"/>';
    return row(131, 200, 600) + row(139, 1080, 1180) + row(149, 1690, 1920) + mast(330) + mast(1477) + mast(1800) + fans + fence + hut + tent +
      '<path d="M0 184H1920V220H0Z" fill="#1d8a3e"/><path d="M420 184H620L600 220H380ZM820 184H1020L1020 220H800ZM1240 184H1440L1470 220H1250ZM1660 184H1860L1910 220H1700Z" fill="#23994a"/>' + lines + goal(268, 1) + goal(1908, -1) +
      '<path d="M0 190H214Q244 204 226 220H0Z" fill="#2f7fa6"/><path d="M30 206H96M120 214H190" stroke="#bfe3f0" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>' + reed + heron(150, 208, 1.080, '#e8eef0', '#ffb938') +
      athlete('keeper', 402, 212, 1.150, 1, '#ffb938', SKIN[0]) + athlete('voetballer', 640, 214, 1.150, -1, G, SKIN[1]) + athlete('loper', 760, 212, 1.150, -1, W, SKIN[2]) + athlete('voetballer', 1130, 214, 1.150, 1, G, SKIN[0]) + athlete('loper', 1500, 214, 1.150, 1, G, SKIN[2]);
  };
  SCENE.wld = function () { // Purmerend in het midden, met de Beemster links en de haven aan het IJsselmeer rechts
    var win = { fill: ['#1b4c5f', '#256077', '#174558', '#2d6b84'], win: '#d5ebf4', dim: '#123b4b', lit: .4 }, P1 = '#256077', P2 = '#123b4b', L = '#d5ebf4', S = '#4897e7';
    function row(seed, from, to, k) { return houses(mix({ base: 182, k: k || .72 }, mix(win, { seed: seed, from: from, to: to }))); }
    var stolp = '<g transform="translate(226 183)"><path d="M-62 0V-34H62V0Z" fill="#2d6b84"/><path d="M-76 -32L-7 -112H7L76 -32Z" fill="' + P1 + '"/><path d="M0 -112H7L76 -32H22Z" fill="#000" opacity=".14"/><path d="M-6 -124H6V-110H-6Z" fill="' + L + '"/><path d="M-18 0V-40L0 -56L18 -40V0Z" fill="' + L + '"/><path d="M-11 0V-34H11V0Z" fill="' + S + '"/><path d="M-50 -24H-32V-10H-50ZM32 -24H50V-10H32Z" fill="' + L + '"/></g>';
    var toren = '<g transform="translate(1498 183)"><path d="M-17 0V-98H17V0Z" fill="#2d6b84"/><path d="M5 -98H17V0H5Z" fill="#000" opacity=".14"/><path d="M-21 -103H21V-96H-21Z" fill="' + L + '"/><path d="M-12 -103V-124H12V-103Z" fill="' + P1 + '"/><path d="M-7 -106V-119H7V-106Z" fill="' + L + '"/><path d="M-15 -123Q-13 -136 -4 -139L0 -164L4 -139Q13 -136 15 -123Z" fill="' + S + '"/><circle cy="-80" r="9" fill="' + L + '"/><path d="M0 -86V-80L4 -77" stroke="' + P2 + '" stroke-width="2" fill="none"/><path d="M-5 -58H5V-42H-5ZM-6 0V-20Q0 -27 6 -20V0Z" fill="' + P2 + '"/></g>';
    return city({ seed: 41, h: win, left: mill(66, 183, 1.25, { body: P1, sail: L, cloth: 'rgba(213,235,244,.35)', win: L, cap: P2 }) + stolp, right: toren + row(77, 1532, 1690, .62), mid: row(47, 590, 690),
      ground: '#0f3b4b', water: '#1c5f8f', ripple: '#9fd3f0', front: '#0b3240',
      hall: { brick: P1, brick2: '#2d6b84', roof: '#1b4c5f', trim: L, green: S, shut: S, win: L, red: '#174558', door: S, stair: '#1b4c5f', dark: P2 },
      statue: { stone: '#2d6b84', stone2: '#4d8aa3', bronze: '#a9cfe0', bronze2: '#86b4c8' }, bridge: { steel: '#86b4c8', dark: '#1b4c5f', rail: '#eaf6fb', lamp: '#fff' },
      onGround: '<path d="M1700 180H1920V220H1700Z" fill="#1c5f8f"/>' + boat(1764, 184, 1.12, S) + boat(1862, 187, 1.3, '#9fd3f0'),
      onFront: '<path d="' + swell(207, 5, 120, 1920) + 'V220H0Z" fill="#1c5f8f"/><path d="' + swell(207, 5, 120, 1920) + '" fill="none" stroke="#9fd3f0" stroke-width="2.5" opacity=".7"/>' });
  };
  function scene(id) { return SCENE[id] ? uri(svg(1920, 220, SCENE[id](), ' preserveAspectRatio="xMidYMax slice"')) : 'none'; }

  /* ================= Bewegende effecten (canvas) ================= */
  function startFx(canvas, kind, density, colors) {
    var ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, unit = W / 1920 < .5 ? .62 : 1, P = [], raf = 0, last = 0, stopped = false, nextBurst = 0;
    function R(a, b) { return a + Math.random() * (b - a); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    var COL = { confetti: ['#ff9a2e', '#ffffff', '#d22c3a', '#2f6bd0', '#ffc44d'], nuts: ['#b06a2c', '#9a5820', '#c27a38'], petals: ['#ffc2d9', '#ffffff', '#ff9cc0', '#ffe0ec'], leaves: ['#e8902c', '#c8501d', '#f0bd4a', '#a8421c'], sun: ['#ffe27a', '#ffffff', '#ffb98a'], fireworks: ['#ffe08a', '#ff7aa8', '#8ad0ff', '#a6ffcf', '#ffffff', '#ffb04d'] };
    function make(first) {
      var p = { x: R(-20, W + 20), y: first ? R(-20, H) : -30, s: R(0, 6.28), k: R(.4, 1.3) };
      if (kind === 'snow') { p.r = R(1.8, 6) * unit; p.v = (18 + p.r * 11) * (unit < 1 ? .8 : 1); p.o = R(.45, .95); }
      if (kind === 'confetti') { p.r = R(6, 12) * unit; p.v = R(55, 120) * unit; p.c = pick(colors || COL.confetti); p.spin = R(1.5, 5); }
      if (kind === 'leaves') { p.r = R(.9, 2) * unit; p.v = R(38, 80) * unit; p.c = pick(COL.leaves); p.spin = R(.5, 1.6); }
      if (kind === 'nuts') { p.r = R(5, 10) * unit; p.v = R(60, 120) * unit; p.c = pick(COL.nuts); p.spin = R(.8, 2.4); p.g = Math.random() < .16; }
      if (kind === 'petals') { p.r = R(4.5, 9) * unit; p.v = R(30, 66) * unit; p.c = pick(colors || COL.petals); p.spin = R(.6, 1.8); p.o = R(.65, .95); }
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
          else if (kind === 'nuts') { // kruidnoten, met hier en daar een goudkleurig muntje
            if (p.g) { ctx.fillStyle = '#f2b632'; ctx.scale(Math.max(.15, Math.abs(Math.cos(p.s * p.spin))), 1); }
            ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.283); ctx.fill(); ctx.fillStyle = p.g ? '#ffe08a' : '#d89350'; ctx.beginPath(); ctx.arc(-p.r * .28, -p.r * .28, p.r * .36, 0, 6.283); ctx.fill();
          }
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
  function recolor(t, skip, only) {
    if (baseCss === null) { baseCss = ''; var ss = document.querySelectorAll('style[data-base]'); for (var i = 0; i < ss.length; i++) baseCss += ss[i].textContent; }
    var c = t.tv, hex = { '#0f0833': c.deep, '#160b48': c.deep, '#1b0f52': c.deep, '#22155f': c.a, '#2c2068': c.b, '#3f327e': c.c, '#06a099': c.accent, '#5fe3d9': c.glow, '#b9b2e6': c.soft };
    var tri = { '27,15,82': c.deep, '44,32,104': c.b, '63,50,126': c.c, '6,160,153': c.accent, '123,107,224': c.glow };
    return baseCss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{([^{}]*)\}/g, function (all, sel, body) {
      if (only && !only.test(sel)) return '';
      if (skip && skip.test(sel)) return sel.indexOf('@') > -1 ? all : '';
      var alpha = /blob\.b/.test(sel) ? .4 : 1;
      var out = body.replace(/#[0-9a-f]{6}/gi, function (h) { return hex[h.toLowerCase()] || h; })
        .replace(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g, function (a, r, g, b, o) { var h = tri[r + ',' + g + ',' + b]; return h ? rgba(h, o * alpha) : a; });
      if (t.lite) { // licht thema: wit wordt donker, schaduwen zachter; rode en witte vlakken blijven zoals ze zijn
        if (!/onair\.on|chip\.live|qr-card|brk|social-icon|#debug/.test(sel)) out = out.replace(/#fff(?![0-9a-f])/gi, c.text).replace(/rgba\(255,\s*255,\s*255,\s*([\d.]+)\)/g, function (a, o) { return rgba(c.text, o < .3 ? o * .8 : Math.min(1, +o + .12)); });
        out = out.replace(/rgba\((?:5,\s*2,\s*25|10,\s*6,\s*40|0,\s*0,\s*0),\s*([\d.]+)\)/g, function (a, o) { return 'rgba(' + (t.shade || '74,46,27') + ',' + n1(o * 5) / 10 + ')'; });
      }
      return sel + '{' + out + '}';
    });
  }

  // Gloeiende letters in de stijl van het programma. Anton is een vrij lettertype dat dicht bij dat van Purmission ligt.
  function neonType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:Anton,Impact,"Arial Black",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.015em;text-shadow:0 0 .12em rgba(255,255,255,.75),0 0 .45em rgba(255,79,176,.75)}';
  }
  // Schuine, smalle sportletters. Barlow Condensed is een vrij lettertype.
  function sportType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,800&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:"Barlow Condensed","Arial Narrow",Arial,sans-serif;font-weight:800;font-style:italic;text-transform:uppercase;letter-spacing:.01em}';
  }
  // Schuin vlak achter de programmanaam, met een oranje rand links en een lijn eronder
  function plate(sel, c, w) {
    return sel + '{position:relative;z-index:0}' + sel + ':after{content:"";position:absolute;z-index:-1;left:0;right:0;top:0;bottom:0;background:' + c.deep + ';border-left:' + w * 2 + 'px solid ' + SPORT[0] + ';border-bottom:' + w + 'px solid ' + SPORT[0] + ';box-shadow:' + w + 'px 0 0 ' + SPORT[1] + ',' + w * 1.5 + 'px 0 0 #fff;-webkit-transform:skewX(-14deg);transform:skewX(-14deg)}';
  }
  // Ronde letters, zoals in het logo van Koffie Lokaal. Nunito is een vrij lettertype.
  function cafeType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@900&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:Nunito,"Arial Rounded MT Bold",Montserrat,Arial,sans-serif;font-weight:900;letter-spacing:0}';
  }
  // Strakke, vierkante letters die bij het DZO-logo passen. Saira is een vrij lettertype.
  function dzoType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Saira:wght@800&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:Saira,"Arial Black",Arial,sans-serif;font-weight:800;letter-spacing:-.01em}';
  }
  // Smalle, stevige sportletters, rechtop. Barlow Condensed is een vrij lettertype.
  function clubType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:"Barlow Condensed","Arial Narrow",Arial,sans-serif;font-weight:800;text-transform:uppercase;letter-spacing:.01em}';
  }
  // Roboto Condensed: het lettertype van wld.nl
  function wldType(sel) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Roboto+Condensed:wght@700;800&display=swap'; document.head.appendChild(l); keep(l);
    return sel + '{font-family:"Roboto Condensed","Arial Narrow",Arial,sans-serif;font-weight:800;letter-spacing:0}';
  }
  function neonBox(w, blur) { return '0 0 0 ' + w + 'px ' + NEON + ',0 0 ' + blur + 'px ' + rgba(NEON, .75) + ',inset 0 0 ' + blur + 'px ' + rgba(NEON, .28); }

  /* ----- TV-overlay (CasparCG kanaal 1). Het schermvullende nieuws blijft bewust in de vaste huisstijl. ----- */
  function tv(id, fx) {
    clear(); var t = get(id); if (!t.tv) return;
    var stage = document.getElementById('stage'), bar = document.getElementById('bar'), card = document.getElementById('card');
    var c = t.tv, e = { w: 192, h: 46, n: 4, sag: 5, scale: .72, top: 8 };
    function g(ph) { return garland(id, { w: e.w, h: e.h, n: e.n, sag: e.sag, scale: e.scale, top: e.top, phase: ph }); }
    var own = STATION ? get(STATION) : null; // de omroep zelf heeft een eigen stijl: dan ook het nieuws
    style(recolor(t, /\.news|#debug/) + (own ? recolor(own, null, /\.news/) + wldType('.news-title,.news-badge,.news-count,.news-station b,.news-wx-temp,.news-wx-text,.news-wx-name,.news-wx-max') + '.news-badge{background:#fff;color:' + own.tv.a + ';letter-spacing:.02em}.news-title{border-left-color:' + own.tv.accent + '}.news-credit b{color:' + own.tv.a + '}' : '') +
      '.label,.shout-label,.nb-role{color:' + c.ink + '}.item .src{color:' + c.a + '}' +
      '.look-edge{position:absolute;left:0;right:0;top:-14px;height:46px;z-index:1;pointer-events:none}' +
      '.look-edge i{position:absolute;left:0;right:0;top:0;height:46px;background-repeat:repeat-x}' +
      '.look-edge .g0{background-image:' + g(t.blink ? 0 : null) + '}' + (t.blink ? '.look-edge .g1{background-image:' + g(1) + '}' : '') +
      (t.blink ? twinkle('lookTw') + '.look-edge .g0{-webkit-animation:lookTw 2.4s ease-in-out infinite;animation:lookTw 2.4s ease-in-out infinite}.look-edge .g1{-webkit-animation:lookTw 2.4s ease-in-out -1.2s infinite;animation:lookTw 2.4s ease-in-out -1.2s infinite}' : '') +
      '.look-edge .cap{top:-3px;height:24px;background-image:' + (id === 'kerst' || id === 'winter' ? snowCap(240, 24) : 'none') + '}' +
      '.bar{overflow:visible}.bar .label{border-radius:14px 0 0 14px}.bar .scroller{border-radius:0 14px 14px 0}.item,.clock,.label{padding-top:12px}.sep{margin-top:12px}' +
      '.card{overflow:visible}.card:before{top:18px;bottom:18px;border-radius:0 4px 4px 0}' +
      '.look-orn{position:absolute;left:-34px;top:-40px;width:92px;height:92px;z-index:3}.look-orn svg{width:100%;height:100%;display:block}' +
      '.social-wrap,.shout-wrap{z-index:2}.look-fx{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none}' +
      (t.neon ? neonType('.pz-title,.nb-name,.cf-title,.cf-sum,.cf-pct,.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0}.np-title,.shout-text,.soon-text,.soon-time,.social-handle{text-shadow:0 0 14px rgba(255,79,176,.6);letter-spacing:.03em}.label{font-size:29px;text-shadow:none;letter-spacing:.04em;padding-left:26px;padding-right:26px}.np-title{line-height:1.3;margin-top:2px;padding:0 6px;margin-left:-6px}.shout-text{line-height:1.4}' +
        '.bar,.card,.soon,.nb,.cf,.qt{box-shadow:' + neonBox(3, 26) + ',0 14px 44px rgba(10,2,18,.5)}.shout,.social{border:3px solid ' + NEON + ';border-bottom:0}.card:before,.soon:before{display:none}.clock{border-right-color:' + NEON + '}' : '') +
      (t.wld ? wldType('.pz-title,.nb-name,.cf-title,.cf-sum,.cf-pct,.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label,.item') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0}.item{font-weight:700;font-size:35px}.label{background:#fff;color:' + c.a + ';font-size:29px;padding:0 22px}.label svg{display:block;width:88px;height:48px}.item .src{font-family:Montserrat,Arial,sans-serif}' +
        '.bar,.card,.soon,.nb,.cf,.qt{border-radius:10px}.bar .label{border-radius:10px 0 0 10px}.bar .scroller{border-radius:0 10px 10px 0}.shout,.social{border-radius:10px 10px 0 0}.np-title{font-size:42px}.nb-name{font-size:66px}.look-orn{left:-44px;top:-42px;width:96px;height:96px}' : '') +
      (t.club ? clubType('.pz-title,.nb-name,.cf-title,.cf-sum,.cf-pct,.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0}.label{font-size:36px;background:#fff;color:' + c.a + ';padding:0 26px 0 22px;border-right:12px solid ' + c.accent + '}.clock{border-right-color:' + c.accent + '}' +
        '.bar,.card,.soon,.nb,.cf,.qt{border-radius:6px}.bar .label{border-radius:6px 0 0 6px}.bar .scroller{border-radius:0 6px 6px 0}.shout,.social{border-radius:6px 6px 0 0}.np-title{font-size:44px}.nb-name{font-size:68px}.shout-text{font-size:42px}.pz-title,.nb-name,.cf-title,.np-title,.shout-text,.soon-text,.social-handle{text-transform:none}.look-orn{left:-60px;top:-34px;width:128px;height:128px}' : '') +
      (t.dzo ? dzoType('.pz-title,.nb-name,.cf-title,.cf-sum,.cf-pct,.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0;border-radius:0;-webkit-transform:skewX(-36deg);transform:skewX(-36deg)}.item{font-weight:700}' +
        // paars vlak met de schuine snede en het turquoise lijntje uit het logo
        '.label{position:relative;z-index:3;background:' + DZO.p + ';color:#fff;padding:0 22px 0 24px}.label svg{display:block}.label:after{content:"";position:absolute;z-index:-1;right:-26px;top:0;bottom:0;width:52px;background:' + DZO.p + ';border-right:7px solid ' + DZO.t + ';-webkit-transform:skewX(-34deg);transform:skewX(-34deg)}' +
        '.clock{background:#fff;padding:0 24px 0 62px;border-right:0}.scroller{background:#fff}.scroller:before{background:linear-gradient(90deg,#fff,rgba(255,255,255,0))}.scroller:after{background:linear-gradient(270deg,#fff,rgba(255,255,255,0))}' +
        '.bar,.card,.soon,.nb,.cf,.qt{border-radius:4px}.bar{border-bottom:0}.bar .label{border-radius:4px 0 0 4px}.bar .scroller{border-radius:0 4px 4px 0}.shout,.social{border-radius:4px 4px 0 0}.cover{border-radius:4px}.cover.empty{background-color:#e6e3f3}' +
        '.nb{background:#fff}.nb-role,.shout-label{background:' + DZO.p + ';color:#fff}.nb-role{border-left:14px solid ' + DZO.t + ';padding-left:20px}.shout-label{border-radius:2px}.look-orn{left:-46px;top:-40px;width:90px;height:90px}' : '') +
      (t.sport ? sportType('.pz-title,.nb-name,.cf-title,.cf-sum,.cf-pct,.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0}.label{font-size:36px;letter-spacing:.02em}.np-title{line-height:1.2;font-size:44px}.shout-text{line-height:1.35}' +
        '.bar,.card,.soon,.nb,.cf,.qt{border-radius:4px;box-shadow:inset 0 -5px 0 ' + SPORT[0] + ',0 14px 38px rgba(2,12,16,.5)}.bar .label{border-radius:4px 0 0 4px}.bar .scroller{border-radius:0 4px 4px 0;box-shadow:inset 0 -5px 0 ' + SPORT[0] + '}.shout,.social{border-top:5px solid ' + SPORT[0] + '}.card:before{top:0;bottom:0;border-radius:4px 0 0 4px}.clock{border-right-color:' + SPORT[0] + '}.look-orn{left:-46px;top:-40px;width:88px;height:88px}' : '') +
      (t.cafe ? cafeType('.pz-title,.nb-name,.cf-title,.cf-sum,.cf-pct,.np-title,.shout-text,.soon-text,.soon-time,.social-handle,.label') + '.look-edge{display:none}.item,.clock,.label{padding-top:0}.sep{margin-top:0;background:' + CAFE.rose + '}.label,.shout-label,.nb-role{background:' + CAFE.esp + ';color:' + CAFE.cream + '}.label{font-size:25px;letter-spacing:.06em;padding:0 24px}.item{font-weight:700}' +
        '.bar,.card,.soon,.nb,.cf,.qt{border-radius:24px;box-shadow:0 0 0 4px #fff8ee,0 14px 36px rgba(74,46,27,.4)}.bar .label{border-radius:24px 0 0 24px}.bar .scroller{border-radius:0 24px 24px 0}.shout,.social{border-top-color:' + CAFE.rose + '}.card:before,.soon:before{background:' + CAFE.rose + '}.clock{border-right-color:' + CAFE.rose + '}.np-title{font-size:38px}.look-orn{left:-46px;top:-44px;width:100px;height:100px}' : ''));
    var edge = keep(el('look-edge', bar));
    edge.innerHTML = '<i class="cap"></i><i class="g0"></i>' + (t.blink ? '<i class="g1"></i>' : '');
    keep(el('look-orn', card)).innerHTML = ornament(id);
    if (fx && t.fx) canvasIn(stage, 1920, 1080, t.fx, t.fx === 'fireworks' ? 50 : 64, 'look-fx', t.fxColors);
  }

  /* ----- Studioschermen (CasparCG kanaal 2) ----- */
  function studio(id, fx) {
    clear(); var t = get(id), stage = document.getElementById('stage');
    if (!t.tv) { // vaste huisstijl: alleen Purmerend onderin
      style('.look-scene{position:absolute;left:0;bottom:0;width:1920px;height:220px;background:' + scene('standaard') + ' center bottom / 1920px 220px no-repeat;opacity:.85;-webkit-transition:-webkit-transform .8s ease,opacity .8s ease;transition:transform .8s ease,opacity .8s ease}.full .look-scene{opacity:.4;-webkit-transform:translateY(120px);transform:translateY(120px)}.dots i{box-shadow:0 0 0 2px rgba(15,8,51,.55)}');
      keep(el('look-scene', stage, true));
      var bl = stage.querySelectorAll('.blob'); for (var j = bl.length - 1; j >= 0; j--) stage.insertBefore(bl[j], stage.firstChild);
      return;
    }
    var c = t.tv;
    function g(ph) { return garland(id, { w: 480, h: 96, n: 8, sag: 17, scale: 1.2, top: 2, phase: ph }); }
    style(recolor(t) + '.prog-chip.own,.prog-chip.own b{color:' + c.ink + '}' +
      '.look-top{position:absolute;left:0;right:0;top:0;height:96px;z-index:3;pointer-events:none}.look-top i{position:absolute;left:0;right:0;top:0;height:96px;background-repeat:repeat-x}' +
      '.look-top .g0{background-image:' + g(t.blink ? 0 : null) + '}' + (t.blink ? '.look-top .g1{background-image:' + g(1) + '}' + twinkle('lookTw') + '.look-top .g0{-webkit-animation:lookTw 3s ease-in-out infinite;animation:lookTw 3s ease-in-out infinite}.look-top .g1{-webkit-animation:lookTw 3s ease-in-out -1.5s infinite;animation:lookTw 3s ease-in-out -1.5s infinite}' : '') +
      '.look-scene{position:absolute;left:0;bottom:0;width:1920px;height:220px;background:' + scene(id) + ' center bottom / 1920px 220px no-repeat;opacity:.9;-webkit-transition:-webkit-transform .8s ease,opacity .8s ease;transition:transform .8s ease,opacity .8s ease}' +
      '.full .look-scene{opacity:.5;-webkit-transform:translateY(120px);transform:translateY(120px)}' +
      '.look-fx{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none}.rings{display:none}.dots i{box-shadow:0 0 0 2px ' + rgba(c.deep, .55) + ';background:' + rgba('#ffffff', .6) + '}.dots i.on{background:' + c.accent + '}' +
      '.look-orn{position:absolute;right:-6px;top:-10px;width:190px;height:190px;-webkit-transform:rotate(10deg);transform:rotate(10deg)}.look-orn svg{width:100%;height:100%}.greet .g-label{padding-right:180px}' +
      (t.neon ? neonType('.w-now h2,.cfs h2,.cfs-sum,.w-temp,.w-max,.s-program .big,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.custom .big,.greet .g-name,.prog') + '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + bricks() + '}' +
        '.s-program .big{display:inline-block;position:relative;font-size:190px;line-height:1.24;padding:4px 70px 8px 130px;margin-left:90px;border-radius:34px;box-shadow:' + neonBox(7, 46) + '}' +
        '.s-program .big:before{content:"";position:absolute;left:-150px;top:-60px;width:330px;height:370px;background:' + uri(ornament(id)) + ' center / contain no-repeat}.s-program .when{margin-top:64px}' +
        '.np-title{line-height:1.3;max-height:232px;padding:0 10px;margin-left:-10px}.req-text .big{line-height:1.2}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:700;text-shadow:none}.prog{letter-spacing:.03em}' +
        '.cover,.prow.own{box-shadow:' + neonBox(4, 30) + '}.look-top i{background-position:0 0}' : '') +
      (t.wld ? wldType('.w-now h2,.cfs h2,.cfs-sum,.w-temp,.w-max,.w-dname,.s-program .big,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.up-title,.ptitle,.custom .big,.greet .g-name,.prog') + '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + wldWall() + '}.blob.a{opacity:.3}' +
        '.station svg{display:block;width:166px;height:90px}.prog{font-size:46px}.station.logo+.prog:not(:empty){margin:0 0 0 34px;padding-left:34px;border-left:4px solid ' + c.accent + ';line-height:1.9}.head>div:first-child{display:-webkit-box;display:flex;-webkit-box-align:center;align-items:center}.station:not(.logo){margin-right:28px}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:700}.ptitle{font-size:44px}.cover{border-radius:14px}.prow,.w-day{border-radius:14px}.qr-hint,.qr-fallback{color:' + c.a + '}.dots i.on{background:' + c.accent + '}.chip.live,.pbadge{color:#fff}' : '') +
      (t.club ? clubType('.w-now h2,.cfs h2,.cfs-sum,.w-temp,.w-max,.w-dname,.s-program .big,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.up-title,.ptitle,.custom .big,.greet .g-name,.prog') + '.look-orn{right:34px;top:34px;width:170px;height:170px;-webkit-transform:none;transform:none}' + clubStudio(id, fx) +
        '.np-title{font-size:108px;line-height:1.02;max-height:230px}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:700}.ptitle{font-size:46px}.prow,.w-day,.cover,.qr-card{border-radius:8px}.prow,.w-day{background:rgba(3,14,7,.55)}.qr-hint,.qr-fallback{color:' + c.a + '}.chip.live,.pbadge{color:#fff}' : '') +
      (t.dzo ? dzoType('.w-now h2,.cfs h2,.cfs-sum,.w-temp,.w-max,.w-dname,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.up-title,.ptitle,.custom .big,.greet .g-name,.prog,.s-program .when') + '@-webkit-keyframes dzoz{from{-webkit-transform:scale(1)}to{-webkit-transform:scale(1.08)}}@keyframes dzoz{from{transform:scale(1)}to{transform:scale(1.08)}}' +
        '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;background:radial-gradient(ellipse at 50% 42%,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 62%),' + veil(.72, .3, .42, '255,255,255') + ' center / cover no-repeat;-webkit-animation:dzoz 45s ease-in-out infinite alternate;animation:dzoz 45s ease-in-out infinite alternate}.blob{display:none}.look-scene,.full .look-scene{opacity:1;-webkit-transform:none;transform:none}' +
        // het logo groot in beeld, zoals in hun eigen vormgeving
        '.s-program .big{font-size:0;line-height:0}.s-program .big:before{content:"";display:block;width:1180px;height:427px;margin:-20px auto 0;background:' + uri(dzo(DZO.p, '#0f978e', true)) + ' center / contain no-repeat}.s-program .when{display:inline-block;margin-top:38px;padding:12px 62px 14px;background:#fff;font-size:46px;-webkit-clip-path:polygon(44px 0,100% 0,calc(100% - 44px) 100%,0 100%);clip-path:polygon(44px 0,100% 0,calc(100% - 44px) 100%,0 100%)}.s-program .where{display:none}.s-program .chip{display:table;margin:26px auto 0;border-radius:4px}' +
        // inhoud op witte vlakken met een schuine hoek
        '.np,.req,.up,.custom,.weather,.sched,.cfs{-webkit-box-sizing:border-box;box-sizing:border-box;background:rgba(255,255,255,.92);padding:40px 60px;-webkit-clip-path:polygon(0 0,100% 0,100% 86%,94% 100%,0 100%);clip-path:polygon(0 0,100% 0,100% 86%,94% 100%,0 100%)}.weather{padding:26px 48px}.up{padding:30px 60px}.custom{padding:80px 120px}.w-main svg{color:#6d60a8}.w-day svg{color:#6d60a8}.w-day,.prow{border-radius:4px}.prow{background:rgba(255,255,255,.92)}.prow.own{background:#fff;border-color:' + DZO.t + '}.prow.now{border-color:#e0245e}' +
        '.ag-row{background:rgba(255,255,255,.92);border-radius:4px}.ag-date{border-radius:4px}.ph-one img{border-color:#fff;border-radius:4px}.cover{border-radius:4px;box-shadow:none}.cover.empty{background-color:#e6e3f3}.w-now{margin-right:44px}.w-max{margin-left:8px}.qr-card{border-radius:4px;box-shadow:none}.qr-hint,.qr-fallback{color:' + DZO.p + '}.chip.live,.pbadge{color:#fff}.pbadge{border-radius:4px}.onair{border-radius:4px;background:rgba(255,255,255,.6)}.onair.on{background:#e0245e}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:800}' +
        '.dots i{border-radius:0;-webkit-transform:skewX(-34deg);transform:skewX(-34deg);background:rgba(64,50,125,.4);box-shadow:none}.dots i.on{background:' + DZO.p + '}.greet{border-radius:4px}.greet:before{background:' + DZO.t + '}.greet-wrap{background:rgba(40,31,84,.6)}.look-orn{right:36px;top:36px;width:120px;height:120px;-webkit-transform:none;transform:none}' : '') +
      (t.sport ? sportType('.w-now h2,.cfs h2,.cfs-sum,.w-temp,.w-max,.s-program .big,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.custom .big,.greet .g-name,.prog') + '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + slants() + '}' + plate('.s-program .big', c, 12) +
        '.s-program .big{display:inline-block;font-size:190px;line-height:1.05;white-space:nowrap;letter-spacing:0;padding:22px 80px 34px 250px;margin-left:70px;color:#fff}' +
        '.s-program .big:before{content:"";position:absolute;left:42px;top:50%;width:186px;height:186px;margin-top:-99px;background:' + uri(svg(100, 100, '<g transform="translate(50 50) rotate(14)">' + ball(46) + '</g>')) + ' center / contain no-repeat}.s-program .when{margin-top:66px}' +
        '.np-title{line-height:1.12;max-height:232px}.req-text .big{line-height:1.08}.prog{font-size:46px}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:700;font-style:normal;text-transform:none}' +
        '.cover{border-radius:6px;box-shadow:-14px 0 0 ' + SPORT[0] + ',0 24px 60px rgba(2,12,16,.5)}' : '') +
      (t.cafe ? cafeType('.w-now h2,.cfs h2,.cfs-sum,.w-temp,.w-max,.np-title,.req-text .big,.sched h2,.dayview h2,.up h2,.custom .big,.greet .g-name,.prog,.s-program .big') + '.look-wall{position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + cafeWall() + '}.blob.b{background:radial-gradient(circle,rgba(235,163,174,.28) 0%,rgba(235,163,174,0) 65%)}.blob.a{opacity:.3}' +
        '.s-program{margin-top:-30px}.s-program .big{position:relative;width:860px;margin:0 auto;padding-top:216px;font-size:92px;line-height:1.12;letter-spacing:.24em;text-indent:.24em;text-transform:uppercase;color:' + CAFE.gold + ';background:linear-gradient(' + CAFE.gold + ',' + CAFE.gold + ') 40px 435px / 100px 5px no-repeat,linear-gradient(' + CAFE.gold + ',' + CAFE.gold + ') 720px 435px / 100px 5px no-repeat}.s-program .big::first-line{font-size:148px;letter-spacing:.14em;color:' + CAFE.esp + '}' +
        '.s-program .big:before{content:"";position:absolute;left:50%;top:0;width:270px;height:210px;margin-left:-135px;background:' + emblem(CAFE.esp, CAFE.gold) + ' center / contain no-repeat}.s-program .when{margin-top:14px;font-size:40px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#93300f}.s-program .where{font-size:34px;margin-top:8px}.chip{margin-top:20px;font-size:30px;padding:12px 34px}.chip.live,.pbadge{color:#fff}' +
        '.np-title{line-height:1.15;max-height:212px}.dayview h2 small{font-family:Montserrat,Arial,sans-serif;font-weight:700}.qr-hint,.qr-fallback{color:' + CAFE.esp + '}.cover{border-radius:40px;box-shadow:0 0 0 12px #fff8ee,0 26px 60px rgba(74,46,27,.35)}.eq i:nth-child(2),.dots i.on{background:' + CAFE.rose + '}.greet:before{background:' + CAFE.rose + '}.greet-wrap{background:rgba(35,21,12,.66)}.dots i{background:' + rgba(CAFE.esp, .32) + ';box-shadow:0 0 0 2px rgba(255,248,238,.6)}.dots i.on{background:' + CAFE.rose + '}' : ''));
    keep(el('look-scene', stage, true)); if (t.neon || t.sport || t.cafe || t.wld || t.dzo || t.club) keep(el('look-wall', stage, true));
    if (fx && t.fx && !t.club) canvasIn(stage, 1920, 1080, t.fx, t.fx === 'fireworks' ? 60 : t.fx === 'sun' ? 34 : 80, 'look-fx', t.fxColors);
    // volgorde: achtergrondvlekken, decor, effect, inhoud
    var blobs = stage.querySelectorAll('.blob'); for (var i = blobs.length - 1; i >= 0; i--) stage.insertBefore(blobs[i], stage.firstChild);
    var wall = stage.querySelector('.look-wall'); if (wall) stage.insertBefore(wall, stage.firstChild);
    if (t.club) wall.innerHTML = '<i class="wv-cl"></i><i class="wv-lt"></i><i class="wv-sc"></i><i class="wv-bl"></i>';
    keep(el('look-top', stage)).innerHTML = '<i class="g0"></i>' + (t.blink ? '<i class="g1"></i>' : '');
    keep(el('look-orn', stage.querySelector('.greet'))).innerHTML = ornament(id);
  }

  /* ----- Luisterapp ----- */
  function appVars(t, m) {
    var c = t.tv, v = t[m], dark = m === 'dark';
    return '--brand:' + c.c + ';--brand-dark:' + c.a + ';--brand-light:' + v.brandLight + ';--teal:' + c.accent + ';--teal-ink:' + v.teal + ';--bg:' + v.bg + ';--surface-2:' + v.surface2 + ';--line:' + v.line + ';--accent:' + v.accent + ';' +
      (dark ? '--surface:' + v.surface + ';--muted:' + v.muted + ';' : '') +
      '--hero:linear-gradient(135deg,' + (dark ? c.deep : c.a) + ' 0%,' + c.b + ' 55%,' + (dark ? c.b : c.c) + ' 100%);' +
      (t.club ? '--brand:#2a8a4d;--brand-dark:#1c6b3a;--hero:linear-gradient(to bottom,#1f7a44 0%,#2f8c52 100%);' : '') +
      // licht thema: overdag een crème kop met donkere letters, in de donkere weergave andersom
      (t.dzo ? '--brand:#40327d;--brand-dark:' + (dark ? '#1d153f' : '#2e2360') + ';--ht:' + (dark ? '#ffffff' : '#2e2360') + ';--hg:' + (dark ? '#5fe0d6' : '#08776f') + ';--hb:' + (dark ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.75)') + ';' + (dark ? '--hero:#1d153f;' : '') +
        '--emb:' + uri(dark ? dzo('#fff', '#3fd0c5', true) : dzo(DZO.p, '#0f978e', true)) + ';--wall:' + (dark ? veil(.86, .74, .8, '29,21,63') : veil(.8, .58, .66, '255,255,255')) + ';' :
      t.lite ? '--brand:#3a2417;--brand-dark:' + (dark ? '#322115' : c.text) + ';--ht:' + (dark ? '#fdf1e2' : c.text) + ';--hg:' + (dark ? '#e8b46a' : c.glow) + ';--hb:' + (dark ? 'rgba(253,241,226,.14)' : rgba(c.text, .08)) + ';' + (dark ? '--hero:linear-gradient(135deg,#1c110a 0%,#2e1c11 55%,#40271c 100%);' : '') : '') +
      (t.cafe ? '--emb:' + emblem(dark ? '#fdf1e2' : CAFE.esp, dark ? '#e0a656' : CAFE.gold) + ';--wall:' + cafeWall(dark) + ';--lok:' + (dark ? '#e0a656' : '#a06a1e') + ';' : '');
  }
  function app(id, fx) {
    clear(); var t = get(id), root = document.documentElement;
    root.setAttribute('data-look', t.id);
    if (!t.tv) { root.removeAttribute('data-bar'); return; }
    var c = t.tv; var bar = t.club ? '#1f7a44' : c.a; root.setAttribute('data-bar', bar);
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', bar);
    function g(ph) { return garland(id, { w: 220, h: 52, n: 6 + (id === 'koningsdag' || id === 'voetbal' ? 2 : 0), sag: 8, scale: .68, top: 1, phase: ph }); }
    var r = ':root[data-look="' + id + '"]';
    style(r + '{' + appVars(t, 'light') + '}@media (prefers-color-scheme:dark){' + r + ':not([data-theme="light"]){' + appVars(t, 'dark') + '}}' + r + '[data-theme="dark"]{' + appVars(t, 'dark') + '}' +
      '.hero-eyebrow,.hero-next span{color:' + c.glow + '}.play{color:' + c.ink + '}.hero::after{display:none}' +
      '.hero,.lock-hero{position:relative;overflow:hidden;padding-top:46px}.hero{padding-bottom:118px}.lock-hero{padding-bottom:128px;padding-top:70px}.lock-hero>*{position:relative;z-index:1}' +
      '.look-top{position:absolute!important;left:0;right:0;top:0;height:52px;z-index:0!important;pointer-events:none}.look-top i{position:absolute;left:0;right:0;top:0;height:52px;background-repeat:repeat-x;background-position:top center}' +
      '.look-top .g0{background-image:' + g(t.blink ? 0 : null) + '}' + (t.blink ? '.look-top .g1{background-image:' + g(1) + '}' + twinkle('lookTw') + '@media (prefers-reduced-motion:no-preference){.look-top .g0{animation:lookTw 3s ease-in-out infinite}.look-top .g1{animation:lookTw 3s ease-in-out -1.5s infinite}}' : '') +
      '.look-scene{position:absolute!important;left:0;right:0;bottom:44px;height:64px;z-index:0!important;background:' + scene(id) + ' center bottom / auto 64px repeat-x;pointer-events:none}.look-scene:after{content:"";position:absolute;left:0;right:0;top:100%;height:50px;background:' + ({ kerst: 'linear-gradient(#dcebf1,var(--bg))', pasen: '#4f9a3c', sinterklaas: '#2b060d', voetbal: '#17813a', oudennieuw: '#0e1336', winter: 'linear-gradient(#ffffff,var(--bg))', lente: '#478f2d', koningsdag: '#6e2a05', zomer: '#0a6a86', herfst: '#3b1c0a', purmission: '#12051c', purmerendsport: '#c9500f', koffielokaal: '#4a2e1b', wld: '#1c5f8f', zaterdagochtend: '#40327d', wherevogels: '#1d8a3e' })[id] + '}' +
      '.look-fx{position:absolute!important;left:0;top:0;width:100%;height:100%;z-index:0!important;pointer-events:none}' +
      '.now-card{position:relative}.look-orn{position:absolute;left:-9px;top:-17px;width:38px;height:38px;pointer-events:none;-webkit-filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45));filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45))}.look-orn svg{width:100%;height:100%;display:block}' +
      (t.neon ? neonType('.hero h1') + '.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;background:' + bricks() + ' 0 0 / 84px 42px;pointer-events:none}' +
        '.hero h1{display:inline-block;position:relative;font-size:clamp(1.7rem,8.4vw,2.5rem);line-height:1.3;margin:20px 0 12px 32px;padding:3px 18px 4px 46px;border-radius:13px;box-shadow:' + neonBox(3, 18) + '}' +
        '.hero h1:before{content:"";position:absolute;left:-40px;top:50%;width:92px;height:102px;margin-top:-53px;background:' + uri(ornament(id)) + ' center / contain no-repeat}' : '') +
      (t.wld ? wldType('.hero h1,.lock-hero h1') + '.hero h1{font-size:clamp(2rem,9vw,2.9rem);line-height:1.08}.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;background:' + wldWall() + ' center / cover no-repeat;pointer-events:none}.station{font-size:0;gap:0}.station-dot{display:none}.station:before{content:"";width:92px;height:50px;background:' + uri(logo('#fff')) + ' center / contain no-repeat}' : '') +
      (t.club ? clubType('.hero h1') + clubApp(id, fx) : '') +
      (t.dzo ? '.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;background:var(--wall) center / cover no-repeat;pointer-events:none}.hero h1{font-size:0;line-height:0;margin:14px 0 14px}.hero h1:before{content:"";display:block;width:min(292px,82vw);height:106px;background:var(--emb) left center / contain no-repeat}.hero .when,.hero-desc{opacity:1!important;font-weight:600}' : '') +
      (t.sport ? sportType('.hero h1') + '.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;background:' + slants() + ' center / cover no-repeat;pointer-events:none}' + plate('.hero h1', c, 4) +
        '.hero h1{display:inline-block;font-size:clamp(1.9rem,9vw,2.9rem);line-height:1;max-width:calc(100% - 34px);margin:20px 0 18px 16px;padding:12px 20px 16px 78px;color:#fff}' +
        '.hero h1:before{content:"";position:absolute;left:14px;top:50%;width:56px;height:56px;margin-top:-30px;background:' + uri(svg(100, 100, '<g transform="translate(50 50) rotate(14)">' + ball(46) + '</g>')) + ' center / contain no-repeat}' : '') +
      (t.lite ? r + ' .hero,' + r + ' .lock-hero,' + r + ' .hero-next b{color:var(--ht)}.hero .when,.hero-desc,.hero-next{color:var(--ht);opacity:.88}.hero-eyebrow,.hero-next span{color:var(--hg)}.theme-btn,.status-pill:not(.on),.station-dot,.hero-next{background:var(--hb);color:var(--ht)}.theme-btn:hover{background:var(--hb)}' : '') +
      (t.cafe ? cafeType('.hero h1') + '.look-wall{position:absolute!important;left:0;top:0;right:0;bottom:0;z-index:0!important;background:var(--wall) center / cover no-repeat;pointer-events:none}' +
        '.hero h1{position:relative;font-size:clamp(1.35rem,6.6vw,1.8rem);line-height:1.12;letter-spacing:.2em;text-transform:uppercase;color:var(--lok);max-width:21rem;min-height:92px;padding:9px 0 4px 134px;margin:6px 0 10px}.hero h1::first-line{font-size:clamp(1.9rem,9.4vw,2.6rem);letter-spacing:.09em;color:var(--ht)}' +
        '.hero h1:before{content:"";position:absolute;left:0;top:0;width:118px;height:92px;background:var(--emb) center / contain no-repeat}' : ''));
    function mount() {
      var hero = document.querySelector('.hero, .lock-hero'); if (!hero || root.getAttribute('data-look') !== id) return;
      keep(el('look-scene', hero, true)); if (t.neon || t.sport || t.cafe || t.wld || t.dzo || t.club) keep(el('look-wall', hero, true));
      if (fx && t.fx && !t.club && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        var w = Math.max(320, hero.offsetWidth || 390), h = hero.offsetHeight || 260;
        canvasIn(hero, w, h, t.fx, Math.round(Math.min(70, w / (t.fx === 'sun' ? 22 : 11))), 'look-fx', t.fxColors);
      }
      keep(el('look-top', hero, true)).innerHTML = '<i class="g0"></i>' + (t.blink ? '<i class="g1"></i>' : '');
      var now = document.querySelector('.now-card'); if (now && (!t.show || t.show.event)) keep(el('look-orn', now)).innerHTML = ornament(id);
    }
    if (document.querySelector('.hero, .lock-hero')) mount(); else document.addEventListener('DOMContentLoaded', mount);
  }

  // Klein voorbeeldplaatje voor de beheerpagina
  function thumb(id) {
    var t = get(id), c = t.tv || { a: '#22155f', b: '#2c2068', c: '#3f327e', accent: '#06a099', ink: '#fff', glow: '#5fe3d9' };
    var bg = 'linear-gradient(135deg,' + c.a + ',' + c.c + ')';
    if (!t.tv) bg = scene(id) + ' center bottom / auto 46px repeat-x,' + bg;
    if (t.tv) bg = garland(id, { w: 150, h: 40, n: 4, sag: 6, scale: .62, top: 1, phase: null, tile: 150 }) + ' top center / 150px 40px repeat-x,' + scene(id) + ' center bottom / auto 46px repeat-x,' + bg;
    if (t.dzo) bg = scene(id) + ' center bottom / auto 60px repeat-x,' + veil(.35, .2, .3, '255,255,255').replace(DZO.photo, DZO.photo + ' center / cover');
    if (t.club) bg = garland(id, { w: 150, h: 40, n: 4, sag: 6, scale: .62, top: 1, phase: null, tile: 150 }) + ' top center / 150px 40px repeat-x,' + uri(calm(svg(1920, 220, SCENE.wherevogels(), ' preserveAspectRatio="xMidYMax slice"'))) + ' center bottom / auto 46px repeat-x,linear-gradient(#1f7a44,#3a9a5c)';
    return { background: bg, ornament: ornament(id), accent: c.accent, ink: c.ink, glow: c.glow };
  }

  // Alleen opnieuw opbouwen als er echt iets verandert. ?look=<id> in het adres wint (voorbeelden in de beheerpagina).
  var m = location.search.match(/[?&]look=([\w-]+)/), FORCED = m ? m[1] : null, current = null, STATION = '';
  function use(kind, look) {
    var id = get(FORCED || (look && look.id)).id, fx = !!(look && look.fx), stn = FORCED ? (get(FORCED).station ? FORCED : '') : (look && look.station) || '', key = id + '|' + fx + '|' + stn;
    if (key === current) return; current = key; STATION = stn;
    ({ app: app, tv: tv, studio: studio })[kind](id, fx);
  }
  // Het programma waarvan nu de look aan staat (of null): de pagina's tonen dan die naam
  function lookId() { return current === null ? 'standaard' : current.split('|')[0]; }
  function show() { return current === null ? null : get(current.split('|')[0]).show || null; }
  // De omroep: naam, korte naam en slogan. `logo` alleen als het thema van de omroep zelf in beeld is.
  function station() {
    var s = STATION ? get(STATION).station : { name: 'RTV Purmerend', short: 'RTV Purmerend', line: 'Lokale radio en televisie' };
    return { name: s.name, short: s.short, line: s.line, logo: !!s.logo && !!current && current.split('|')[0] === STATION };
  }
  // Decor van het huidige thema voor een groot scherm (pauzescherm op TV)
  function decor() { var id = lookId(), t = get(id), k = SCENE[t.id] ? t.id : 'standaard', body = svg(1920, 220, SCENE[k](), ' preserveAspectRatio="xMidYMax slice"'); return uri(t.club ? calm(body) : body); }
  window.RadioThemes = { decor: decor, lookId: lookId, list: THEMES, show: show, station: station, logo: logo, get: get, use: use, thumb: thumb };
  // Luisterapp: de server zet het thema al in <html>, zodat er geen flits van de gewone kleuren is
  var h = document.documentElement;
  if (h.getAttribute('data-page') === 'app') use('app', { id: h.getAttribute('data-look') || 'standaard', fx: h.getAttribute('data-look-fx') === '1', station: h.getAttribute('data-station') || '' });
})();
