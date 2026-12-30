// Radio-app server — geen externe packages nodig (alleen Node.js 18+).
// Start:  node server.js      (of: ADMIN_PASSWORD=geheim PORT=3000 node server.js)

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Worker } = require('worker_threads');
const zlib = require('zlib');

// ---------- Instellingen ----------
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'verander-mij';
const STREAM_URL = process.env.STREAM_URL || 'https://radiostream.rtvpurmerend.nl/radiopurmerend_bb';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data'); // op Railway: het pad van het volume
const PUBLIC_DIR = path.join(__dirname, 'public');
const IS_ONLINE = !!(process.env.RAILWAY_ENVIRONMENT || process.env.NODE_ENV === 'production');

if (ADMIN_PASSWORD === 'verander-mij' || ADMIN_PASSWORD.length < 8) {
  if (IS_ONLINE) {
    console.error('❌ Stel een eigen wachtwoord in met ADMIN_PASSWORD (minimaal 8 tekens). De app start niet zonder.');
    process.exit(1);
  }
  console.warn('⚠️  Let op: stel een eigen wachtwoord in met ADMIN_PASSWORD voordat je de app online zet.');
}

// ---------- Opslag (simpele JSON-bestanden) ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
function load(name, fallback) {
  try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name + '.json'), 'utf8')); }
  catch { return fallback; }
}
function save(name, value) {
  const file = path.join(DATA_DIR, name + '.json');
  fs.writeFileSync(file + '.tmp', JSON.stringify(value, null, 2));
  fs.renameSync(file + '.tmp', file);
}
const db = {
  requests: load('requests', []),
  tips: load('tips', []),
  birthdays: load('birthdays', []), // { id, createdAt, status, name, age, date, from, message }
  rundowns: load('rundowns', []), // draaiboeken: { id, date, program, start, end, createdBy, items: [{ id, time, title, guest, role, note, done }] }
  settings: {
    programName: 'Thomas In De Middag',
    tagline: 'Elke zaterdagmiddag van 12:00 tot 14:00',
    schedule: { day: 6, start: 12, end: 14 }, // dag 0 = zondag … 6 = zaterdag; uren in Nederlandse tijd
    requestsOpen: true,
    manualNowPlaying: null, // { title, artist, cover, setAt }
    recognizeLimit: 0,     // hoogste aantal herkenningen per maand (0 = geen limiet)
    recognizeService: 'audd', // 'audd' (betaald, officieel) of 'shazam' (gratis, niet officieel)
    recognizeFallback: true,  // geeft Shazam een fout, dan AudD gebruiken
    recognizeMode: 'show', // muziekherkenning: 'show' = alleen tijdens je uitzending, 'always' = altijd, 'off' = uit
    ...load('settings', {}),
  },
};
// Tickertape (TV Vormgeving) — standaardwaarden aanvullen zonder bestaande keuzes te overschrijven
db.settings.ticker = {
  visible: false,           // in beeld (CasparCG play/stop kan dit lokaal overrulen)
  label: 'RTV PURMEREND',
  speed: 110,               // pixels per seconde
  showClock: true,
  items: [
    { id: 'welkom', text: 'Welkom bij Thomas In De Middag – elke zaterdag van 12:00 tot 14:00', on: true },
  ],
  ...(db.settings.ticker || {}),
};
// Nieuwsfeeds (RSS/Atom) in de tickertape
if (!Array.isArray(db.settings.ticker.feeds)) db.settings.ticker.feeds = [{ id: 'nos', name: 'NOS', url: 'https://feeds.nos.nl/nosnieuwsalgemeen', on: true }];
if (db.settings.ticker.newsOn === undefined) db.settings.ticker.newsOn = true;
if (db.settings.ticker.weatherOn === undefined) db.settings.ticker.weatherOn = true; // weerbericht tussen de berichten
if (!db.settings.ticker.newsPerFeed) db.settings.ticker.newsPerFeed = 5;
// Social pop-up boven de tickertape (bijv. tijdens de eindtune)
db.settings.social = { platform: 'instagram', handle: '@rtvpurmerend', seconds: 30, visible: false, until: 0, ...(db.settings.social || {}) };
const SOCIAL_PLATFORMS = ['instagram', 'facebook', 'tiktok', 'youtube', 'x', 'website'];
// Groetjes van luisteraars als pop-up boven de tickertape (TV kanaal 1)
db.settings.shoutout = { seconds: 20, visible: false, until: 0, name: '', text: '', song: '', token: 0, ...(db.settings.shoutout || {}) };
// Laatste nieuws: rode balk die tijdelijk de tickertape vervangt
db.settings.breaking = { text: '', seconds: 120, visible: false, until: 0, token: 0, ...(db.settings.breaking || {}) };
// Straks in de uitzending: lijstje met onderwerpen, per stuk of samen als pop-up linksboven
db.settings.upcoming = { items: [], seconds: 15, visible: false, until: 0, token: 0, shown: [], ...(db.settings.upcoming || {}) };
// Naambalk voor gasten: naam + functie linksonder in beeld
db.settings.namebar = { items: [], seconds: 10, visible: false, until: 0, token: 0, shown: null, ...(db.settings.namebar || {}) };
// Pauzescherm: schermvullend, met aftelklok. target = tijdstip in ms waarop het verdergaat
db.settings.pause = { title: 'We zijn zo terug', line: '', minutes: 5, visible: false, until: 0, target: 0, token: 0, ...(db.settings.pause || {}) };
// Quote: een uitspraak van een gast groot onderin beeld
db.settings.quote = { text: '', name: '', seconds: 12, visible: false, until: 0, token: 0, ...(db.settings.quote || {}) };
// Presets per programma: alles voor TV in één keer klaarzetten. list: { id, name, upcoming, guests, label, ticker, platform, handle }
db.settings.presets = { list: [], active: null, previous: null, ...(db.settings.presets || {}) };
// Agenda van Purmerend: dia op het studioscherm en berichten in de tickertape. items: { id, title, date, end, time, place }
db.settings.agenda = { items: [], inbox: [], ticker: true, app: true, submit: true, ...(db.settings.agenda || {}) };
// Fotoalbums voor het studioscherm. active = album dat in beeld komt ('' = geen); event = ook op een uitzenddag met één vaste dia
db.settings.photos = { albums: [], active: '', seconds: 8, event: false, ...(db.settings.photos || {}) };
// Programmapagina's in de luisterapp: { id, name, hosts, about, photo, missed, hide }. push = luisteraars mogen een melding kiezen
db.settings.programPages = { list: [], push: true, ...(db.settings.programPages || {}) };
// Tussenstand van een crowdfunding: balk op TV en dia op het studioscherm. studio: 'event' = alleen op een uitzenddag, 'always' of 'off'
db.settings.crowdfunding = { title: '', goal: 0, raised: 0, url: '', studio: 'event', seconds: 20, visible: false, until: 0, token: 0, ...(db.settings.crowdfunding || {}) };
const euros = n => '€ ' + Math.round(n).toLocaleString('nl-NL');
function crowdView() { // null = nog niets ingevuld
  const c = db.settings.crowdfunding;
  if (!c.goal && !c.raised) return null;
  return { title: c.title || 'Crowdfunding', sum: euros(c.raised), goal: c.goal ? euros(c.goal) : '', pct: c.goal ? Math.floor(c.raised / c.goal * 100) : null, url: c.url };
}
// Contactknoppen in de luisterapp (leeg = knop verbergen)
db.settings.contact = { whatsapp: '0644141415', missedUrl: 'https://rtvpurmerend.nl/radio/gemist', ...(db.settings.contact || {}) };
// Thema (kerst, Koningsdag …). mode: 'standaard', een thema-id, of 'auto' = vanzelf op datum
db.settings.look = { mode: 'standaard', fxApp: true, fxStudio: true, fxTv: false, ...(db.settings.look || {}) };
db.settings.look.programs = { purmission: false, purmerendsport: false, koffielokaal: false, zaterdagochtend: false, wherevogels: true, ...(db.settings.look.programs || {}) };
const LOOKS = ['standaard', 'wld', 'sinterklaas', 'kerst', 'oudennieuw', 'winter', 'lente', 'pasen', 'koningsdag', 'voetbal', 'zomer', 'herfst', 'purmission', 'purmerendsport', 'koffielokaal', 'zaterdagochtend', 'wherevogels'];
// Programma's met een eigen look (zie themes.js): gaat vanzelf aan zolang het programma volgens de programmering bezig is.
const PROGRAM_LOOKS = { purmission: { name: 'Purmission', match: /purmission/i }, purmerendsport: { name: 'Purmerend Sport', match: /purmerend\s*sport/i }, koffielokaal: { name: 'Koffie Lokaal', match: /koffie\s*lokaal/i }, zaterdagochtend: { name: 'De ZaterdagOchtend', match: /zaterdag\s*ochtend/i } };
const LOOK_DATES = [ // [van, t/m, thema] als maand-dag
  ['12-06', '12-26', 'kerst'], ['12-27', '12-31', 'oudennieuw'], ['01-01', '01-03', 'oudennieuw'],
  ['01-04', '02-29', 'winter'], ['03-01', '04-19', 'lente'], ['04-28', '06-20', 'lente'],
  ['04-20', '04-27', 'koningsdag'], ['06-21', '08-31', 'zomer'], ['09-22', '11-30', 'herfst'],
];
// Feestdagen die elk jaar verschuiven; die gaan voor op LOOK_DATES
const VOETBAL_DATES = [['2028-06-09', '2028-07-09'], ['2030-06-08', '2030-07-21']]; // EK 2028 en WK 2030 (mannen)
const isoPlus = (d, n) => new Date(d.getTime() + n * 864e5).toISOString().slice(0, 10);
function easter(y) { // eerste paasdag
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1));
}
function movingLook(date) {
  const y = +date.slice(0, 4), e = easter(y), nov = new Date(Date.UTC(y, 10, 12));
  const intocht = isoPlus(nov, (6 - nov.getUTCDay() + 7) % 7); // landelijke intocht: eerste zaterdag na 11 november
  if (date >= isoPlus(e, -9) && date <= isoPlus(e, 1)) return 'pasen'; // vrijdag voor Palmpasen t/m tweede paasdag
  if (date >= intocht && date <= y + '-12-05') return 'sinterklaas';
  if (VOETBAL_DATES.some(([a, b]) => date >= a && date <= b)) return 'voetbal';
  return null;
}
function currentLook(mode = db.settings.look.mode) {
  if (mode !== 'auto') return LOOKS.includes(mode) ? mode : 'standaard';
  const moving = movingLook(amsterdamDate(0)); if (moving) return moving;
  const md = amsterdamDate(0).slice(5), hit = LOOK_DATES.find(([a, b]) => md >= a && md <= b);
  return hit ? hit[2] : 'standaard';
}
// Uitzenddagen op locatie: het thema gaat die hele dag vanzelf aan en gaat voor op de programma's.
const EVENT_LOOKS = { wherevogels: { date: '2027-03-13' } };
const eventLook = () => Object.keys(EVENT_LOOKS).find(id => EVENT_LOOKS[id].date === amsterdamDate(0) && db.settings.look.programs[id]) || null;
let liveLook = { at: 0, id: null };
function programLook() { // het programma met een eigen look dat nu bezig is, of null
  const ev = eventLook(); if (ev) return ev;
  if (Date.now() - liveLook.at > 2000) {
    const cur = currentProgram().current, hit = cur && Object.keys(PROGRAM_LOOKS).find(id => PROGRAM_LOOKS[id].match.test(cur.title));
    liveLook = { at: Date.now(), id: hit || null };
  }
  return liveLook.id && db.settings.look.programs[liveLook.id] ? liveLook.id : null;
}
const activeLook = () => programLook() || currentLook();
function programLookInfo() { // voor de beheerpagina: wanneer staat het in de programmering?
  const days = programmingDays(7);
  const events = Object.entries(EVENT_LOOKS).filter(([, e]) => e.date >= amsterdamDate(0)).map(([id, e]) => ({ id, date: e.date, on: !!db.settings.look.programs[id], live: programLook() === id, times: [] }));
  return [...events, ...Object.entries(PROGRAM_LOOKS).map(([id, p]) => ({ id, on: !!db.settings.look.programs[id], live: programLook() === id,
    times: days.flatMap(d => d.items.map((x, i) => ({ x, end: x.end || d.items[i + 1]?.time || '' })).filter(({ x }) => p.match.test(x.title)).map(({ x, end }) => ({ day: d.label.split(' ')[0], time: x.time, end }))) }))];
}
const STATIONS = { wld: { name: 'Streekomroep WLD', site: 'https://wld.nl' } }; // thema's waarmee ook de naam van de omroep verandert (zie themes.js)
const stationNow = () => STATIONS[currentLook()] ? currentLook() : '';
const lookFor = where => ({ id: activeLook(), fx: !!db.settings.look[where], station: stationNow() });
// Spamfilter voor aanvragen en tips. 0 = geen limiet.
db.settings.spam = { requestsPerHour: 3, tipsPerHour: 3, birthdaysPerHour: 3, eventsPerHour: 3, words: [], ...(db.settings.spam || {}) };
delete db.settings.companionKey; // Stream Deck-koppeling is verwijderd (zie commit ce258e6)
delete db.settings.ticker.autoNowPlaying; delete db.settings.ticker.autoRequestCta; delete db.settings.ticker.ctaText; // vervangen door de Now Playing-graphic

// Now Playing-graphic rechtsboven (TV Vormgeving)
db.settings.tvNowPlaying = {
  enabled: true,        // automatisch tonen bij een nieuw nummer
  showSeconds: 10,      // hoe lang in beeld
  intervalSeconds: 60,  // komt elke … seconden terug tot de plaat is afgelopen
  showToken: 0,         // wordt opgehoogd bij "Nu tonen"
  ...(db.settings.tvNowPlaying || {}),
};

// Studioschermen (Channel 2 in CasparCG) — vol beeld achter de DJ-plek
db.settings.studio = {
  onAir: 'auto',          // 'auto' = tijdens uitzendtijd, 'on' = altijd aan, 'off' = uit
  showClock: true,
  greetingSeconds: 20,    // hoe lang een groet in beeld blijft
  greeting: null,         // { id, name, text, song, until }
  slideSeconds: 12,       // hoe lang elke dia in beeld staat
  jumpToNowPlaying: true, // bij een nieuw nummer direct naar de Now Playing-dia
  hideNonStop: true,      // "NON-Stop" niet tonen in de programmering
  qrUrl: '',              // leeg = het adres van deze app
  scheduleDays: 7,        // hoeveel dagen vooruit in de programmering
  scheduleMode: 'sequence', // 'sequence' = alle dagen achter elkaar, 'round' = één dag per ronde
  // Tekst midden in beeld op de dia 'Programma'. mode: 'auto' = bij WLD de omroep, anders je programma; 'program', 'station' of 'custom' (title + line)
  center: { mode: 'auto', title: '', line: '', countdown: false },
  headText: '',           // tekst linksboven; leeg = automatisch
  skipEmptyDays: true,    // dagen zonder programma's overslaan
  ...(db.settings.studio || {}),
};
// Dia's: ingebouwde dia's altijd aanwezig, eigen dia's (type 'custom') erbij
const BUILTIN_SLIDES = [
  { id: 'program', type: 'program', on: true },
  { id: 'nowplaying', type: 'nowplaying', on: true },
  { id: 'request', type: 'request', on: true },
  { id: 'schedule', type: 'schedule', on: true },
  { id: 'upnext', type: 'upnext', on: true },
  { id: 'weather', type: 'weather', on: true },
  { id: 'crowdfunding', type: 'crowdfunding', on: true },
  { id: 'agenda', type: 'agenda', on: true },
  { id: 'photos', type: 'photos', on: true },
];
if (!Array.isArray(db.settings.studio.slides)) db.settings.studio.slides = BUILTIN_SLIDES.map(s => ({ ...s }));
for (const b of BUILTIN_SLIDES) if (!db.settings.studio.slides.some(s => s.id === b.id)) db.settings.studio.slides.push({ ...b });
for (const k of ['showNowPlaying', 'showNext', 'showCta', 'ctaText']) delete db.settings.studio[k]; // vervangen door dia's

// ---------- Nu op de radio ----------
// 1) Probeer de titel uit de stream zelf te lezen (ICY-metadata).
// 2) Is die leeg, dan geldt wat de beheerder handmatig heeft ingesteld.
let streamTitle = '';
async function readStreamTitle() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(STREAM_URL, { headers: { 'Icy-MetaData': '1' }, signal: ctrl.signal });
    const metaint = Number(res.headers.get('icy-metaint'));
    if (!metaint) return;
    const reader = res.body.getReader();
    let buf = Buffer.alloc(0);
    while (buf.length < metaint + 1) {
      const { value, done } = await reader.read();
      if (done) return;
      buf = Buffer.concat([buf, Buffer.from(value)]);
    }
    const len = buf[metaint] * 16;
    while (buf.length < metaint + 1 + len) {
      const { value, done } = await reader.read();
      if (done) break;
      buf = Buffer.concat([buf, Buffer.from(value)]);
    }
    reader.cancel().catch(() => {});
    const meta = buf.slice(metaint + 1, metaint + 1 + len).toString('utf8');
    const m = meta.match(/StreamTitle='(.*?)';/);
    streamTitle = m ? m[1].trim() : '';
  } catch { /* stream even niet bereikbaar: laat de vorige waarde staan */ }
  finally { clearTimeout(timer); ctrl.abort(); }
}
readStreamTitle();
setInterval(readStreamTitle, 20000);

// ---------- AerOn-koppeling ----------
// AerOn schrijft na elke trackwissel een exportbestand (zie /beheer → AerOn-koppeling) en
// een klein .bat-script stuurt dat met curl naar POST /api/aeron. Elke wissel komt dus direct binnen.
if (!db.settings.aeronKey) { db.settings.aeronKey = crypto.randomBytes(18).toString('hex'); save('settings', db.settings); }
let aeron = load('aeron', null); // { artist, title, start, length, type, cover, receivedAt, expiresAt }
let aeronLastSignal = aeron?.receivedAt || null;
const coverCache = new Map();

function decodeText(buf) {
  // AerOn kan UTF-8 of Windows-1252 (ANSI) schrijven; probeer UTF-8 eerst.
  const utf8 = buf.toString('utf8');
  return utf8.includes('�') ? new TextDecoder('windows-1252').decode(buf) : utf8.replace(/^﻿/, '');
}
function parseDuration(s) { // "00:03:25", "03:25" of "3:25.4" → seconden
  const parts = String(s || '').trim().split(':').map(Number);
  if (!parts.length || parts.some(isNaN)) return 0;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}
function parseAeron(text) {
  const out = {};
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  for (const l of lines) {
    const m = l.match(/^([A-Z_]+)=(.*)$/);
    if (m) out[m[1].toLowerCase()] = m[2].trim();
  }
  if (!out.title && !out.artist && lines.length >= 2 && !lines[0].includes('=')) { // simpel formaat: regel 1 artiest, regel 2 titel
    out.artist = lines[0]; out.title = lines[1];
  }
  return out;
}
// Nieuwsuitzendingen herkennen (bijv. AerOn: titel "----- Nieuws ----- -- %d", artiest "NOS")
const NEWS_COVER = '/img/nos-nieuws.jpg';
function tidyTitle(t) { // niet-ingevulde AerOn-plaatshouders (%d, %t …) en sierstreepjes weghalen
  return String(t || '').replace(/%[a-z]\b/gi, ' ').replace(/^[\s\-–—_=*|]+|[\s\-–—_=*|]+$/g, '').replace(/\s*[-–—_=*]{2,}\s*/g, ' ').replace(/\s+/g, ' ').trim();
}
function newsInfo(artist, title) {
  const a = tidyTitle(artist), t = tidyTitle(title);
  const isNos = /^nos\b/i.test(a) || /^nos\b/i.test(t);
  const isNews = /^(nos\s*)?(radio\s*)?(nieuws|journaal)(\s*(uitzending|update|bulletin|\d{1,2}([:.]\d{2})?( uur)?))?$/i.test(t);
  if (isNos && !isNews && !/nieuws|journaal|news/i.test(t)) return null; // andere NOS-items (bijv. sport) laten zoals ze zijn
  if (!isNos && !isNews) return null;
  if (isNos) return { title: 'NOS Nieuws', artist: 'Het laatste nieuws', cover: NEWS_COVER, news: true };
  return { title: 'Nieuws', artist: a, cover: '', news: true };
}
function decorateNowPlaying(np) { // nieuws netjes tonen, rommel uit titels halen
  if (!np || !np.title) return np;
  const n = newsInfo(np.artist, np.title);
  if (n) return { ...np, ...n };
  const t = tidyTitle(np.title);
  return t && t !== np.title ? { ...np, title: t } : np;
}
async function lookupCover(artist, title) {
  if (newsInfo(artist, title)) return ''; // geen willekeurige platenhoes bij het nieuws
  const key = (artist + '|' + title).toLowerCase();
  if (coverCache.has(key)) return coverCache.get(key);
  let cover = '';
  try {
    const r = await fetch('https://api.deezer.com/search?limit=1&q=' + encodeURIComponent(`artist:"${artist}" track:"${title}"`));
    cover = (await r.json()).data?.[0]?.album?.cover_medium || '';
    if (!cover) {
      const r2 = await fetch('https://api.deezer.com/search?limit=1&q=' + encodeURIComponent(`${artist} ${title}`));
      cover = (await r2.json()).data?.[0]?.album?.cover_medium || '';
    }
  } catch {}
  if (coverCache.size > 500) coverCache.clear();
  coverCache.set(key, cover);
  return cover;
}
const MANUAL_TTL = 20 * 60 * 1000; // handmatig ingesteld nummer verdwijnt na 20 minuten

// ---------- Playlist (vooraf opgebouwd, voor betrouwbaar "Nu op de radio") ----------
// items: { id, title, artist, cover, duration (sec), played }
// currentId + startedAt = wat er nu speelt. auto = na afloop automatisch het volgende nummer.
const playlist = { items: [], currentId: null, startedAt: null, auto: false, ...load('playlist', {}) };
const savePlaylist = () => save('playlist', playlist);

async function lookupTrack(artist, title) { // hoes + lengte via Deezer
  try {
    const r = await fetch('https://api.deezer.com/search?limit=1&q=' + encodeURIComponent(`artist:"${artist}" track:"${title}"`));
    let t = (await r.json()).data?.[0];
    if (!t) t = (await (await fetch('https://api.deezer.com/search?limit=1&q=' + encodeURIComponent(`${artist} ${title}`))).json()).data?.[0];
    return t ? { cover: t.album?.cover_medium || '', duration: t.duration || 0 } : { cover: '', duration: 0 };
  } catch { return { cover: '', duration: 0 }; }
}
function playlistCurrent() {
  const it = playlist.items.find(i => i.id === playlist.currentId);
  if (!it || !playlist.startedAt) return null;
  const endsAt = playlist.startedAt + (it.duration ? (it.duration + 30) * 1000 : MANUAL_TTL);
  return Date.now() < endsAt ? it : null; // na afloop (+30 s marge) niet meer tonen
}
function playlistStart(id) {
  const it = playlist.items.find(i => i.id === id);
  if (!it) return false;
  const prev = playlist.items.find(i => i.id === playlist.currentId);
  if (prev) prev.played = true;
  it.played = true;
  playlist.currentId = id;
  playlist.startedAt = Date.now();
  savePlaylist();
  return true;
}
function playlistUpcoming() { // het nummer dat hierna komt (voor "Hierna" op het studioscherm)
  if (!playlist.items.length) return null;
  const idx = playlist.items.findIndex(i => i.id === playlist.currentId);
  const after = playlist.items.slice(idx + 1);
  return after.find(i => !i.played) || after[0] || null;
}
function playlistNext() {
  const idx = playlist.items.findIndex(i => i.id === playlist.currentId);
  // het eerstvolgende nummer na het huidige dat nog niet gespeeld is (anders gewoon het volgende)
  const after = playlist.items.slice(idx + 1);
  const next = after.find(i => !i.played) || after[0];
  if (next) return playlistStart(next.id);
  const prev = playlist.items.find(i => i.id === playlist.currentId);
  if (prev) prev.played = true;
  playlist.currentId = null; playlist.startedAt = null; savePlaylist();
  return false;
}
// Automatisch doorschuiven als het nummer is afgelopen
setInterval(() => {
  if (!playlist.auto || !playlist.currentId || !playlist.startedAt) return;
  const it = playlist.items.find(i => i.id === playlist.currentId);
  if (it && it.duration && Date.now() >= playlist.startedAt + it.duration * 1000) { playlistNext(); broadcastNpTv(false); }
}, 1000);

// ---------- Muziekherkenning ("Shazam" op de stream) via AudD ----------
// Neemt ~10 seconden van de stream op en laat AudD het nummer herkennen.
// Zuinig: als een nummer herkend is, kijkt de server pas weer rond het einde van dat nummer.
const AUDD_TOKEN = process.env.AUDD_API_TOKEN || '';
let recognized = load('recognized', null); // { title, artist, cover, firstSeenAt, expiresAt }
const recogStats = { lastCheck: null, lastResult: '', ...load('recog-stats', {}) }; // + month: 'YYYY-MM', count
let recogTimer = null;

function amsterdamNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Amsterdam', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday), hour: Number(p.hour) + Number(p.minute) / 60 };
}
const recogMonth = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);
const recogUsed = () => recogStats.month === recogMonth() ? recogStats.count || 0 : 0;
const auddFull = () => db.settings.recognizeLimit > 0 && recogUsed() >= db.settings.recognizeLimit;
const recogService = () => db.settings.recognizeService === 'shazam' ? 'shazam' : 'audd';
const recogReady = () => recogService() === 'shazam' || !!AUDD_TOKEN;
const recogLimited = () => recogService() === 'audd' && auddFull(); // de limiet telt alleen AudD; Shazam kost niets
function recognitionActive() {
  if (!recogReady()) return false;
  if (recogLimited()) return false; // maandlimiet bereikt: ook "altijd" en "tijdelijk aan" stoppen
  if (aeronLastSignal && Date.now() - Date.parse(aeronLastSignal) < 15 * 60 * 1000) return false; // AerOn levert al: niet dubbel betalen
  if (playlistCurrent()) return false; // de playlist loopt: herkenning niet nodig
  if (db.settings.recognizeUntil && Date.now() < db.settings.recognizeUntil) return true; // tijdelijk aangezet in de beheerpagina
  if (db.settings.recognizeMode === 'off') return false;
  if (db.settings.recognizeMode === 'always') return true;
  const s = db.settings.schedule, t = amsterdamNow();
  return t.day === s.day && t.hour >= s.start - 0.25 && t.hour < s.end + 0.25; // kwartier marge voor en na
}
async function captureStream(seconds = 10) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), (seconds + 10) * 1000);
  try {
    const res = await fetch(STREAM_URL, { signal: ctrl.signal });
    const kbps = Number(res.headers.get('icy-br')) || 128;
    const want = Math.round(kbps * 1000 / 8 * seconds);
    const reader = res.body.getReader();
    const chunks = []; let size = 0;
    while (size < want) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(Buffer.from(value)); size += value.length;
    }
    reader.cancel().catch(() => {});
    return Buffer.concat(chunks).subarray(0, want);
  } finally { clearTimeout(timer); ctrl.abort(); }
}
// Beide diensten geven hetzelfde terug: { title, artist, cover, durMs, posMs } of null. posMs = waar in het nummer het fragment begon.
function shazamSignature(audio) {
  return new Promise((resolve, reject) => {
    const w = new Worker(path.join(__dirname, 'shazam-worker.js'), { workerData: audio, resourceLimits: { maxOldGenerationSizeMb: 128 } });
    const timer = setTimeout(() => { w.terminate(); reject(new Error('Fout bij Shazam: fragment verwerken duurde te lang')); }, 15000);
    w.once('message', m => { clearTimeout(timer); resolve(m); });
    w.once('error', e => { clearTimeout(timer); reject(new Error('Fout bij Shazam: fragment niet te verwerken')); });
    w.once('exit', () => { clearTimeout(timer); reject(new Error('Fout bij Shazam: fragment niet te verwerken')); }); // telt alleen als er geen bericht was
  });
}
async function recognizeShazam(audio) {
  const sig = await shazamSignature(audio);
  if (!sig) return null;
  const id = () => crypto.randomUUID().toUpperCase();
  let j;
  try {
    const r = await fetch(`https://amp.shazam.com/discovery/v5/nl-NL/NL/iphone/-/tag/${id()}/${id()}?sync=true&webv3=true&sampling=true&connected=&shazamapiversion=v3&sharehub=true&hubv5minorversion=v5.1&hidelb=true&video=v3`, {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'X-Shazam-Platform': 'IPHONE', 'X-Shazam-AppVersion': '14.1.0', 'Accept-Language': 'nl-NL', 'User-Agent': 'radio-app' },
      body: JSON.stringify({ timezone: 'Europe/Amsterdam', signature: { uri: sig.uri, samplems: sig.samplems }, timestamp: Date.now(), context: {}, geolocation: {} }),
    });
    if (!r.ok) throw new Error('antwoord ' + r.status);
    j = await r.json();
    if (!j || !Array.isArray(j.matches)) throw new Error('onbekend antwoord');
  } catch (e) { throw new Error('Fout bij Shazam: ' + (e.name === 'TimeoutError' ? 'geen reactie' : e instanceof SyntaxError ? 'onbekend antwoord' : e.message === 'fetch failed' ? 'niet bereikbaar' : e.message)); }
  const m = j.matches[0], t = j.track;
  if (!m || !t || !t.title) return null;
  if (Math.abs(m.timeskew) > 1e-3 || Math.abs(m.frequencyskew) > 1e-3) return null; // twijfelachtige match: liever niets dan het verkeerde nummer
  let durMs = 0, cover = t.images?.coverart || '';
  if (/^[A-Z0-9]{12}$/i.test(t.isrc || '')) try { // Shazam geeft geen lengte; Deezer wel
    const d = await (await fetch('https://api.deezer.com/track/isrc:' + t.isrc, { signal: AbortSignal.timeout(6000) })).json();
    durMs = (Number(d.duration) || 0) * 1000; cover = cover || d.album?.cover_medium || '';
  } catch {}
  const posMs = Math.max(0, Number(m.offset) || 0) * 1000;
  return { title: t.title, artist: t.subtitle || '', cover, durMs: durMs > posMs ? durMs : 0, posMs };
}
async function recognizeAudd(audio) {
  const form = new FormData();
  if (AUDD_TOKEN !== 'test') form.append('api_token', AUDD_TOKEN); // 'test' = AudD's paar gratis proefherkenningen zonder sleutel
  form.append('return', 'spotify,apple_music,deezer');
  form.append('file', new Blob([audio], { type: 'audio/mpeg' }), 'fragment.mp3');
  // Tellen vóór het versturen: ook een verzoek dat onderweg mislukt kan bij AudD meetellen.
  recogStats.count = recogUsed() + 1;
  recogStats.month = recogMonth();
  recogStats.lastCheck = new Date().toISOString();
  save('recog-stats', recogStats);
  const r = await fetch('https://api.audd.io/', { method: 'POST', body: form });
  const j = await r.json();
  if (j.status !== 'success') throw new Error('Fout bij AudD: ' + (j.error?.error_message || 'onbekend'));
  const res = j.result;
  if (!res || !res.title) return null;
  // AudD's eigen artiest is soms een compilatie of zender ("Easy 97.2"); Spotify/Apple/Deezer zijn betrouwbaarder.
  return {
    artist: res.spotify?.artists?.[0]?.name || res.apple_music?.artistName || res.deezer?.artist?.name || res.artist,
    title: res.spotify?.name || res.apple_music?.name || res.deezer?.title || res.title,
    cover: res.spotify?.album?.images?.[1]?.url || res.apple_music?.artwork?.url?.replace('{w}', '300').replace('{h}', '300') || res.deezer?.album?.cover_medium || '',
    durMs: res.spotify?.duration_ms || res.apple_music?.durationInMillis || (res.deezer?.duration ? res.deezer.duration * 1000 : 0),
    posMs: parseDuration(res.timecode) * 1000, // waar in het nummer het fragment zat
  };
}
async function recognizeOnce() {
  const audio = await captureStream(10);
  recogStats.lastService = recogService(); recogStats.lastNote = '';
  if (recogStats.lastService === 'audd') return recognizeAudd(audio);
  try {
    const r = await recognizeShazam(audio);
    recogStats.lastCheck = new Date().toISOString();
    return r;
  } catch (e) {
    if (!db.settings.recognizeFallback || !AUDD_TOKEN || auddFull()) throw e;
    recogStats.lastService = 'audd'; recogStats.lastNote = e.message;
    return recognizeAudd(audio);
  }
}
let recogRunning = false, recogAgain = false;
async function recognitionTick() {
  if (recogRunning) return; // er loopt al een herkenning; die plant zelf de volgende
  clearTimeout(recogTimer);
  let next = 45; // seconden tot de volgende controle
  if (!recognitionActive()) { recogTimer = setTimeout(recognitionTick, 60000); return; }
  recogRunning = true;
  try {
    const res = await recognizeOnce();
    const now = Date.now();
    if (res && res.title) {
      const { durMs, posMs } = res;
      const remaining = durMs ? Math.max(0, durMs - posMs - 10000) : 0;
      const same = recognized && recognized.title === res.title && recognized.artist === res.artist;
      const cover = res.cover || await lookupCover(res.artist, res.title);
      recognized = {
        title: clean(res.title, 200), artist: clean(res.artist, 200), cover: clean(cover, 500),
        firstSeenAt: same ? recognized.firstSeenAt : new Date(now).toISOString(),
        expiresAt: now + (remaining ? remaining + 40000 : 4 * 60 * 1000),
        endsAt: remaining ? now + remaining + 10000 : null, // verwacht einde van de plaat
        startedAt: same && recognized.startedAt ? recognized.startedAt : (posMs ? now - posMs - 10000 : now),
      };
      recogStats.lastResult = `Herkend: ${recognized.artist} – ${recognized.title}`;
      // Pas rond het einde van het nummer opnieuw kijken (min. 30 s, max. 6 min).
      next = remaining ? Math.min(360, Math.max(30, Math.round(remaining / 1000) + 5)) : 90;
    } else {
      recogStats.lastResult = 'Geen muziek herkend (praatje, jingle of reclame)';
      if (recognized) recognized.expiresAt = Math.min(recognized.expiresAt, now); // geen muziek meer: niets tonen
    }
    save('recognized', recognized);
    save('recog-stats', recogStats);
  } catch (err) {
    const known = /^Fout bij (AudD|Shazam)/.test(err.message || '');
    recogStats.lastResult = known ? err.message : 'Stream of herkenning niet bereikbaar';
    recogStats.lastCheck = new Date().toISOString();
    save('recog-stats', recogStats);
    next = known ? 300 : 60; // bij een fout van de dienst (bijv. tegoed op) rustiger aan
  }
  recogRunning = false;
  if (recogAgain) { recogAgain = false; next = 1; }
  recogTimer = setTimeout(recognitionTick, next * 1000);
}
setTimeout(recognitionTick, 3000);

function nowPlaying() { return decorateNowPlaying(rawNowPlaying()); }
function rawNowPlaying() {
  const now = Date.now();
  const candidates = [];
  // startedAt / endsAt (ms) waar bekend: gebruikt door de Now Playing-graphic om te weten wanneer de plaat afloopt
  if (aeron && aeron.title && now < aeron.expiresAt) {
    const len = parseDuration(aeron.length) * 1000;
    candidates.push({ source: 'aeron', title: aeron.title, artist: aeron.artist, cover: aeron.cover, at: aeron.receivedAt,
      startedAt: Date.parse(aeron.receivedAt), endsAt: len ? Date.parse(aeron.receivedAt) + len : null });
  }
  const pl = playlistCurrent();
  if (pl) candidates.push({ source: 'playlist', title: pl.title, artist: pl.artist, cover: pl.cover, at: new Date(playlist.startedAt).toISOString(),
    startedAt: playlist.startedAt, endsAt: pl.duration ? playlist.startedAt + pl.duration * 1000 : null });
  // Muziekherkenning alleen als reserve: niet als AerOn of je playlist al levert.
  if (recognized && recognized.title && now < recognized.expiresAt && !pl && !(aeron && now < aeron.expiresAt && aeron.title))
    candidates.push({ source: 'recognized', title: recognized.title, artist: recognized.artist, cover: recognized.cover, at: recognized.firstSeenAt,
      startedAt: recognized.startedAt || Date.parse(recognized.firstSeenAt), endsAt: recognized.endsAt || null });
  const m = db.settings.manualNowPlaying;
  if (m && now - Date.parse(m.setAt) < MANUAL_TTL)
    candidates.push({ source: 'manual', title: m.title, artist: m.artist, cover: m.cover, at: m.setAt, startedAt: Date.parse(m.setAt), endsAt: null });
  // De meest recente van AerOn, playlist en handmatig wint, zodat je altijd even kunt overrulen.
  candidates.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  if (candidates[0]) { const { at, ...np } = candidates[0]; return np; }
  if (streamTitle) {
    const [artist, ...rest] = streamTitle.split(' - ');
    return rest.length
      ? { source: 'stream', artist: artist.trim(), title: rest.join(' - ').trim() }
      : { source: 'stream', artist: '', title: streamTitle };
  }
  return null;
}

// ---------- Hulpfuncties ----------
// Inlogsessies op het volume bewaren, zodat je na een update (herstart) ingelogd blijft.
// Alleen een hash van het token wordt opgeslagen; een nieuw wachtwoord maakt alle sessies ongeldig.
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const pwFingerprint = sha('pw:' + ADMIN_PASSWORD);
const storedSessions = load('sessions', { pw: '', list: {} });
// hash → { exp, uid }  (uid 'admin' = hoofdaccount; oude sessies zonder uid zijn van het hoofdaccount)
const sessionMap = new Map((storedSessions.pw === pwFingerprint ? Object.entries(storedSessions.list || {}) : [])
  .map(([h, v]) => [h, typeof v === 'number' ? { exp: v, uid: 'admin' } : v]));
const saveSessions = () => save('sessions', { pw: pwFingerprint, list: Object.fromEntries(sessionMap) });
const sessions = {
  get(token) { const v = sessionMap.get(sha(token)); if (!v) return null; if (v.exp < Date.now()) { sessionMap.delete(sha(token)); saveSessions(); return null; } return v; },
  add(token, uid) { for (const [h, v] of sessionMap) if (v.exp < Date.now()) sessionMap.delete(h); sessionMap.set(sha(token), { exp: Date.now() + SESSION_MS, uid }); saveSessions(); },
  delete(token) { sessionMap.delete(sha(token)); saveSessions(); },
  dropUser(uid) { for (const [h, v] of sessionMap) if (v.uid === uid) sessionMap.delete(h); saveSessions(); },
};

// ---------- Accounts en rechten ----------
// Hoofdaccount: gebruikersnaam (instelbaar) + ADMIN_PASSWORD. Extra accounts met eigen wachtwoord en rechten per onderdeel.
// Wachtwoorden worden alleen als scrypt-hash bewaard, in een apart bestand (niet in de instellingen).
const SECTIONS = ['home', 'luisteraars', 'spamfilter', 'draaiboek', 'playlist', 'verslag', 'tv', 'studio', 'themas', 'fotos', 'agenda', 'programmering', 'programmas', 'aeron', 'instellingen'];
const DEFAULT_PERMS = ['home', 'luisteraars', 'draaiboek', 'playlist', 'verslag', 'tv', 'studio', 'themas', 'fotos', 'agenda']; // zonder Spamfilter, AerOn, Instellingen en Programmering
const accounts = { adminName: 'admin', users: [], ...load('accounts', {}) };
const saveAccounts = () => save('accounts', accounts);
function newSections() { // bestaande accounts krijgen eenmalig de nieuwe onderdelen die bij hun rechten passen
  if (accounts.sections2) return;
  for (const u of accounts.users) {
    if (u.perms.includes('tv')) u.perms.push(...['fotos', 'agenda'].filter(p => !u.perms.includes(p)));
    if (u.perms.includes('programmering') && !u.perms.includes('programmas')) u.perms.push('programmas');
  }
  accounts.sections2 = true; saveAccounts();
}
newSections();
const hashPw = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');
const sameText = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
function publicUser(u) { return { id: u.id, username: u.username, perms: u.perms, createdAt: u.createdAt }; }
function currentUser(req) {
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)admin=([a-f0-9]+)/);
  const sess = m && sessions.get(m[1]);
  if (!sess) return null;
  if (sess.uid === 'admin') return { id: 'admin', username: accounts.adminName, admin: true, perms: SECTIONS.slice() };
  const u = accounts.users.find(x => x.id === sess.uid);
  return u ? { id: u.id, username: u.username, admin: false, perms: u.perms.filter(p => SECTIONS.includes(p)) } : null;
}
// Welk onderdeel is nodig voor een beheer-actie? null = iedereen die is ingelogd, 'admin' = alleen het hoofdaccount
function neededPerms(p) {
  if (p === '/api/admin/data' || p === '/api/admin/logout' || p === '/api/admin/me' || p === '/api/admin/password') return null;
  if (p.startsWith('/api/admin/accounts')) return 'admin';
  if (p === '/api/admin/aeron-files' || p === '/api/admin/aeron-key') return ['aeron'];
  if (p === '/api/admin/now-playing') return ['home', 'luisteraars', 'playlist', 'aeron'];
  if (p === '/api/admin/playlist') return ['playlist', 'luisteraars'];
  if (p === '/api/admin/programming') return ['programmering'];
  if (p === '/api/admin/site-lock') return ['instellingen'];
  if (p === '/api/admin/studio') return ['studio'];
  if (p.startsWith('/api/admin/news') || p === '/api/admin/tv-nowplaying' || p === '/api/admin/social' || p === '/api/admin/ticker' || p === '/api/admin/breaking' || p === '/api/admin/upcoming' || p === '/api/admin/namebar' || p === '/api/admin/presets' || p === '/api/admin/tv-clear' || p === '/api/admin/pause' || p === '/api/admin/quote' || p === '/api/admin/crowdfunding') return ['tv'];
  if (p === '/api/admin/rundown') return ['draaiboek'];
  if (p === '/api/admin/look') return ['themas'];
  if (p === '/api/admin/agenda') return ['agenda'];
  if (p.startsWith('/api/admin/photos')) return ['fotos'];
  if (p.startsWith('/api/admin/programs')) return ['programmas'];
  if (p === '/api/admin/report') return ['verslag'];
  if (p === '/api/admin/shoutout') return ['tv', 'luisteraars'];
  if (p === '/api/admin/spam') return ['spamfilter'];
  if (/^\/api\/admin\/(requests|tips|birthdays)\//.test(p)) return ['luisteraars'];
  if (p === '/api/admin/settings') return null; // per veld gecontroleerd
  return 'admin';
}
// ---------- Wachtwoord op de luisterapp ----------
// Optioneel: luisteraars moeten eerst een (gedeeld) wachtwoord invullen. TV-graphics, AerOn en het beheer blijven gewoon werken.
// Alleen een scrypt-hash wordt bewaard. Het cookie hangt af van die hash, dus een nieuw wachtwoord logt iedereen uit.
const siteLock = { enabled: false, salt: '', hash: '', secret: '', ...load('site-lock', {}) };
if (!siteLock.secret) { siteLock.secret = crypto.randomBytes(24).toString('hex'); save('site-lock', siteLock); }
const SITE_LOCKED = new Set(['/', '/index.html', '/api/info', '/api/search', '/api/requests', '/api/tips', '/api/birthdays', '/api/programs', '/api/push', '/api/agenda']);
const siteToken = () => crypto.createHmac('sha256', siteLock.secret).update('site:' + siteLock.hash).digest('hex');
const siteLockStatus = () => ({ enabled: !!(siteLock.enabled && siteLock.hash), hasPassword: !!siteLock.hash });
function siteUnlocked(req) {
  if (!siteLock.enabled || !siteLock.hash) return true;
  if (currentUser(req)) return true; // wie in het beheer is ingelogd, kan er altijd in
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)site=([a-f0-9]+)/);
  if (!m) return false;
  const a = Buffer.from(m[1]), e = Buffer.from(siteToken());
  return a.length === e.length && crypto.timingSafeEqual(a, e);
}
const siteTries = new Map();
function siteTooMany(req) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now(), list = (siteTries.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  list.push(now); siteTries.set(ip, list);
  return list.length > 10;
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 20000) { reject(new Error('te groot')); req.destroy(); } });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('ongeldige JSON')); } });
  });
}
function readRaw(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('te groot')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });
}
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

// Bescherming tegen bots die heel snel achter elkaar posten: max. 15 pogingen per 10 minuten per IP.
const clientIp = req => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const hits = new Map();
function rateLimited(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  list.push(now); hits.set(ip, list);
  return list.length > 15;
}

// ---------- Spamfilter (instelbaar in Input Luisteraars) ----------
// Limiet per persoon per uur: geteld per IP-adres én per naam, alleen voor inzendingen die zijn doorgekomen.
const sent = new Map(); // 'requests|ip:…' of 'tips|naam:…' → tijdstippen
const spamStats = { limit: 0, words: 0, since: new Date().toISOString() };
const HOUR = 60 * 60 * 1000;
function personKeys(kind, req, name) {
  const keys = [kind + '|ip:' + clientIp(req)];
  const n = normText(name).replace(/\s+/g, ' ').trim();
  if (n) keys.push(kind + '|naam:' + n);
  return keys;
}
function overLimit(kind, req, name) {
  const max = db.settings.spam[kind + 'PerHour'];
  if (!max) return false;
  const now = Date.now();
  return personKeys(kind, req, name).some(k => (sent.get(k) || []).filter(t => now - t < HOUR).length >= max);
}
function countSent(kind, req, name) {
  const now = Date.now();
  for (const k of personKeys(kind, req, name)) sent.set(k, [...(sent.get(k) || []).filter(t => now - t < HOUR), now]);
}
setInterval(() => { const now = Date.now(); for (const [k, l] of sent) if (!l.some(t => now - t < HOUR)) sent.delete(k); }, 10 * 60 * 1000);
// Hoofdletters en accenten maken niet uit: "Kút" telt als "kut".
function normText(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Een woord telt alleen als heel woord ("kut" blokkeert niet "kuttel"); met een * erachter ook als begin van een woord ("kut*").
function blockedWord(...texts) {
  const t = normText(texts.join(' \n '));
  return db.settings.spam.words.some(w => {
    const prefix = w.endsWith('*'), base = normText(w.replace(/\*+$/, '')).trim();
    if (!base) return false;
    return new RegExp(`(^|[^\\p{L}\\p{N}])${escRe(base).replace(/\s+/g, '\\s+')}${prefix ? '' : '(?![\\p{L}\\p{N}])'}`, 'u').test(t);
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
function serveStatic(req, res, pathname) {
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/beheer') pathname = '/admin.html';
  // Eén overlay-pagina voor beide graphics; de pagina kijkt zelf naar het adres welke delen hij toont.
  if (['/tv/overlay', '/tv/ticker', '/tv/nowplaying', '/tv/news'].includes(pathname.replace(/\/+$/, ''))) pathname = '/tv/overlay.html';
  if (pathname.replace(/\/+$/, '') === '/tv/studio') pathname = '/tv/studio.html';
  const file = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, { error: 'Geen toegang' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Niet gevonden' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    if (pathname === '/index.html' || pathname === '/lock.html') { // thema meteen meegeven: geen flits van de gewone kleuren
      const l = lookFor('fxApp'), force = (/[?&]look=([\w-]+)/.exec(req.url) || [])[1], st = force ? (STATIONS[force] ? force : '') : l.station; // ?look= is een voorbeeld in de beheerpagina
      data = data.toString('utf8').replace('data-page="app"', `data-page="app" data-look="${l.id}" data-look-fx="${l.fx ? 1 : 0}" data-station="${st}"`);
      if (st) data = data.replace(/RTV Purmerend/g, STATIONS[st].name).replace('href="https://rtvpurmerend.nl"', `href="${STATIONS[st].site}"`).replace('/img/lockscreen.png', `/img/lockscreen-${st}.png`);
    }
    res.end(data);
  });
}

// ---------- Nieuwsfeeds voor de tickertape ----------
let feedCache = load('ticker-feeds', {}); // feed-id → { fetchedAt, title, items: [{ title, link }], error }
async function fetchFeed(url) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (radio-app tickertape)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' }, signal: ctrl.signal, redirect: 'follow' });
    if (!r.ok) throw new Error('De feed gaf foutcode ' + r.status + '.');
    const xml = (await r.text()).slice(0, 2000000);
    const text = v => decodeEntities(String(v || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    const tag = (block, name) => { const m = block.match(new RegExp('<' + name + '\\b[^>]*>([\\s\\S]*?)</' + name + '>', 'i')); return m ? m[1] : ''; };
    const blocks = xml.match(/<item\b[\s\S]*?<\/item>|<entry\b[\s\S]*?<\/entry>/gi) || [];
    if (!blocks.length) throw new Error('Dit lijkt geen RSS-feed te zijn.');
    const head = xml.slice(0, xml.search(/<item\b|<entry\b/i));
    const items = blocks.slice(0, 30).map(b => {
      const link = text(tag(b, 'link')) || ((b.match(/<link[^>]+href="([^"]+)"/i) || [])[1] || '');
      const pic = (b.match(/<(?:enclosure|media:content|media:thumbnail)\b[^>]*>/gi) || []).find(t => /type="image\//i.test(t) || /^<media:/i.test(t) && !/(?:type|medium)="(?:video|audio)/i.test(t));
      const img = pic ? decodeEntities((pic.match(/url="([^"]+)"/i) || [])[1] || '').replace(/^http:/, 'https:') : '';
      return { title: text(tag(b, 'title')).slice(0, 220), link, img: /^https:\/\//.test(img) ? img : '' };
    }).filter(i => i.title);
    return { title: text(tag(head, 'title')).slice(0, 60), items };
  } finally { clearTimeout(t); }
}
async function refreshFeed(f) {
  try { feedCache[f.id] = { ...(await fetchFeed(f.url)), fetchedAt: Date.now(), error: '' }; }
  catch (e) { feedCache[f.id] = { ...(feedCache[f.id] || { items: [] }), error: e.name === 'AbortError' ? 'De feed reageert niet.' : (e.message || 'Ophalen mislukt.') }; }
}
async function refreshFeeds() {
  const t = db.settings.ticker;
  for (const f of t.feeds) if (f.on) await refreshFeed(f);
  for (const id of Object.keys(feedCache)) if (!t.feeds.some(f => f.id === id)) delete feedCache[id];
  save('ticker-feeds', feedCache);
  broadcastTicker(false);
}
setTimeout(refreshFeeds, 2000);
setInterval(refreshFeeds, 5 * 60 * 1000); // elke 5 minuten het laatste nieuws
function feedStatus() {
  const out = {};
  for (const f of db.settings.ticker.feeds) {
    const c = feedCache[f.id] || {};
    out[f.id] = { count: (c.items || []).length, fetchedAt: c.fetchedAt || 0, error: c.error || '', first: (c.items || [])[0] ? c.items[0].title : '' };
  }
  return out;
}

// ---------- Tickertape: inhoud + live-updates (Server-Sent Events) ----------
let tickerHost = '';
function tickerPayload() {
  const t = db.settings.ticker;
  const today = amsterdamDate(0);
  const msgs = t.items.filter(it => it.on && it.text.trim() && !(it.from && today < it.from) && !(it.to && today > it.to)).map(it => ({ kind: 'msg', text: it.text.trim() }));
  // Nieuws: de feeds om en om (NOS, Sport, NOS, Sport …)
  const perFeed = !t.newsOn ? [] : t.feeds.filter(f => f.on)
    .map(f => ((feedCache[f.id] || {}).items || []).slice(0, t.newsPerFeed).map(n => ({ kind: 'news', src: f.name, text: n.title })));
  const news = [];
  for (let i = 0; perFeed.some(l => i < l.length); i++) for (const l of perFeed) if (l[i]) news.push(l[i]);
  // Afwisselen: bericht, nieuws, bericht, nieuws … Zijn er minder berichten dan koppen, dan komen de berichten opnieuw.
  let items;
  if (!msgs.length || !news.length) items = [...msgs, ...news];
  else {
    items = [];
    const n = Math.max(msgs.length, news.length);
    for (let i = 0; i < n; i++) { items.push(msgs[i % msgs.length]); if (news[i]) items.push(news[i]); }
  }
  const wt = t.weatherOn && weatherTicker(); // het weer één keer per ronde, na het eerste bericht
  if (wt) items = [...items.slice(0, 1), { kind: 'news', src: 'Weer', text: wt }, ...items.slice(1)];
  if (db.settings.agenda.ticker) agendaAhead(3).forEach((a, i) => items.splice(3 + i * 4, 0, { kind: 'news', src: 'Agenda', text: a.when + ': ' + a.title + (a.place ? ' \u2013 ' + a.place : '') })); // verspreid tussen de rest
  const so = db.settings.social, sh = db.settings.shoutout;
  return { visible: t.visible, label: t.label, speed: t.speed, showClock: t.showClock, items,
    social: { visible: !!so.visible, platform: so.platform, handle: so.handle },
    shoutout: { visible: !!sh.visible, name: sh.name, text: sh.text, song: sh.song, token: sh.token, label: sh.label || '' },
    breaking: { visible: !!db.settings.breaking.visible, text: db.settings.breaking.text, token: db.settings.breaking.token },
    upcoming: { visible: !!db.settings.upcoming.visible, items: db.settings.upcoming.shown, token: db.settings.upcoming.token },
    crowdfunding: { visible: !!db.settings.crowdfunding.visible, token: db.settings.crowdfunding.token, ...(crowdView() || {}) },
    pause: { visible: !!db.settings.pause.visible, title: db.settings.pause.title, line: db.settings.pause.line, target: db.settings.pause.target, token: db.settings.pause.token },
    quote: { visible: !!db.settings.quote.visible, text: db.settings.quote.text, name: db.settings.quote.name, token: db.settings.quote.token },
    namebar: { visible: !!db.settings.namebar.visible, name: (db.settings.namebar.shown || {}).name || '', role: (db.settings.namebar.shown || {}).role || '', token: db.settings.namebar.token },
    look: lookFor('fxTv') };
}
const tickerClients = new Set();
let lastTickerJson = '';
function broadcastTicker(force) {
  const json = JSON.stringify(tickerPayload());
  if (!force && json === lastTickerJson) return;
  lastTickerJson = json;
  for (const res of tickerClients) res.write(`data: ${json}\n\n`);
}
setInterval(() => broadcastTicker(false), 5000);
// Social pop-up na de ingestelde tijd automatisch weghalen
setInterval(() => {
  const so = db.settings.social;
  if (so.visible && so.until && Date.now() >= so.until) { so.visible = false; so.until = 0; save('settings', db.settings); broadcastTicker(true); }
  const sh = db.settings.shoutout;
  for (const k of ['breaking', 'upcoming', 'namebar', 'crowdfunding', 'pause', 'quote']) {
    const x = db.settings[k];
    if (x.visible && x.until && Date.now() >= x.until) { x.visible = false; x.until = 0; save('settings', db.settings); broadcastTicker(true); }
  }
  if (sh.visible && sh.until && Date.now() >= sh.until) { sh.visible = false; sh.until = 0; save('settings', db.settings); broadcastTicker(true); }
}, 500);
setInterval(() => { for (const res of [...tickerClients, ...npTvClients]) res.write(': ping\n\n'); }, 25000); // verbinding openhouden

// ---------- Now Playing-graphic: inhoud + live-updates ----------
function npTvPayload() {
  const s = db.settings.tvNowPlaying;
  const np = nowPlaying();
  const track = np && np.title && np.source !== 'stream'
    ? { title: np.title, artist: np.artist || '', cover: np.cover || '', startedAt: np.startedAt || null, endsAt: np.endsAt || null }
    : null;
  return { enabled: s.enabled, showSeconds: s.showSeconds, intervalSeconds: s.intervalSeconds, showToken: s.showToken, track, news: newsPayload(), look: lookFor('fxTv') };
}
const npTvClients = new Set();
let lastNpTvJson = '';
function broadcastNpTv(force) {
  const json = JSON.stringify(npTvPayload());
  if (!force && json === lastNpTvJson) return;
  lastNpTvJson = json;
  const msg = json.slice(0, -1) + `,"serverNow":${Date.now()}}`; // servertijd meesturen tegen klokverschil
  for (const res of npTvClients) res.write(`data: ${msg}\n\n`);
}
setInterval(() => broadcastNpTv(false), 2000); // nieuw nummer binnen ~2 seconden in beeld

// ---------- Nieuws-headlines (TV-overlay) ----------
// Bronnen: rtvpurmerend.nl/nieuws, NOS, NOS Sport en zelf toegevoegde feeds of websites. Elke 10 minuten ververst.
db.settings.news = {
  secondsPerItem: 8,   // hoe lang elke headline in beeld staat
  maxItems: 4,         // bij automatisch kiezen: de nieuwste X
  sources: [           // foto's van anderen staan standaard uit: daar rust auteursrecht op
    { id: 'rtv', name: 'RTV Purmerend', url: 'https://rtvpurmerend.nl/nieuws', type: 'rtv', photos: true, on: true },
    { id: 'nos', name: 'NOS', url: 'https://feeds.nos.nl/nosnieuwsalgemeen', type: 'feed', photos: false, on: true },
    { id: 'nossport', name: 'NOS Sport', url: 'https://feeds.nos.nl/nossportalgemeen', type: 'feed', photos: false, on: false },
  ],
  active: 'rtv',       // de bron die nu openstaat en in beeld komt
  combine: false,      // true = alle bronnen met 'on' achter elkaar
  selections: {},      // bron-id → gekozen id's in volgorde; geen lijst = automatisch de nieuwste maxItems
  weatherOn: true,     // eindigen met het weer
  weatherSeconds: 12,
  overrides: {},       // id → aangepaste kop
  custom: [],          // eigen headlines en toegevoegde links: { id, title, img?, url?, src (bron-id) }
  photos: {},          // id → { img, credit }  (img '' = foto weggehaald, anders eigen foto/URL)
  ...(db.settings.news || {}),
};
if (!db.settings.news.photos) db.settings.news.photos = {};
if ('selected' in db.settings.news) { // van vóór de bronnen: die keuze hoorde bij rtvpurmerend.nl
  if (Array.isArray(db.settings.news.selected) && !db.settings.news.selections.rtv) db.settings.news.selections.rtv = db.settings.news.selected;
  delete db.settings.news.selected;
}
// Eigen (geüploade) nieuwsfoto's staan op het volume, zodat ze een herstart overleven
const NEWS_PHOTO_DIR = path.join(DATA_DIR, 'news-photos');
fs.mkdirSync(NEWS_PHOTO_DIR, { recursive: true });
function deleteNewsPhotoFile(img) {
  const m = /^\/media\/news\/([a-z0-9-]+\.(?:jpg|png|webp))$/.exec(img || '');
  if (m) fs.unlink(path.join(NEWS_PHOTO_DIR, m[1]), () => {});
}
function setNewsPhoto(id, img, credit) {
  const n = db.settings.news, old = n.photos[id];
  if (old && old.img !== img) deleteNewsPhotoFile(old.img);
  if (img === undefined) delete n.photos[id]; else n.photos[id] = { img, credit: credit || '' };
}
// Titel en foto van een los artikel ophalen (Open Graph-gegevens van de pagina)
async function fetchArticle(link) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(link, { headers: { 'User-Agent': 'Mozilla/5.0 (radio-app nieuws)' }, signal: ctrl.signal, redirect: 'follow' });
    const html = (await r.text()).slice(0, 400000);
    const meta = (prop) => {
      const re1 = new RegExp('<meta[^>]+(?:property|name)=["\']' + prop + '["\'][^>]*content=["\']([^"\']*)["\']', 'i');
      const re2 = new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name)=["\']' + prop + '["\']', 'i');
      return ((html.match(re1) || html.match(re2) || [])[1] || '').trim();
    };
    let title = meta('og:title') || meta('twitter:title') || ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    title = decodeEntities(title.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').replace(/\s+[|–-]\s+RTV Purmerend\s*$/i, '').trim();
    let img = decodeEntities(meta('og:image') || meta('twitter:image'));
    if (img) { try { img = new URL(img, r.url || link).href; } catch { img = ''; } }
    if (/^http:/.test(img)) img = img.replace(/^http:/, 'https:'); // CasparCG/https-pagina's laden geen http-foto's
    if (!r.ok || /attention required|just a moment|access denied|captcha|cloudflare|are you a robot/i.test(title)) throw new Error('geblokkeerd');
    return { title: title.slice(0, 200), img };
  } finally { clearTimeout(t); }
}
let newsCache = load('news-feed', {}); // bron-id → { fetchedAt, items: [{ id (url), title, img, seen }], error }
if (Array.isArray(newsCache.items)) newsCache = { rtv: { fetchedAt: newsCache.fetchedAt || 0, items: newsCache.items, error: '' } };
let newsRun = null; // { id, items: [{ title, img, credit, src } | { weather }], index, indexAt, seconds, lastSeconds }
const newsSource = id => db.settings.news.sources.find(x => x.id === id);

async function fetchRtvNews() {
  const res = await fetch('https://rtvpurmerend.nl/nieuws', { headers: { 'User-Agent': 'Mozilla/5.0 (radio-app nieuws)' }, signal: AbortSignal.timeout(12000) });
  const html = await res.text();
  const re = /<a[^>]+href="(https:\/\/rtvpurmerend\.nl\/nieuws\/artikel\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  const seen = new Set(), items = [];
  let m;
  while ((m = re.exec(html)) && items.length < 20) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    const inner = m[2];
    const head = (inner.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/) || [])[1];
    const alt = (inner.match(/<img[^>]+alt="([^"]+)"/) || [])[1];
    const title = decodeEntities(((head || '').replace(/<[^>]+>/g, '').trim()) || alt || '').replace(/\s+/g, ' ').trim();
    let img = (inner.match(/<img[^>]+src="([^"]+)"/) || [])[1] || '';
    img = img.replace(/w_\d+,h_\d+/, 'w_1920,h_1080'); // schermvullende foto voor tv
    if (title) items.push({ id: m[1], title: title.slice(0, 200), img });
  }
  return items;
}
// Alleen openbare adressen ophalen, niet iets op het interne netwerk van de server
function publicUrl(v) {
  let link = clean(v, 1000); if (!/^https?:\/\//i.test(link)) link = 'https://' + link;
  let u; try { u = new URL(link); } catch { return null; }
  const h = u.hostname.toLowerCase();
  if (!h.includes('.') || h.startsWith('[') || /^\d+(\.\d+){3}$/.test(h) || /\.(local|internal|localhost)$/.test(h)) return null;
  return u;
}
async function fetchPage(link) {
  const res = await fetch(link, { headers: { 'User-Agent': 'Mozilla/5.0 (radio-app nieuws)', Accept: 'text/html, application/rss+xml, application/atom+xml, application/xml, */*' }, signal: AbortSignal.timeout(12000), redirect: 'follow' });
  const text = (await res.text()).slice(0, 2000000);
  if (!res.ok || /<title[^>]*>\s*(attention required|just a moment|access denied)/i.test(text)) throw new Error('geblokkeerd');
  return { text, url: res.url || link };
}
// Koppen uit een gewone webpagina halen: links met een kop erin, koppen met een link erin, en anders lange linkteksten
function headlinesFromHtml(html, base) {
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|nav|footer|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  const plain = v => decodeEntities(String(v || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  const host = new URL(base).hostname.replace(/^www\./, ''), good = new Map(), loose = new Map();
  const add = (map, href, title, img) => {
    let u; try { u = new URL(decodeEntities(href), base); } catch { return; }
    if (!/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, '') !== host || u.pathname.length < 5) return;
    u.hash = ''; if (u.href === base || title.length < 15 || !title.includes(' ')) return;
    if (img) { try { img = new URL(decodeEntities(img), base).href.replace(/^http:/, 'https:'); } catch { img = ''; } }
    if (!/^https:/.test(img || '')) img = ''; // geen ingebedde plaatjes (data:)
    if (!map.has(u.href)) map.set(u.href, { id: u.href, title: title.slice(0, 200), img });
  };
  const heads = []; let m;
  const hr = /<h([1-5])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  while ((m = hr.exec(body))) heads.push([m.index, m.index + m[0].length]);
  const ar = /<a\b[^>]*?href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = ar.exec(body))) {
    const h = m[2].match(/<h([1-5])\b[^>]*>([\s\S]*?)<\/h\1>/i), img = (m[2].match(/<img\b[^>]*?\ssrc="([^"]+)"/i) || [])[1] || '';
    const at = m.index, inHead = heads.some(([a, b]) => at > a && at < b);
    if (h) add(good, m[1], plain(h[2]), img); else if (inHead) add(good, m[1], plain(m[2]), img);
    else { const t = plain(m[2]); if (t.length >= 30 && t.length <= 160) add(loose, m[1], t, img); }
  }
  const list = [...(good.size >= 3 ? good : loose).values()], dir = new URL(base).pathname.replace(/\/+$/, '') + '/';
  const under = dir === '/' ? [] : list.filter(i => new URL(i.id).pathname.startsWith(dir)); // op /nieuws zijn de links onder /nieuws/ de artikelen, de rest is menu
  return (under.length >= 3 ? under : list).slice(0, 30);
}
const siteName = html => decodeEntities((html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i) || [])[1] || '').trim();
const isFeedText = t => /<(rss|feed|rdf:RDF)\b/i.test(t.slice(0, 3000));
const feedItems = feed => feed.items.map(i => ({ id: i.link || 'kop-' + crypto.createHash('sha1').update(i.title).digest('hex').slice(0, 12), title: i.title, img: i.img || '' }));
const KNOWN_FEEDS = { 'nhnieuws.nl': 'https://rss.nhnieuws.nl/rss' }; // sites die hun feed niet zelf aanwijzen
async function detectSource(u) { // is dit een feed, een website met een feed, of een website waar we de koppen zelf uit halen?
  const known = KNOWN_FEEDS[u.hostname.replace(/^www\./, '')]; if (known) u = new URL(known);
  let page; try { page = await fetchPage(u.href); } catch (e) { throw new Error(e.message === 'geblokkeerd' ? 'Deze website laat het ophalen niet toe.' : 'Kon de website niet bereiken. Klopt de link?'); }
  const hostname = new URL(page.url).hostname.replace(/^www\./, '');
  if (isFeedText(page.text)) { const f = await fetchFeed(u.href); return { type: 'feed', url: u.href, name: f.title || hostname, items: feedItems(f) }; }
  for (const tag of (page.text.match(/<link\b[^>]*application\/(?:rss|atom)\+xml[^>]*>/gi) || []).slice(0, 2)) {
    try {
      const fu = publicUrl(new URL(decodeEntities((tag.match(/href=["']([^"']+)["']/i) || [])[1] || ''), page.url).href), f = await fetchFeed(fu.href);
      if (f.items.length >= 3) return { type: 'feed', url: fu.href, name: siteName(page.text) || f.title || hostname, items: feedItems(f) };
    } catch { /* deze feed werkt niet: volgende proberen */ }
  }
  const items = headlinesFromHtml(page.text, page.url);
  if (items.length < 3) throw new Error('Op deze pagina vind ik geen lijst met koppen. Probeer de nieuwspagina van de site, of de link naar de RSS-feed.');
  return { type: 'site', url: u.href, name: siteName(page.text) || hostname, items };
}
function storeNews(src, items) {
  const now = Date.now(), old = (newsCache[src.id] || {}).items || [], picked = db.settings.news.selections[src.id] || [];
  const seen = new Set(), fresh = items.filter(i => !seen.has(i.id) && seen.add(i.id)).slice(0, 30).map(i => ({ ...i, seen: now }));
  // Een gekozen kop die van de feed is gevallen, blijft nog een dag staan
  const kept = old.filter(i => !seen.has(i.id) && picked.includes(i.id) && now - (i.seen || now) < 24 * 60 * 60 * 1000);
  newsCache[src.id] = { fetchedAt: now, items: [...fresh, ...kept], error: '' };
}
async function refreshSource(src) {
  try {
    const items = src.type === 'rtv' ? await fetchRtvNews() : src.type === 'feed' ? feedItems(await fetchFeed(src.url)) : await fetchPage(src.url).then(p => headlinesFromHtml(p.text, p.url));
    if (!items.length) throw new Error('geen koppen gevonden');
    if (newsSource(src.id)) storeNews(src, items);
  } catch (e) { newsCache[src.id] = { fetchedAt: 0, items: [], ...newsCache[src.id], error: 'Ophalen lukte niet. De vorige koppen blijven staan.' }; }
}
async function refreshNews() {
  const n = db.settings.news;
  await Promise.all(n.sources.map(refreshSource));
  save('news-feed', newsCache);
  // Aanpassingen bij artikelen die nergens meer in staan opruimen
  if (n.sources.some(x => !(newsCache[x.id] || {}).fetchedAt)) return;
  const ids = new Set(newsAll().map(x => x.id));
  let changed = false;
  for (const id of Object.keys(n.photos)) if (!ids.has(id)) { setNewsPhoto(id, undefined); changed = true; }
  for (const id of Object.keys(n.overrides)) if (!ids.has(id)) { delete n.overrides[id]; changed = true; }
  if (changed) save('settings', db.settings);
}
setTimeout(refreshNews, 500);
setInterval(refreshNews, 10 * 60 * 1000);

function newsCandidates(srcId) { // alle headlines van één bron: eigen headlines eerst, dan de feed of website
  const n = db.settings.news, ov = n.overrides || {}, ph = n.photos || {}, src = newsSource(srcId);
  if (!src) return [];
  const withPhoto = (x, origImg, use = true) => { // use: mag de foto van de bron zelf mee?
    const o = ph[x.id], img = o ? o.img : use ? origImg : '', own = !!(o && o.img && o.img !== origImg);
    return { ...x, origImg, img, credit: (o && o.credit) || '', photo: own ? 'eigen' : img || !origImg ? 'origineel' : 'geen' };
  };
  const linkSource = link => { let h = ''; try { h = new URL(link).hostname.replace(/^www\./, ''); } catch {} return !h || h === 'rtvpurmerend.nl' ? '' : h === 'nos.nl' ? 'NOS' : h; };
  return [
    ...n.custom.filter(c => (newsSource(c.src) ? c.src : 'rtv') === srcId).map(c => withPhoto({ id: c.id, title: c.title, custom: true, link: c.url || '', source: linkSource(c.url) }, c.img || '')),
    ...((newsCache[srcId] || {}).items || []).map(i => withPhoto({ id: i.id, title: ov[i.id] || i.title, original: i.title, link: /^https?:/.test(i.id) ? i.id : '', source: src.type === 'rtv' ? '' : src.name }, i.img, src.photos)),
  ];
}
const newsAll = () => db.settings.news.sources.flatMap(x => newsCandidates(x.id));
function newsSelection(srcId) { // de gekozen headlines van één bron, in volgorde
  const n = db.settings.news, all = newsCandidates(srcId), sel = n.selections[srcId];
  if (Array.isArray(sel)) return sel.map(id => all.find(x => x.id === id)).filter(Boolean);
  return [...all.filter(x => x.custom), ...all.filter(x => !x.custom).slice(0, n.maxItems)];
}
function newsPlan() { // wat er bij "in beeld" komt: de open bron, of alle aangevinkte bronnen achter elkaar
  const n = db.settings.news, seen = new Set();
  return n.sources.filter(x => n.combine ? x.on : x.id === n.active).flatMap(x => newsSelection(x.id)).filter(x => !seen.has(x.id) && seen.add(x.id));
}
function newsIndexNow() { // het laatste onderdeel (het weer) mag langer duren dan de rest
  if (!newsRun) return -1;
  const { index, indexAt, seconds, lastSeconds, items } = newsRun, t = (Date.now() - indexAt) / 1000, last = items.length - 1;
  const i = index + Math.floor(t / seconds);
  if (i < last) return i;
  return t - Math.max(0, last - index) * seconds < lastSeconds && index <= last ? last : last + 1;
}
function newsPayload() {
  if (!newsRun || newsIndexNow() >= newsRun.items.length) return null;
  return { id: newsRun.id, items: newsRun.items, index: newsRun.index, indexAt: newsRun.indexAt, seconds: newsRun.seconds, lastSeconds: newsRun.lastSeconds };
}
function newsView() { // voor de beheerpagina
  const n = db.settings.news, c = newsCache[n.active] || {}, plan = newsPlan();
  return { settings: { secondsPerItem: n.secondsPerItem, maxItems: n.maxItems, combine: n.combine, weatherOn: n.weatherOn, weatherSeconds: n.weatherSeconds }, active: n.active,
    sources: n.sources.map(x => ({ ...x, picked: newsSelection(x.id).length, auto: !Array.isArray(n.selections[x.id]), error: (newsCache[x.id] || {}).error || '' })),
    candidates: newsCandidates(n.active), selection: newsSelection(n.active).map(x => x.id), auto: !Array.isArray(n.selections[n.active]), planned: plan.length,
    weather: !!weatherPayload(), fetchedAt: c.fetchedAt || 0, run: newsPayload(), serverNow: Date.now() };
}
// Na de laatste headline de run opruimen, zodat de beheerpagina weet dat het blok weer weg is
setInterval(() => { if (newsRun && newsIndexNow() >= newsRun.items.length) { newsRun = null; broadcastNpTv(true); } }, 1000);

// ---------- Programmering RTV Purmerend (voor de dia "Rest van de week") ----------
// Bron: https://rtvpurmerend.nl/radio/gids?date=JJJJ-MM-DD (één dag per pagina). Elke 3 uur ververst.
let guide = load('guide', { fetchedAt: 0, days: [] }); // days: [{ date, label, items: [{ time, title, desc }] }]
function amsterdamDate(offsetDays) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
function decodeEntities(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}
function parseGuideDay(html) {
  const start = html.indexOf('before:border-dashed');
  if (start < 0) return [];
  let end = html.indexOf('tenants/rtvpurmerend/logo', start);
  if (end < 0) end = html.length;
  const lines = decodeEntities(html.slice(start, end).replace(/<[^>]*>/g, '\n'))
    .split('\n').map(l => l.trim()).filter(l => l && !l.includes('="') && l !== '>');
  const items = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\d{2}:\d{2}) uur$/);
    if (!m || !lines[i + 1]) continue;
    let j = i + 2;
    if (lines[j] === 'Nu Live') j++;
    const desc = lines[j] && !/^\d{2}:\d{2} uur$/.test(lines[j]) ? lines[j] : '';
    items.push({ time: m[1], title: lines[i + 1].slice(0, 80), desc: desc.slice(0, 200) });
  }
  return items;
}
async function refreshGuide() {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = amsterdamDate(i);
    try {
      const r = await fetch('https://rtvpurmerend.nl/radio/gids?date=' + date, { headers: { 'User-Agent': 'Mozilla/5.0 (radio-app studioscherm)' } });
      const items = parseGuideDay(await r.text());
      const label = new Date(date + 'T12:00:00').toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'short' });
      days.push({ date, label, items });
    } catch { /* dag overslaan als de site even niet bereikbaar is */ }
  }
  if (days.some(d => d.items.length)) { guide = { fetchedAt: Date.now(), days }; save('guide', guide); }
}
refreshGuide();
setInterval(refreshGuide, 3 * 60 * 60 * 1000);

// ---------- Eigen programmering (vast weekschema, zelf te beheren) ----------
// week: { 0: [...], 1: [...], … 6: [...] }  (0 = zondag … 6 = zaterdag), items: { id, time 'HH:MM', title, desc }
if (!db.settings.programming) db.settings.programming = { source: 'manual', autoSeed: true };
db.settings.programming.week = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], ...(db.settings.programming.week || {}) };
const sortByTime = list => list.slice().sort((a, b) => a.time.localeCompare(b.time));
// Programma's van de website, zonder de NON-Stop-blokken; een NON-Stop erna wordt de eindtijd
function websiteItemsWithEnd(items) {
  const out = [];
  items.forEach((x, i) => {
    if (/^non-?stop$/i.test(x.title)) return;
    const nx = items[i + 1];
    out.push({ time: x.time, end: nx && /^non-?stop$/i.test(nx.title) ? nx.time : '', title: x.title, desc: x.desc || '' });
  });
  return out;
}
// Eenmalig: eindtijden aanvullen bij programma's die eerder zonder eindtijd van de website zijn overgenomen
const endsTimer = setInterval(() => {
  const pr = db.settings.programming;
  if (pr.endsFilled) return clearInterval(endsTimer);
  if (!guide.days.some(d => d.items.length)) return;
  for (const d of guide.days) {
    const list = pr.week[new Date(d.date + 'T12:00:00').getDay()] || [];
    for (const w of websiteItemsWithEnd(d.items)) {
      const own = list.find(x => !x.end && x.time === w.time && x.title === w.title);
      if (own && w.end) own.end = w.end;
    }
  }
  pr.endsFilled = true;
  save('settings', db.settings);
  clearInterval(endsTimer);
}, 5000);
function seedFromWebsite() { // programmering van de website overnemen als vast weekschema (per weekdag)
  const week = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const d of guide.days) {
    const wd = new Date(d.date + 'T12:00:00').getDay();
    week[wd] = websiteItemsWithEnd(d.items).map(x => ({ id: crypto.randomUUID(), ...x }));
  }
  db.settings.programming.week = week;
  delete db.settings.programming.autoSeed;
  save('settings', db.settings);
}
// Eenmalig: eigen programmering vullen zodra de website-gids binnen is (daarna pas je hem zelf aan)
const seedTimer = setInterval(() => {
  const pr = db.settings.programming;
  if (!pr.autoSeed) return clearInterval(seedTimer);
  const empty = Object.values(pr.week).every(l => !l.length);
  if (!empty) { delete pr.autoSeed; save('settings', db.settings); return clearInterval(seedTimer); }
  if (guide.days.some(d => d.items.length)) { seedFromWebsite(); clearInterval(seedTimer); }
}, 5000);
function programmingDays(n, from = 0) { // de komende n dagen volgens de gekozen bron (from -1 = vanaf gisteren)
  const pr = db.settings.programming, st = db.settings.studio, days = [];
  const ownName = String(db.settings.programName || '').toLowerCase().trim();
  const isOwn = t => String(t || '').toLowerCase().trim() === ownName;
  for (let i = from; i < from + n; i++) {
    const date = amsterdamDate(i);
    const label = new Date(date + 'T12:00:00').toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
    let items;
    if (pr.source === 'website') {
      const day = guide.days.find(d => d.date === date);
      items = day ? day.items.filter(x => !(st.hideNonStop && /^non-?stop$/i.test(x.title))) : [];
    } else {
      items = sortByTime(pr.week[new Date(date + 'T12:00:00').getDay()] || []);
    }
    days.push({ date, label, items: items.map(x => ({ time: x.time, end: x.end || '', title: x.title, desc: x.desc || '', own: isOwn(x.title) })) });
  }
  return days;
}
// Namen van alle programma's deze week, om uit te kiezen bij het afhandelen
function programNames() {
  const names = [db.settings.programName, ...programmingDays(7).flatMap(d => d.items.map(x => x.title))].filter(t => t && !/^non-?stop\b/i.test(t));
  return [...new Map(names.map(n => [n.toLowerCase().trim(), n.trim()])).values()].sort((a, b) => a.localeCompare(b, 'nl'));
}
// Wat is er nu (en straks) op RTV Purmerend? Zonder eindtijd loopt een programma door tot het volgende begint.
function programSlots() { // gisteren, vandaag en morgen op één tijdlijn, in minuten vanaf vandaag 00:00
  const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
  const slots = [];
  programmingDays(3, -1).forEach((d, di) => d.items.forEach(x => { // gisteren, vandaag, morgen op één tijdlijn (minuten vanaf vandaag 00:00)
    const base = (di - 1) * 1440, start = base + toMin(x.time);
    let end = x.end ? base + toMin(x.end) : null;
    if (end !== null && end <= start) end += 1440; // over middernacht heen
    slots.push({ ...x, s: start, e: end, day: d.label, date: d.date });
  }));
  slots.sort((a, b) => a.s - b.s);
  slots.forEach((x, i) => { // geen eindtijd: tot het volgende programma, maar uiterlijk middernacht
    const midnight = Math.floor(x.s / 1440) * 1440 + 1440;
    if (x.e === null) x.e = slots[i + 1] ? Math.min(slots[i + 1].s, midnight) : midnight;
  });
  return slots;
}
function currentProgram() {
  const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const slots = programSlots();
  const now = Math.floor(amsterdamNow().hour * 60);
  const cur = slots.filter(x => x.s <= now && now < x.e).pop() || null;
  const nxt = slots.find(x => x.s > now && (!cur || x.s >= cur.s) && x !== cur) || null;
  const out = x => x && { title: x.title, desc: x.desc, time: x.time, end: hhmm(x.e), own: x.own, today: Math.floor(x.s / 1440) === 0, inDays: Math.floor(x.s / 1440), day: x.day };
  return { current: out(cur), next: out(nxt) };
}
setInterval(() => { if (guide.days[0] && guide.days[0].date !== amsterdamDate(0)) refreshGuide(); }, 10 * 60 * 1000); // nieuwe dag: meteen verversen

// ---------- Presets vanzelf klaarzetten ----------
// Alleen presets waarbij de programmamaker dat heeft aangezet. Eén keer per uitzending; er komt niets vanzelf in beeld.
const programKey = t => normText(t).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); // "Koffie Lokaal (herhaling)" → "koffie lokaal"
const isRepeat = t => /herhaling/i.test(t);
const slotId = s => s.date + ' ' + s.time;
function presetSlot(preset, slots, now) { // de uitzending waarvoor deze preset nu klaar zou moeten staan
  const key = programKey(preset.name);
  return slots.find(s => !isRepeat(s.title) && programKey(s.title) === key && now >= s.s - preset.lead && now < s.e) || null;
}
function applyPreset(v) {
  const s = db.settings, x = s.presets, withId = a => a.map(i => ({ id: crypto.randomUUID(), ...i }));
  x.previous = JSON.parse(JSON.stringify({ active: x.active, upcoming: s.upcoming.items, namebar: s.namebar.items, label: s.ticker.label, ticker: s.ticker.items, platform: s.social.platform, handle: s.social.handle }));
  s.upcoming.items = withId(v.upcoming); s.namebar.items = withId(v.guests); // horen bij één programma: altijd vervangen
  if (v.label) s.ticker.label = v.label; // leeg in de preset = laten zoals het is
  if (v.ticker.length) s.ticker.items = v.ticker.map(text => ({ id: crypto.randomUUID(), text, on: true }));
  if (v.handle) { s.social.platform = v.platform; s.social.handle = v.handle; }
  x.active = { id: v.id, at: Date.now() };
}
function autoPresets() {
  const x = db.settings.presets, auto = x.list.filter(p => p.auto);
  if (!auto.length) return;
  const slots = programSlots(), now = Math.floor(amsterdamNow().hour * 60), done = x.done || (x.done = {});
  const active = x.list.find(p => x.active && p.id === x.active.id);
  for (const p of auto) {
    const s = presetSlot(p, slots, now);
    if (!s || done[p.id] === slotId(s)) continue;
    // Is een ander programma nog bezig met zijn eigen preset? Dan wachten tot dat is afgelopen.
    if (now < s.s && active && active.id !== p.id && slots.some(o => o.s <= now && now < o.e && programKey(o.title) === programKey(active.name))) continue;
    done[p.id] = slotId(s);
    // Zelf al klaargezet (en misschien aangepast)? Dan niet nog eens eroverheen.
    if (!(active && active.id === p.id && Date.now() - x.active.at < 6 * 60 * 60 * 1000)) { applyPreset(p); x.active.auto = true; broadcastTicker(true); }
    save('settings', db.settings);
    return;
  }
}
setInterval(autoPresets, 15000); setTimeout(autoPresets, 6000);

// 06-nummer → internationaal nummer voor wa.me (alleen cijfers)
function waNumber(v) {
  let n = String(v || '').replace(/[^\d+]/g, '');
  if (n.startsWith('+')) n = n.slice(1); else if (n.startsWith('00')) n = n.slice(2); else if (n.startsWith('0')) n = '31' + n.slice(1);
  return /^\d{8,15}$/.test(n) ? n : '';
}

// ---------- Draailijst bijhouden + uitzendverslag ----------
// Elk nieuw nummer wordt genoteerd. Tijdens je eigen uitzending blijft dat bewaard, de rest verdwijnt na 14 dagen.
let playlog = load('playlog', []); // oudste eerst: { at (ms), title, artist, cover, show }
const DAY_MS = 24 * 60 * 60 * 1000;
let lastLogged = '';
function logTrack() {
  const np = nowPlaying();
  if (!np || !np.title || np.news || np.source === 'stream') { lastLogged = ''; return; }
  const key = normText(np.artist + '|' + np.title);
  if (key === lastLogged) return;
  lastLogged = key;
  const last = playlog[playlog.length - 1], now = Date.now();
  if (last && normText(last.artist + '|' + last.title) === key && now - last.at < 15 * 60 * 1000) return; // zelfde plaat (bijv. na een herstart)
  const s = db.settings.schedule, t = amsterdamNow();
  playlog.push({ at: now, title: np.title, artist: np.artist || '', cover: np.cover || '', show: t.day === s.day && t.hour >= s.start && t.hour < s.end });
  playlog = playlog.filter(x => x.show || now - x.at < 14 * DAY_MS);
  save('playlog', playlog);
}
setInterval(logTrack, 5000);
function recentTracks() { // voor de luisterapp: wat er vóór het huidige nummer is gedraaid
  const np = nowPlaying(), key = np && np.title ? normText(np.artist + '|' + np.title) : '';
  const list = playlog.filter(x => Date.now() - x.at < 12 * 60 * 60 * 1000).slice(-11).reverse();
  if (list[0] && normText(list[0].artist + '|' + list[0].title) === key) list.shift();
  return list.slice(0, 10).map(({ at, title, artist, cover }) => ({ at, title, artist, cover }));
}

// Nederlandse datum + tijd → tijdstip in ms (houdt rekening met zomertijd)
function amsterdamMs(date, hhmm) {
  const want = Date.parse(date + 'T' + hhmm + ':00Z');
  const shown = ms => Date.parse(new Date(ms).toLocaleString('sv-SE', { timeZone: 'Europe/Amsterdam' }).replace(' ', 'T') + 'Z');
  let ms = want - (shown(want) - want);
  return ms - (shown(ms) - want);
}
const addDays = (date, n) => new Date(Date.parse(date + 'T12:00:00Z') + n * DAY_MS).toISOString().slice(0, 10);
const hourText = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round(h % 1 * 60)).padStart(2, '0');
function lastShowDate() { // de uitzending die nu bezig is of het laatst is geweest
  const s = db.settings.schedule, t = amsterdamNow();
  let back = (t.day - s.day + 7) % 7;
  if (back === 0 && t.hour < s.start) back = 7;
  return amsterdamDate(-back);
}
function buildReport(date, from, to) {
  const start = amsterdamMs(date, from);
  let end = amsterdamMs(date, to);
  if (end <= start) end += DAY_MS; // over middernacht heen
  const prevEnd = end - 7 * DAY_MS, inWeek = x => { const t = Date.parse(x.createdAt); return t > prevEnd && t <= end; };
  // "Radar Love (Remastered)" en "Radar Love" zijn dezelfde plaat
  const plain = v => normText(v).replace(/\(.*?\)|\[.*?\]|\s-\s.*$/g, '').replace(/\b(feat|ft)\b.*$/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const tracks = playlog.filter(x => x.at >= start && x.at < end).map(({ show, ...x }) => x);
  const same = (r, t) => plain(r.title) === plain(t.title) && (plain(r.artist).includes(plain(t.artist)) || plain(t.artist).includes(plain(r.artist)));
  const requests = db.requests.filter(inWeek).reverse().map(r => ({ title: r.title, artist: r.artist, name: r.name, dedication: r.dedication, createdAt: r.createdAt, status: r.status, played: tracks.some(t => same(r, t)) }));
  return {
    programName: db.settings.programName, date, from, to, start, end, tracks: tracks.map(t => ({ ...t, requestedBy: requests.filter(r => same(r, t)).map(r => r.name) })), requests,
    tips: db.tips.filter(inWeek).reverse().map(t => ({ type: t.type, message: t.message, name: t.name, createdAt: t.createdAt, status: t.status })), // zonder contactgegevens
    birthdays: db.birthdays.filter(b => b.date > addDays(date, -7) && b.date <= date).sort((a, b) => a.date.localeCompare(b.date)).map(b => ({ name: b.name, age: b.age, date: b.date, from: b.from, status: b.status })),
  };
}

// ---------- Verjaardagen ----------
// Je feliciteert nooit te vroeg: een verjaardag hoort bij de eerste uitzending op of na die dag.
function birthdayShow(date) {
  const day = new Date(date + 'T12:00:00Z').getUTCDay();
  return addDays(date, (db.settings.schedule.day - day + 7) % 7);
}
function cleanBirthdays() { // privacy: twee weken na de verjaardag vanzelf weg
  const min = amsterdamDate(-14), keep = db.birthdays.filter(b => b.date >= min);
  if (keep.length !== db.birthdays.length) { db.birthdays = keep; save('birthdays', keep); }
}
setTimeout(cleanBirthdays, 5000); setInterval(cleanBirthdays, 60 * 60 * 1000);

// ---------- Weer in Purmerend ----------
// Meting: het weerstation van meteopurmerend.nl. Verwachting: Open-Meteo, dezelfde bron die meteopurmerend.nl gebruikt. Elke 10 minuten ververst.
let weather = null; // { at, temp, feels, hum, rainToday, code, day, station, days: [{ date, code, max, min, rain, wind, dir }] }
const WMO = { 0: 'Onbewolkt', 1: 'Vrijwel onbewolkt', 2: 'Half bewolkt', 3: 'Bewolkt', 45: 'Mist', 48: 'Rijpmist', 51: 'Lichte motregen', 53: 'Motregen', 55: 'Dichte motregen', 56: 'IJzel', 57: 'IJzel', 61: 'Lichte regen', 63: 'Regen', 65: 'Zware regen', 66: 'IJzel', 67: 'IJzel', 71: 'Lichte sneeuw', 73: 'Sneeuw', 75: 'Zware sneeuw', 77: 'Korrelsneeuw', 80: 'Lichte buien', 81: 'Buien', 82: 'Zware buien', 85: 'Sneeuwbuien', 86: 'Zware sneeuwbuien', 95: 'Onweer', 96: 'Onweer met hagel', 99: 'Zwaar onweer' };
async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (radio-app)' }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('foutcode ' + r.status);
  return r.json();
}
const isNum = v => typeof v === 'number' && isFinite(v);
async function refreshWeather() {
  const [st, fc] = await Promise.allSettled([
    getJson('https://meteopurmerend.nl/weer/api.php?type=live'),
    getJson('https://api.open-meteo.com/v1/forecast?latitude=52.49&longitude=4.93&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=Europe%2FAmsterdam&forecast_days=5'),
  ]);
  if (fc.status !== 'fulfilled' || !fc.value.current || !fc.value.daily) return console.warn('Weer ophalen mislukt:', fc.reason ? fc.reason.message : 'onvolledig antwoord');
  const c = fc.value.current, d = fc.value.daily, s = st.status === 'fulfilled' ? st.value : {};
  const station = isNum(s.temp) && s.temp > -30 && s.temp < 45 && !(s.age > 3600); // meting ouder dan een uur telt niet
  const wet = station && s.rainRate > 0 && c.weather_code < 50; // het station meet regen die de verwachting niet zag
  weather = { at: Date.now(), station, temp: station ? s.temp : c.temperature_2m, feels: station && isNum(s.feels) ? s.feels : c.apparent_temperature, hum: station && isNum(s.hum) ? s.hum : c.relative_humidity_2m,
    rainToday: station && isNum(s.rainToday) ? s.rainToday : null, code: wet ? 61 : c.weather_code, day: c.is_day !== 0,
    days: d.time.map((date, i) => ({ date, code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i], rain: d.precipitation_probability_max[i], wind: d.wind_speed_10m_max[i], dir: d.wind_direction_10m_dominant[i] })) };
  broadcastStudio(false); broadcastTicker(false);
}
setTimeout(refreshWeather, 1500); setInterval(refreshWeather, 10 * 60 * 1000);
const degrees = v => { const n = Math.round(v); return (n === 0 ? 0 : n) + '°'; }; // geen "-0°"
const wmoText = code => WMO[code] || 'Wisselend bewolkt';
function weatherPayload() { // null = geen (recente) gegevens: dia en bericht blijven weg
  if (!weather || Date.now() - weather.at > 90 * 60 * 1000 || !isNum(weather.temp)) return null;
  const beaufort = v => [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118].filter(x => v >= x).length;
  const today = amsterdamDate(0), tomorrow = amsterdamDate(1);
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  return { temp: degrees(weather.temp), feels: isNum(weather.feels) ? degrees(weather.feels) : '', hum: isNum(weather.hum) ? Math.round(weather.hum) + '%' : '', code: weather.code, day: weather.day, text: wmoText(weather.code), station: weather.station,
    rainToday: weather.rainToday === null ? '' : String(Math.round(weather.rainToday * 10) / 10).replace('.', ',') + ' mm',
    days: weather.days.filter(x => x.date >= today && isNum(x.max) && isNum(x.min)).slice(0, 4).map(x => ({ label: x.date === today ? 'Vandaag' : x.date === tomorrow ? 'Morgen' : cap(new Date(x.date + 'T12:00:00Z').toLocaleDateString('nl-NL', { weekday: 'long', timeZone: 'UTC' })),
      code: x.code, text: wmoText(x.code), max: degrees(x.max), min: degrees(x.min), rain: isNum(x.rain) ? x.rain + '%' : '', wind: isNum(x.wind) && isNum(x.dir) ? ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'][Math.round(x.dir / 45) % 8] + ' ' + beaufort(x.wind) : '' })) };
}
function weatherTicker() {
  const w = weatherPayload(); if (!w) return '';
  const tm = w.days.find(x => x.label === 'Morgen');
  return `Purmerend: nu ${w.temp}, ${w.text.toLowerCase()}` + (tm ? `. Morgen ${tm.max}, ${tm.text.toLowerCase()}` : '');
}

// ---------- Draaiboek ----------
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
function sortRundown(rd) { // op tijd, ook als de uitzending over middernacht gaat; zonder tijd onderaan
  const key = i => !i.time ? '99' : (rd.start && i.time < rd.start && rd.end && rd.end < rd.start ? '1' : '0') + i.time;
  rd.items.sort((a, b) => key(a).localeCompare(key(b)));
}

// ---------- Automatische back-up ----------
// Elke nacht na 3:00 één ingepakt bestand op het volume. Ophalen en terugzetten kan alleen het hoofdaccount.
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
fs.mkdirSync(BACKUP_DIR, { recursive: true });
const BACKUP_KEEP = { nacht: 14, hand: 5, herstel: 5 };
const BACKUP_NAME = /^backup-(\d{4}-\d{2}-\d{2})-(\d{4})-(nacht|hand|herstel)\.json\.gz$/;
const backupFiles = () => fs.readdirSync(BACKUP_DIR).filter(f => BACKUP_NAME.test(f)).sort().reverse();
function backupList() {
  return backupFiles().map(name => { const m = BACKUP_NAME.exec(name), st = fs.statSync(path.join(BACKUP_DIR, name)); return { name, kind: m[3], at: st.mtimeMs, size: st.size }; }).sort((a, b) => b.at - a.at);
}
function makeBackup(kind) {
  const content = { app: 'radio-app', version: 1, createdAt: new Date().toISOString(),
    data: { requests: db.requests, tips: db.tips, birthdays: db.birthdays, rundowns: db.rundowns, settings: db.settings, accounts, 'site-lock': siteLock, playlist, playlog } };
  const hm = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }).replace(':', '');
  const name = `backup-${amsterdamDate(0)}-${hm}-${kind}.json.gz`, file = path.join(BACKUP_DIR, name);
  fs.writeFileSync(file + '.tmp', zlib.gzipSync(JSON.stringify(content)));
  fs.renameSync(file + '.tmp', file);
  backupFiles().filter(f => BACKUP_NAME.exec(f)[3] === kind).slice(BACKUP_KEEP[kind]).forEach(f => fs.unlinkSync(path.join(BACKUP_DIR, f)));
  return name;
}
function nightlyBackup() {
  try {
    if (amsterdamNow().hour >= 3 && !backupFiles().some(f => f.startsWith('backup-' + amsterdamDate(0)) && f.includes('-nacht'))) makeBackup('nacht');
  } catch (e) { console.error('Back-up mislukt:', e.message); }
}
setTimeout(nightlyBackup, 20000); setInterval(nightlyBackup, 10 * 60 * 1000);
function readBackup(buf) { // geeft de inhoud, of een fout als het geen goede back-up is
  let j; try { j = JSON.parse(zlib.gunzipSync(buf, { maxOutputLength: 200e6 }).toString('utf8')); } catch { throw new Error('Dit bestand is geen leesbare back-up.'); }
  const d = j && j.app === 'radio-app' && j.data, obj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!d || !['requests', 'tips', 'birthdays', 'rundowns', 'playlog'].every(k => Array.isArray(d[k])) || !['settings', 'accounts', 'site-lock', 'playlist'].every(k => obj(d[k])) || !Array.isArray(d.accounts.users) || !Array.isArray(d.playlist.items)) throw new Error('Dit is geen complete back-up van deze app.');
  return d;
}
function restoreBackup(d) {
  makeBackup('herstel'); // eerst bewaren wat er nu staat
  for (const k of ['requests', 'tips', 'birthdays', 'rundowns']) { db[k] = d[k]; save(k, d[k]); }
  playlog = d.playlog; save('playlog', playlog);
  delete accounts.sections2; Object.assign(accounts, d.accounts); saveAccounts(); newSections();
  Object.assign(siteLock, d['site-lock']); save('site-lock', siteLock);
  Object.assign(playlist, d.playlist, { currentId: null, startedAt: null }); save('playlist', playlist);
  const cur = db.settings, obj = x => x && typeof x === 'object' && !Array.isArray(x);
  for (const [k, v] of Object.entries(d.settings)) cur[k] = obj(v) && obj(cur[k]) ? { ...cur[k], ...v } : v; // nieuwere instellingen die niet in de back-up staan, blijven
  for (const k of ['social', 'shoutout', 'breaking', 'upcoming', 'namebar', 'crowdfunding', 'pause', 'quote']) { cur[k].visible = false; cur[k].until = 0; } // niets onverwacht in beeld
  for (const b of BUILTIN_SLIDES) if (!cur.studio.slides.some(x => x.id === b.id)) cur.studio.slides.push({ ...b });
  if ('selected' in cur.news) { cur.news.selections = Array.isArray(cur.news.selected) ? { ...cur.news.selections, rtv: cur.news.selected } : cur.news.selections; delete cur.news.selected; }
  if (!newsSource(cur.news.active)) cur.news.active = 'rtv';
  for (const a of cur.photos.albums) a.photos = a.photos.filter(x => photoExists(x.file)); // foto's zelf zitten niet in de back-up
  for (const g of cur.programPages.list) if (!photoExists(g.photo)) g.photo = '';
  setTimeout(refreshNews, 100);
  cur.studio.greeting = null; cur.manualNowPlaying = null;
  save('settings', cur);
  broadcastTicker(true); broadcastNpTv(true); broadcastStudio(true);
}

// ---------- Agenda van Purmerend ----------
const DATE_OK = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(Date.parse(d));
const longDay = (d, opt) => new Date(d + 'T12:00:00').toLocaleDateString('nl-NL', opt);
function agendaAhead(n) { // wat nog komt of nu bezig is, eerst het dichtstbij
  const today = amsterdamDate(0), tomorrow = amsterdamDate(1), far = amsterdamDate(180);
  return db.settings.agenda.items.filter(i => (i.end || i.date) >= today)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).slice(0, n).map(i => {
      const full = d => longDay(d, { weekday: 'long', day: 'numeric', month: 'long', ...(d > far ? { year: 'numeric' } : {}) });
      const start = i.date === today ? 'vandaag' : i.date === tomorrow ? 'morgen' : full(i.date);
      const when = i.end && i.end > i.date ? (i.date < today ? 't/m ' + full(i.end) : start + ' t/m ' + longDay(i.end, { day: 'numeric', month: 'long' })) : start + (i.time ? ' om ' + i.time : '');
      const shown = i.date < today ? today : i.date;
      return { id: i.id, title: i.title, place: i.place, when: when.charAt(0).toUpperCase() + when.slice(1), day: longDay(shown, { day: 'numeric' }), month: longDay(shown, { month: 'short' }).replace('.', '') };
    });
}
function agendaItem(v) { // controleert een evenement: { item } of { error }
  const title = clean(v.title, 90).replace(/\s+/g, ' ');
  if (!title) return { error: 'Vul in wat er te doen is.' };
  if (!DATE_OK(v.date)) return { error: 'Kies een datum.' };
  if (v.end && (!DATE_OK(v.end) || v.end < v.date)) return { error: 'De einddatum ligt voor de begindatum.' };
  if ((v.end || v.date) < amsterdamDate(0)) return { error: 'Deze datum is al geweest.' };
  if (v.time && !HHMM.test(v.time)) return { error: 'Vul een geldige tijd in, bijvoorbeeld 13:15.' };
  return { item: { title, date: v.date, end: v.end && v.end > v.date ? v.end : '', time: v.time || '', place: clean(v.place, 60).replace(/\s+/g, ' ') } };
}
function cleanAgenda() { // na afloop vanzelf weg
  const a = db.settings.agenda, soon = i => (i.end || i.date) >= amsterdamDate(0), keep = a.items.filter(soon), inbox = a.inbox.filter(soon); // inzendingen (met naam) gaan ook weg
  if (keep.length !== a.items.length || inbox.length !== a.inbox.length) { a.items = keep; a.inbox = inbox; save('settings', db.settings); }
}
setTimeout(cleanAgenda, 15000); setInterval(cleanAgenda, 60 * 60 * 1000);

// ---------- Foto's (albums voor het studioscherm, en foto's op de programmapagina's) ----------
const PHOTO_DIR = path.join(DATA_DIR, 'photos');
fs.mkdirSync(PHOTO_DIR, { recursive: true });
const PHOTO_URL = /^\/media\/photos\/([a-z0-9-]+\.jpg)$/;
const photoExists = file => /^[a-z0-9-]+\.jpg$/.test(file || '') && fs.existsSync(path.join(PHOTO_DIR, file));
function dropPhoto(file) { if (/^[a-z0-9-]+\.jpg$/.test(file || '')) fs.unlink(path.join(PHOTO_DIR, file), () => {}); }
function storePhoto(buf) { // de beheerpagina verkleint al; hier alleen controleren en bewaren
  if (buf.length < 100 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return null;
  const file = crypto.randomUUID() + '.jpg';
  fs.writeFileSync(path.join(PHOTO_DIR, file), buf);
  return file;
}
const photoCount = () => db.settings.photos.albums.reduce((n, a) => n + a.photos.length, 0);
function photoShow() {
  const f = db.settings.photos, a = f.albums.find(x => x.id === f.active);
  return a && a.photos.length ? { seconds: f.seconds, event: !!f.event, title: a.name, items: a.photos.map(p => ({ url: '/media/photos/' + p.file, caption: p.caption })) } : null;
}

// ---------- Programmapagina's ----------
const programSlug = t => programKey(t).replace(/ /g, '-');
function programList() { // alle programma's van deze week, aangevuld met wat bij Programma's is ingevuld
  const out = new Map(), pages = db.settings.programPages.list;
  const entry = (name, page) => {
    const slug = programSlug(name);
    if (slug && !out.has(slug)) out.set(slug, { slug, name, hosts: (page && page.hosts) || '', about: (page && page.about) || '', photo: page && page.photo ? '/media/photos/' + page.photo : '', missed: (page && page.missed) || '', times: [] });
    return out.get(slug);
  };
  for (const g of pages) if (!g.hide) entry(g.name, g);
  const hidden = new Set(pages.filter(g => g.hide).map(g => programSlug(g.name)));
  for (const d of programmingDays(7)) d.items.forEach((x, i) => {
    if (/^non-?stop\b/i.test(x.title) || hidden.has(programSlug(x.title))) return;
    const e = entry(x.title.replace(/\s*\([^)]*herhaling[^)]*\)/i, ''));
    if (!e) return;
    if (!e.about && x.desc) e.about = x.desc;
    e.times.push({ date: d.date, day: d.label.split(' ')[0], time: x.time, end: x.end || (d.items[i + 1] ? d.items[i + 1].time : ''), repeat: isRepeat(x.title) });
  });
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name, 'nl'));
}

// ---------- Meldingen voor luisteraars (web push) ----------
// Zonder extra pakketten: versleuteling volgens RFC 8291 en ondertekening volgens RFC 8292 (VAPID).
const b64u = b => Buffer.from(b).toString('base64url');
let pushKeys = load('push-keys', null);
if (!pushKeys) { const e = crypto.createECDH('prime256v1'); e.generateKeys(); pushKeys = { pub: b64u(e.getPublicKey()), priv: b64u(e.getPrivateKey()) }; save('push-keys', pushKeys); }
let pushSubs = load('push-subs', []); // { id, endpoint, p256dh, auth, programs: [slug], at }. Bewust niet in de back-up: het zijn adressen van telefoons
const pushSent = load('push-sent', {}); // slug → laatste uitzending waarvoor een melding is verstuurd
const PUSH_HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)$/; // alleen de echte pushdiensten van de browsers
function pushTarget(s) { // controleert wat een browser opstuurt
  try {
    const u = new URL(s.endpoint), pub = Buffer.from(String(s.keys.p256dh), 'base64url'), auth = Buffer.from(String(s.keys.auth), 'base64url');
    if (u.protocol !== 'https:' || u.port || !PUSH_HOSTS.test(u.hostname) || s.endpoint.length > 1000 || pub.length !== 65 || pub[0] !== 4 || auth.length !== 16) return null;
    const e = crypto.createECDH('prime256v1'); e.generateKeys(); e.computeSecret(pub); // geeft een fout als het geen geldige sleutel is
    return { id: sha(s.endpoint), endpoint: u.href, p256dh: b64u(pub), auth: b64u(auth) };
  } catch { return null; }
}
function pushEncrypt(sub, text) {
  const e = crypto.createECDH('prime256v1'); e.generateKeys();
  const mine = e.getPublicKey(), theirs = Buffer.from(sub.p256dh, 'base64url'), salt = crypto.randomBytes(16);
  const hkdf = (key, s, info, n) => Buffer.from(crypto.hkdfSync('sha256', key, s, info, n));
  const ikm = hkdf(e.computeSecret(theirs), Buffer.from(sub.auth, 'base64url'), Buffer.concat([Buffer.from('WebPush: info\0'), theirs, mine]), 32);
  const c = crypto.createCipheriv('aes-128-gcm', hkdf(ikm, salt, 'Content-Encoding: aes128gcm\0', 16), hkdf(ikm, salt, 'Content-Encoding: nonce\0', 12));
  const body = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const head = Buffer.alloc(5); head.writeUInt32BE(4096, 0); head[4] = mine.length;
  return Buffer.concat([salt, head, mine, body]);
}
function pushAuth(endpoint) {
  const pub = Buffer.from(pushKeys.pub, 'base64url'), key = crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33)), d: pushKeys.priv } });
  const data = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64u(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://www.radiowld.nl' }));
  return 'vapid t=' + data + '.' + b64u(crypto.sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' })) + ', k=' + pushKeys.pub;
}
async function pushSend(sub, msg) { // false = dit toestel bestaat niet meer
  const r = await fetch(sub.endpoint, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000), body: pushEncrypt(sub, JSON.stringify(msg)),
    headers: { TTL: '900', Urgency: 'high', 'Content-Type': 'application/octet-stream', 'Content-Encoding': 'aes128gcm', Authorization: pushAuth(sub.endpoint) } });
  return !(r.status === 404 || r.status === 410);
}
async function pushPrograms() { // bij het begin van een programma: seintje naar wie daarvoor heeft gekozen
  if (!db.settings.programPages.push || !pushSubs.length) return;
  const now = Math.floor(amsterdamNow().hour * 60);
  for (const s of programSlots()) {
    if (now < s.s || now > s.s + 3 || isRepeat(s.title) || /^non-?stop\b/i.test(s.title)) continue;
    const slug = programSlug(s.title);
    if (pushSent[slug] === slotId(s)) continue;
    pushSent[slug] = slotId(s); save('push-sent', pushSent); // eerst noteren: nooit twee keer
    const to = pushSubs.filter(x => x.programs.includes(slug)), gone = new Set();
    const msg = { title: s.title + ' begint nu', body: clean(s.desc, 140) || 'Luister live mee met ' + ((STATIONS[stationNow()] || {}).name || 'RTV Purmerend') + '.', url: '/#programma=' + slug, tag: slug };
    for (let i = 0; i < to.length; i += 20) await Promise.allSettled(to.slice(i, i + 20).map(async x => { if (!await pushSend(x, msg)) gone.add(x.id); }));
    if (gone.size) { pushSubs = pushSubs.filter(x => !gone.has(x.id)); save('push-subs', pushSubs); }
  }
}
let pushBusy = false;
setInterval(async () => { if (pushBusy) return; pushBusy = true; try { await pushPrograms(); } catch (e) { console.error('Melding mislukt:', e.message); } pushBusy = false; }, 10000);

// ---------- Studioscherm (Channel 2): inhoud + live-updates ----------
function isOnAir() {
  const mode = db.settings.studio.onAir;
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  const s = db.settings.schedule, t = amsterdamNow();
  return t.day === s.day && t.hour >= s.start && t.hour < s.end;
}
function playlistUpcomingList(n) { // de eerstvolgende n nummers na het huidige die nog niet gespeeld zijn
  const idx = playlist.items.findIndex(i => i.id === playlist.currentId);
  return playlist.items.slice(idx + 1).filter(i => !i.played).slice(0, n).map(i => ({ title: i.title, artist: i.artist, cover: i.cover }));
}
// Aftellen naar een eigen tijd. Met datum: eenmalig. Zonder datum: elke dag, en na afloop een uur niets in beeld.
function centerTarget(c) { // tijdstip in ms, of null
  if (!c.own || !HHMM.test(c.time || '')) return null;
  const now = Date.now();
  if (c.date) { const t = amsterdamMs(c.date, c.time); return t > now ? t : null; }
  if ([-1, 0].some(d => { const t = amsterdamMs(amsterdamDate(d), c.time); return now >= t && now - t < 60 * 60 * 1000; })) return null;
  return [0, 1].map(d => amsterdamMs(amsterdamDate(d), c.time)).find(t => t > now) || null;
}
function studioPayload() {
  const st = db.settings.studio, np = nowPlaying();
  const g = st.greeting && st.greeting.until > Date.now() ? st.greeting : null;
  const own = norm => String(norm || '').toLowerCase().trim();
  const today = amsterdamDate(0);
  return {
    programName: db.settings.programName, tagline: db.settings.tagline, schedule: db.settings.schedule,
    onAir: isOnAir() || (st.onAir === 'auto' && (eventLook() ? !!currentProgram().current && !/^non-?stop/i.test(currentProgram().current.title) : !!programLook())), onAirMode: st.onAir, look: lookFor('fxStudio'),
    show: { clock: st.showClock }, center: { ...st.center, targetAt: centerTarget(st.center) }, headText: st.headText, nowProgram: (currentProgram().current || {}).title || '',
    slideSeconds: st.slideSeconds, jumpToNowPlaying: st.jumpToNowPlaying, qrUrl: st.qrUrl.trim(),
    slides: st.slides.filter(s => s.on).map(s => s.type === 'custom' ? { id: s.id, type: 'custom', title: s.title, text: s.text } : { id: s.id, type: s.type }),
    track: np && np.title && np.source !== 'stream' ? { title: np.title, artist: np.artist || '', cover: np.cover || '', startedAt: np.startedAt || null, endsAt: np.endsAt || null } : null,
    upnext: playlistUpcomingList(3), weather: weatherPayload(),
    crowdfunding: db.settings.crowdfunding.studio === 'always' || (db.settings.crowdfunding.studio === 'event' && eventLook()) ? crowdView() : null,
    agenda: agendaAhead(5), photos: photoShow(),
    guide: programmingDays(st.scheduleDays),
    scheduleMode: st.scheduleMode, skipEmptyDays: st.skipEmptyDays,
    greeting: g ? { id: g.id, name: g.name, text: g.text, song: g.song, until: g.until } : null,
  };
}
const studioClients = new Set();
let lastStudioJson = '';
function broadcastStudio(force) {
  const json = JSON.stringify(studioPayload());
  if (!force && json === lastStudioJson) return;
  lastStudioJson = json;
  const msg = json.slice(0, -1) + `,"serverNow":${Date.now()}}`;
  for (const res of studioClients) res.write(`data: ${msg}\n\n`);
}
setInterval(() => broadcastStudio(false), 2000);
setInterval(() => { for (const res of studioClients) res.write(': ping\n\n'); }, 25000);

// ---------- Routes ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    // --- Wachtwoord op de luisterapp ---
    if (SITE_LOCKED.has(p) && !siteUnlocked(req)) {
      if (p.startsWith('/api/')) return send(res, 401, { error: 'Deze app is beveiligd met een wachtwoord.', locked: true });
      return serveStatic(req, res, '/lock.html');
    }
    if (p === '/api/site-login' && req.method === 'POST') {
      if (siteTooMany(req)) return send(res, 429, { error: 'Te veel pogingen. Probeer het over een paar minuten opnieuw.' });
      const b = await readBody(req);
      let ok = !siteLock.enabled || !siteLock.hash;
      if (!ok) { const h = Buffer.from(hashPw(String(b.password || ''), siteLock.salt), 'hex'), e = Buffer.from(siteLock.hash, 'hex'); ok = h.length === e.length && crypto.timingSafeEqual(h, e); }
      if (!ok) { await new Promise(r => setTimeout(r, 800)); return send(res, 401, { error: 'Onjuist wachtwoord.' }); }
      const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
      return send(res, 200, { ok: true }, { 'Set-Cookie': `site=${siteToken()}; HttpOnly; SameSite=Lax; Path=/; Max-Age=7776000${secure}` });
    }

    // --- Openbaar ---
    if (p.startsWith('/api/ticker') || p.startsWith('/tv/')) {
      const host = req.headers['x-forwarded-host'] || req.headers.host || '';
      if (host && !/^(localhost|127\.|\[::1\])/.test(host)) tickerHost = host.split(',')[0].trim();
    }
    if (p === '/api/tv/studio' && req.method === 'GET') return send(res, 200, { ...studioPayload(), serverNow: Date.now() }, { 'Cache-Control': 'no-store' });
    if (p === '/api/tv/studio/events' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write(`retry: 3000\ndata: ${JSON.stringify({ ...studioPayload(), serverNow: Date.now() })}\n\n`);
      studioClients.add(res);
      req.on('close', () => studioClients.delete(res));
      return;
    }
    if (p === '/api/tv/nowplaying' && req.method === 'GET') return send(res, 200, { ...npTvPayload(), serverNow: Date.now() }, { 'Cache-Control': 'no-store' });
    if (p === '/api/tv/nowplaying/events' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write(`retry: 3000\ndata: ${JSON.stringify({ ...npTvPayload(), serverNow: Date.now() })}\n\n`);
      npTvClients.add(res);
      req.on('close', () => npTvClients.delete(res));
      return;
    }
    if (p === '/api/ticker' && req.method === 'GET') return send(res, 200, tickerPayload(), { 'Cache-Control': 'no-store' });
    if (p === '/api/ticker/events' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write(`retry: 3000\ndata: ${JSON.stringify(tickerPayload())}\n\n`);
      tickerClients.add(res);
      req.on('close', () => tickerClients.delete(res));
      return;
    }

    if (p === '/api/info' && req.method === 'GET') {
      const { programName, tagline, schedule, requestsOpen } = db.settings;
      return send(res, 200, { programName, tagline, schedule, requestsOpen, streamUrl: STREAM_URL, nowPlaying: nowPlaying(), program: currentProgram(), recent: recentTracks(),
        contact: { whatsapp: waNumber(db.settings.contact.whatsapp), missedUrl: db.settings.contact.missedUrl }, look: lookFor('fxApp') });
    }

    if (p === '/api/programs' && req.method === 'GET') return send(res, 200, { programs: programList(), missedUrl: db.settings.contact.missedUrl, pushKey: db.settings.programPages.push ? pushKeys.pub : '' });
    if (p === '/api/agenda' && req.method === 'GET') { const a = db.settings.agenda; return send(res, 200, { items: a.app ? agendaAhead(30).map(({ id, ...i }) => i) : [], show: a.app, submit: a.app && a.submit }); }
    if (p === '/api/agenda' && req.method === 'POST') { // evenement van een luisteraar: komt eerst bij de redactie
      const a = db.settings.agenda;
      if (!a.app || !a.submit) return send(res, 403, { error: 'Je kunt nu geen evenementen doorgeven.' });
      if (rateLimited(req)) return send(res, 429, { error: 'Even rustig aan! Probeer het over een paar minuten opnieuw.' });
      const b = await readBody(req);
      if (b.website) return send(res, 200, { ok: true });
      const e = agendaItem(b), from = clean(b.from, 60);
      if (e.error) return send(res, 400, { error: e.error });
      if (!e.item.place) return send(res, 400, { error: 'Vul in waar het is.' });
      if (!from) return send(res, 400, { error: 'Vul je naam in.' });
      if (e.item.date > amsterdamDate(365)) return send(res, 400, { error: 'Kies een datum binnen een jaar.' });
      if (blockedWord(e.item.title, e.item.place, from)) { spamStats.words++; return send(res, 400, { error: 'Je bericht bevat woorden die we niet willen laten zien. Pas het aan en probeer het opnieuw.' }); }
      if (overLimit('events', req, from)) { spamStats.limit++; return send(res, 429, { error: 'Je hebt het afgelopen uur al genoeg evenementen doorgegeven. Probeer het later nog eens!' }); }
      if (a.inbox.length >= 200) return send(res, 503, { error: 'Er kunnen er nu even geen meer bij. Probeer het later nog eens.' });
      countSent('events', req, from);
      a.inbox.push({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), from, ...e.item });
      save('settings', db.settings);
      return send(res, 201, { ok: true });
    }
    if (p === '/api/push' && req.method === 'POST') { // meldingen kiezen; een lege lijst = afmelden
      if (rateLimited(req)) return send(res, 429, { error: 'Even rustig aan! Probeer het over een paar minuten opnieuw.' });
      const b = await readBody(req), t = b.subscription && pushTarget(b.subscription);
      if (!t) return send(res, 400, { error: 'Meldingen werken niet in deze browser.' });
      const known = new Set(programList().map(x => x.slug)), old = pushSubs.find(x => x.id === t.id);
      const programs = [...new Set((Array.isArray(b.programs) ? b.programs : []).map(String))].filter(x => known.has(x) || (old && old.programs.includes(x))).slice(0, 50);
      if (programs.length && !old && pushSubs.length >= 5000) return send(res, 503, { error: 'Er kunnen nu geen nieuwe meldingen bij.' });
      pushSubs = pushSubs.filter(x => x.id !== t.id);
      if (programs.length) pushSubs.push({ ...t, programs, at: Date.now() });
      save('push-subs', pushSubs);
      return send(res, 200, { ok: true, programs });
    }

    if (p === '/api/search' && req.method === 'GET') {
      const q = clean(url.searchParams.get('q'), 100);
      if (q.length < 2) return send(res, 200, []);
      const r = await fetch('https://api.deezer.com/search?limit=8&q=' + encodeURIComponent(q));
      const json = await r.json();
      return send(res, 200, (json.data || []).map(t => ({
        id: t.id, title: t.title, artist: t.artist?.name, album: t.album?.title,
        cover: t.album?.cover_medium, preview: t.preview, link: t.link, duration: t.duration || 0,
      })));
    }

    if (p === '/api/requests' && req.method === 'POST') {
      if (!db.settings.requestsOpen) return send(res, 403, { error: 'Aanvragen zijn op dit moment gesloten.' });
      if (rateLimited(req)) return send(res, 429, { error: 'Even rustig aan! Probeer het over een paar minuten opnieuw.' });
      const b = await readBody(req);
      if (b.website) return send(res, 200, { ok: true }); // honeypot voor spambots
      const item = {
        id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: 'nieuw',
        title: clean(b.title, 200), artist: clean(b.artist, 200), cover: clean(b.cover, 500), link: clean(b.link, 500),
        name: clean(b.name, 80), dedication: clean(b.dedication, 500),
      };
      if (!item.title || !item.artist) return send(res, 400, { error: 'Kies eerst een plaat.' });
      if (!item.name) return send(res, 400, { error: 'Vul je naam in.' });
      if (blockedWord(item.name, item.dedication)) { spamStats.words++; return send(res, 400, { error: 'Je bericht bevat woorden die we niet op de radio willen. Pas het aan en probeer het opnieuw.' }); }
      if (overLimit('requests', req, item.name)) { spamStats.limit++; return send(res, 429, { error: `Je hebt het afgelopen uur al ${db.settings.spam.requestsPerHour === 1 ? 'een verzoekje' : db.settings.spam.requestsPerHour + ' verzoekjes'} gestuurd. Probeer het later nog eens!` }); }
      countSent('requests', req, item.name);
      db.requests.unshift(item); save('requests', db.requests);
      return send(res, 201, { ok: true });
    }

    if (p === '/api/tips' && req.method === 'POST') {
      if (rateLimited(req)) return send(res, 429, { error: 'Even rustig aan! Probeer het over een paar minuten opnieuw.' });
      const b = await readBody(req);
      if (b.website) return send(res, 200, { ok: true });
      const item = {
        id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: 'nieuw',
        type: ['nieuws', 'interview', 'overig'].includes(b.type) ? b.type : 'overig',
        message: clean(b.message, 2000), name: clean(b.name, 80), contact: clean(b.contact, 120),
      };
      if (item.message.length < 10) return send(res, 400, { error: 'Vertel iets meer over je tip (minimaal 10 tekens).' });
      if (blockedWord(item.name, item.message, item.contact)) { spamStats.words++; return send(res, 400, { error: 'Je bericht bevat woorden die we niet op de radio willen. Pas het aan en probeer het opnieuw.' }); }
      if (overLimit('tips', req, item.name)) { spamStats.limit++; return send(res, 429, { error: `Je hebt het afgelopen uur al ${db.settings.spam.tipsPerHour === 1 ? 'een tip' : db.settings.spam.tipsPerHour + ' tips'} gestuurd. Probeer het later nog eens!` }); }
      countSent('tips', req, item.name);
      db.tips.unshift(item); save('tips', db.tips);
      return send(res, 201, { ok: true });
    }

    if (p === '/api/birthdays' && req.method === 'POST') {
      if (rateLimited(req)) return send(res, 429, { error: 'Even rustig aan! Probeer het over een paar minuten opnieuw.' });
      const b = await readBody(req);
      if (b.website) return send(res, 200, { ok: true });
      const age = b.age === '' || b.age == null ? null : Math.round(Number(b.age));
      const item = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: 'nieuw', name: clean(b.name, 60), age, date: clean(b.date, 10), from: clean(b.from, 60), message: clean(b.message, 300) };
      if (!item.name) return send(res, 400, { error: 'Vul in wie er jarig is.' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || isNaN(Date.parse(item.date)) || new Date(item.date).toISOString().slice(0, 10) !== item.date) return send(res, 400, { error: 'Kies de datum van de verjaardag.' });
      if (item.date < amsterdamDate(-6) || item.date > amsterdamDate(90)) return send(res, 400, { error: 'Kies een datum tussen vorige week en drie maanden vooruit.' });
      if (age !== null && !(age >= 1 && age <= 120)) return send(res, 400, { error: 'Vul een leeftijd tussen 1 en 120 in, of laat het leeg.' });
      if (!item.from) return send(res, 400, { error: 'Vul je eigen naam in.' });
      if (blockedWord(item.name, item.from, item.message)) { spamStats.words++; return send(res, 400, { error: 'Je bericht bevat woorden die we niet op de radio willen. Pas het aan en probeer het opnieuw.' }); }
      if (overLimit('birthdays', req, item.from)) { spamStats.limit++; return send(res, 429, { error: 'Je hebt het afgelopen uur al genoeg verjaardagen doorgegeven. Probeer het later nog eens!' }); }
      countSent('birthdays', req, item.from);
      db.birthdays.unshift(item); save('birthdays', db.birthdays);
      return send(res, 201, { ok: true });
    }

    // --- AerOn stuurt hier na elke trackwissel het exportbestand naartoe ---
    if (p === '/api/aeron' && req.method === 'POST') {
      const key = req.headers['x-api-key'] || url.searchParams.get('key') || '';
      const a = Buffer.from(String(key)), e = Buffer.from(db.settings.aeronKey);
      if (a.length !== e.length || !crypto.timingSafeEqual(a, e)) return send(res, 401, { error: 'Ongeldige sleutel' });
      const raw = await readRaw(req);
      const d = parseAeron(decodeText(raw));
      const now = Date.now();
      aeronLastSignal = new Date(now).toISOString();
      // Geen titel (bijv. jingle die niet gepubliceerd mag worden, of externe audio): niets tonen.
      if (!d.title) {
        aeron = { title: '', artist: '', receivedAt: aeronLastSignal, expiresAt: 0 };
      } else {
        const length = parseDuration(d.length);
        aeron = {
          artist: clean(d.artist, 200), title: clean(d.title, 200), start: clean(d.start, 20), length: clean(d.length, 20), type: clean(d.type, 40),
          cover: await lookupCover(d.artist || '', d.title),
          receivedAt: aeronLastSignal,
          expiresAt: now + (length > 0 ? (length + 90) * 1000 : 10 * 60 * 1000), // na afloop van de plaat (+ marge) niet meer tonen
        };
      }
      save('aeron', aeron);
      broadcastNpTv(false);
      return send(res, 200, { ok: true, nowPlaying: nowPlaying() });
    }

    // --- Beheer ---
    if (p === '/api/admin/login' && req.method === 'POST') {
      const b = await readBody(req);
      const name = String(b.username || '').trim(), pw = String(b.password || '');
      let uid = null;
      if (!name || sameText(name, accounts.adminName)) { // hoofdaccount (zonder naam: oud inlogscherm)
        const a = Buffer.from(pw), e = Buffer.from(ADMIN_PASSWORD);
        if (a.length === e.length && crypto.timingSafeEqual(a, e)) uid = 'admin';
      } else {
        const u = accounts.users.find(x => sameText(x.username, name));
        if (u) { const h = Buffer.from(hashPw(pw, u.salt), 'hex'), e = Buffer.from(u.hash, 'hex'); if (h.length === e.length && crypto.timingSafeEqual(h, e)) uid = u.id; }
      }
      if (!uid) {
        await new Promise(r => setTimeout(r, 800));
        return send(res, 401, { error: 'Onjuiste gebruikersnaam of wachtwoord.' });
      }
      const token = crypto.randomBytes(24).toString('hex');
      sessions.add(token, uid);
      const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
      return send(res, 200, { ok: true }, { 'Set-Cookie': `admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000${secure}` });
    }

    if (p.startsWith('/api/admin/')) {
      const user = currentUser(req);
      if (!user) return send(res, 401, { error: 'Log eerst in.' });
      const can = (...list) => user.admin || list.some(x => user.perms.includes(x));
      const need = neededPerms(p);
      if (need === 'admin' ? !user.admin : need && !can(...need)) return send(res, 403, { error: 'Je hebt geen toegang tot dit onderdeel.' });

      if (p === '/api/admin/accounts' && req.method === 'GET') {
        return send(res, 200, { adminName: accounts.adminName, users: accounts.users.map(publicUser), sections: SECTIONS });
      }
      if (p === '/api/admin/accounts' && req.method === 'POST') {
        const b = await readBody(req);
        const nameOk = n => /^[\w.@-]{2,30}$/.test(n);
        const taken = (n, exceptId) => sameText(n, accounts.adminName) && exceptId !== 'admin' || accounts.users.some(x => x.id !== exceptId && sameText(x.username, n));
        if (b.adminName !== undefined) {
          const n = String(b.adminName).trim();
          if (!nameOk(n)) return send(res, 400, { error: 'Gebruikersnaam: 2–30 tekens, letters, cijfers, punt, streepje of @.' });
          if (taken(n, 'admin')) return send(res, 400, { error: 'Die gebruikersnaam bestaat al.' });
          accounts.adminName = n;
        }
        if (b.add) {
          const n = String(b.add.username || '').trim(), pw = String(b.add.password || '');
          if (!nameOk(n)) return send(res, 400, { error: 'Gebruikersnaam: 2–30 tekens, letters, cijfers, punt, streepje of @.' });
          if (taken(n)) return send(res, 400, { error: 'Die gebruikersnaam bestaat al.' });
          if (pw.length < 8) return send(res, 400, { error: 'Het wachtwoord moet minimaal 8 tekens hebben.' });
          if (accounts.users.length >= 20) return send(res, 400, { error: 'Maximaal 20 extra accounts.' });
          const salt = crypto.randomBytes(16).toString('hex');
          accounts.users.push({ id: 'u' + crypto.randomUUID().slice(0, 8), username: n, salt, hash: hashPw(pw, salt), perms: DEFAULT_PERMS.slice(), createdAt: new Date().toISOString() });
        }
        if (b.update) {
          const u = accounts.users.find(x => x.id === b.update.id);
          if (!u) return send(res, 404, { error: 'Account niet gevonden.' });
          if (b.update.username !== undefined) {
            const n = String(b.update.username).trim();
            if (!nameOk(n)) return send(res, 400, { error: 'Gebruikersnaam: 2–30 tekens, letters, cijfers, punt, streepje of @.' });
            if (taken(n, u.id)) return send(res, 400, { error: 'Die gebruikersnaam bestaat al.' });
            u.username = n;
          }
          if (Array.isArray(b.update.perms)) u.perms = SECTIONS.filter(x => b.update.perms.includes(x));
          if (b.update.password !== undefined) {
            const pw = String(b.update.password);
            if (pw.length < 8) return send(res, 400, { error: 'Het wachtwoord moet minimaal 8 tekens hebben.' });
            u.salt = crypto.randomBytes(16).toString('hex'); u.hash = hashPw(pw, u.salt);
            sessions.dropUser(u.id); // overal opnieuw inloggen met het nieuwe wachtwoord
          }
        }
        if (b.remove) { accounts.users = accounts.users.filter(x => x.id !== b.remove); sessions.dropUser(b.remove); }
        saveAccounts();
        return send(res, 200, { ok: true, adminName: accounts.adminName, users: accounts.users.map(publicUser), sections: SECTIONS });
      }

      if (p === '/api/admin/data' && req.method === 'GET') {
        const { aeronKey, ...settings } = db.settings;
        const maySpam = user.perms.includes('spamfilter');
        if (!user.perms.includes('agenda')) settings.agenda = { ...settings.agenda, inbox: [] }; // namen van inzenders
        if (!user.perms.includes('tv')) { delete settings.namebar; delete settings.presets; }
        if (!maySpam) delete settings.spam; // ook niet te lezen zonder toegang
        return send(res, 200, {
          programs: programNames(), program: currentProgram(),
          me: { username: user.username, admin: user.admin, perms: user.perms },
          requests: db.requests, tips: db.tips, settings,
          birthdays: db.birthdays.map(b => ({ ...b, show: birthdayShow(b.date) })).sort((a, b) => a.date.localeCompare(b.date)),
          ...(user.perms.includes('draaiboek') ? { rundowns: db.rundowns } : {}),
          weather: weatherPayload(), weatherAt: weather ? weather.at : 0,
          look: activeLook(), autoLook: currentLook('auto'), programLooks: programLookInfo(), today: amsterdamDate(0), lastShow: lastShowDate(), nowPlaying: nowPlaying(), streamTitle, feedStatus: feedStatus(), siteLock: siteLockStatus(), ...(maySpam ? { spamStats } : {}),
          aeron: { lastSignal: aeronLastSignal, current: aeron },
          recognition: { hasToken: recogReady(), hasAudd: !!AUDD_TOKEN, service: recogService(), fallback: !!db.settings.recognizeFallback, active: recognitionActive(), ...recogStats, count: recogUsed(), limit: db.settings.recognizeLimit || 0, limited: recogLimited() },
          playlist: { ...playlist, playing: !!playlistCurrent(), serverNow: Date.now() },
          studio: { onAir: isOnAir(), greetingActive: !!(db.settings.studio.greeting && db.settings.studio.greeting.until > Date.now()),
            guideFetchedAt: guide.fetchedAt, guidePrograms: guide.days.reduce((n, d) => n + d.items.filter(i => !/^non-?stop$/i.test(i.title)).length, 0) },
        });
      }

      // Kant-en-klare bestanden voor AerOn, met het juiste adres en de geheime sleutel erin.
      if (p === '/api/admin/aeron-files' && req.method === 'GET') {
        const base = clean(url.searchParams.get('base'), 300).replace(/\/+$/, '') || `http://${req.headers.host}`;
        const folder = clean(url.searchParams.get('folder'), 300).replace(/\\+$/, '') || 'P:\\AerOn Studio Data\\Export';
        return send(res, 200, {
          header: '<#ItemsOnAir_NuOpDeRadioOnAir>\r\n',
          item: 'ARTIST=<#Artist>\r\nTITLE=<#Title>\r\nSTART=<#Track_Start>\r\nLENGTH=<#Track_Length>\r\nTYPE=<#SongType>\r\n',
          bat: [
            '@echo off',
            'rem Stuurt "nu op de radio" van AerOn naar de app. Wordt door AerOn gestart na elke trackwissel.',
            `set "EXPORT=${folder}\\Target\\NuOpDeRadio.txt"`,
            `set "URL=${base}/api/aeron"`,
            `set "KEY=${db.settings.aeronKey}"`,
            'curl.exe -s -m 5 --retry 2 --retry-delay 1 -X POST -H "X-Api-Key: %KEY%" -H "Content-Type: text/plain" --data-binary "@%EXPORT%" "%URL%" > "%~dp0NuOpDeRadio-log.txt" 2>&1',
            '',
          ].join('\r\n'),
          folder,
        });
      }

      if (p === '/api/admin/aeron-key' && req.method === 'POST') {
        db.settings.aeronKey = crypto.randomBytes(18).toString('hex');
        save('settings', db.settings);
        return send(res, 200, { ok: true });
      }

      const m = p.match(/^\/api\/admin\/(requests|tips|birthdays)\/([\w-]+)$/);
      if (m) {
        const list = db[m[1]];
        const i = list.findIndex(x => x.id === m[2]);
        if (i < 0) return send(res, 404, { error: 'Niet gevonden' });
        if (req.method === 'DELETE') {
          if (!user.admin) return send(res, 403, { error: 'Alleen de beheerder kan iets verwijderen. Kies Afronden of Overslaan.' });
          list.splice(i, 1);
        }
        else if (req.method === 'PATCH') {
          const b = await readBody(req);
          if (['nieuw', 'gedraaid', 'afgehandeld', 'overgeslagen'].includes(b.status) && b.status !== list[i].status) {
            const who = { name: clean(b.by?.name, 60), program: clean(b.by?.program, 80) };
            if (b.status === 'nieuw') for (const k of ['doneAt', 'doneBy', 'doneName', 'doneProgram']) delete list[i][k];
            else { // iemand moet verantwoordelijk zijn: zonder naam en programma niet afhandelen
              if (who.name.length < 2 || !who.program) return send(res, 400, { error: 'Vul eerst je naam en programma in. Ververs de pagina als je daar geen venster voor krijgt.', needWho: true });
              Object.assign(list[i], { doneAt: new Date().toISOString(), doneBy: user.username, doneName: who.name, doneProgram: who.program });
            }
            list[i].status = b.status;
          }
        }
        save(m[1], list);
        return send(res, 200, { ok: true });
      }

      if (p === '/api/admin/now-playing' && req.method === 'POST') {
        const b = await readBody(req);
        db.settings.manualNowPlaying = b.title
          ? { title: clean(b.title, 200), artist: clean(b.artist, 200), cover: clean(b.cover, 500), setAt: new Date().toISOString() }
          : null;
        save('settings', db.settings);
        broadcastNpTv(false);
        return send(res, 200, { ok: true });
      }

      if (p === '/api/admin/settings' && req.method === 'POST') {
        const b = await readBody(req);
        const fieldsNeed = [
          [b.programName !== undefined || b.tagline !== undefined || b.contact !== undefined, ['instellingen']],
          [b.requestsOpen !== undefined, ['home', 'luisteraars', 'instellingen']],
          [b.recognizeForMinutes !== undefined || b.recognizeMode !== undefined || b.recognizeLimit !== undefined || b.recognizeService !== undefined || b.recognizeFallback !== undefined, ['aeron']],
        ];
        if (fieldsNeed.some(([used, list]) => used && !can(...list))) return send(res, 403, { error: 'Je hebt geen toegang tot deze instelling.' });
        if (b.contact) {
          const w = clean(b.contact.whatsapp, 20), u = clean(b.contact.missedUrl, 300);
          if (w && !waNumber(w)) return send(res, 400, { error: 'Het WhatsApp-nummer klopt niet. Gebruik bijvoorbeeld 0612345678.' });
          if (u && !/^https?:\/\/[^\s"'<>]+$/i.test(u)) return send(res, 400, { error: 'De link naar Uitzending gemist moet met https:// beginnen.' });
          db.settings.contact = { whatsapp: w, missedUrl: u };
        }
        if (b.programName !== undefined) db.settings.programName = clean(b.programName, 80) || db.settings.programName;
        if (b.tagline !== undefined) db.settings.tagline = clean(b.tagline, 140);
        if (b.requestsOpen !== undefined) db.settings.requestsOpen = !!b.requestsOpen;
        if (b.recognizeForMinutes !== undefined) { // tijdelijk aanzetten (0 = stoppen)
          const min = Math.max(0, Math.min(24 * 60, Number(b.recognizeForMinutes) || 0));
          db.settings.recognizeUntil = min ? Date.now() + min * 60000 : 0;
          setTimeout(recognitionTick, 500);
        }
        if (['audd', 'shazam'].includes(b.recognizeService) && b.recognizeService !== db.settings.recognizeService) {
          db.settings.recognizeService = b.recognizeService;
          if (recogRunning) recogAgain = true; else setTimeout(recognitionTick, 200); // meteen met de nieuwe dienst kijken
        }
        if (b.recognizeFallback !== undefined) db.settings.recognizeFallback = !!b.recognizeFallback;
        if (b.recognizeLimit !== undefined) { // maandlimiet (0 = geen limiet)
          const n = Number(b.recognizeLimit);
          if (!Number.isInteger(n) || n < 0 || n > 1000000) return send(res, 400, { error: 'Vul een heel getal in, of 0 voor geen limiet.' });
          const was = recogLimited();
          db.settings.recognizeLimit = n;
          if (was) setTimeout(recognitionTick, 500); // stond stil door de limiet: weer beginnen
        }
        if (['show', 'always', 'off'].includes(b.recognizeMode)) {
          const changed = db.settings.recognizeMode !== b.recognizeMode;
          db.settings.recognizeMode = b.recognizeMode;
          if (changed) setTimeout(recognitionTick, 500); // direct toepassen
        }
        save('settings', db.settings);
        return send(res, 200, { ok: true });
      }

      if (p === '/api/admin/playlist' && req.method === 'POST') {
        const b = await readBody(req);
        const find = id => playlist.items.findIndex(i => i.id === id);
        switch (b.action) {
          case 'add': {
            const t = b.track || {};
            if (!t.title) return send(res, 400, { error: 'Geen nummer opgegeven' });
            if (playlist.items.length >= 300) return send(res, 400, { error: 'De playlist is vol (max. 300)' });
            const item = { id: crypto.randomUUID(), title: clean(t.title, 200), artist: clean(t.artist, 200), cover: clean(t.cover, 500), duration: Math.max(0, Math.round(Number(t.duration) || 0)), played: false };
            if (!item.duration || !item.cover) { const x = await lookupTrack(item.artist, item.title); item.duration ||= x.duration; item.cover ||= x.cover; }
            playlist.items.push(item);
            break;
          }
          case 'remove': { const i = find(b.id); if (i >= 0) { if (playlist.items[i].id === playlist.currentId) { playlist.currentId = null; playlist.startedAt = null; } playlist.items.splice(i, 1); } break; }
          case 'move': {
            const i = find(b.id), j = i + (b.dir === 'up' ? -1 : 1);
            if (i >= 0 && j >= 0 && j < playlist.items.length) [playlist.items[i], playlist.items[j]] = [playlist.items[j], playlist.items[i]];
            break;
          }
          case 'play': if (!playlistStart(b.id)) return send(res, 404, { error: 'Niet gevonden' }); break;
          case 'next': playlistNext(); break;
          case 'stop': playlist.currentId = null; playlist.startedAt = null; break;
          case 'edit': { // titel/artiest aanpassen, bijv. inkorten voor de Now Playing in beeld
            const i = find(b.id);
            if (i < 0) return send(res, 404, { error: 'Niet gevonden' });
            const title = clean(b.title, 200), artist = clean(b.artist, 200);
            if (!title) return send(res, 400, { error: 'De titel mag niet leeg zijn' });
            playlist.items[i].title = title;
            if (b.artist !== undefined) playlist.items[i].artist = artist;
            break;
          }
          case 'unplayed': { const i = find(b.id); if (i >= 0) playlist.items[i].played = false; break; }
          case 'reset': playlist.items.forEach(i => i.played = false); playlist.currentId = null; playlist.startedAt = null; break;
          case 'clear': playlist.items = []; playlist.currentId = null; playlist.startedAt = null; break;
          case 'auto': playlist.auto = !!b.value; break;
          default: return send(res, 400, { error: 'Onbekende actie' });
        }
        savePlaylist();
        broadcastNpTv(false);
        return send(res, 200, { ok: true, playlist: { ...playlist, playing: !!playlistCurrent(), serverNow: Date.now() }, nowPlaying: nowPlaying() });
      }

      if (p === '/api/admin/programming' && req.method === 'POST') {
        const b = await readBody(req);
        const pr = db.settings.programming;
        if (['manual', 'website'].includes(b.source)) pr.source = b.source;
        if (b.importWebsite) {
          if (!guide.days.some(d => d.items.length)) return send(res, 400, { error: 'De programmering van de website is nog niet opgehaald. Probeer het zo opnieuw.' });
          seedFromWebsite();
        }
        if (b.week && typeof b.week === 'object') { // volledig weekschema opslaan
          const week = {};
          for (let d = 0; d < 7; d++) {
            const list = Array.isArray(b.week[d]) ? b.week[d] : [];
            week[d] = sortByTime(list.slice(0, 40)
              .filter(x => /^\d{2}:\d{2}$/.test(x.time) && String(x.title || '').trim())
              .map(x => ({ id: /^[\w-]{1,40}$/.test(x.id) ? x.id : crypto.randomUUID(), time: x.time, end: /^\d{2}:\d{2}$/.test(x.end) ? x.end : '', title: clean(x.title, 80), desc: clean(x.desc, 200) })));
          }
          pr.week = week;
        }
        if (b.refreshWebsite) await refreshGuide();
        save('settings', db.settings);
        broadcastStudio(true);
        return send(res, 200, { ok: true, programming: pr, guideFetchedAt: guide.fetchedAt, days: programmingDays(7) });
      }

      if (p === '/api/admin/studio' && req.method === 'POST') {
        const b = await readBody(req);
        const st = db.settings.studio;
        if (['auto', 'on', 'off'].includes(b.onAir)) st.onAir = b.onAir;
        for (const k of ['showClock', 'jumpToNowPlaying', 'hideNonStop']) if (b[k] !== undefined) st[k] = !!b[k];
        if (b.slideSeconds !== undefined) st.slideSeconds = Math.max(5, Math.min(120, Math.round(Number(b.slideSeconds) || 12)));
        if (b.scheduleDays !== undefined) st.scheduleDays = Math.max(1, Math.min(7, Math.round(Number(b.scheduleDays) || 7)));
        if (['sequence', 'round'].includes(b.scheduleMode)) st.scheduleMode = b.scheduleMode;
        if (b.skipEmptyDays !== undefined) st.skipEmptyDays = !!b.skipEmptyDays;
        if (b.center && typeof b.center === 'object') {
          const c = b.center;
          st.center = { mode: ['auto', 'program', 'station', 'custom'].includes(c.mode) ? c.mode : st.center.mode, title: c.title === undefined ? st.center.title : clean(c.title, 60),
            line: c.line === undefined ? st.center.line : clean(c.line, 120), countdown: c.countdown === undefined ? st.center.countdown : !!c.countdown,
            own: c.own === undefined ? !!st.center.own : !!c.own, time: c.time === undefined ? st.center.time || '' : HHMM.test(c.time) ? c.time : '',
            date: c.date === undefined ? st.center.date || '' : /^\d{4}-\d{2}-\d{2}$/.test(c.date) && !isNaN(Date.parse(c.date)) ? c.date : '',
            label: c.label === undefined ? st.center.label || '' : clean(c.label, 30) };
        }
        if (b.headText !== undefined) st.headText = clean(b.headText, 50);
        if (b.qrUrl !== undefined) st.qrUrl = /^https?:\/\//i.test(String(b.qrUrl).trim()) || !String(b.qrUrl).trim() ? clean(b.qrUrl, 300) : st.qrUrl;
        if (Array.isArray(b.slides)) { // volgorde, aan/uit en eigen dia's
          const builtinIds = BUILTIN_SLIDES.map(s => s.id);
          const next = b.slides.slice(0, 30).map(s => builtinIds.includes(s.id)
            ? { id: s.id, type: BUILTIN_SLIDES.find(x => x.id === s.id).type, on: s.on !== false }
            : { id: /^[\w-]{1,40}$/.test(s.id) ? s.id : crypto.randomUUID(), type: 'custom', on: s.on !== false, title: clean(s.title, 80), text: clean(s.text, 300) });
          for (const bi of BUILTIN_SLIDES) if (!next.some(s => s.id === bi.id)) next.push({ ...bi, on: false });
          st.slides = next;
        }
        if (b.greetingSeconds !== undefined) st.greetingSeconds = Math.max(5, Math.min(300, Math.round(Number(b.greetingSeconds) || 20)));
        if (b.greet) { // groet op het scherm zetten
          const text = clean(b.greet.text, 400), name = clean(b.greet.name, 80), song = clean(b.greet.song, 200);
          if (!text && !song) return send(res, 400, { error: 'Vul een tekst in.' });
          st.greeting = { id: crypto.randomUUID(), name, text, song, until: Date.now() + st.greetingSeconds * 1000 };
          if (b.greet.requestId) { const r = db.requests.find(x => x.id === b.greet.requestId); if (r) { r.onScreenAt = new Date().toISOString(); save('requests', db.requests); } }
        }
        if (b.clearGreeting) st.greeting = null;
        save('settings', db.settings);
        broadcastStudio(true);
        return send(res, 200, { ok: true, studio: st, preview: studioPayload() });
      }

      if (p === '/api/admin/news/photo' && req.method === 'POST') { // eigen foto uploaden (al verkleind door de beheerpagina)
        const id = String(url.searchParams.get('id') || '');
        if (!newsAll().some(x => x.id === id)) return send(res, 404, { error: 'Headline niet gevonden.' });
        const type = String(req.headers['content-type'] || '');
        const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type.split(';')[0].trim()];
        if (!ext) return send(res, 400, { error: 'Alleen JPG, PNG of WebP.' });
        let buf;
        try { buf = await readRaw(req, 6 * 1024 * 1024); } catch { return send(res, 413, { error: 'Foto is te groot (max. 6 MB).' }); }
        if (buf.length < 100) return send(res, 400, { error: 'Lege foto.' });
        const file = crypto.randomUUID() + '.' + ext;
        fs.writeFileSync(path.join(NEWS_PHOTO_DIR, file), buf);
        setNewsPhoto(id, '/media/news/' + file, (db.settings.news.photos[id] || {}).credit);
        save('settings', db.settings);
        broadcastNpTv(true);
        return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/news' && req.method === 'GET') {
        return send(res, 200, newsView());
      }
      if (p === '/api/admin/news' && req.method === 'POST') {
        const b = await readBody(req);
        const n = db.settings.news;
        if (b.secondsPerItem !== undefined) n.secondsPerItem = Math.max(3, Math.min(60, Math.round(Number(b.secondsPerItem) || 8)));
        if (b.maxItems !== undefined) n.maxItems = Math.max(1, Math.min(10, Math.round(Number(b.maxItems) || 4)));
        if (b.active !== undefined && newsSource(b.active)) n.active = b.active; // wisselen van bron
        if (b.combine !== undefined) n.combine = !!b.combine;
        if (b.weatherOn !== undefined) n.weatherOn = !!b.weatherOn;
        if (b.weatherSeconds !== undefined) n.weatherSeconds = Math.max(5, Math.min(60, Math.round(Number(b.weatherSeconds) || 12)));
        const inSrc = newsSource(b.source) ? b.source : n.active, mine = n.selections[inSrc]; // bron waar deze actie bij hoort
        if (b.selected !== undefined) { if (Array.isArray(b.selected)) n.selections[inSrc] = b.selected.slice(0, 20).map(String); else delete n.selections[inSrc]; }
        if (b.addSource) { // feed of website toevoegen
          const u = publicUrl(b.addSource.url), key = v => v.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
          if (!u) return send(res, 400, { error: 'Dat is geen geldige link.' });
          if (n.sources.length >= 12) return send(res, 400, { error: 'Maximaal 12 bronnen. Verwijder er eerst een.' });
          const known = x => n.sources.some(y => key(y.url) === key(x));
          if (known(u.href)) return send(res, 400, { error: 'Deze bron staat er al bij.' });
          let d; try { d = await detectSource(u); } catch (e) { return send(res, 400, { error: /[.?]$/.test(e.message) ? e.message : 'Kon deze bron niet lezen.' }); }
          if (known(d.url)) return send(res, 400, { error: 'Deze bron staat er al bij.' });
          const src = { id: 'bron-' + crypto.randomUUID().slice(0, 8), name: clean(b.addSource.name, 40) || clean(d.name.replace(/\s*[:|–-]\s*(laatste nieuws|algemeen|nieuws|headlines|home|rss.*)$/i, ''), 40), url: d.url, type: d.type, photos: false, on: true };
          n.sources.push(src); n.active = src.id;
          storeNews(src, d.items); save('news-feed', newsCache);
        }
        if (b.updateSource) {
          const src = newsSource(b.updateSource.id);
          if (!src) return send(res, 404, { error: 'Deze bron bestaat niet meer.' });
          if (b.updateSource.name !== undefined && src.type !== 'rtv') src.name = clean(b.updateSource.name, 40) || src.name;
          if (b.updateSource.photos !== undefined) src.photos = !!b.updateSource.photos;
          if (b.updateSource.on !== undefined) src.on = !!b.updateSource.on;
        }
        if (b.removeSource && b.removeSource !== 'rtv' && newsSource(b.removeSource)) {
          n.custom.filter(c => c.src === b.removeSource).forEach(c => { c.src = 'rtv'; }); // eigen headlines niet kwijtraken
          n.sources = n.sources.filter(x => x.id !== b.removeSource);
          delete n.selections[b.removeSource]; delete newsCache[b.removeSource]; save('news-feed', newsCache);
          if (n.active === b.removeSource) n.active = 'rtv';
        }
        if (b.override) { // kop aanpassen (leeg = terug naar de kop van de website)
          const id = String(b.override.id || ''), t = clean(b.override.title, 200);
          const c = n.custom.find(x => x.id === id);
          if (c) { if (t) c.title = t; } else if (t) n.overrides[id] = t; else delete n.overrides[id];
        }
        if (b.addCustom) {
          const t = clean(b.addCustom, 200);
          if (t) { const id = 'eigen-' + crypto.randomUUID().slice(0, 8); n.custom.unshift({ id, title: t, src: inSrc }); if (Array.isArray(mine)) mine.unshift(id); }
        }
        if (b.addLink) { // los artikel toevoegen via de link
          let link = clean(b.addLink, 1000);
          if (!/^https?:\/\//i.test(link)) link = 'https://' + link;
          let u; try { u = new URL(link); } catch { return send(res, 400, { error: 'Dat is geen geldige link.' }); }
          if (n.custom.some(c => c.url === u.href) || newsAll().some(i => i.id === u.href)) return send(res, 400, { error: 'Deze link staat al in de lijst.' });
          let art;
          try { art = await fetchArticle(u.href); } catch (e) {
            return send(res, 400, { error: e.message === 'geblokkeerd' ? 'Deze website laat het ophalen niet toe. Voeg de kop zelf toe als eigen headline (en eventueel een foto).' : 'Kon de pagina niet ophalen. Klopt de link?' });
          }
          const id = 'link-' + crypto.randomUUID().slice(0, 8);
          n.custom.unshift({ id, title: art.title || u.hostname, img: art.img, url: u.href, src: inSrc });
          if (Array.isArray(mine)) mine.unshift(id);
        }
        if (b.photo) { // foto vervangen door een link, weghalen ('') of terug naar het origineel (reset)
          const id = String(b.photo.id || '');
          if (!newsAll().some(x => x.id === id)) return send(res, 404, { error: 'Headline niet gevonden.' });
          if (b.photo.reset) { // terug naar de foto van de bron, ook als foto's voor die bron standaard uit staan
            const c = newsAll().find(x => x.id === id); setNewsPhoto(id, undefined);
            if (c.origImg && !newsAll().find(x => x.id === id).img) setNewsPhoto(id, c.origImg);
          }
          else if (b.photo.img !== undefined) {
            let img = clean(b.photo.img, 1000);
            if (img && !/^https:\/\//i.test(img)) return send(res, 400, { error: 'Gebruik een fotolink die met https:// begint.' });
            setNewsPhoto(id, img, clean(b.photo.credit ?? (n.photos[id] || {}).credit, 80));
          } else if (b.photo.credit !== undefined && n.photos[id]) n.photos[id].credit = clean(b.photo.credit, 80);
          else if (b.photo.credit !== undefined) { const c = newsAll().find(x => x.id === id); n.photos[id] = { img: c.img, credit: clean(b.photo.credit, 80) }; }
        }
        if (b.removeCustom) { setNewsPhoto(b.removeCustom, undefined); n.custom = n.custom.filter(x => x.id !== b.removeCustom); for (const k of Object.keys(n.selections)) n.selections[k] = n.selections[k].filter(x => x !== b.removeCustom); }
        if (b.refresh) await refreshNews();
        // Bediening tijdens de uitzending
        if (b.start) {
          const items = newsPlan().map(x => ({ title: x.title, img: x.img, credit: !x.img ? '' : x.credit || (x.source && x.photo === 'origineel' ? 'via ' + x.source : ''), src: x.source }));
          if (!items.length) return send(res, 400, { error: 'Er zijn geen headlines gekozen.' });
          const w = n.weatherOn && weatherPayload();
          if (w && w.days.length) items.push({ weather: w });
          newsRun = { id: crypto.randomUUID(), items, index: 0, indexAt: Date.now(), seconds: n.secondsPerItem, lastSeconds: w && w.days.length ? n.weatherSeconds : n.secondsPerItem };
        }
        if (b.next && newsRun) { newsRun.index = newsIndexNow() + 1; newsRun.indexAt = Date.now(); }
        if (b.stop) newsRun = null;
        save('settings', db.settings);
        broadcastNpTv(true);
        return send(res, 200, { ok: true, ...newsView() });
      }

      if (p === '/api/admin/tv-nowplaying' && req.method === 'POST') {
        const b = await readBody(req);
        const s = db.settings.tvNowPlaying;
        if (b.enabled !== undefined) s.enabled = !!b.enabled;
        if (b.showSeconds !== undefined) s.showSeconds = Math.max(3, Math.min(60, Math.round(Number(b.showSeconds) || 10)));
        if (b.intervalSeconds !== undefined) s.intervalSeconds = Math.max(15, Math.min(600, Math.round(Number(b.intervalSeconds) || 60)));
        if (b.showNow) s.showToken = (s.showToken || 0) + 1;
        save('settings', db.settings);
        broadcastNpTv(true);
        return send(res, 200, { ok: true, tvNowPlaying: s });
      }

      if (p === '/api/admin/shoutout' && req.method === 'POST') {
        const b = await readBody(req);
        const sh = db.settings.shoutout;
        if (b.seconds !== undefined) sh.seconds = Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0)));
        if (b.show === true) {
          const name = clean(b.name, 60), text = clean(b.text, 220), song = clean(b.song, 120);
          if (!name && !text) return send(res, 400, { error: 'Vul een naam of een groet in.' });
          Object.assign(sh, { name, text, song, label: clean(b.label, 60), visible: true, until: sh.seconds ? Date.now() + sh.seconds * 1000 : 0, token: (sh.token || 0) + 1 });
        }
        if (b.show === false) { sh.visible = false; sh.until = 0; }
        save('settings', db.settings);
        broadcastTicker(true);
        return send(res, 200, { ok: true, shoutout: sh, serverNow: Date.now() });
      }
      if (p === '/api/admin/breaking' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.breaking;
        if (b.seconds !== undefined) x.seconds = Math.max(0, Math.min(3600, Math.round(Number(b.seconds) || 0)));
        if (b.text !== undefined) x.text = clean(b.text, 240).replace(/\s+/g, ' ');
        if (b.show === true) {
          if (!x.text) return send(res, 400, { error: 'Typ eerst het nieuwsbericht.' });
          x.visible = true; x.until = x.seconds ? Date.now() + x.seconds * 1000 : 0; x.token = (x.token || 0) + 1;
        }
        if (b.show === false) { x.visible = false; x.until = 0; }
        save('settings', db.settings); broadcastTicker(true);
        return send(res, 200, { ok: true, breaking: x, serverNow: Date.now() });
      }
      if (p === '/api/admin/upcoming' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.upcoming;
        if (b.seconds !== undefined) x.seconds = Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0)));
        if (b.add) {
          const time = clean(b.add.time, 5), text = clean(b.add.text, 90);
          if (!text) return send(res, 400, { error: 'Vul in wat er straks komt.' });
          if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return send(res, 400, { error: 'Vul een geldige tijd in, bijvoorbeeld 13:15.' });
          if (x.items.length >= 30) return send(res, 400, { error: 'De lijst is vol (max. 30).' });
          x.items.push({ id: crypto.randomUUID(), time, text });
          x.items.sort((a, c) => (a.time || '99').localeCompare(c.time || '99'));
        }
        if (b.remove) x.items = x.items.filter(i => i.id !== b.remove);
        if (b.clear) x.items = [];
        if (Array.isArray(b.showItems)) { // rechtstreeks uit het draaiboek
          const shown = b.showItems.slice(0, 4).map(i => ({ time: HHMM.test(i && i.time) ? i.time : '', text: clean(i && i.text, 90) })).filter(i => i.text);
          if (!shown.length) return send(res, 400, { error: 'Er is niets om te tonen.' });
          x.shown = shown; x.visible = true; x.until = x.seconds ? Date.now() + x.seconds * 1000 : 0; x.token = (x.token || 0) + 1;
        }
        if (Array.isArray(b.show)) {
          const shown = x.items.filter(i => b.show.includes(i.id)).slice(0, 4).map(({ time, text }) => ({ time, text }));
          if (!shown.length) return send(res, 400, { error: 'Zet eerst iets in de lijst.' });
          x.shown = shown; x.visible = true; x.until = x.seconds ? Date.now() + x.seconds * 1000 : 0; x.token = (x.token || 0) + 1;
        }
        if (b.show === false) { x.visible = false; x.until = 0; }
        save('settings', db.settings); broadcastTicker(true);
        return send(res, 200, { ok: true, upcoming: x, serverNow: Date.now() });
      }
      if (p === '/api/admin/tv-clear' && req.method === 'POST') { // in één keer alles weg. ticker: ook de tickertape; studio: ook de groet op het studioscherm
        const b = await readBody(req), s = db.settings;
        for (const k of ['social', 'shoutout', 'breaking', 'upcoming', 'namebar', 'crowdfunding', 'pause', 'quote']) { s[k].visible = false; s[k].until = 0; }
        if (b.ticker) s.ticker.visible = false;
        s.studio.greeting = null; newsRun = null;
        save('settings', s); broadcastTicker(true); broadcastNpTv(true); broadcastStudio(true);
        const { social, shoutout, breaking, upcoming, namebar, crowdfunding, pause, quote, ticker } = s;
        return send(res, 200, { ok: true, settings: { social, shoutout, breaking, upcoming, namebar, crowdfunding, pause, quote, ticker }, serverNow: Date.now() });
      }
      if (p === '/api/admin/presets' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.presets, s = db.settings;
        const line = (v, n) => clean(v, n).replace(/\s+/g, ' ');
        if (b.save) {
          const v = b.save, name = line(v.name, 80), old = v.id ? x.list.find(i => i.id === v.id) : null;
          if (v.id && !old) return send(res, 404, { error: 'Deze preset bestaat niet meer.' });
          if (!name) return send(res, 400, { error: 'Geef de preset een naam, bijvoorbeeld de naam van het programma.' });
          if (x.list.some(i => i !== old && i.name.toLowerCase() === name.toLowerCase())) return send(res, 400, { error: 'Er is al een preset met deze naam.' });
          if (!old && x.list.length >= 40) return send(res, 400, { error: 'Er zijn al 40 presets. Verwijder er eerst een.' });
          const arr = a => Array.isArray(a) ? a : [];
          if (arr(v.upcoming).length > 30 || arr(v.guests).length > 40 || arr(v.ticker).length > 50) return send(res, 400, { error: 'Te veel regels: maximaal 30 onderwerpen, 40 gasten en 50 berichten.' });
          const bad = arr(v.upcoming).find(i => i && i.time && !HHMM.test(i.time));
          if (bad) return send(res, 400, { error: 'De tijd ' + line(bad.time, 10) + ' klopt niet. Gebruik bijvoorbeeld 13:15.' });
          const next = {
            id: old ? old.id : crypto.randomUUID(), name,
            upcoming: arr(v.upcoming).map(i => ({ time: (i && i.time) || '', text: line(i && i.text, 90) })).filter(i => i.text).sort((a, c) => (a.time || '99').localeCompare(c.time || '99')),
            guests: arr(v.guests).map(i => ({ name: line(i && i.name, 50), role: line(i && i.role, 70) })).filter(i => i.name),
            label: line(v.label, 40), ticker: arr(v.ticker).map(t => line(t, 300)).filter(Boolean),
            platform: SOCIAL_PLATFORMS.includes(v.platform) ? v.platform : 'instagram', handle: line(v.handle, 60),
            auto: v.auto === undefined ? !!(old && old.auto) : !!v.auto, lead: Math.max(0, Math.min(120, Math.round(Number(v.lead === undefined ? (old ? old.lead : 15) : v.lead)) || 0)),
          };
          // Net aangezet terwijl het programma al bezig is: pas vanaf de volgende uitzending, anders verandert er ineens iets
          if (next.auto && !(old && old.auto)) { const sl = presetSlot({ ...next, lead: 0 }, programSlots(), Math.floor(amsterdamNow().hour * 60)); if (sl) (x.done || (x.done = {}))[next.id] = slotId(sl); }
          if (old) x.list[x.list.indexOf(old)] = next; else x.list.push(next);
          x.list.sort((a, c) => a.name.localeCompare(c.name, 'nl'));
        }
        if (b.remove) { x.list = x.list.filter(i => i.id !== b.remove); if (x.done) delete x.done[b.remove]; if (x.active && x.active.id === b.remove) x.active = null; }
        if (b.apply) { // zet alles klaar, maar brengt zelf niets in beeld
          const v = x.list.find(i => i.id === b.apply);
          if (!v) return send(res, 404, { error: 'Deze preset bestaat niet meer.' });
          applyPreset(v);
        }
        if (b.undo) {
          const o = x.previous;
          if (!o) return send(res, 400, { error: 'Er is geen vorige opzet om terug te zetten.' });
          s.upcoming.items = o.upcoming; s.namebar.items = o.namebar; s.ticker.label = o.label; s.ticker.items = o.ticker; s.social.platform = o.platform; s.social.handle = o.handle;
          x.active = o.active; x.previous = null;
        }
        save('settings', db.settings); if (b.apply || b.undo) broadcastTicker(true);
        return send(res, 200, { ok: true, presets: x, upcoming: s.upcoming, namebar: s.namebar, ticker: s.ticker, social: s.social, serverNow: Date.now() });
      }
      if (p === '/api/admin/pause' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.pause;
        if (b.title !== undefined) x.title = clean(b.title, 60).replace(/\s+/g, ' ') || 'We zijn zo terug';
        if (b.line !== undefined) x.line = clean(b.line, 120).replace(/\s+/g, ' ');
        if (b.minutes !== undefined) x.minutes = Math.max(0, Math.min(180, Math.round(Number(b.minutes) || 0)));
        if (b.show === true) { x.visible = true; x.target = x.minutes ? Date.now() + x.minutes * 60000 : 0; x.until = x.target; x.token = (x.token || 0) + 1; } // op nul gaat het scherm vanzelf weg
        if (b.addMinutes && x.visible && x.target) { const m = Math.max(-60, Math.min(60, Math.round(Number(b.addMinutes) || 0))); x.target = x.until = Math.max(Date.now() + 5000, x.target + m * 60000); }
        if (b.show === false) { x.visible = false; x.until = 0; }
        save('settings', db.settings); broadcastTicker(true);
        return send(res, 200, { ok: true, pause: x, serverNow: Date.now() });
      }
      if (p === '/api/admin/quote' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.quote;
        if (b.text !== undefined) x.text = clean(b.text, 180).replace(/\s+/g, ' ').replace(/^["“”'‘’]+|["“”'‘’]+$/g, '');
        if (b.name !== undefined) x.name = clean(b.name, 90).replace(/\s+/g, ' ');
        if (b.seconds !== undefined) x.seconds = Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0)));
        if (b.show === true) {
          if (!x.text) return send(res, 400, { error: 'Typ eerst de uitspraak.' });
          for (const k of ['namebar', 'crowdfunding']) { db.settings[k].visible = false; db.settings[k].until = 0; } // staan op dezelfde plek
          x.visible = true; x.until = x.seconds ? Date.now() + x.seconds * 1000 : 0; x.token = (x.token || 0) + 1;
        }
        if (b.show === false) { x.visible = false; x.until = 0; }
        save('settings', db.settings); broadcastTicker(true);
        return send(res, 200, { ok: true, quote: x, namebar: db.settings.namebar, crowdfunding: db.settings.crowdfunding, serverNow: Date.now() });
      }
      if (p === '/api/admin/namebar' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.namebar;
        const person = v => ({ name: clean(v && v.name, 50).replace(/\s+/g, ' '), role: clean(v && v.role, 70).replace(/\s+/g, ' ') });
        if (b.seconds !== undefined) x.seconds = Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0)));
        if (b.add) {
          const g = person(b.add);
          if (!g.name) return send(res, 400, { error: 'Vul een naam in.' });
          if (x.items.length >= 40) return send(res, 400, { error: 'De lijst is vol (max. 40).' });
          x.items.push({ id: crypto.randomUUID(), ...g });
        }
        if (b.remove) x.items = x.items.filter(i => i.id !== b.remove);
        if (b.show) { // een id uit de lijst, of direct { name, role }
          db.settings.quote.visible = false; // staan op dezelfde plek
          const g = person(typeof b.show === 'string' ? x.items.find(i => i.id === b.show) : b.show);
          if (!g.name) return send(res, 400, { error: 'Vul een naam in.' });
          x.shown = g; x.visible = true; x.until = x.seconds ? Date.now() + x.seconds * 1000 : 0; x.token = (x.token || 0) + 1;
        }
        if (b.show === false) { x.visible = false; x.until = 0; }
        save('settings', db.settings); broadcastTicker(true);
        return send(res, 200, { ok: true, namebar: x, serverNow: Date.now() });
      }
      if (p === '/api/admin/crowdfunding' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.crowdfunding, bad = error => send(res, 400, { error });
        const amount = v => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 99999999 ? n : null; };
        const next = {};
        for (const k of ['goal', 'raised']) if (b[k] !== undefined) { next[k] = amount(b[k] || 0); if (next[k] === null) return bad('Vul een bedrag in hele euro\'s in.'); }
        if (b.add !== undefined) { // donatie erbij (of eraf, bij een vergissing)
          const n = Math.round(Number(b.add)); if (!Number.isFinite(n) || !n) return bad('Vul een bedrag in hele euro\'s in.');
          next.raised = amount(x.raised + n); if (next.raised === null) return bad('Dit bedrag kan niet.');
        }
        if (b.url !== undefined) {
          let u = clean(b.url, 500); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
          if (u && !publicUrl(u)) return bad('De donatielink klopt niet.');
          next.url = u;
        }
        if (b.title !== undefined) next.title = clean(b.title, 60);
        if (b.seconds !== undefined) next.seconds = Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0)));
        if (['event', 'always', 'off'].includes(b.studio)) next.studio = b.studio;
        Object.assign(x, next);
        if (b.show === true) {
          if (!crowdView()) return bad('Vul eerst het doelbedrag of het opgehaalde bedrag in.');
          x.visible = true; x.until = x.seconds ? Date.now() + x.seconds * 1000 : 0; x.token = (x.token || 0) + 1;
        }
        if (b.show === false || !crowdView()) { x.visible = false; x.until = 0; }
        save('settings', db.settings); broadcastTicker(true); broadcastStudio(true);
        return send(res, 200, { ok: true, crowdfunding: x, serverNow: Date.now() });
      }
      if (p === '/api/admin/rundown' && req.method === 'POST') {
        const b = await readBody(req), list = db.rundowns, bad = error => send(res, 400, { error });
        const dateOk = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
        const fields = v => ({ time: HHMM.test(v.time) ? v.time : '', title: clean(v.title, 90), guest: clean(v.guest, 50), role: clean(v.role, 70), note: clean(v.note, 1000) });
        let rd = null;
        if (b.create) {
          const c = b.create, program = clean(c.program, 80);
          if (!dateOk(c.date)) return bad('Kies een datum.');
          if (!program) return bad('Kies een programma.');
          if (list.length >= 500) return bad('Er zijn te veel draaiboeken. Verwijder eerst een paar oude.');
          rd = { id: crypto.randomUUID(), date: c.date, program, start: HHMM.test(c.start) ? c.start : '', end: HHMM.test(c.end) ? c.end : '', createdBy: user.username, items: [] };
          const from = c.copyFrom && list.find(x => x.id === c.copyFrom); // vorige uitzending als sjabloon: zonder gasten en afvinkjes
          if (from) rd.items = from.items.map(i => ({ ...i, id: crypto.randomUUID(), guest: '', role: '', note: '', done: false }));
          list.push(rd);
        } else {
          rd = list.find(x => x.id === b.id);
          if (!rd) return send(res, 404, { error: 'Dit draaiboek bestaat niet meer.' });
          if (b.prepare) { // Straks en de gasten in één keer klaarzetten voor TV; terug te draaien bij Programma-presets
            if (!user.perms.includes('tv')) return send(res, 403, { error: 'Je hebt geen toegang tot TV Vormgeving.' });
            if (!rd.items.length) return bad('Dit draaiboek is nog leeg.');
            const guests = [];
            for (const i of rd.items) if (i.guest && !guests.some(g => sameText(g.name, i.guest))) guests.push({ name: i.guest, role: i.role });
            const upcoming = rd.items.slice(0, 30).map(i => ({ time: i.time, text: i.title }));
            applyPreset({ id: null, upcoming, guests: guests.slice(0, 40), label: '', ticker: [], handle: '' });
            db.settings.presets.active = null;
            save('settings', db.settings); broadcastTicker(true);
            const { presets, upcoming: up, namebar } = db.settings;
            return send(res, 200, { ok: true, counts: [upcoming.length, Math.min(40, guests.length)], settings: { presets, upcoming: up, namebar }, serverNow: Date.now() });
          }
          if (b.remove) {
            if (!user.admin && !sameText(rd.createdBy, user.username)) return send(res, 403, { error: 'Alleen de maker of de beheerder kan een draaiboek verwijderen.' });
            db.rundowns = list.filter(x => x !== rd); rd = null;
          } else if (b.addItem) {
            const it = fields(b.addItem);
            if (!it.title) return bad('Vul een onderwerp in.');
            if (rd.items.length >= 100) return bad('Dit draaiboek is vol (max. 100 onderdelen).');
            rd.items.push({ id: crypto.randomUUID(), ...it, done: false });
          } else if (b.updateItem) {
            const it = rd.items.find(x => x.id === b.updateItem.id);
            if (!it) return send(res, 404, { error: 'Dit onderdeel is al verwijderd.' });
            const next = fields({ ...it, ...b.updateItem });
            if (!next.title) return bad('Vul een onderwerp in.');
            Object.assign(it, next);
            if (b.updateItem.done !== undefined) it.done = !!b.updateItem.done;
          } else if (b.removeItem) rd.items = rd.items.filter(x => x.id !== b.removeItem);
          if (rd) sortRundown(rd);
        }
        save('rundowns', db.rundowns);
        return send(res, 200, { ok: true, rundowns: db.rundowns, id: rd ? rd.id : null });
      }
      if (p === '/api/admin/backups' && req.method === 'GET') return send(res, 200, { backups: backupList() });
      if (p === '/api/admin/backups' && req.method === 'POST') {
        const b = await readBody(req);
        if (b.create) makeBackup('hand');
        if (b.restore) {
          if (!backupFiles().includes(b.restore)) return send(res, 404, { error: 'Deze back-up bestaat niet meer.' });
          try { restoreBackup(readBackup(fs.readFileSync(path.join(BACKUP_DIR, b.restore)))); } catch (e) { return send(res, 400, { error: e.message }); }
        }
        return send(res, 200, { ok: true, backups: backupList() });
      }
      if (p === '/api/admin/backups/upload' && req.method === 'POST') { // terugzetten vanaf je eigen computer
        try { restoreBackup(readBackup(await readRaw(req, 30e6))); } catch (e) { return send(res, 400, { error: e.message }); }
        return send(res, 200, { ok: true, backups: backupList() });
      }
      if (p.startsWith('/api/admin/backups/') && req.method === 'GET') {
        const name = p.slice('/api/admin/backups/'.length);
        if (!backupFiles().includes(name)) return send(res, 404, { error: 'Deze back-up bestaat niet meer.' });
        res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' });
        return res.end(fs.readFileSync(path.join(BACKUP_DIR, name)));
      }
      if (p === '/api/admin/agenda' && req.method === 'POST') {
        const b = await readBody(req), a = db.settings.agenda;
        if (b.ticker !== undefined) a.ticker = !!b.ticker;
        if (b.save) {
          const v = b.save, old = v.id ? a.items.find(i => i.id === v.id) : null, e = agendaItem(v);
          if (v.id && !old) return send(res, 404, { error: 'Dit evenement bestaat niet meer.' });
          if (e.error) return send(res, 400, { error: e.error });
          if (!old && a.items.length >= 100) return send(res, 400, { error: 'De agenda is vol (max. 100).' });
          const next = { id: old ? old.id : crypto.randomUUID(), ...e.item };
          if (v.inbox) a.inbox = a.inbox.filter(i => i.id !== v.inbox); // inzending overgenomen: de naam van de inzender bewaren we niet
          if (old) a.items[a.items.indexOf(old)] = next; else a.items.push(next);
          a.items.sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
        }
        if (b.remove) a.items = a.items.filter(i => i.id !== b.remove);
        for (const k of ['app', 'submit']) if (b[k] !== undefined) a[k] = !!b[k];
        if (b.reject) { const i = a.inbox.find(x => x.id === b.reject.id); if (i) i.rejected = b.reject.on !== false; } // blijft terug te halen tot de datum voorbij is
        if (b.removeInbox) {
          if (!user.admin) return send(res, 403, { error: 'Alleen de beheerder kan inzendingen verwijderen.' });
          a.inbox = a.inbox.filter(x => x.id !== b.removeInbox);
        }
        save('settings', db.settings); broadcastTicker(true); broadcastStudio(true);
        return send(res, 200, { ok: true, agenda: a });
      }

      if (p === '/api/admin/photos/upload' && req.method === 'POST') {
        const a = db.settings.photos.albums.find(x => x.id === url.searchParams.get('album'));
        if (!a) return send(res, 404, { error: 'Dit album bestaat niet meer.' });
        if (a.photos.length >= 60) return send(res, 400, { error: 'Dit album is vol (max. 60 foto\'s).' });
        if (photoCount() >= 300) return send(res, 400, { error: 'Er staan al 300 foto\'s. Verwijder eerst een oud album.' });
        const file = storePhoto(await readRaw(req, 4 * 1024 * 1024));
        if (!file) return send(res, 400, { error: 'Dit bestand is geen foto.' });
        a.photos.push({ id: crypto.randomUUID(), file, caption: '' });
        save('settings', db.settings); broadcastStudio(true);
        return send(res, 200, { ok: true, photos: db.settings.photos });
      }
      if (p === '/api/admin/photos' && req.method === 'POST') {
        const b = await readBody(req), f = db.settings.photos, album = f.albums.find(a => a.photos.some(x => x.id === (b.removePhoto || (b.caption && b.caption.id) || (b.move && b.move.id))));
        if (b.addAlbum !== undefined) {
          const name = clean(b.addAlbum, 60);
          if (!name) return send(res, 400, { error: 'Geef het album een naam.' });
          if (f.albums.length >= 30) return send(res, 400, { error: 'Er zijn al 30 albums. Verwijder er eerst een.' });
          f.albums.unshift({ id: crypto.randomUUID(), name, photos: [] });
        }
        if (b.rename) { const a = f.albums.find(x => x.id === b.rename.id), name = clean(b.rename.name, 60); if (a && name) a.name = name; }
        if (b.removeAlbum) { const a = f.albums.find(x => x.id === b.removeAlbum); if (a) { a.photos.forEach(x => dropPhoto(x.file)); f.albums = f.albums.filter(x => x !== a); if (f.active === a.id) f.active = ''; } }
        if (b.active !== undefined) f.active = f.albums.some(a => a.id === b.active) ? b.active : '';
        if (b.removePhoto && album) { dropPhoto(album.photos.find(x => x.id === b.removePhoto).file); album.photos = album.photos.filter(x => x.id !== b.removePhoto); }
        if (b.caption && album) album.photos.find(x => x.id === b.caption.id).caption = clean(b.caption.text, 90);
        if (b.move && album) { const l = album.photos, i = l.findIndex(x => x.id === b.move.id), j = i + (b.move.dir < 0 ? -1 : 1); if (l[j]) [l[i], l[j]] = [l[j], l[i]]; }
        if (b.seconds !== undefined) f.seconds = Math.max(4, Math.min(60, Math.round(Number(b.seconds) || 8)));
        if (b.event !== undefined) f.event = !!b.event;
        save('settings', db.settings); broadcastStudio(true);
        return send(res, 200, { ok: true, photos: f });
      }

      if (p === '/api/admin/programs' && req.method === 'GET') {
        const count = {}; for (const s of pushSubs) for (const g of s.programs) count[g] = (count[g] || 0) + 1;
        const list = programList(), pages = db.settings.programPages.list;
        for (const g of pages) if (!list.some(x => x.slug === programSlug(g.name))) list.push({ slug: programSlug(g.name), name: g.name, times: [], about: g.about });
        return send(res, 200, { push: db.settings.programPages.push, devices: pushSubs.length,
          programs: list.sort((a, b) => a.name.localeCompare(b.name, 'nl')).map(x => ({ ...x, bells: count[x.slug] || 0, page: pages.find(g => programSlug(g.name) === x.slug) || null })) });
      }
      if (p === '/api/admin/programs/photo' && req.method === 'POST') {
        const g = db.settings.programPages.list.find(x => x.id === url.searchParams.get('id'));
        if (!g) return send(res, 404, { error: 'Sla het programma eerst op.' });
        const file = storePhoto(await readRaw(req, 4 * 1024 * 1024));
        if (!file) return send(res, 400, { error: 'Dit bestand is geen foto.' });
        dropPhoto(g.photo); g.photo = file;
        save('settings', db.settings);
        return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/programs' && req.method === 'POST') {
        const b = await readBody(req), x = db.settings.programPages;
        if (b.push !== undefined) x.push = !!b.push;
        let id = null;
        if (b.save) {
          const v = b.save, name = clean(v.name, 80), slug = programSlug(name), missed = clean(v.missed, 300), old = x.list.find(g => g.id === v.id) || x.list.find(g => programSlug(g.name) === slug);
          if (!slug) return send(res, 400, { error: 'Vul de naam van het programma in.' });
          if (missed && !/^https?:\/\/[^\s"'<>]+$/i.test(missed)) return send(res, 400, { error: 'De link moet met https:// beginnen.' });
          if (x.list.some(g => g !== old && programSlug(g.name) === slug)) return send(res, 400, { error: 'Dit programma staat er al in.' });
          if (!old && x.list.length >= 60) return send(res, 400, { error: 'Er zijn al 60 programma\'s.' });
          const next = { id: old ? old.id : crypto.randomUUID(), name, hosts: clean(v.hosts, 120), about: clean(v.about, 800), photo: old ? old.photo : '', missed, hide: !!v.hide };
          if (old) x.list[x.list.indexOf(old)] = next; else x.list.push(next);
          id = next.id;
        }
        if (b.removePhoto) { const g = x.list.find(q => q.id === b.removePhoto); if (g) { dropPhoto(g.photo); g.photo = ''; } }
        if (b.remove) { const g = x.list.find(q => q.id === b.remove); if (g) { dropPhoto(g.photo); x.list = x.list.filter(q => q !== g); } }
        save('settings', db.settings);
        return send(res, 200, { ok: true, id });
      }

      if (p === '/api/admin/look' && req.method === 'POST') {
        const b = await readBody(req), l = db.settings.look;
        if (b.mode !== undefined) {
          if (b.mode !== 'auto' && !LOOKS.includes(b.mode)) return send(res, 400, { error: 'Onbekend thema.' });
          l.mode = b.mode;
        }
        if (b.programs && typeof b.programs === 'object') for (const id of [...Object.keys(PROGRAM_LOOKS), ...Object.keys(EVENT_LOOKS)]) if (b.programs[id] !== undefined) l.programs[id] = !!b.programs[id];
        for (const k of ['fxApp', 'fxStudio', 'fxTv']) if (b[k] !== undefined) l[k] = !!b[k];
        save('settings', db.settings);
        broadcastTicker(true); broadcastNpTv(true); broadcastStudio(true);
        return send(res, 200, { ok: true, settings: l, look: activeLook(), autoLook: currentLook('auto'), programLooks: programLookInfo() });
      }
      if (p === '/api/admin/report' && req.method === 'GET') {
        const s = db.settings.schedule, q = k => url.searchParams.get(k) || '';
        const date = /^\d{4}-\d{2}-\d{2}$/.test(q('date')) && !isNaN(Date.parse(q('date'))) ? q('date') : lastShowDate();
        const tm = (v, d) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : d;
        return send(res, 200, { ...buildReport(date, tm(q('from'), hourText(s.start)), tm(q('to'), hourText(s.end))), logSince: playlog[0]?.at || null });
      }
      if (p === '/api/admin/spam' && req.method === 'POST') {
        const b = await readBody(req);
        const sp = db.settings.spam;
        const num = v => Math.max(0, Math.min(50, Math.round(Number(v) || 0)));
        if (b.requestsPerHour !== undefined) sp.requestsPerHour = num(b.requestsPerHour);
        if (b.tipsPerHour !== undefined) sp.tipsPerHour = num(b.tipsPerHour);
        if (Array.isArray(b.words)) sp.words = [...new Set(b.words.map(w => clean(w, 60).toLowerCase()).filter(Boolean))].slice(0, 500);
        save('settings', db.settings);
        return send(res, 200, { ok: true, spam: sp, spamStats });
      }
      if (p === '/api/admin/social' && req.method === 'POST') {
        const b = await readBody(req);
        const so = db.settings.social;
        if (SOCIAL_PLATFORMS.includes(b.platform)) so.platform = b.platform;
        if (b.handle !== undefined) so.handle = clean(b.handle, 60);
        if (b.seconds !== undefined) so.seconds = Math.max(0, Math.min(600, Math.round(Number(b.seconds) || 0)));
        if (b.show === true) {
          if (!so.handle) return send(res, 400, { error: 'Vul eerst een naam in, bijv. @rtvpurmerend.' });
          so.visible = true; so.until = so.seconds ? Date.now() + so.seconds * 1000 : 0;
        }
        if (b.show === false) { so.visible = false; so.until = 0; }
        save('settings', db.settings);
        broadcastTicker(true);
        return send(res, 200, { ok: true, social: so, serverNow: Date.now() });
      }
      if (p === '/api/admin/ticker' && req.method === 'POST') {
        const b = await readBody(req);
        const t = db.settings.ticker;
        if (b.visible !== undefined) t.visible = !!b.visible;
        if (b.label !== undefined) t.label = clean(b.label, 40);
        if (b.speed !== undefined) t.speed = Math.max(30, Math.min(400, Number(b.speed) || 110));
        if (b.showClock !== undefined) t.showClock = !!b.showClock;
        if (b.newsOn !== undefined) t.newsOn = !!b.newsOn;
        if (b.weatherOn !== undefined) t.weatherOn = !!b.weatherOn;
        if (b.newsPerFeed !== undefined) t.newsPerFeed = Math.max(1, Math.min(20, Math.round(Number(b.newsPerFeed) || 5)));
        if (Array.isArray(b.feeds)) { // naam, aan/uit en volgorde van bestaande feeds
          const byId = new Map(t.feeds.map(f => [f.id, f]));
          const next = [];
          for (const x of b.feeds) { const f = byId.get(String(x.id)); if (f && !next.includes(f)) { f.name = clean(x.name, 30) || f.name; const wasOff = !f.on; f.on = x.on !== false; if (wasOff && f.on) await refreshFeed(f); next.push(f); } }
          t.feeds = next;
        }
        if (b.addFeed) {
          let url = clean(b.addFeed.url, 500);
          if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
          try { new URL(url); } catch { return send(res, 400, { error: 'Dat is geen geldige link.' }); }
          if (t.feeds.some(f => f.url === url)) return send(res, 400, { error: 'Deze feed staat er al in.' });
          if (t.feeds.length >= 15) return send(res, 400, { error: 'Maximaal 15 feeds.' });
          let feed;
          try { feed = await fetchFeed(url); } catch (e) { return send(res, 400, { error: 'Kon de feed niet ophalen: ' + (e.name === 'AbortError' ? 'geen reactie.' : e.message) }); }
          const f = { id: 'f' + crypto.randomUUID().slice(0, 8), name: clean(b.addFeed.name, 30) || feed.title.slice(0, 30) || new URL(url).hostname, url, on: true };
          t.feeds.push(f);
          feedCache[f.id] = { ...feed, fetchedAt: Date.now(), error: '' };
          save('ticker-feeds', feedCache);
        }
        if (b.removeFeed) { t.feeds = t.feeds.filter(f => f.id !== b.removeFeed); delete feedCache[b.removeFeed]; save('ticker-feeds', feedCache); }
        if (b.refreshFeeds) await refreshFeeds();
        if (Array.isArray(b.items)) {
          t.items = b.items.slice(0, 50).map(it => ({
            id: /^[\w-]{1,40}$/.test(it.id) ? it.id : crypto.randomUUID(),
            text: clean(it.text, 300), on: it.on !== false,
            ...(DATE_OK(it.from) ? { from: it.from } : {}), ...(DATE_OK(it.to) && !(DATE_OK(it.from) && it.to < it.from) ? { to: it.to } : {}),
          }));
        }
        save('settings', db.settings);
        broadcastTicker(true);
        return send(res, 200, { ok: true, ticker: t, preview: tickerPayload(), feedStatus: feedStatus() });
      }

      if (p === '/api/admin/site-lock' && req.method === 'POST') {
        const b = await readBody(req);
        if (b.password !== undefined && b.password !== '') {
          const pw = String(b.password);
          if (pw.length < 4) return send(res, 400, { error: 'Kies een wachtwoord van minimaal 4 tekens.' });
          siteLock.salt = crypto.randomBytes(16).toString('hex');
          siteLock.hash = hashPw(pw, siteLock.salt);
        }
        if (b.enabled !== undefined) {
          if (b.enabled && !siteLock.hash) return send(res, 400, { error: 'Stel eerst een wachtwoord in.' });
          siteLock.enabled = !!b.enabled;
        }
        save('site-lock', siteLock);
        return send(res, 200, { ok: true, siteLock: siteLockStatus() });
      }

      if (p === '/api/admin/logout' && req.method === 'POST') {
        const m2 = (req.headers.cookie || '').match(/(?:^|;\s*)admin=([a-f0-9]+)/);
        if (m2) sessions.delete(m2[1]);
        return send(res, 200, { ok: true }, { 'Set-Cookie': 'admin=; Path=/; Max-Age=0' });
      }
      return send(res, 404, { error: 'Onbekende actie' });
    }

    const mph = PHOTO_URL.exec(p);
    if (mph && req.method === 'GET') {
      return fs.readFile(path.join(PHOTO_DIR, mph[1]), (err, data) => {
        if (err) return send(res, 404, { error: 'Niet gevonden' });
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' });
        res.end(data);
      });
    }
    const mp = /^\/media\/news\/([a-z0-9-]+\.(jpg|png|webp))$/.exec(p);
    if (mp && req.method === 'GET') {
      return fs.readFile(path.join(NEWS_PHOTO_DIR, mp[1]), (err, data) => {
        if (err) return send(res, 404, { error: 'Niet gevonden' });
        res.writeHead(200, { 'Content-Type': { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[mp[2]], 'Cache-Control': 'public, max-age=31536000, immutable' });
        res.end(data);
      });
    }
    if (req.method === 'GET') return serveStatic(req, res, p);
    send(res, 404, { error: 'Niet gevonden' });
  } catch (err) {
    console.error(err);
    send(res, 500, { error: 'Er ging iets mis. Probeer het opnieuw.' });
  }
});

server.listen(PORT, () => console.log(`📻 Radio-app draait op http://localhost:${PORT}  (beheer: /beheer)`));
