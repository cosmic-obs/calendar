// The calendar (from any of its editions) as a printed poster: every night of a year for one place, from 4 pm to 9 am (or the whole day,
// every line running on through the daylight to show what's overhead: noon to noon with &hours=day, midnight to
// midnight with &hours=midnight). Each planet has
// three lines (highest, rising, setting), as in the web chart, and so do the Moon and the centre of the Milky Way (and
// its anticentre and poles); a band marks when the plane of the Milky Way stands upright through the zenith; and each
// Messier object picked in the calendar has its highest line, white, named by its number. Units are
// millimetres on an A2 sheet. The pure astronomy (the Sun, the Moon, the seasons) is astro.js, shared with the web chart;
// the rest (the rows, the twilight, the lines) is worked out as the web chart does, here for the sheet.
(async () => {
const Q = new URLSearchParams(location.search);
const PLACE = { name: Q.get('name') || 'Dublin', lat: +(Q.get('lat') ?? 53.35), lon: +(Q.get('lon') ?? -6.26), zone: Q.get('zone') || 'Europe/Dublin' };
const YEAR = +(Q.get('year') || 2027);
// the calendar's edition it came from (&edition=moon, milky-way, messier or planets, as its Poster button sends it),
// for the address printed on it
const EDITION = ['moon', 'milky-way', 'messier'].includes(Q.get('edition')) ? Q.get('edition') : 'planets';
// the nights shown: the year, or from one date up to (not including) another, as &from=2026-06-21&to=2027-06-21
const isoDay = v => { const [y, m, d] = v.split('-').map(Number); return Date.UTC(y, m - 1, d); };

// ---------- styles: &style=claude-original (the default), almagest, mission, greyscale or toner-saver ----------
// Each names its fonts (four roles: label for the key and notes, display for months and headings, num for times and
// dates, name for the names along the lines), its colours, and any finishing (paper, grain, frames). The sky is four
// paints, night first.
const GLYPH = { Mercury: '☿', Venus: '♀︎', Mars: '♂︎', Jupiter: '♃', Saturn: '♄', Uranus: '⛢', Neptune: '♆' };
const STYLES = {
  'claude-original': {
    fonts: 'family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,500&family=IBM+Plex+Sans:wght@300;400;500;600',
    roles: { label: { family: '"IBM Plex Sans"', w: [400, 500, 600] }, display: { family: '"IBM Plex Sans"', w: [400, 500, 600] }, num: { family: '"IBM Plex Mono"', w: [400, 500, 600] }, name: { family: '"IBM Plex Mono"', w: [400, 500, 600] } },
    paper: '#fff', ink: '#16202f', soft: '#5d6a7e', summer: '#9a6fe0', summerDark: '#c3a6f0',
    sky: ['#0b1426', '#1e2a40', '#3b4760', '#77819a'], moonlight: [214, 224, 240, 0.75], moonSwatch: '#8d97a8',
    grid: ['rgba(127, 138, 154, 0.42)', 'rgba(200, 208, 222, 0.75)', 'rgba(127, 138, 154, 0.2)', 'rgba(127, 138, 154, 0.55)'], // hours, midnight, weeks, months
    season: 'rgba(147, 160, 181, 0.85)', summerLine: 'rgba(154, 111, 224, 0.8)', full: 'rgba(240, 244, 251, 0.8)',
    points: { anti: ['#d4c2ff', 'Pale violet'], pole: ['#9282ff', 'Blue-violet'] },
    planets: {}, gc: '#b48aff', mw: '180, 138, 255', moon: '#e4eaf4', moonDay: 'rgba(110, 122, 146, 0.5)', moonDayAll: 'rgba(92, 104, 128, 0.85)', moonEdge: 'rgba(7, 13, 26, 0.55)',
    nameHalo: 'rgba(9, 15, 28, 0.7)', darkHalo: 'rgba(9, 15, 28, 0.85)', frame: 'rgba(22, 32, 47, 0.35)',
    lit: '#fff', words: { moon: 'Silver', gc: 'Violet', day: 'Grey', summer: 'lilac' },
    key: { edge: 'rgba(22, 32, 47, 0.3)', chip: 'rgba(9, 15, 28, 0.9)', full: 'rgba(240, 244, 251, 0.85)', moonDay: 'rgba(110, 122, 146, 0.6)' }, // the key's own shades, where they differ
  },
  // as an astronomer of the 1600s might have engraved it: sepia washes and hatching on parchment, Fell types, the
  // planets' old signs, and the paper browned with age
  almagest: {
    fonts: 'family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Noto+Sans+Symbols&family=Noto+Sans+Symbols+2',
    loads: [['400 10px "Noto Sans Symbols"', '☿♀♂♃♄♆'], ['400 10px "Noto Sans Symbols 2"', '⛢']],
    roles: {
      label: { family: '"IM Fell English", "Noto Sans Symbols", "Noto Sans Symbols 2"', w: [400, 400, 400], scale: 1.12 },
      display: { family: '"IM Fell English SC"', w: [400, 400, 400], scale: 1.15 },
      num: { family: '"IM Fell English"', w: [400, 400, 400], scale: 1.12 },
      name: { family: '"IM Fell English", "Noto Sans Symbols", "Noto Sans Symbols 2"', style: 'italic', w: [400, 400, 400], scale: 1.22 },
    },
    glyphs: GLYPH,
    paper: '#e8d8b2', ink: '#2b1b0f', soft: '#6e5236', summer: '#a33a22', summerDark: '#f2ad8c',
    sky: ['#33251a', '#4d3a27', '#715a3d', '#9c855f'], hatch: 'rgba(24, 14, 6, 0.5)', moonlight: [240, 226, 192, 0.6], moonSwatch: '#8a7556',
    grid: ['rgba(110, 80, 50, 0.45)', 'rgba(214, 192, 152, 0.7)', 'rgba(110, 80, 50, 0.18)', 'rgba(110, 80, 50, 0.5)'],
    season: 'rgba(140, 100, 62, 0.85)', summerLine: 'rgba(163, 58, 34, 0.75)', full: 'rgba(244, 234, 206, 0.78)',
    planets: { Mercury: '#d3cab6', Venus: '#f7eed6', Mars: '#ee6c45', Jupiter: '#efbe58', Saturn: '#dcd28e', Uranus: '#8ccaa8', Neptune: '#9db7ee' },
    points: { anti: ['#ddd0ee', 'Pale violet'], pole: ['#a49ad8', 'Blue-violet'] },
    gc: '#bfa6e0', mw: '200, 182, 232', moon: '#f4ead2', moonDay: 'rgba(95, 68, 42, 0.45)', moonEdge: 'rgba(30, 20, 12, 0.55)',
    nameHalo: 'rgba(34, 23, 14, 0.78)', darkHalo: 'rgba(34, 23, 14, 0.85)', frame: 'rgba(43, 27, 15, 0.8)',
    lit: '#f7efdc', words: { moon: 'Pale', gc: 'Violet', day: 'Brown', summer: 'red', messier: 'Pale' },
    finish: () => agedPaper(),
  },
  // a flight-plan chart: a cockpit typeface, grey sky on drafting paper ruled in non-photo blue, 24-hour times,
  // registration marks
  mission: {
    fonts: 'family=B612:ital,wght@0,400;0,700&family=B612+Mono:ital,wght@0,400;0,700;1,700',
    roles: {
      label: { family: '"B612"', w: [400, 400, 700], scale: 0.92 },
      display: { family: '"B612"', w: [700, 700, 700], scale: 0.86, upper: true, ls: 0.08 },
      num: { family: '"B612 Mono"', w: [400, 400, 700], scale: 0.9 },
      name: { family: '"B612 Mono"', w: [700, 700, 700], scale: 0.8, upper: true },
    },
    clock: s => s.replace(':', ''),
    paper: '#f4f4f1', ink: '#111316', soft: '#5a5f66', summer: '#e8501e', summerDark: '#ff9064',
    sky: ['#141619', '#2b2f34', '#4b5057', '#8c9198'], graph: 'rgba(70, 150, 205, 0.2)', moonlight: [228, 232, 238, 0.72], moonSwatch: '#8a9099',
    grid: ['rgba(90, 165, 215, 0.5)', 'rgba(170, 212, 238, 0.85)', 'rgba(90, 165, 215, 0.22)', 'rgba(90, 165, 215, 0.55)'],
    season: 'rgba(140, 146, 153, 0.9)', summerLine: 'rgba(232, 80, 30, 0.8)', full: 'rgba(244, 245, 247, 0.8)',
    planets: { Mercury: '#bcc3ca', Venus: '#ffffff', Mars: '#ff4a2e', Jupiter: '#ffa22e', Saturn: '#ffdb4d', Uranus: '#55dcc5', Neptune: '#61a0ff' },
    points: { anti: ['#d4c0ff', 'Pale violet'], pole: ['#8b7fff', 'Blue-violet'] },
    gc: '#b07cff', mw: '176, 124, 255', moon: '#e8ecf0', moonDay: 'rgba(90, 95, 102, 0.5)', moonEdge: 'rgba(0, 0, 0, 0.55)',
    nameHalo: 'rgba(10, 11, 13, 0.78)', darkHalo: 'rgba(10, 11, 13, 0.85)', frame: '#111316',
    lit: '#fff', words: { moon: 'White', gc: 'Violet', day: 'Grey', summer: 'orange' },
    heads: ['01  Sky', '02  Planets', '03  Moon', '04  Milky Way', '05  Messier'],
    finish: () => registration(),
  },
  // black ink alone: greys from charcoal night to white day, a geometric sans, and the planets told apart by their
  // shade and the dashes of their highest lines (Venus and Jupiter, the brightest, solid)
  greyscale: {
    fonts: 'family=Jost:ital,wght@0,400;0,500;0,600;0,700;1,500&family=DM+Mono:wght@400;500',
    roles: {
      label: { family: '"Jost"', w: [400, 500, 600], scale: 1.04 },
      display: { family: '"Jost"', w: [600, 600, 700], upper: true, ls: 0.06 },
      num: { family: '"DM Mono"', w: [400, 500, 500] },
      name: { family: '"Jost"', w: [500, 500, 600], scale: 1.08 },
    },
    paper: '#fff', ink: '#141414', soft: '#636363', summer: '#4a4a4a', summerDark: '#d4d4d4',
    sky: ['#1b1b1b', '#373737', '#575757', '#868686'], moonlight: [255, 255, 255, 0.4], moonSwatch: '#8f8f8f',
    grid: ['rgba(128, 128, 128, 0.42)', 'rgba(214, 214, 214, 0.75)', 'rgba(128, 128, 128, 0.2)', 'rgba(128, 128, 128, 0.55)'],
    season: 'rgba(150, 150, 150, 0.85)', summerLine: 'rgba(74, 74, 74, 0.8)', full: 'rgba(246, 246, 246, 0.8)',
    planets: { Mercury: '#c4c4c4', Venus: '#ffffff', Mars: '#e2e2e2', Jupiter: '#f0f0f0', Saturn: '#d4d4d4', Uranus: '#b4b4b4', Neptune: '#a6a6a6' },
    sunColor: '#d9d9d9', sunGlow: '190, 190, 190',
    dash: { Mercury: '0.3 0.85', Mars: '2.6 0.8', Saturn: '1.3 0.7', Uranus: '1.5 0.6 0.3 0.6', Neptune: '0.6 0.6' },
    points: { anti: ['#f4f4f4', 'Near white'], pole: ['#a3a3a3', 'Mid grey'] },
    gc: '#d6d6d6', mw: '232, 232, 232', moon: '#f4f4f4', moonDay: 'rgba(96, 96, 96, 0.5)', moonDayAll: 'rgba(80, 80, 80, 0.85)', moonEdge: 'rgba(0, 0, 0, 0.55)',
    nameHalo: 'rgba(16, 16, 16, 0.72)', darkHalo: 'rgba(16, 16, 16, 0.85)', frame: 'rgba(20, 20, 20, 0.45)',
    lit: '#fff', words: { moon: 'White', gc: 'Pale grey', day: 'Grey', summer: 'dark grey', sun: 'Light grey' },
    key: { edge: 'rgba(20, 20, 20, 0.3)', chip: 'rgba(16, 16, 16, 0.92)' },
    sunStops: [[0, [196, 196, 196]], [10, [218, 218, 218]], [30, [238, 238, 238]], [55, [255, 255, 255]]],
    sunInk: ['rgba(88, 88, 88, 0.5)', 'rgba(64, 64, 64, 0.8)', '#4d4d4d'], sunKey: 'Daylight: paler as the Sun climbs; 10° contours',
    footnote: 'Printed in black ink alone.',
  },
  // for proofing on a black-and-white laser printer with little toner: the paper left bare, the night a whisper of
  // grey, sunset, sunrise and the twilight levels as fine outlines, no moonlight wash, and dark lines told apart by
  // their dashes, as in greyscale
  'toner-saver': {
    fonts: 'family=Jost:ital,wght@0,400;0,500;0,600;1,500&family=DM+Mono:wght@400;500',
    roles: {
      label: { family: '"Jost"', w: [400, 500, 500], scale: 1.04 },
      display: { family: '"Jost"', w: [500, 500, 600], upper: true, ls: 0.06 },
      num: { family: '"DM Mono"', w: [400, 400, 500] },
      name: { family: '"Jost"', w: [500, 500, 500], scale: 1.08 },
    },
    paper: '#fff', ink: '#111', soft: '#666', summer: '#666', summerDark: '#555',
    sky: ['#efefef', '#fafafa', '#fdfdfd', '#fff'], moonlight: null,
    // each level's edge: sunset and sunrise, nautical and astronomical twilight, full night
    outline: [['rgba(0, 0, 0, 0.55)', 0.16, null], ['rgba(0, 0, 0, 0.35)', 0.12, '1.2 0.8'], ['rgba(0, 0, 0, 0.35)', 0.12, '0.4 0.6'], ['rgba(0, 0, 0, 0.5)', 0.14, null]],
    grid: ['rgba(0, 0, 0, 0.14)', 'rgba(0, 0, 0, 0.32)', 'rgba(0, 0, 0, 0.07)', 'rgba(0, 0, 0, 0.22)'],
    season: 'rgba(0, 0, 0, 0.45)', summerLine: 'rgba(0, 0, 0, 0.4)', full: 'rgba(0, 0, 0, 0.09)',
    planets: { Mercury: '#5a5a5a', Venus: '#111', Mars: '#333', Jupiter: '#222', Saturn: '#444', Uranus: '#6a6a6a', Neptune: '#6a6a6a' },
    sunColor: '#555', sunGlow: '0, 0, 0', sunCore: '#444',
    dash: { Mercury: '0.3 0.85', Mars: '2.6 0.8', Saturn: '1.3 0.7', Uranus: '1.5 0.6 0.3 0.6', Neptune: '0.6 0.6' },
    points: { anti: ['#999', 'Light grey'], pole: ['#5c5c5c', 'Dark grey'] },
    gc: '#777', mw: '130, 130, 130', moon: '#8a8a8a', moonDay: 'rgba(120, 120, 120, 0.55)', moonDayAll: 'rgba(110, 110, 110, 0.8)', moonEdge: 'rgba(0, 0, 0, 0)',
    nameHalo: 'rgba(255, 255, 255, 0.92)', darkHalo: 'rgba(255, 255, 255, 0.92)', frame: 'rgba(0, 0, 0, 0.45)',
    lit: '#fff', words: { moon: 'Grey', gc: 'Mid grey', day: 'Pale grey', summer: 'grey', full: 'Grey', sun: 'Dark grey', messier: 'Dark grey' },
    messier: '#3a3a3a', // (the Messier objects' lines: on this paper-white night, dark, not the light the other styles use)
    key: { edge: 'rgba(0, 0, 0, 0.35)', chip: '#fff' },
    sunShade: false, sunStops: [[0, [255, 255, 255]], [90, [255, 255, 255]]], sunInk: ['rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.55)', '#444'], sunKey: 'Daylight: a contour every 10° of the Sun’s height',
    footnote: 'Toner-saver: outlines and the lightest greys, for proofing on a black-and-white laser printer.',
  },
};
const STYLE = STYLES[Q.get('style')] ? Q.get('style') : 'claude-original', TH = STYLES[STYLE];
// the Milky Way's names set apart from the planets': in italics, or upright where the names are italic already
const GALAXY_STYLE = TH.roles.name.style === 'italic' ? 'normal' : 'italic';
// what's drawn: as the calendar had it when its Poster button opened this (&show=, the options that were on, by the
// chart's names: atmosphere, gridHours, gridDates, seasons, summerTime, labels, sun.shade, sun.contours, moon.high,
// moon.rise, moon.phases, moon.light, mars.high, mars.rise …, mw-centre.high, mw-centre.rise, mw-anticentre.high …,
// mw-npole.high …, mw-spole.high …, mw-plane.upright, mw-plane.discs, sun.high, sun.rise and messier.m1 …), or
// without it the whole design (all of them but the anticentre, the poles, the Sun's rising and setting and the Messier
// objects, except the highest line of the pole on the place's side, where the Milky Way lies lowest). The chart's other
// options (the bodies' shading and contours, the picked night and now) have nothing here to draw.
const SHOWN = Q.has('show') ? new Set(Q.get('show').split(',')) : null;
const shown = k => (SHOWN ? SHOWN.has(k) : k === (PLACE.lat >= 0 ? 'mw-npole.high' : 'mw-spole.high') || !/^mw-(anticentre|npole|spole)\.|^sun\.rise$|^messier\./.test(k));
const ATMOS = shown('atmosphere'), LABELS = shown('labels'), SUMMER_ON = shown('summerTime'), PHASES = shown('moon.phases'), MOONLIGHT = shown('moon.light');
// a body's lines as chosen: its highest (the chart's .high), and its rising and setting (.rise)
const keepLines = (o, id) => { if (!shown(`${id}.high`)) o.lines.transit = []; if (!shown(`${id}.rise`)) o.lines.rise = o.lines.set = []; return o; };
const linesOn = id => shown(`${id}.high`) || shown(`${id}.rise`);

// ---------- time and place (as in the web chart) ----------
const HOURS = ['day', 'midnight', 'daytime'].includes(Q.get('hours')) ? Q.get('hours') : 'night', ALLDAY = HOURS !== 'night', MIDNIGHT = HOURS === 'midnight';
const ONE_DATE = MIDNIGHT || HOURS === 'daytime'; // a row is one date (midnight to midnight, or 3 am to 10 pm): noon in its middle, night at both ends
const [T0, T1] = { night: [16, 33], daytime: [3, 22], day: [12, 36], midnight: [0, 24] }[HOURS];
const LAT = PLACE.lat, LON = PLACE.lon, sinLat = Math.sin(LAT * D2R), cosLat = Math.cos(LAT * D2R);
// the sky discs' turn (the Milky Way's under the chart, and the ecliptic's down its side): the sky as seen facing the
// Sun's side of it, so the sky turns across a disc the way the hours run across the chart, left to right. North of the
// equator, facing south: north at the top and east on the left (FACING -1); south of it, facing north: north at the
// bottom and east on the right (FACING 1). The way faced, and which side east is on, for the key.
const FACING = LAT >= 0 ? -1 : 1, FACE = LAT >= 0 ? 'south' : 'north', AWAY = LAT >= 0 ? 'north' : 'south', E_SIDE = FACING < 0 ? 'E left' : 'E right';
// a disc's x and y from galaxyDisc's (astro.js: north up and east on the right, as on a map)
const turnXY = ([x, y]) => (FACING < 0 ? [-x, y] : [x, -y]);
const zoneFmt = new Intl.DateTimeFormat('en-US', { timeZone: PLACE.zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
function zoneOffset(ms) {
  const v = Object.fromEntries(zoneFmt.formatToParts(ms).map(x => [x.type, x.value]));
  return (Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute) - Math.floor(ms / 6e4) * 6e4) / 3.6e6;
}
const START = Q.get('from') ? isoDay(Q.get('from')) : Date.UTC(YEAR, 0, 1), END = Q.get('to') ? isoDay(Q.get('to')) : Date.UTC(YEAR + 1, 0, 1);
const N = Math.round((END - START) / DAY), JD0 = 2440587.5 + START / DAY;
const TZROW = Array.from({ length: N + 3 }, (_, d) => zoneOffset(START + (d - 1) * DAY + (12 - LON / 15) * 3.6e6));
const STD = Math.min(...TZROW);
const dstOf = d => (TZROW[clamp(Math.floor(d), 0, N + 2)] ?? STD) - STD;
const DST_SPANS = [];
for (let d = 1; d <= N; d++) {
  const off = dstOf(d), last = DST_SPANS[DST_SPANS.length - 1];
  if (!off) continue;
  if (last && last[1] === d - 1 && last[2] === off) last[1] = d; else DST_SPANS.push([d, d, off]);
}
const jdAt = (day, hour) => JD0 + (day - 1) + (hour - STD) / 24;
const lstAt = jd => mod(18.697374558 + 24.06570982441908 * (jd - 2451545) + LON / 15, 24);
function sunAlt(day, hour) {
  const jd = jdAt(day, hour), n = jd - 2451545, lam = sunLon(n), eps = (23.439 - 4e-7 * n) * D2R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * R2D / 15, dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const H = (lstAt(jd) - ra) * 15 * D2R;
  return Math.asin(sinLat * Math.sin(dec) + cosLat * Math.cos(dec) * Math.cos(H)) * R2D;
}
const transitHour = (ra, day) => T0 + mod(ra - lstAt(jdAt(day, T0)), 24) / SID; // due south, in the 24 hours from the row's start
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const rowDate = d => new Date(START + (Math.round(d) - 1) * DAY);
const dateText = d => { const t = rowDate(d); return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}`; };
// twilight boundaries for every night: [evening, morning] in hours, or null when the sky never gets that dark
const LEVELS = [-0.833, -6, -12, -18];
const CROSS = LEVELS.map(() => new Array(N + 2).fill(null));
for (let d = 0; d <= N + 1; d++) { // the night before the first row and after the last too, for midnight to midnight
  let tmin = 24, amin = 99;
  for (let h = 18; h <= 30; h += 0.25) { const a = sunAlt(d, h); if (a < amin) { amin = a; tmin = h; } }
  LEVELS.forEach((L, k) => {
    if (amin >= L) return;
    const f = h => sunAlt(d, h) - L;
    CROSS[k][d] = [f(12) < 0 ? 12 : bisect(f, 12, tmin), f(36) < 0 ? 36 : bisect(f, tmin, 36)];
  });
}
// in the dark of a twilight level, on row d at hour t: in the night that starts that evening, or (midnight to midnight)
// the end of the one before (a night is CROSS[k][d], in hours of row d)
const inSpan = (k, d, t) => { for (const s of [-1, 0, 1]) { const c = CROSS[k][d + s]; if (c && t >= c[0] + 24 * s && t <= c[1] + 24 * s) return true; } return false; };
const atNight = (d, t) => inSpan(0, d, t);
const drawnAt = ALLDAY ? null : atNight; // where the lines are drawn: at night, or right round the day

// ---------- the Moon (its place and phases from astro.js, as in the web chart) ----------
const MT = (() => {
  const n = (N + 1) * 24 + 30, arr = () => new Float64Array(n);
  const m = { jd0: jdAt(0, 12), n, x: arr(), y: arr(), z: arr(), par: arr(), frac: arr(), bri: arr() };
  for (let i = 0; i < n; i++) {
    const jd = m.jd0 + i / 24, nn = jd - 2451545, p = moonPos(jd), eps = (23.439 - 4e-7 * nn) * D2R;
    const cb = Math.cos(p.bet), sb = Math.sin(p.bet), cl = Math.cos(p.lam), sl = Math.sin(p.lam);
    m.x[i] = cb * cl; m.y[i] = cb * sl * Math.cos(eps) - sb * Math.sin(eps); m.z[i] = cb * sl * Math.sin(eps) + sb * Math.cos(eps);
    m.par[i] = Math.asin(6378.14 / p.dist);
    const alpha = 180 - Math.acos(cb * Math.cos(p.lam - sunLon(nn))) * R2D;
    m.frac[i] = (1 + Math.cos(alpha * D2R)) / 2;
    m.bri[i] = 10 ** (-0.4 * (0.026 * alpha + 4e-9 * alpha ** 4)) * (384400 / p.dist) ** 2;
  }
  return m;
})();
function moonAt(jd) {
  const m = MT, u = clamp((jd - m.jd0) * 24, 0, m.n - 1.000001), i = Math.floor(u), f = u - i, lerp = a => a[i] + (a[i + 1] - a[i]) * f;
  const x = lerp(m.x), y = lerp(m.y), z = lerp(m.z), lst = lstAt(jd) * 15 * D2R;
  const geo = Math.asin(clamp(sinLat * z + cosLat * (Math.cos(lst) * x + Math.sin(lst) * y), -1, 1));
  return { x, y, z, alt: (geo - lerp(m.par) * Math.cos(geo)) * R2D, frac: lerp(m.frac), bri: lerp(m.bri) };
}
function moonLight(m) {
  if (m.alt < -0.833) return 0;
  const h = Math.max(m.alt, 0), airmass = 1 / (Math.sin(h * D2R) + 0.50572 * (h + 6.07995) ** -1.6364);
  return clamp(1 + Math.log10(m.bri * 10 ** (-0.4 * 0.172 * (airmass - 1))) / 2, 0, 1);
}
// the night of each new Moon, quarter and full Moon: the night it happens in, or the nearer one when it falls in the daytime
function phaseNights(q) {
  const out = [], k0 = Math.floor((JD0 - 2451550.1) / 29.530588861) - 1;
  for (let k = k0; k < k0 + 15; k++) {
    const jd = phaseJD(k, q);
    let d = Math.floor(jd - jdAt(1, T0)) + 1;
    const e = jdAt(d, T1);
    if (jd > e && jd - e >= (jdAt(d + 1, T0) - e) / 2) d++;
    if (d >= 1 && d <= N) out.push({ d, jd });
  }
  return out;
}
const [NEW, FIRST, FULL, LAST] = [0, 1, 2, 3].map(q => (PHASES ? phaseNights(q) : []));

// ---------- the objects, each with three lines ----------
const MOON_HORIZON = -0.833, PSTEP = 4; // (HORIZON and KINDS from astro.js)
// when an object climbs (dir 1) or sinks (dir -1) through an altitude on each night: hours, or NaN
function crossings(o, level, dir) {
  const out = new Float64Array(N + 2).fill(NaN), dt = 1 / 6;
  for (let d = 1; d <= N; d++) {
    let a = o.alt(d, T0) - level;
    for (let t = T0; t < T1 - 1e-9; t += dt) {
      const b = o.alt(d, t + dt) - level;
      if ((a < 0) !== (b < 0) && (b > a) === (dir > 0)) { out[d] = t + dt * a / (a - b); break; }
      a = b;
    }
  }
  return out;
}
function runsOf(times, ok, jump = 1) {
  const runs = [];
  let cur = null;
  for (let d = 1; d <= N; d++) {
    const t = times[d];
    if (!(t >= T0 && t <= T1) || (ok && !ok(d, t))) { cur = null; continue; }
    if (!cur || Math.abs(t - cur[cur.length - 1][1]) > jump) runs.push(cur = []);
    cur.push([d, t]);
  }
  return runs.filter(r => r.length > 1);
}
const altOf = (x, y, z, jd) => { const lst = lstAt(jd) * 15 * D2R; return Math.asin(clamp(sinLat * z + cosLat * (Math.cos(lst) * x + Math.sin(lst) * y), -1, 1)) * R2D; };
const azOf = (raH, decDeg, jd) => {
  const H = (lstAt(jd) - raH) * 15 * D2R, dec = decDeg * D2R;
  return mod(Math.atan2(Math.sin(H), Math.cos(H) * sinLat - Math.tan(dec) * cosLat) * R2D + 180, 360);
};

// the planets: a unit vector every six hours through the year, interpolated in between
const PT0 = jdAt(0, 12);
const PLANETS = Planets.LIST.map(p => {
  const o = { id: p.id, color: TH.planets[p.id] || p.color, faint: !!p.faint, inner: !!p.inner }, n = (N + 3) * PSTEP + 1;
  o.x = new Float64Array(n); o.y = new Float64Array(n); o.z = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const q = Planets.at(o.id, PT0 + i / PSTEP), ra = q.ra * 15 * D2R, dec = q.dec * D2R;
    o.x[i] = Math.cos(dec) * Math.cos(ra); o.y[i] = Math.cos(dec) * Math.sin(ra); o.z[i] = Math.sin(dec);
  }
  const vec = jd => { const u = clamp((jd - PT0) * PSTEP, 0, n - 1.000001), i = Math.floor(u), f = u - i; return [o.x[i] + (o.x[i + 1] - o.x[i]) * f, o.y[i] + (o.y[i + 1] - o.y[i]) * f, o.z[i] + (o.z[i + 1] - o.z[i]) * f]; };
  o.alt = (d, t) => { const jd = jdAt(d, t), [x, y, z] = vec(jd); return altOf(x, y, z, jd); };
  o.transit = new Float64Array(N + 3);
  for (let d = 0; d <= N + 2; d++) {
    let t = 24;
    for (let k = 0; k < 3; k++) { const [x, y] = vec(jdAt(d, t)); t = transitHour(mod(Math.atan2(y, x) * R2D / 15, 24), d); }
    o.transit[d] = t;
  }
  o.rise = crossings(o, HORIZON, 1);
  o.set = crossings(o, HORIZON, -1);
  o.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(o[k], drawnAt)]));
  return keepLines(o, o.id.toLowerCase());
});
// the Sun's lines, as on the calendar: its noon (when it's highest each day, worked out from its right ascension as a
// planet's is), only right round the day, as a glowing line; and its rising and setting, at the horizon allowing for
// refraction and its half-width
const SUNL = { id: 'Sun', glow: true, color: TH.sunColor || 'rgb(255, 200, 120)', alt: (d, t) => sunAlt(d, t), transit: new Float64Array(N + 2).fill(NaN) };
if (ALLDAY) for (let d = 1; d <= N; d++) { let t = T0 + 12; for (let k = 0; k < 3; k++) t = transitHour(sunRA(jdAt(d, t)), d); SUNL.transit[d] = t; }
SUNL.rise = crossings(SUNL, -0.833, 1);
SUNL.set = crossings(SUNL, -0.833, -1);
SUNL.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(SUNL[k], null)]));
keepLines(SUNL, 'sun');
const SUN_NOON = SUNL.lines.transit.length > 0;
// the rows when Mercury or Venus is nearer than the Sun: their lines cross over its noon line then (where they cross,
// it's passing in front); the rest of the time, and the other planets, under it
for (const o of PLANETS) {
  o.nearRows = [];
  if (!SUN_NOON || !o.inner) continue;
  let start = 0;
  for (let d = 1; d <= N + 1; d++) {
    const near = d <= N && Planets.at(o.id, jdAt(d, SUNL.transit[d])).dist < 1;
    if (near && !start) start = d;
    else if (!near && start) { o.nearRows.push([start, d - 1]); start = 0; }
  }
}

// the Moon: its lines run on, faint, through the daylight
const MOON = { id: 'Moon', color: TH.moon };
MOON.alt = (d, t) => moonAt(jdAt(d, t)).alt;
MOON.transit = new Float64Array(N + 2).fill(NaN);
{
  const ra = jd => { const m = moonAt(jd); return mod(Math.atan2(m.y, m.x) * R2D / 15, 24); };
  for (let d = 1; d <= N; d++) {
    // a first guess in the row's 24 hours, then closed in on the nearest moment it's due south (it moves on fast enough
    // that guessing again within the 24 hours can jump between their ends); then the one in those hours, if any
    const near = t => { for (let k = 0; k < 4; k++) { const jd = jdAt(d, t); t += (mod(ra(jd) - lstAt(jd) + 12, 24) - 12) / SID; } return t; };
    let t = near(transitHour(ra(jdAt(d, T0 + 12)), d));
    if (t < T0) t = near(t + 24.84); else if (t >= T0 + 24) t = near(t - 24.84);
    if (t >= T0 && t < T0 + 24 && moonAt(jdAt(d, t)).alt > MOON_HORIZON) MOON.transit[d] = t;
  }
}
MOON.rise = crossings(MOON, MOON_HORIZON, 1);
MOON.set = crossings(MOON, MOON_HORIZON, -1);
// a line of the Moon's carried on to the edge of the chart where it runs out through one: it comes round about 50
// minutes later each day, so the last day's point can stop well short of the edge
function toEdges(r) {
  if (r.length < 2) return r;
  const out = r.slice(), [d0, t0] = r[0], [d1, t1] = r[1], [dm, tm] = r[r.length - 2], [dn, tn] = r[r.length - 1];
  const m1 = (tn - tm) / (dn - dm), m0 = (t1 - t0) / (d1 - d0); // hours a day, at the end and at the start
  if (m1 > 0 && tn + m1 > T1) out.push([dn + (T1 - tn) / m1, T1]);
  else if (m1 < 0 && tn + m1 < T0) out.push([dn + (T0 - tn) / m1, T0]);
  if (m0 > 0 && t0 - m0 < T0) out.unshift([d0 - (t0 - T0) / m0, T0]);
  else if (m0 < 0 && t0 - m0 > T1) out.unshift([d0 - (t0 - T1) / m0, T1]);
  return out;
}
MOON.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(MOON[k], null, 3).map(toEdges)]));
keepLines(MOON, 'moon');

// fixed points of the sky, precessed from J2000 to the middle of the chart's nights
function fixed(raH, decD) {
  const [ra, dec] = Planets.precess(raH, decD, (JD0 + N / 2 - 2451545) / 365.25), x = Math.cos(dec * D2R) * Math.cos(ra * 15 * D2R), y = Math.cos(dec * D2R) * Math.sin(ra * 15 * D2R), z = Math.sin(dec * D2R);
  const o = { ra, dec, alt: (d, t) => altOf(x, y, z, jdAt(d, t)), az: jd => azOf(ra, dec, jd) };
  o.highest = 90 - Math.abs(LAT - dec);
  o.transit = new Float64Array(N + 2).fill(NaN);
  if (o.highest > HORIZON) for (let d = 1; d <= N; d++) o.transit[d] = transitHour(ra, d); // (none if it's never up)
  return o;
}
// The Milky Way, all in its style's violets (or its one ink's shades), so it reads as one thing apart from the planets,
// named in italics; as on the calendar, each point's lines over a haze as thick as the Milky Way is there, at a weight
// to match: the centre's boldest and haziest, the anticentre's paler and fainter, the poles' thin, with hardly any.
// The centre of the Milky Way (Sagittarius A*), and the galactic pole on the side of the sky above the place: the plane
// of the Milky Way stands upright, through the zenith, when that pole is on the horizon, and lies lowest when it's highest
const GC = Object.assign(fixed(17 + 45 / 60 + 40.04 / 3600, -(29 + 0 / 60 + 28.1 / 3600)), { id: 'Galactic centre', key: 'mw-centre', color: TH.gc, word: TH.words.gc, galaxy: true, haze: 1, lw: 0.5, cw: 0.3 });
GC.rise = crossings(GC, HORIZON, 1);
GC.set = crossings(GC, HORIZON, -1);
GC.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(GC[k], drawnAt)]));
keepLines(GC, 'mw-centre');
// the anticentre, straight opposite the centre, and the Milky Way's north and south poles, the axis of its disc: points
// of reference, as on the calendar, rising and setting at 0°. The pole on the place's side (low) is highest when the
// plane lies lowest.
const POINTS = [
  ['mw-anticentre', 'Galactic Anticentre', 'anti', 5 + 45 / 60 + 40.04 / 3600, 29 + 28.1 / 3600, 'the anticentre, opposite the centre', false],
  ['mw-npole', 'Galactic North Pole', 'pole', 12 + 51 / 60 + 26.28 / 3600, 27 + 7 / 60 + 41.7 / 3600, 'its north pole', LAT >= 0],
  ['mw-spole', 'Galactic South Pole', 'pole', 51 / 60 + 26.28 / 3600, -(27 + 7 / 60 + 41.7 / 3600), 'its south pole', LAT < 0],
].filter(([key]) => linesOn(key)).map(([key, id, look, ra, dec, what, low]) => {
  const [color, word] = TH.points[look], [haze, lw, cw] = look === 'anti' ? [0.45, 0.36, 0.26] : [0.12, 0.28, 0.22];
  const o = Object.assign(fixed(ra, dec), { key, id, look, color, word, galaxy: true, haze, lw, cw, what, low });
  if (o.highest <= 0) o.transit.fill(NaN);
  o.rise = crossings(o, 0, 1);
  o.set = crossings(o, 0, -1);
  o.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(o[k], drawnAt)]));
  return keepLines(o, key);
});
const POLE = LAT >= 0 ? fixed(12 + 51 / 60 + 26.28 / 3600, 27 + 7 / 60 + 41.7 / 3600) : fixed(0 + 51 / 60 + 26.28 / 3600, -(27 + 7 / 60 + 41.7 / 3600));
const TILT_MIN = 90 - POLE.highest; // the plane's smallest angle to the horizon
const UPRIGHT = [1, -1].map(dir => {
  const times = crossings(POLE, 0, dir), runs = runsOf(times, drawnAt);
  // where the band meets the horizon, a right angle either side of the pole: named by compass point and bearing
  const r = runs.find(r => r.length > 2), [d, t] = r ? r[r.length >> 1] : [1, 24], az = POLE.az(jdAt(d, t));
  const C8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], name = a => C8[Math.round(mod(a, 360) / 45) % 8];
  const ends = [az + 90, az - 90].map(a => mod(a, 360)).sort((a, b) => a - b).map(a => `${name(a)} ${Math.round(a)}°`);
  return { runs, ends: ends.join('–'), text: `Milky Way upright ${ends.join('–')}` };
});
if (!shown('mw-plane.upright')) for (const u of UPRIGHT) u.runs = [];
// The Messier objects (messier.js) on in the calendar's Messier menu: each its highest line, as on the calendar, in the
// style's light (white on the night), brighter and heavier the higher it gets here, dashed if it's never 20° up; named
// by its number. Those that never rise here have no line.
const MESSIER = Messier.LIST.filter(m => shown(`messier.${m.id.toLowerCase()}`)).map(m => {
  const o = Object.assign(fixed(m.ra, m.dec), { id: m.id, cat: m, messier: true, color: TH.messier || TH.lit });
  const k = clamp(o.highest / 90, 0, 1);
  o.alpha = 0.2 + 0.8 * k; o.weight = (0.45 + 1.4 * k) / 1.9; o.dash = o.highest < 20;
  o.lines = { transit: runsOf(o.transit, drawnAt), rise: [], set: [] };
  return o;
}).sort((a, b) => a.highest - b.highest); // (low first, so the high ones lie on top)
const MESSIER_DRAWN = MESSIER.filter(o => o.lines.transit.length);

// ---------- the sheet ----------
const svg = document.getElementById('poster'), NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent = svg, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  parent.append(e);
  return e;
};
const f2 = v => (Math.round(v * 100) / 100).toString();
const INK = TH.ink, SOFT = TH.soft, SUMMER = TH.summer, SKY = TH.sky;
const DAYFILL = TH.paper; // the chart's daylight, behind daylight notes
// text in one of the style's four roles: its font attributes at a size (w: 0 regular, 1 medium, 2 bold), and its letters
const fontOf = (role, size, w = 0) => {
  const r = TH.roles[role], s = size * (r.scale || 1);
  return { 'font-family': r.family, 'font-size': f2(s), 'font-weight': r.w[w], 'font-style': r.style, 'letter-spacing': r.ls ? f2(r.ls * s) : null };
};
const caseOf = (role, text) => (TH.roles[role].upper ? String(text).toUpperCase() : String(text));
const text = (parent, role, size, w, attrs, s) => el('text', { ...fontOf(role, size, w), ...attrs }, parent, caseOf(role, s));
const clock = h => (TH.clock ? TH.clock(hm(h)) : hm(h));
const nameOf = o => (TH.glyphs?.[o.id] ? `${TH.glyphs[o.id]} ${o.id}` : o.id);
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// the zone's name for its standard time (GMT, EST, …), or the offset from UTC
const STD_NAME = (() => {
  const d = Math.max(1, TZROW.findIndex((v, i) => i >= 1 && v === STD));
  const n = new Intl.DateTimeFormat('en-US', { timeZone: PLACE.zone, timeZoneName: 'short' }).formatToParts(START + (d - 1) * DAY + 12 * 3.6e6).find(x => x.type === 'timeZoneName')?.value;
  return n && !/^(GMT|UTC)[+-]/.test(n) ? n : `UTC${STD < 0 ? '−' : '+'}${Math.abs(STD)}`;
})();
// with Sky discs on (the calendar's Milky Way menu) and any of the Milky Way's lines drawn, a row of discs goes under the
// chart, the chart a little shorter to make room
const DISC_ROW = shown('mw-plane.discs') && [...UPRIGHT.map(u => u.runs), ...[GC, ...POINTS].flatMap(o => KINDS.map(k => o.lines[k]))].some(r => r.length);
// Keep a separate strip between the noon discs and the dates for the phase marks.
const ECL_ON = shown('planets.ecliptic'), seasonal = Q.get('discs') !== 'monthly';
const SHOW_PLANE = ECL_ON && Q.get('galacticPlane') !== '0';
const monthSpace = ECL_ON && seasonal ? 2.5 : 0;
const margin = ECL_ON ? 45 + monthSpace : 42, phaseWidth = PHASES && ECL_ON ? 4.5 : 0;
const PLOT = { x: margin + phaseWidth, y: 24, w: 420 - 2 * margin - phaseWidth, h: DISC_ROW ? 452 : 494 };
const X = t => PLOT.x + (t - T0) / (T1 - T0) * PLOT.w, Y = d => PLOT.y + (d - 1) / N * PLOT.h, ROW = PLOT.h / N;
const CXW = PLOT.w / ((T1 - T0) * 12); // five minutes across
// the style's fonts, every weight and style it uses loaded before anything is measured
{
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${TH.fonts}&display=swap` });
  await new Promise(ok => { link.onload = ok; link.onerror = ok; document.head.append(link); });
  const specs = Object.values(TH.roles).flatMap(r => [...new Set(r.w)].map(w => [`${r.style || 'normal'} ${w} 10px ${r.family.split(',')[0]}`, 'Aa0']));
  specs.push([`${GALAXY_STYLE} ${TH.roles.name.w[1]} 10px ${TH.roles.name.family.split(',')[0]}`, 'Aa0']); // the Milky Way's names
  await Promise.all([...specs, ...(TH.loads || [])].map(([f, s]) => document.fonts.load(f, s)));
  await document.fonts.ready;
}
document.body.style.background = TH.paper;
el('rect', { x: 0, y: 0, width: 420, height: 594, fill: TH.paper });

const defs = el('defs');
const plotClip = el('clipPath', { id: 'plot' }, defs);
el('rect', { x: PLOT.x, y: PLOT.y, width: PLOT.w, height: PLOT.h }, plotClip);
// The styles' textures are drawn as shapes and lines, or as copies of one image: Chrome paints SVG patterns at this
// scale far too slowly.
// the engraver's hatching (the almagest): lines across a box at an angle, s apart, for clipping to a band
function hatchLines(angle, s, b = { x: PLOT.x, y: PLOT.y, w: PLOT.w, h: PLOT.h }) {
  const a = angle * D2R, ux = Math.cos(a), uy = Math.sin(a), cx = b.x + b.w / 2, cy = b.y + b.h / 2, R = Math.hypot(b.w, b.h) / 2;
  let d = '';
  for (let k = -R; k <= R; k += s) { const px = cx - uy * k, py = cy + ux * k; d += `M${f2(px - ux * R)} ${f2(py - uy * R)}L${f2(px + ux * R)} ${f2(py + uy * R)}`; }
  return d;
}
const HATCH = [45, -45, 0, 90], HATCH_GAP = 0.72;
// a texture tile repeated over a box, as copies of one image
function tiles(href, size, b = { x: 0, y: 0, w: 420, h: 594 }, parent = svg) {
  const id = `tile${defs.childElementCount}`, g = el('g', {}, parent);
  el('image', { id, href, width: size, height: size }, defs);
  for (let y = b.y; y < b.y + b.h - 0.01; y += size) for (let x = b.x; x < b.x + b.w - 0.01; x += size) el('use', { href: `#${id}`, x: f2(x), y: f2(y) }, g);
  return g;
}
// the sky between two twilight levels as smooth shapes: each run of nights that reach the level, down its evening edge
// and back up its morning edge
function bandPath(k) {
  let d = '', run = [];
  const flush = () => {
    if (run.length) {
      const pts = [];
      run.forEach(([dd, c], i) => { const x = X(Math.max(T0, c[0])); if (!i) pts.push([x, Y(dd)]); pts.push([x, Y(dd + 0.5)]); if (i === run.length - 1) pts.push([x, Y(dd + 1)]); });
      for (let i = run.length - 1; i >= 0; i--) { const [dd, c] = run[i], x = X(Math.min(T1, c[1])); if (i === run.length - 1) pts.push([x, Y(dd + 1)]); pts.push([x, Y(dd + 0.5)]); if (!i) pts.push([x, Y(dd)]); }
      d += 'M' + pts.map(p => p.map(f2).join(' ')).join('L') + 'Z';
    }
    run = [];
  };
  // each row's own night, then (midnight to midnight) the end of the night before and the start of the one after
  for (const s of [0, -1, 1]) {
    for (let dd = 1; dd <= N; dd++) {
      const c = CROSS[k][dd + s], a = c && c[0] + 24 * s, b = c && c[1] + 24 * s;
      if (c && b > T0 && a < T1) run.push([dd, [a, b]]); else flush();
    }
    flush();
  }
  return d;
}
const nightClip = el('clipPath', { id: 'night' }, defs);
el('path', { d: bandPath(0) }, nightClip);
// and the daylight, everything else
el('path', { d: `M${PLOT.x} ${PLOT.y}h${PLOT.w}v${PLOT.h}h${-PLOT.w}Z${bandPath(0)}`, 'clip-rule': 'evenodd' }, el('clipPath', { id: 'day' }, defs));
// a deeper shade of a colour (#hex, or rgb() or rgba() keeping its alpha), its lightness about halved: for a line
// through the daylight, where the pale ones would be lost on the paper
function deepen(c) {
  const v = c.startsWith('#') ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).map(Number), a = v[3];
  const [r, g, b] = v.slice(0, 3).map(u => u / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, k = mx - mn;
  const h = !k ? 0 : mx === r ? mod((g - b) / k, 6) : mx === g ? (b - r) / k + 2 : (r - g) / k + 4, s = k ? k / (1 - Math.abs(2 * l - 1)) : 0;
  const L = l * 0.55, C = (1 - Math.abs(2 * L - 1)) * Math.min(1, s * 1.1), x = C * (1 - Math.abs((h % 2) - 1)), m = L - C / 2;
  const out = [[C, x, 0], [x, C, 0], [0, C, x], [0, x, C], [x, 0, C], [C, 0, x]][Math.floor(h) % 6].map(u => Math.round((u + m) * 255)).join(', ');
  return a == null ? `rgb(${out})` : `rgba(${out}, ${a})`;
}
// right round the day, draw(colour, parent) twice: in the daylight with its colours deepened, then at night as they are
// (without the atmosphere, it's night throughout)
const dayNight = (draw, parent) => {
  if (!ALLDAY || !ATMOS) return draw(c => c, parent);
  draw(deepen, el('g', { 'clip-path': 'url(#day)' }, parent));
  draw(c => c, el('g', { 'clip-path': 'url(#night)' }, parent));
};

const chart = el('g', { 'clip-path': 'url(#plot)' });
// the mission's drafting paper: ruled every five minutes and every night
const graphLines = (b, cw, rh) => { let d = ''; for (let x = b.x + cw; x < b.x + b.w - 0.01; x += cw) d += `M${f2(x)} ${f2(b.y)}V${f2(b.y + b.h)}`; for (let y = b.y + rh; y < b.y + b.h - 0.01; y += rh) d += `M${f2(b.x)} ${f2(y)}H${f2(b.x + b.w)}`; return d; };
if (TH.graph) el('path', { d: graphLines(PLOT, CXW, ROW), stroke: TH.graph, 'stroke-width': 0.07, fill: 'none' }, chart);
// right round the day, the Sun's height through the daylight: shaded smoothly, roughly as the sky looks, a soft sunset
// glow at the horizon through rose and mauve into blue, then whiter as it climbs, and every 10° a contour as on a map (the 30° and 60° ones firmer), named here and there along
// its length (once the lines are down, so the names can keep off them)
const SUN_STOPS = TH.sunStops || [[0, [242, 178, 144]], [2, [232, 178, 162]], [4, [208, 180, 198]], [6.5, [178, 190, 222]], [10, [162, 197, 229]], [20, [186, 212, 236]], [35, [210, 227, 243]], [50, [234, 242, 250]], [65, [255, 255, 255]]];
const sunRGB = alt => {
  const i = SUN_STOPS.findIndex(([a]) => a >= alt);
  if (i <= 0) return SUN_STOPS[i < 0 ? SUN_STOPS.length - 1 : 0][1];
  const [a0, c0] = SUN_STOPS[i - 1], [a1, c1] = SUN_STOPS[i], f = (alt - a0) / (a1 - a0);
  return c0.map((v, k) => Math.round(v + (c1[k] - v) * f));
};
const SUN_INK = TH.sunInk || ['rgba(84, 102, 124, 0.5)', 'rgba(72, 90, 112, 0.8)', '#4a5d73']; // a contour, a firmer one, a name
// (the daylight shaded by the Sun's height is the atmosphere's, as on the calendar; its contours are the Sun's)
const SUN_SHADE = TH.sunShade !== false && ATMOS, SUN_CONTOURS = shown('sun.contours');
const SUN = (() => {
  if (!ALLDAY || !(SUN_SHADE || SUN_CONTOURS)) return null;
  const S = 12, cols = (T1 - T0) * S + 1, A = new Float32Array((N + 2) * cols), at = (d, i) => A[d * cols + i];
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) A[d * cols + i] = sunAlt(d, T0 + i / S);
  // the shading: a pixel every five minutes of every row (the night left clear, for the twilight to paint over), drawn
  // up four times as large, smoothed, so it stays smooth in print
  const small = document.createElement('canvas');
  small.width = cols; small.height = N;
  const g = small.getContext('2d'), px = g.createImageData(cols, N);
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) {
    const a = at(d, i), k = ((d - 1) * cols + i) * 4;
    if (a < -4) continue; // a little way under the twilight, so its soft edge never shows
    px.data.set(sunRGB(a), k);
    px.data[k + 3] = 255;
  }
  g.putImageData(px, 0, 0);
  const big = document.createElement('canvas'), G = big.getContext('2d');
  big.width = cols * 4; big.height = N * 4;
  G.imageSmoothingQuality = 'high';
  G.drawImage(small, 0, 0, big.width, big.height);
  if (SUN_SHADE) el('image', { href: big.toDataURL(), x: f2(X(T0 - 0.5 / S)), y: PLOT.y, width: f2(PLOT.w * cols / (cols - 1)), height: PLOT.h, preserveAspectRatio: 'none' }, chart);
  // the contours, by marching squares over the grid of rows' middles and five-minute steps
  const levels = [];
  for (let L = 10; SUN_CONTOURS && L < 90; L += 10) {
    let d = '';
    for (let r = 1; r < N; r++) for (let i = 0; i < cols - 1; i++) {
      const a = at(r, i) - L, b = at(r, i + 1) - L, c = at(r + 1, i + 1) - L, e = at(r + 1, i) - L; // corners: top left, top right, bottom right, bottom left
      const k = (a > 0) | ((b > 0) << 1) | ((c > 0) << 2) | ((e > 0) << 3);
      if (k === 0 || k === 15) continue;
      const t = T0 + i / S, y = r + 0.5, dt = 1 / S;
      const P = { T: [t + dt * a / (a - b), y], R: [t + dt, y + b / (b - c)], B: [t + dt * e / (e - c), y + 1], L: [t, y + a / (a - e)] };
      const up = (a + b + c + e) / 4 > 0; // for a saddle: is the middle above?
      const pairs = { 1: ['LT'], 2: ['TR'], 3: ['LR'], 4: ['RB'], 5: up ? ['TR', 'BL'] : ['LT', 'RB'], 6: ['TB'], 7: ['LB'], 8: ['BL'], 9: ['TB'],
        10: up ? ['LT', 'RB'] : ['TR', 'BL'], 11: ['RB'], 12: ['LR'], 13: ['TR'], 14: ['LT'] }[k];
      for (const [p, q] of pairs) d += `M${f2(X(P[p][0]))} ${f2(Y(P[p][1]))}L${f2(X(P[q][0]))} ${f2(Y(P[q][1]))}`;
    }
    if (d) { el('path', { d, stroke: SUN_INK[L % 30 ? 0 : 1], 'stroke-width': L % 30 ? 0.16 : 0.24, fill: 'none', 'stroke-linecap': 'round' }, chart); levels.push(L); }
  }
  // where a name might go: wherever a row crosses a contour, every 3 rows (staggered level by level), and the way it runs
  const marks = [];
  for (const L of levels) for (let d = 2 + (L / 10 * 5) % 9; d < N; d += 9) for (let i = 0; i < cols - 1; i++) {
    const a = at(d, i) - L, b = at(d, i + 1) - L;
    if ((a > 0) === (b > 0)) continue;
    const t = T0 + (i + a / (a - b)) / S, At = (b - a) * S, Ad = (at(d + 1, i) - at(d - 1, i)) / 2;
    let ang = Math.atan2(-At * ROW, Ad * PLOT.w / (T1 - T0)) * R2D;
    if (ang > 90) ang -= 180; else if (ang < -90) ang += 180;
    marks.push({ L, x: X(t), y: Y(d + 0.5), ang });
  }
  return { marks };
})();
// the sky: civil twilight out to full night (the almagest's hatching laid over its washes, so it deepens band by band;
// without the atmosphere, night throughout)
if (!ATMOS) el('rect', { x: PLOT.x, y: PLOT.y, width: PLOT.w, height: PLOT.h, fill: SKY[0] }, chart);
else SKY.slice().reverse().forEach((c, i) => el('path', { d: bandPath(i), fill: c }, chart));
// the toner-saver's: each level's edge drawn fine over its whisper of a fill
if (TH.outline && ATMOS) TH.outline.forEach(([stroke, w, dash], i) => el('path', { d: bandPath(i), fill: 'none', stroke, 'stroke-width': w, 'stroke-dasharray': dash }, chart));
if (TH.hatch) for (let i = 0; i < 4; i++) {
  el('path', { d: ATMOS ? bandPath(i) : `M${PLOT.x} ${PLOT.y}h${PLOT.w}v${PLOT.h}h${-PLOT.w}Z` }, el('clipPath', { id: `band${i}` }, defs));
  el('path', { d: hatchLines(HATCH[i], HATCH_GAP), stroke: TH.hatch, 'stroke-width': 0.1, fill: 'none', 'clip-path': `url(#band${i})` }, chart);
}
// moonlight, from a small image sampled every five minutes, each night three pixel rows tall so smoothing never mixes
// nights (none for the toner-saver). As on the calendar: at night; right round the day, in the daylight too, in a
// deeper shade and fainter; without the atmosphere, the same throughout.
if (TH.moonlight && MOONLIGHT) {
  const cols = (T1 - T0) * 12 + 1, [mr, mg, mb, ma] = TH.moonlight, V = new Float32Array(N * cols);
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) V[(d - 1) * cols + i] = moonLight(moonAt(jdAt(d, T0 + i / 12)));
  const image = (rgb, a, clip) => {
    const c = document.createElement('canvas');
    c.width = cols; c.height = N * 3;
    const g = c.getContext('2d'), img = g.createImageData(cols, c.height);
    for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) {
      const v = V[(d - 1) * cols + i];
      for (let r = 0; r < 3; r++) { const k = ((3 * (d - 1) + r) * cols + i) * 4; img.data.set(rgb, k); img.data[k + 3] = Math.round(255 * a * v ** 1.6); }
    }
    g.putImageData(img, 0, 0);
    el('image', { href: c.toDataURL(), x: X(T0 - 0.5 / 12), y: PLOT.y, width: PLOT.w * cols / (cols - 1), height: PLOT.h, preserveAspectRatio: 'none', 'clip-path': clip }, chart);
  };
  if (ALLDAY && ATMOS) image(deepen(`rgb(${mr}, ${mg}, ${mb})`).match(/\d+/g).map(Number), ma * 0.6, 'url(#day)');
  image([mr, mg, mb], ma, ALLDAY && !ATMOS ? null : 'url(#night)');
}
// the grid: every hour, midnight brighter; the first of each month, and each week faintly. A night's row is the evening
// of its date and the morning of the next, so a date's line steps up a row at midnight: on the left it starts the
// evening of the date, on the right the morning (as the dates down each side are).
const grid = el('g', { fill: 'none' }, chart);
let gd = '', gm = '';
for (let h = T0 + 1; h < T1; h++) (h === 24 ? null : gd += `M${f2(X(h))} ${PLOT.y}V${PLOT.y + PLOT.h}`);
if (shown('gridHours')) {
  el('path', { d: gd, stroke: TH.grid[0], 'stroke-width': 0.2 }, grid);
  el('path', { d: `M${f2(X(24))} ${PLOT.y}V${PLOT.y + PLOT.h}`, stroke: TH.grid[1], 'stroke-width': 0.3 }, grid);
}
let gw = '';
for (let d = 2; d <= N + 1; d++) {
  const dom = rowDate(d).getUTCDate(), eve = d <= N, morn = d >= 3;
  if (dom !== 1 && !(dom % 7 === 1 && dom < 29)) continue;
  if (ONE_DATE) { if (eve) (dom === 1 ? (gm += `M${PLOT.x} ${f2(Y(d))}H${PLOT.x + PLOT.w}`) : (gw += `M${PLOT.x} ${f2(Y(d))}H${PLOT.x + PLOT.w}`)); continue; } // a row is one date
  const seg = `M${eve ? PLOT.x : f2(X(24))} ${f2(Y(eve ? d : d - 1))}` + (eve ? `H${f2(X(24))}` : '') + (eve && morn ? `V${f2(Y(d - 1))}` : '') + (morn ? `H${PLOT.x + PLOT.w}` : '');
  if (dom === 1) gm += seg; else gw += seg;
}
if (shown('gridDates')) {
  el('path', { d: gw, stroke: TH.grid[2], 'stroke-width': 0.15 }, grid);
  el('path', { d: gm, stroke: TH.grid[3], 'stroke-width': 0.25 }, grid);
}
// the solstices and equinoxes at their exact moments (seasonJDE, in astro.js), each on the night it falls in; one in the day between the chart's ends (9 am to 4 pm) goes on the nearer night, at that end
const SEASONS = [];
function seasonRow(jd, name) {
  const u = (jd - JD0) * 24 + STD, d0 = Math.floor((u - T0) / 24) + 1, t0 = u - (d0 - 1) * 24;
  let d = d0, t = t0, pinned = 0;
  if (t0 > T1) { if (t0 - T1 < T0 + 24 - t0) { t = T1; pinned = 1; } else { d = d0 + 1; t = T0; pinned = -1; } }
  if (d < 1 || d > N) return;
  // the date and time in the chart's standard time, as its rulers are (not summer time's)
  const ms = Math.round((jd - 2440587.5) * DAY / 6e4) * 6e4, at = new Date(ms + STD * 3.6e6);
  return { d, t, pinned, name, date: Math.floor((ms + STD * 3.6e6 - START) / DAY) + 1, at: `${at.getUTCDate()} ${MON[at.getUTCMonth()]} ${clock(at.getUTCHours() + at.getUTCMinutes() / 60)}` };
}

const seasonalDates = [];
for (let y = new Date(START).getUTCFullYear(); y <= new Date(END).getUTCFullYear(); y++) SEASON_NAMES.forEach((name, k) => {
  const jd = seasonJDE(y, k) - DT, event = seasonRow(jd, name);
  if (event) SEASONS.push(event);
  if (!ECL_ON || !seasonal) return;
  // The preceding cross-quarter is 45 degrees of solar longitude before this event.
  let cross = jd - 45;
  for (let i = 0; i < 5; i++) cross -= mod(sunLon(cross - 2451545) * R2D - (90 * k - 45) + 180, 360) - 180;
  const quarter = seasonRow(cross, 'cross-quarter');
  if (quarter) seasonalDates.push(quarter);
  if (event) seasonalDates.push(event);
});
if (shown('seasons')) el('path', { d: SEASONS.map(({ d }) => `M${PLOT.x} ${f2(Y(d + 0.5))}H${PLOT.x + PLOT.w}`).join(''), stroke: TH.season, 'stroke-width': 0.25, 'stroke-dasharray': '1.6 1', fill: 'none' }, chart);

// lines: a polyline through the runs, or chevrons spaced evenly along them, pointing up (rising) or down (setting)
// arc lengths along a run as drawn, for spacing chevrons and names, and cutting the gaps the names sit in
function track(r) {
  const pts = r.map(([d, t]) => [X(t), Y(d + 0.5)]), cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, total: cum[cum.length - 1] };
}
function pointAt(tr, s) {
  let i = 1;
  while (i < tr.cum.length - 1 && tr.cum[i] < s) i++;
  const a = tr.pts[i - 1], b = tr.pts[i], f = clamp((s - tr.cum[i - 1]) / ((tr.cum[i] - tr.cum[i - 1]) || 1), 0, 1);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
// the stretch of a run from arc length a to b, as points
function slice(tr, a, b) {
  const out = [pointAt(tr, a)];
  tr.cum.forEach((c, i) => { if (c > a && c < b) out.push(tr.pts[i]); });
  out.push(pointAt(tr, b));
  return out;
}
const pathOf = pts => 'M' + pts.map(p => `${f2(p[0])} ${f2(p[1])}`).join('L');
const inGap = (gaps, s, pad = 0) => gaps.some(([a, b]) => s > a - pad && s < b + pad);
// a line through the runs, leaving out the gaps (arc-length intervals, a list per run) where names sit
function polyline(runs, gaps = []) {
  let out = '';
  runs.forEach((r, k) => {
    const tr = track(r);
    let s = 0;
    for (const [a, b] of [...(gaps[k] || []).slice().sort((p, q) => p[0] - q[0]), [tr.total, tr.total]]) { if (a > s) out += pathOf(slice(tr, s, a)); s = Math.max(s, b); }
  });
  return out;
}
// chevrons spaced evenly along the runs, pointing up (rising, dir -1) or down (setting, dir 1), none in the gaps or
// where skip(x, y) says
function chevrons(runs, dir, { gap = 2, w = 0.7, h = 0.38, skip } = {}, gaps = []) {
  let out = '';
  runs.forEach((r, k) => {
    const g = gaps[k] || [];
    let px = 0, py = 0, next = gap / 2, run = 0;
    r.forEach(([d, t], i) => {
      const x = X(t), y = Y(d + 0.5);
      if (i) {
        const len = Math.hypot(x - px, y - py);
        for (; next <= len; next += gap) {
          if (inGap(g, run + next, 0.5)) continue;
          const f = next / len, cx = px + (x - px) * f, cy = py + (y - py) * f;
          if (skip && skip(cx, cy)) continue;
          out += `M${f2(cx - w)} ${f2(cy - h * dir)}L${f2(cx)} ${f2(cy + h * dir)}L${f2(cx + w)} ${f2(cy - h * dir)}`;
        }
        next -= len; run += len;
      }
      px = x; py = y;
    });
  });
  return out;
}
const MOON_DAY = ALLDAY ? TH.moonDayAll || TH.moonDay : TH.moonDay;
const lineGroup = (o, { lw = 0.45, cw = 0.3, chev, opacity = 1, parent = chart, edge } = {}) => {
  const g = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity }, parent);
  const draw = (stroke, extra) => {
    el('path', { d: polyline(o.lines.transit), stroke, 'stroke-width': lw + extra }, g);
    el('path', { d: chevrons(o.lines.rise, -1, chev), stroke, 'stroke-width': cw + extra }, g);
    el('path', { d: chevrons(o.lines.set, 1, chev), stroke, 'stroke-width': cw + extra }, g);
  };
  if (edge) draw(edge, 0.4);
  draw(o.color, 0);
  return g;
};
// the Milky Way's plane, overhead as a soft band (its fine centre line comes later, broken for its names; its centre's
// and points' lines go with the planets', named)
dayNight((col, parent) => {
  const g = el('g', { fill: 'none', 'stroke-linecap': 'round' }, parent);
  for (const u of UPRIGHT) el('path', { d: polyline(u.runs), stroke: col(`rgba(${TH.mw}, ${col === deepen ? 0.12 : 0.22})`), 'stroke-width': 2.4 }, g);
}, chart);

// ---------- names and notes on the chart, never overlapping each other or crossing a line ----------
const labels = el('g'), placed = [];
const NAME_FS = 2.3;
function measure(s, role, size, w = 1, style) {
  const t = text(svg, role, size, w, { x: -100, y: -100, 'font-style': style }, s), len = t.getComputedTextLength();
  t.remove();
  return len;
}
const free = b => b.x >= PLOT.x + 0.5 && b.x + b.w <= PLOT.x + PLOT.w - 0.5 && b.y >= PLOT.y + 0.5 && b.y + b.h <= PLOT.y + PLOT.h - 0.5
  && !placed.some(p => b.x < p.x + p.w + 0.6 && p.x < b.x + b.w + 0.6 && b.y < p.y + p.h + 0.4 && p.y < b.y + b.h + 0.4);
// a note at one end of a line, in the daylight there: dark text with a white halo; above the line, or below it or
// slid a little along it if something is already there
const halo = (stroke, width) => ({ stroke, 'stroke-width': width, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });
// a note's colours: in the daylight as it's given, haloed with the daylight; without the atmosphere, on a dark night
// sky, light over a dark halo
const DARK_SKY = (([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11 < 128)(SKY[0].match(/[\da-f]{2}/gi).slice(0, 3).map(h => parseInt(h, 16)));
const noteInk = (color, width) => (ATMOS || !DARK_SKY ? { fill: color, ...halo(DAYFILL, width) } : { fill: color === SUMMER ? TH.summerDark : TH.lit, ...halo(TH.darkHalo, width) });
const edgeNote = (x, y, s, color, anchor) => {
  const w = measure(s, 'num', 2.1), dir = anchor === 'end' ? -1 : 1, box = (x0, yy) => ({ x: x0 - 0.4, y: yy - 2.2, w: w + 0.8, h: 2.8 });
  // above the line at its end, else below it, else a little way along, above then below
  let x0 = anchor === 'end' ? x - w : x, found = false;
  for (let i = 0; i < 8 && !found; i++) for (const yy of [y, y + 3.4]) if (!found && free(box(x0 + dir * 2 * i, yy))) { x0 += dir * 2 * i; x += dir * 2 * i; y = yy; found = true; }
  placed.push(box(x0, y));
  text(labels, 'num', 2.1, 1, { x, y, 'text-anchor': anchor, ...noteInk(color, 0.7) }, s);
  return x0 + w;
};
// the Moon's phases (new, first quarter, full, last quarter) at their exact moments, on their nights, as on the
// calendar. One that falls in the day between the chart's ends (9 am to 4 pm) sits at the nearer end, with its time
// beside it.
const PHASE_MARKS = [];
for (const [q, list] of [[0, NEW], [1, FIRST], [2, FULL], [3, LAST]]) for (const { jd } of list) {
  const u = (jd - JD0) * 24 + STD, d0 = Math.floor((u - T0) / 24) + 1, t0 = u - (d0 - 1) * 24, at = clock(t0); // (in standard time, as the rulers are)
  let d = d0, t = t0, pinned = 0;
  if (t0 > T1) { if (t0 - T1 < T0 + 24 - t0) { t = T1; pinned = 1; } else { d = d0 + 1; t = T0; pinned = -1; } }
  if (d < 1 || d > N) continue;
  const r = 1.35, x = pinned > 0 ? X(T1) - r - 0.4 : pinned < 0 ? X(T0) + r + 0.4 : X(t), y = Y(d + 0.5);
  PHASE_MARKS.push({ q, x, y, r, pinned, at });
  placed.push({ x: x - r - 0.3, y: y - r - 0.3, w: 2 * r + 0.6, h: 2 * r + 0.6 });
  if (pinned && LABELS) { const w = measure(at, 'num', 1.95), tx = x - pinned * (r + 0.8); placed.push({ x: pinned > 0 ? tx - w - 0.3 : tx - 0.3, y: y - 1.3, w: w + 0.6, h: 2.6 }); }
}
// the solstices' and equinoxes' moments: a little diamond on their lines (one in the day at the nearer end)
const SEASON_MARKS = (shown('seasons') ? SEASONS : []).map(({ d, t, pinned }) => {
  const r = 1.05, x = pinned > 0 ? X(T1) - r - 0.4 : pinned < 0 ? X(T0) + r + 0.4 : X(t), y = clamp(Y(d + 0.5), PLOT.y + r + 0.2, PLOT.y + PLOT.h - r - 0.2);
  placed.push({ x: x - r - 0.3, y: y - r - 0.3, w: 2 * r + 0.6, h: 2 * r + 0.6 });
  return { x, y, r };
});

// summer time: a lilac bar beside the dates; where the clocks change, a faint dashed lilac line across the chart like
// the solstices', a note at its left end, and the clock's time (an hour on from the ruler's) written up each hour line
// on the summer side, lilac on the dark
for (const [d0, d1, off] of SUMMER_ON ? DST_SPANS : []) {
  el('rect', { x: PLOT.x - 1.6, y: f2(Y(d0)), width: 0.9, height: f2(Y(d1 + 1) - Y(d0)), fill: SUMMER });
  for (const [d, note, into] of [[d0, `clocks go forward ${off} h · ${dateText(d0)}`, 1], [d1 + 1, `clocks go back · ${dateText(d1 + 1)}`, -1]]) {
    if (d <= 1 || d > N) continue; // the chart starts or ends in summer time: no change there
    const y = Y(d);
    el('path', { d: `M${PLOT.x} ${f2(y)}H${PLOT.x + PLOT.w}`, stroke: TH.summerLine, 'stroke-width': 0.25, 'stroke-dasharray': '1.6 1', fill: 'none' }, chart);
    if (!LABELS) continue; // (the notes and the clock's times go with the names)
    // (midnight to midnight, or 3 am to 10 pm, both ends are night: the note goes at noon, in the daylight)
    const noteX = ONE_DATE ? X(12) + 1.5 : PLOT.x + 1.5, noteEnd = edgeNote(noteX, y - 1, note, SUMMER, 'start');
    for (let h = T0 + 1; h < T1; h++) {
      const txt = clock(h + off), len = measure(txt, 'num', 1.95), x = X(h), cy = y + into * (len / 2 + 1.4);
      if (x > noteX - 3 && x < noteEnd + 3) continue;
      const dark = atNight(clamp(Math.floor(1 + (cy - PLOT.y) / ROW), 1, N), h);
      placed.push({ x: x - 1.3, y: cy - len / 2 - 0.5, w: 2.6, h: len + 1 });
      text(labels, 'num', 1.95, 1, { transform: `translate(${f2(x)} ${f2(cy)}) rotate(-90)`, 'text-anchor': 'middle', 'dominant-baseline': 'central',
        fill: dark ? TH.summerDark : SUMMER, ...halo(dark ? TH.darkHalo : DAYFILL, 0.6) }, txt);
    }
  }
}
// the solstices and equinoxes, named at the right-hand end of their dashed lines (midnight to midnight, just before
// noon, in the daylight), with the date and time below
// (both above it on the last night or so, where there's no room below)
for (const { d, name, at } of shown('seasons') && LABELS ? SEASONS : []) {
  const x = ONE_DATE ? X(12) - 1.5 : PLOT.x + PLOT.w - 1.5, y = Y(d + 0.5) - 1, low = y + 3.4 + 0.6 > PLOT.y + PLOT.h - 0.5;
  edgeNote(x, low ? y - 3.4 : y, name, SOFT, 'end');
  edgeNote(x, low ? y : y + 3.4, at, SOFT, 'end');
}
// the Milky Way's sky for each of its lines, in a row under the chart. A line is one moment of the turning sky, so all
// along it, on any night, the Milky Way lies the same way: its disc shows how, the whole sky as on a map, as the
// calendar's dome draws it (galaxyDisc, astro.js), in a ring with the compass points. Lines with the same sky (a pole
// rising, as the plane stands upright) share one. With Sky discs on in the calendar's Milky Way menu (mw-plane.discs).
const GC_V = radecVec(GC.ra, GC.dec), POLE_V = radecVec(POLE.ra, POLE.dec), ANTI_ON = POINTS.some(o => o.look === 'anti');
const DISC_R = 4.4, RING = 2.1, BADGE = DISC_R + RING;
// The Milky Way's lines all run at the sky's slope: a moment of the turning sky comes a sidereal day later each night,
// 3 min 56 s earlier by the clock. (mm across, leftwards, for each mm down the sheet)
const SLOPE = -(24 - 24 / 1.00273790935) * PLOT.w / (T1 - T0) / ROW;
const SKY_DISCS = [], BETWEEN = [], MID_SCALE = 0.72;
let DISC_K = 1; // (the discs' size)
if (DISC_ROW) {
  const lsts = [], kindName = (base, k) => (k === 'transit' ? base : `${base} ${k === 'rise' ? 'Rise' : 'Set'}`);
  const lines = [
    ...UPRIGHT.map(u => ({ runs: u.runs, name: `Upright ${u.ends}`, color: `rgba(${TH.mw}, 0.9)` })),
    ...KINDS.map(k => ({ runs: GC.lines[k], name: kindName('Galactic Centre', k), color: GC.color })),
    ...POINTS.flatMap(o => KINDS.map(k => ({ runs: o.lines[k], name: kindName(o.id, k), color: o.color }))),
  ];
  for (const { runs, name, color } of lines) {
    if (!runs.length) continue;
    const [d, t] = runs[0][0], lst = lstAt(jdAt(d, t));
    if (lsts.some(l => Math.abs(mod(l - lst + 12, 24) - 12) < 0.15)) continue; // the same sky as a line's that has one
    lsts.push(lst);
    // joined to the line where it's lowest on the sheet
    const low = runs.flat().reduce((a, p) => (p[0] > a[0] ? p : a));
    SKY_DISCS.push({ lst, f: skyFrame(lst, sinLat, cosLat), name, color, anchor: [X(low[1]), Y(low[0] + 0.5)] });
  }
  // as big as there's room for: across, its share of the sheet's width; down, from just under the hours to its words
  // just clear of the key's headings (KY, 534), about 31 mm across in its ring. Each goes where its line, carried on
  // down the sheet at its slope, comes to the row (or, if it would leave the chart's side first, under its end), as
  // near as the others let it be, in that order.
  const n = SKY_DISCS.length, intermediate = n > 1 && Q.get('intermediate') !== '0';
  // Reserve space for a smaller sky between adjacent line anchors.
  const share = intermediate ? 1 + MID_SCALE : 1, slot = Math.min(intermediate ? 38 : 46, 384 / (1 + (n - 1) * share));
  const S = slot * share, lo = 18 + slot / 2, hi = 402 - slot / 2;
  const top = PLOT.y + PLOT.h + 10.5, words = 10.8;
  DISC_K = Math.min((slot - 6) / (2 * BADGE), (528.5 - words - top) / (2 * BADGE));
  const cy = top + BADGE * DISC_K;
  for (const o of SKY_DISCS) {
    const [ax, ay] = o.anchor;
    o.reach = ax + SLOPE * (PLOT.y + PLOT.h - ay) >= PLOT.x - 0.01;
    o.want = o.reach ? ax + SLOPE * (cy - ay) : ax;
  }
  SKY_DISCS.sort((a, b) => a.want - b.want);
  // Lines clipped at dawn or dusk can share an end point. Keep the sky
  // turning forward through one sidereal day, including across 24h.
  if (intermediate) {
    const start = SKY_DISCS[0].lst;
    SKY_DISCS.sort((a, b) => mod(a.lst - start, 24) - mod(b.lst - start, 24));
  }
  const xs = SKY_DISCS.map(o => clamp(o.want, lo, hi));
  // runs of discs that would touch, each spread evenly about the middle of where its lines want them
  const runs = [];
  xs.forEach((x, i) => {
    runs.push({ from: i, n: 1, at: x });
    for (let r = runs.at(-1), q = runs.at(-2); q && q.at + q.n * S > r.at; r = runs.at(-1), q = runs.at(-2)) {
      runs.pop(); q.n += r.n;
      q.at = clamp(xs.slice(q.from, q.from + q.n).reduce((a, x, j) => a + x - j * S, 0) / q.n, lo, hi - (q.n - 1) * S);
    }
  });
  for (const r of runs) for (let j = 0; j < r.n; j++) xs[r.from + j] = r.at + j * S;
  SKY_DISCS.forEach((o, i) => Object.assign(o, { x: xs[i], y: cy }));
  if (intermediate) {
    // Split each arc of the turning sky evenly. The space before the first
    // named view continues the rotation from the last one in the row.
    const radius = BADGE * DISC_K, small = radius * MID_SCALE, gap = 5;
    for (let i = 0; i < n; i++) {
      const a = SKY_DISCS[(i + n - 1) % n], b = SKY_DISCS[i];
      const left = i ? a.x + radius : 42, right = b.x - radius;
      const count = clamp(Math.floor((right - left - gap) / (2 * small + gap)), 0, 2);
      const step = (right - left + 2 * small) / (count + 1);
      const arc = mod(b.lst - a.lst, 24);
      for (let j = 1; j <= count; j++) {
        const lst = mod(a.lst + arc * j / (count + 1), 24);
        BETWEEN.push({ x: left - small + step * j, y: cy, f: skyFrame(lst, sinLat, cosLat), lst });
      }
    }
  }
  // (of the lines dotted straight down, those whose lowest points are on the same hour, as at the chart's edge, side by
  // side)
  const down = SKY_DISCS.filter(o => !o.reach);
  down.forEach((o, i) => { o.drop = o.anchor[0]; for (const p of down.slice(0, i)) if (Math.abs(p.drop - o.drop) < 1.1) o.drop = p.drop + 1.1; });
}
// how the Milky Way lies in a disc's sky, in words, as the calendar has them: its tilt (lowest, where the pole on the
// place's side is highest), and where its centre is (rising in the east, setting in the west)
const C16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const discWords = s => {
  const tilt = Math.round(s.tilt), [x, y, alt] = s.centre, z = mod(Math.atan2(x, -y) * R2D, 360), dir = C16[Math.round(z / 22.5) % 16];
  return [tilt < 3 ? 'flat on the horizon' : tilt > 87 ? 'upright, overhead' : `${Math.abs(s.tilt - TILT_MIN) < 0.5 ? 'lowest: ' : ''}tilted ${tilt}°`,
    Math.abs(alt - HORIZON) < 0.6 ? `centre ${z < 180 ? 'rising' : 'setting'} ${dir}` : alt > HORIZON ? `centre ${Math.round(alt)}° up ${dir}` : 'centre down'];
};
// a disc under the chart, joined to its line where the line is lowest on the sheet (marked there with a dot), the join
// broken round the hours under the chart. A line that reaches the bottom of the chart if it's carried on down at its
// slope is carried on so, dashed, past the hours to the disc's ring: off the disc's middle where the others have moved
// it aside, or, moved too far for that, turning at the hours straight to its ring. A line that would leave the chart's
// side first (on a night chart, one that ends at the chart's edge or at sunset) is dotted straight down to the hours,
// then to its ring. Named, with how the Milky Way lies in it.
function rowDisc(g, { x, y, f, name, color, anchor: [ax, ay], reach, drop }) {
  const B = PLOT.y + PLOT.h, out = BADGE * DISC_K, R = out + 0.5, on = yy => ax + SLOPE * (yy - ay);
  const ink = { fill: 'none', stroke: color, 'stroke-width': 0.32, ...(reach ? { 'stroke-dasharray': '1.2 0.8' } : { 'stroke-linecap': 'round', 'stroke-dasharray': '0.01 0.9' }) };
  if (ay < B - 0.8) el('path', { d: reach ? `M${f2(ax)} ${f2(ay)}L${f2(on(B))} ${f2(B)}` : `M${f2(ax)} ${f2(ay)}H${f2(drop)}V${f2(B)}`, ...ink }, g);
  // from under the hours: where the slope meets the ring (the nearer of its two crossings), if it does; or the ring's
  // nearest point
  const sx = reach ? on(B + 6.8) : drop, sy = B + 6.8, n = Math.hypot(SLOPE, 1), ux = SLOPE / n, uy = 1 / n;
  const wx = sx - x, wy = sy - y, wu = wx * ux + wy * uy, q = wu * wu - (wx * wx + wy * wy - R * R), along = reach && q >= 0 ? -wu - Math.sqrt(q) : 0;
  const k = R / Math.hypot(wx, wy), [ex, ey] = along > 0 ? [sx + along * ux, sy + along * uy] : [x + wx * k, y + wy * k];
  el('path', { d: `M${f2(sx)} ${f2(sy)}L${f2(ex)} ${f2(ey)}`, ...ink }, g);
  el('circle', { cx: f2(ax), cy: f2(ay), r: 0.6, fill: color, stroke: TH.moonEdge, 'stroke-width': 0.15 }, g);
  skyDisc(g, x, y, f, true, DISC_K);
  text(g, 'label', 2.45, 2, { x: f2(x), y: f2(y + out + 3.6), 'text-anchor': 'middle', fill: INK }, name);
  discWords(galaxyDisc(f, GC_V, POLE_V)).forEach((w, i) => text(g, 'label', 2.3, 0, { x: f2(x), y: f2(y + out + 6.9 + 3.1 * i), 'text-anchor': 'middle', fill: SOFT }, w));
}
// a disc: in its ring (the paper's colour, so it reads on the night or the day), the night sky with the Milky Way's
// band, broadest towards the centre, and the line down its middle; over the horizon's rim, the pole that's up as a
// small cross, the anticentre (if its lines are drawn) and the centre as dots, on the rim while they're on the horizon
// and left out while they're under it; the compass points in the ring. Bigger (k), the ring grows less than the sky in it.
// the compass points round a disc, turned as it is
const COMPASS_AT = [['N', 0, -1], ['S', 0, 1], ['E', 1, 0], ['W', -1, 0]].map(([t, x, y]) => [t, ...turnXY([x, y])]);
function drawPlane(inner, s, P, w, color) {
  const poly = list => list.map(pts => `M${pts.map(P).join('L')}Z`).join('');
  el('path', { d: poly(s.band), fill: `rgba(${TH.mw}, 0.3)`, 'fill-rule': 'evenodd' }, inner);
  el('path', { d: poly(s.core), fill: `rgba(${TH.mw}, 0.42)`, 'fill-rule': 'evenodd' }, inner);
  el('path', { d: s.line.map(pts => `M${pts.map(P).join('L')}`).join(''), fill: 'none', stroke: color, 'stroke-width': f2(0.32 * w), 'stroke-linejoin': 'round' }, inner);
}
function skyDisc(g, cx, cy, f, ring = true, k = 1) {
  const s = galaxyDisc(f, GC_V, POLE_V), RW = RING * Math.sqrt(k), OUT = BADGE * k, R = OUT - RW, m = k ** 0.75, w = k ** 0.6, at = p => { const [x, y] = turnXY(p); return [cx + R * x, cy + R * y]; }, P = p => at(p).map(f2).join(' ');
  const spot = ([x, y, alt]) => (alt < -1.5 ? null : alt < 0 ? at([x / Math.hypot(x, y), y / Math.hypot(x, y)]) : at([x, y]));
  const pole = spot(s.pole), anti = ANTI_ON && spot(s.anti), centre = spot(s.centre), [poleC, antiC] = [TH.points.pole[0], TH.points.anti[0]];
  if (ring) el('circle', { cx: f2(cx), cy: f2(cy), r: f2(OUT), fill: TH.paper, stroke: TH.frame, 'stroke-width': 0.2 }, g);
  const id = `sky${defs.childElementCount}`;
  el('circle', { cx: f2(cx), cy: f2(cy), r: R }, el('clipPath', { id }, defs));
  const inner = el('g', { 'clip-path': `url(#${id})` }, g);
  el('circle', { cx: f2(cx), cy: f2(cy), r: R, fill: SKY[0] }, inner);
  el('path', { d: `M${f2(cx - R)} ${f2(cy)}H${f2(cx + R)}M${f2(cx)} ${f2(cy - R)}V${f2(cy + R)}`, stroke: TH.grid[0], 'stroke-width': 0.1 }, inner);
  drawPlane(inner, s, P, w, TH.gc);
  el('circle', { cx: f2(cx), cy: f2(cy), r: R, fill: 'none', stroke: SOFT, 'stroke-width': f2(0.18 * w) }, g);
  const edge = TH.moonEdge;
  if (pole) { const [x, y] = pole, d = `M${f2(x - 0.8 * m)} ${f2(y)}h${f2(1.6 * m)}M${f2(x)} ${f2(y - 0.8 * m)}v${f2(1.6 * m)}`; el('path', { d, stroke: edge, 'stroke-width': f2(0.6 * m), 'stroke-linecap': 'round' }, g); el('path', { d, stroke: poleC, 'stroke-width': f2(0.28 * m), 'stroke-linecap': 'round' }, g); }
  for (const [p, r, c] of [[anti, 0.45 * m, antiC], [centre, 0.6 * m, TH.gc]]) if (p) el('circle', { cx: f2(p[0]), cy: f2(p[1]), r, fill: c, stroke: edge, 'stroke-width': 0.15 }, g);
  if (ring) for (const [t, x, y] of COMPASS_AT) text(g, 'num', 1.55 * Math.sqrt(k), 1, { x: f2(cx + x * (R + RW / 2)), y: f2(cy + y * (R + RW / 2)), 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: SOFT }, t);
}
// the hours again in the daylight: written up each hour line where it meets sunset or sunrise, just outside the night,
// as the clock shows them (lilac in summer, unless summer time is off); not where the line only grazes the daylight.
// They go with the hour lines, and need the atmosphere's daylight.
if (ATMOS && shown('gridHours')) {
  const isDay = (d, h) => !atNight(clamp(d, 1, N), h);
  for (let h = T0 + 1; h < T1; h++) {
    let last = -Infinity;
    for (let d = 1; d < N; d++) {
      const above = isDay(d, h);
      if (above === isDay(d + 1, h)) continue;
      const row = above ? d : d + 1, off = SUMMER_ON ? dstOf(row) : 0, txt = clock(h + off), len = measure(txt, 'num', 1.95);
      const y = Y(d + 1) + (above ? -1 : 1) * (len / 2 + 1.5), box = { x: X(h) - 1.3, y: y - len / 2 - 1, w: 2.6, h: len + 2 };
      let day = true;
      for (let r = Math.floor(1 + (box.y - PLOT.y) / ROW); r <= Math.floor(1 + (box.y + box.h - PLOT.y) / ROW); r++) if (!isDay(r, h)) day = false;
      if (!day || Math.abs(y - last) < 12 || !free(box)) continue;
      placed.push(box); last = y;
      text(labels, 'num', 1.95, 1, { transform: `translate(${f2(X(h))} ${f2(y)}) rotate(-90)`, 'text-anchor': 'middle', 'dominant-baseline': 'central',
        fill: off ? SUMMER : SOFT, ...halo(DAYFILL, 0.6) }, txt);
    }
  }
}
// every line on the chart as short segments in a grid, so a name can be kept off the lines that would cross it; the
// soft Milky Way band counts with its width
const OBST = new Map(), CELL = 8;
function obstacle(x1, y1, x2, y2, id, pad = 0, mes = false) {
  const sg = { x1, y1, x2, y2, id, pad, mes };
  for (let cx = Math.floor((Math.min(x1, x2) - pad) / CELL); cx <= Math.floor((Math.max(x1, x2) + pad) / CELL); cx++)
    for (let cy = Math.floor((Math.min(y1, y2) - pad) / CELL); cy <= Math.floor((Math.max(y1, y2) + pad) / CELL); cy++) {
      const k = cx * 1000 + cy;
      if (!OBST.has(k)) OBST.set(k, []);
      OBST.get(k).push(sg);
    }
}
const runObstacles = (runs, id, pad, mes) => runs.forEach((r, k) => { const tr = track(r); for (let i = 1; i < tr.pts.length; i++) obstacle(...tr.pts[i - 1], ...tr.pts[i], `${id}:${k}`, pad, mes); });
for (const o of PLANETS) for (const kind of KINDS) runObstacles(o.lines[kind], `${o.id}:${kind}`, 0);
for (const kind of KINDS) runObstacles(SUNL.lines[kind], `Sun:${kind}`, kind === 'transit' ? 0.5 : 0);
for (const kind of KINDS) runObstacles(GC.lines[kind], `gc:${kind}`, 0);
runObstacles(MOON.lines.transit, 'moon:transit', 0.2); // not its sparse chevrons: those under a name are left out
UPRIGHT.forEach((u, j) => runObstacles(u.runs, `upright${j}:transit`, 1.2));
for (const o of POINTS) for (const kind of KINDS) runObstacles(o.lines[kind], `${o.key}:${kind}`, 0);
// (the Messier lines keep only the Messier names off them: a hundred lines would leave the others no room)
for (const o of MESSIER_DRAWN) runObstacles(o.lines.transit, `${o.id}:transit`, 0, true);
const distSeg = (px, py, sg) => {
  const vx = sg.x2 - sg.x1, vy = sg.y2 - sg.y1, u = clamp(((px - sg.x1) * vx + (py - sg.y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
  return Math.hypot(sg.x1 + u * vx - px, sg.y1 + u * vy - py);
};
// does any line but the name's own come within reach of the stretch it would sit on? (a Messier line only for a Messier
// object's name)
function crossed(seg, own, reach = 1.5, mes = false) {
  for (let i = 1; i < seg.length; i++) {
    const [ax, ay] = seg[i - 1], [bx, by] = seg[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.7));
    for (let j = 0; j <= n; j++) {
      const px = ax + (bx - ax) * j / n, py = ay + (by - ay) * j / n, gx = Math.floor(px / CELL), gy = Math.floor(py / CELL);
      for (let cx = gx - 1; cx <= gx + 1; cx++) for (let cy = gy - 1; cy <= gy + 1; cy++)
        for (const sg of OBST.get(cx * 1000 + cy) || []) if (sg.id !== own && (mes || !sg.mes) && distSeg(px, py, sg) < reach + sg.pad) return true;
    }
  }
  return false;
}
// names set into the lines every so often, like the heights on a map's contours: the name follows the line, which
// breaks around it: 'Saturn' on the highest line, 'Saturn Rise' and 'Saturn Set' on the others. Only where the line is
// fairly straight and nothing crosses it, nudged along the line until it finds such a place.
const names = [], NUDGE = [0];
for (let k = 4; k <= 64; k += 4) NUDGE.push(k, -k);
// texts: the name, then shorter ones to fall back on where it won't fit
function nameGaps(o, kind, base, id, shorter = []) {
  if (!LABELS) return o.lines[kind].map(() => []);
  const texts = [kind === 'transit' ? base : `${base} ${kind === 'rise' ? 'Rise' : 'Set'}`, ...shorter].map(s => ({ text: caseOf('name', s), half: measure(s, 'name', NAME_FS, 1, o.galaxy ? GALAXY_STYLE : null) / 2 + 1 })), every = 130;
  return o.lines[kind].map((r, ri) => {
    const tr = track(r), gaps = [];
    const n = Math.max(1, Math.round(tr.total / every)), step = tr.total / n;
    for (let i = 0; i < n; i++) {
      let done = false;
      for (const { text, half } of texts) {
        if (done || tr.total < 2 * half + 8) continue;
        for (const ds of NUDGE) {
          const sc = step * (i + 0.5) + ds;
          if (sc - half < 3 || sc + half > tr.total - 3 || inGap(gaps, sc, 2 * half + 20)) continue;
          const seg = slice(tr, sc - half, sc + half), k = seg.length - 1;
          const turn = Math.atan2(seg[k][1] - seg[k - 1][1], seg[k][0] - seg[k - 1][0]) - Math.atan2(seg[1][1] - seg[0][1], seg[1][0] - seg[0][0]);
          if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > 0.35) continue;
          const xs = seg.map(p => p[0]), ys = seg.map(p => p[1]), m = 1.2;
          const b = { x: Math.min(...xs) - m, y: Math.min(...ys) - m, w: Math.max(...xs) - Math.min(...xs) + 2 * m, h: Math.max(...ys) - Math.min(...ys) + 2 * m };
          if (!free(b) || crossed(seg, `${id}:${kind}:${ri}`, 1.5, !!o.messier)) continue;
          placed.push(b); gaps.push([sc - half, sc + half]); names.push({ o, seg, text });
          done = true;
          break;
        }
      }
    }
    return gaps;
  });
}
// the Sun's contours named: a few times each, spread along it, wherever there's room off the lines
if (SUN && LABELS) {
  const byLevel = {};
  for (const m of SUN.marks) (byLevel[m.L] ||= []).push(m);
  for (const [L, ms] of Object.entries(byLevel)) {
    const s = `${L}°`, w = measure(s, 'num', 1.8, 1) + 0.8, h = 2, done = [];
    // try them in an order that spreads them out: every so many marks first, then the ones between
    const order = ms.map((m, i) => [m, (i * 7) % ms.length]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
    for (const m of order) {
      if (done.length >= 14 || done.some(o => Math.hypot(o.x - m.x, o.y - m.y) < 45)) continue;
      const c = Math.cos(m.ang * D2R), sn = Math.sin(m.ang * D2R), bw = Math.abs(w * c) + Math.abs(h * sn), bh = Math.abs(w * sn) + Math.abs(h * c);
      const box = { x: m.x - bw / 2, y: m.y - bh / 2, w: bw, h: bh };
      if (!free(box) || crossed([[m.x - w / 2 * c, m.y - w / 2 * sn], [m.x + w / 2 * c, m.y + w / 2 * sn]], 'sun', 1)) continue;
      placed.push(box); done.push(m);
      text(labels, 'num', 1.8, 1, { transform: `translate(${f2(m.x)} ${f2(m.y)}) rotate(${f2(m.ang)})`, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: SUN_INK[2], ...halo(`rgb(${sunRGB(+L)})`, 0.7) }, s);
    }
  }
}
const CHEV = { gap: 3.4 }; // the planets' and the galactic centre's chevrons
const GAPS = PLANETS.map(o => Object.fromEntries(KINDS.map(k => [k, nameGaps(o, k, nameOf(o), o.id)])));
const SUN_GAPS = Object.fromEntries(KINDS.map(k => [k, nameGaps(SUNL, k, 'Sun', 'Sun')]));
const GC_GAPS = Object.fromEntries(KINDS.map(k => [k, nameGaps(GC, k, 'Galactic Centre', 'gc')]));
// named as the centre is, Galactic …; a pole's highest line as Galactic N Pole where the whole name won't fit
const POINT_GAPS = POINTS.map(o => Object.fromEntries(KINDS.map(k => [k, nameGaps(o, k, o.id, o.key, k === 'transit' && o.look === 'pole' ? [o.id.replace(/(North|South) /, m => `${m[0]} `)] : [])])));
// the upright Milky Way, named with where it meets the horizon, on the fine line down the middle of its band, as the
// calendar names it
const UP_GAPS = UPRIGHT.map((u, j) => nameGaps({ color: `rgb(${TH.mw})`, galaxy: true, lines: { transit: u.runs } }, 'transit', `Milky Way upright ${u.ends}`, `upright${j}`, [`Milky Way ${u.ends}`, u.ends]));
// the Messier objects named by number once everything else is, the highest first
const MES_GAPS = new Map([...MESSIER_DRAWN].reverse().map(o => [o, nameGaps(o, 'transit', o.id, o.id)]));
dayNight((col, parent) => UPRIGHT.forEach((u, j) => el('path', { d: polyline(u.runs, UP_GAPS[j]), stroke: col(`rgba(${TH.mw}, 0.85)`), 'stroke-width': 0.22, fill: 'none', 'stroke-linecap': 'round' }, parent)), chart);
// the lines, layered as on the calendar: the Sun's rising and setting, the Milky Way's centre and points, the planets
// (the faint two a little fainter); the Sun's noon over them, but for Mercury's and Venus's rows when they're nearer
// than the Sun, drawn over it; then the Moon's over them all, and all the names over everything. With part 'far', only
// a body's rows when it's farther than the Sun; with 'near', the rest.
const named = (o, gaps, lw, cw, opacity, part = null) => {
  const rows = part && o.nearRows?.length ? o.nearRows : null;
  if (part === 'near' && !rows) return;
  const paths = [o.glow ? '' : polyline(o.lines.transit, gaps.transit), chevrons(o.lines.rise, -1, CHEV, gaps.rise), chevrons(o.lines.set, 1, CHEV, gaps.set)];
  // the Milky Way's: a haze under all its lines, as thick as the Milky Way is there
  const haze = o.galaxy ? KINDS.map(k => polyline(o.lines[k])).join('') : '';
  let parent = chart;
  if (rows) {
    const id = `rows${defs.childElementCount}`, cut = rows.map(([a, b]) => `M${PLOT.x - 1} ${f2(Y(a))}h${PLOT.w + 2}V${f2(Y(b + 1))}H${PLOT.x - 1}Z`).join('');
    el('path', { d: part === 'far' ? `M0 0h420v594H0Z${cut}` : cut, 'clip-rule': 'evenodd' }, el('clipPath', { id }, defs));
    parent = el('g', { 'clip-path': `url(#${id})` }, chart);
  }
  dayNight((col, p) => {
    // (in the daylight, where every line deepens, the Milky Way's fainter points fainter still, so the centre stays first)
    const g = el('g', { fill: 'none', stroke: col(o.color), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o.galaxy && col === deepen ? f2(opacity * (0.55 + 0.45 * o.haze)) : opacity }, p);
    if (haze) el('path', { d: haze, 'stroke-width': f2(0.6 + 1.4 * o.haze), 'stroke-opacity': f2((0.06 + 0.2 * o.haze) * (col === deepen ? 0.65 : 1)) }, g);
    if (paths[0]) el('path', { d: paths[0], 'stroke-width': lw, 'stroke-dasharray': TH.dash?.[o.id] }, g);
    el('path', { d: paths[1], 'stroke-width': cw }, g);
    el('path', { d: paths[2], 'stroke-width': cw }, g);
  }, parent);
};
// the Sun's noon: a white line with a warm glow round it, so it shows even on the white of a high Sun (in the
// daylight, unless the Sun stays down all day somewhere on the chart)
function sunNoon() {
  const d = polyline(SUNL.lines.transit, SUN_GAPS.transit), u = 0.5 / 1.9, glow = TH.sunGlow || '255, 176, 70'; // (u: the calendar's line width, in mm)
  const noonDark = CROSS[0].some(c => c && (c[0] === 12 || c[1] === 36));
  const g = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'clip-path': ATMOS && !noonDark ? 'url(#day)' : null }, chart);
  el('path', { d, stroke: `rgba(${glow}, 0.3)`, 'stroke-width': f2(10 * u) }, g);
  for (const [r, a] of [[13, 0.006], [11.5, 0.008], [10, 0.014], [8.5, 0.024], [7, 0.035], [5.5, 0.045], [4, 0.048], [2.5, 0.034]]) el('path', { d, stroke: `rgba(${glow}, ${a})`, 'stroke-width': f2(2 * r * u) }, g);
  el('path', { d, stroke: TH.sunCore || '#fff', 'stroke-width': f2(2.6 * u) }, g);
}
named(SUNL, SUN_GAPS, 0.5, 0.32, 0.92);
named(GC, GC_GAPS, GC.lw, GC.cw, 1);
POINTS.forEach((o, i) => named(o, POINT_GAPS[i], o.lw, o.cw, 1));
// the Messier objects', under the planets' as on the calendar
if (MESSIER_DRAWN.length) dayNight((col, p) => {
  const g = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
  for (const o of MESSIER_DRAWN) el('path', { d: polyline(o.lines.transit, MES_GAPS.get(o)), stroke: col(o.color), 'stroke-width': f2(0.5 * o.weight), opacity: f2(o.alpha), 'stroke-dasharray': o.dash ? '1.3 0.9' : null }, g);
}, chart);
PLANETS.forEach((o, i) => named(o, GAPS[i], 0.5, 0.32, o.faint ? 0.8 : 0.95, SUN_NOON ? 'far' : null));
if (SUN_NOON) {
  sunNoon();
  PLANETS.forEach((o, i) => named(o, GAPS[i], 0.5, 0.32, o.faint ? 0.8 : 0.95, 'near'));
}
// the Moon: in daylight a faint grey (firmer when the chart runs right round the day), at night silver over a thin dark edge so it shows on the moonlight. Its rising
// and setting chevrons are far apart, so names may sit over them: any chevron under a name is left out.
{
  const nearName = (x, y) => names.some(({ seg }) => seg.some((p, i) => i && distSeg(x, y, { x1: seg[i - 1][0], y1: seg[i - 1][1], x2: p[0], y2: p[1] }) < 1.7));
  const chev = { gap: 4, w: 0.8, h: 0.45, skip: nearName };
  if (ATMOS) lineGroup({ ...MOON, color: MOON_DAY }, { lw: 0.35, cw: 0.28, chev });
  const night = el('g', ATMOS ? { 'clip-path': 'url(#night)' } : {}, chart);
  lineGroup(MOON, { lw: 0.35, cw: 0.28, chev, parent: night, edge: TH.moonEdge, opacity: 0.92 });
}
names.forEach(({ o, seg, text }, i) => {
  const pts = seg[seg.length - 1][0] < seg[0][0] ? seg.slice().reverse() : seg; // left to right, so it reads the right way up
  el('path', { id: `name${i}`, d: pathOf(pts) }, defs);
  // right round the day, a name mostly in the daylight is in the deeper shade, haloed with the daylight
  const inDay = ALLDAY && ATMOS && pts.filter(([x, y]) => !atNight(clamp(Math.floor(1 + (y - PLOT.y) / ROW), 1, N), T0 + (x - PLOT.x) / PLOT.w * (T1 - T0))).length > pts.length / 2;
  const t = el('text', { ...fontOf('name', NAME_FS, 1), ...(o.galaxy ? { 'font-style': GALAXY_STYLE } : {}), fill: inDay ? deepen(o.color) : o.color, dy: f2(NAME_FS * 0.35), opacity: o.messier ? f2(0.55 + 0.45 * o.alpha) : o.faint ? 0.9 : 1, ...halo(inDay ? DAYFILL : TH.nameHalo, inDay ? 0.6 : 0.45) }, chart);
  el('textPath', { href: `#name${i}`, startOffset: '50%', 'text-anchor': 'middle' }, t, text);
});
for (const o of SKY_DISCS) rowDisc(el('g'), o); // (under the chart, out of its clip)
for (const { x, y, f } of BETWEEN) skyDisc(el('g'), x, y, f, true, DISC_K * MID_SCALE);
for (const m of PHASE_MARKS) {
  phaseMark(labels, m.x, m.y, m.r, m.q);
  if (m.pinned && LABELS) text(labels, 'num', 1.95, 1, { x: f2(m.x - m.pinned * (m.r + 0.8)), y: f2(m.y), 'text-anchor': m.pinned > 0 ? 'end' : 'start', 'dominant-baseline': 'central', ...noteInk(SOFT, 0.6) }, m.at);
}
for (const { x, y, r } of SEASON_MARKS) {
  el('path', { d: `M${f2(x)} ${f2(y - r)}L${f2(x + r)} ${f2(y)}L${f2(x)} ${f2(y + r)}L${f2(x - r)} ${f2(y)}Z`, fill: TH.lit, stroke: INK, 'stroke-width': 0.25, 'stroke-linejoin': 'round' }, labels);
}
chart.append(labels);

// ---------- the ecliptic discs ----------
// With the Planets menu's Ecliptic on (planets.ecliptic): the sky on each chosen date at noon (left) and midnight
// (right), both in standard time, dotted to the corresponding date on each ruler
// from beyond the dates. Each is the sky as seen facing the Sun's side, south (north, south of the equator): overhead in
// the middle and the horizon round the rim, the height falling off evenly to it (azimuthal equidistant), east on the
// left and west on the right (facing north, the other way round), so the sky turns across a disc the way the hours run
// across the chart. On it, the ecliptic (the planets' path) above the horizon in the Sun's gold, dashed, and the
// naked-eye planets that are up, named. Positions are geometric (no refraction), as of date.
const ECL_PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
const ECL_DISCS = [];
const discDates = seasonal ? seasonalDates : [];
if (ECL_ON && !seasonal) {
  for (let y = new Date(START).getUTCFullYear(), m = new Date(START).getUTCMonth(); Date.UTC(y, m, 15) < END; m === 11 ? (m = 0, y++) : m++) {
    discDates.push({ date: Math.round((Date.UTC(y, m, 15) - START) / DAY) + 1 });
  }
}
for (const hour of [0, 12]) {
  for (const event of discDates) {
    const { date } = event, m = rowDate(date).getUTCMonth();
    // Both seasonal discs point to the event's chart row, even on overnight charts.
    const d = event.d ?? (ONE_DATE || hour === 12 ? date : date - 1);
    if (d < 1 || d > N) continue;
    const caption = seasonal ? `${dateText(date)} · ${event.name.split(' ').pop()}` : MON[m];
    const jd = jdAt(date, hour), f = skyFrame(lstAt(jd), sinLat, cosLat);
    const altAz = v => [Math.asin(clamp(dot3(f.up, v), -1, 1)) * R2D, mod(Math.atan2(dot3(f.east, v), dot3(f.north, v)) * R2D, 360)];
    // the ecliptic of date, every degree of longitude, as [alt, az]
    const eps = (23.439 - 4e-7 * (jd - 2451545)) * D2R;
    const ecliptic = Array.from({ length: 361 }, (_, l) => altAz([Math.cos(l * D2R), Math.sin(l * D2R) * Math.cos(eps), Math.sin(l * D2R) * Math.sin(eps)]));
    const planets = ECL_PLANETS.map(id => { const q = Planets.at(id, jd), [alt, az] = altAz(radecVec(q.ra, q.dec)); return { o: PLANETS.find(p => p.id === id), alt, az }; }).filter(p => p.alt > 0);
    const sun = hour === 12 ? altAz(sunVec(jd)) : null;
    ECL_DISCS.push({ m, d, hour, jd, f, caption, ecliptic, planets, sun: sun && sun[0] > 0 ? sun : null });
  }
}
// their size: as large as the margin allows, from just beyond the dates (and a short leader) to inside the sheet's edge
// (and the almagest's frame)
const dateWidth = 3.2 + measure('22', 'num', 1.9, 0) + 0.8 + monthSpace;
const DISC_OUT = (margin - 10 - dateWidth - 1.6) / 2;

// ---------- rulers ----------
const rulers = el('g', { fill: INK });
for (let h = T0; h <= T1; h++) for (const y of [PLOT.y - 2.2, PLOT.y + PLOT.h + 4.6]) {
  text(rulers, 'num', 2.9, h === 24 ? 2 : 0, { x: f2(X(h)), y, 'text-anchor': 'middle', fill: h === 24 ? INK : SOFT }, clock(h));
}
for (const y of [PLOT.y - 2.2, PLOT.y + PLOT.h + 4.6]) text(rulers, 'num', 2.3, 0, { x: PLOT.x - 6, y, 'text-anchor': 'end', fill: SOFT }, STD_NAME);
// a phase's mark, as the calendar draws it: a small Moon lit on the side it's lit from here (at first quarter the
// right, from the north), dark where it isn't, ringed in the Moon's colour over a dark edge so it shows on the daylight
// too.
function phaseMark(g, cx, cy, r, q) {
  const flip = LAT < 0 ? -1 : 1, sw = (q === 1 ? 1 : -1) * flip;
  el('circle', { cx: f2(cx), cy: f2(cy), r: f2(r + 0.3), fill: TH.moonEdge }, g);
  el('circle', { cx: f2(cx), cy: f2(cy), r, fill: q === 2 ? TH.moon : SKY[0] }, g);
  if (q % 2) el('path', { d: `M${f2(cx)} ${f2(cy - r)}A${r} ${r} 0 0 ${sw > 0 ? 1 : 0} ${f2(cx)} ${f2(cy + r)}Z`, fill: TH.moon }, g);
  el('circle', { cx: f2(cx), cy: f2(cy), r, fill: 'none', stroke: TH.moon, 'stroke-width': 0.3 }, g);
}
// Repeat each phase beside its chart row, including phases pinned to the chart edge.
for (const { y, q } of PHASE_MARKS) phaseMark(rulers, PLOT.x - dateWidth - 2.25, y, 1.55, q);

// the dates down both sides: a tick for every night, every week's date, and the months. The left
// side has each night's evening date and the right its morning's, a day on (midnight to midnight, a row's one date).
for (const side of [-1, 1]) {
  const edge = side < 0 ? PLOT.x : PLOT.x + PLOT.w, anchor = side < 0 ? 'end' : 'start', on = side < 0 || ONE_DATE ? 0 : 1;
  // Seasonal captions leave some months unnamed. Put each month under its
  // opening tick, in the same column as the weekly dates on this ruler.
  let monthY = -Infinity;
  let ticks = '', months = ''; // the months' ticks longer and thicker
  for (let d = 1; d <= N + 1; d++) {
    const dom = d <= N || on ? rowDate(d + on).getUTCDate() : 1, week = dom % 7 === 1 && dom < 29 && dom > 1;
    if (dom === 1) months += `M${f2(edge + side * 4.5)} ${f2(Y(d))}H${edge}`;
    else ticks += `M${f2(edge + side * (week ? 2.2 : 0.9))} ${f2(Y(d))}H${edge}`;
    if (monthSpace && d <= N && (dom === 1 || d === 1)) {
      const date = rowDate(d + on), label = MON[date.getUTCMonth()];
      const remaining = Math.min(N - d + 1, (Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) - date) / DAY);
      if (remaining >= 3) {
        monthY = Y(d + Math.min(3, remaining / 2));
        const size = Math.min(2.9, (dateWidth - 2.7) / measure(label, 'display', 1, 2));
        text(rulers, 'display', size, 2, { x: f2(edge + side * 2.3), y: f2(monthY), 'text-anchor': anchor, 'dominant-baseline': 'central', fill: INK }, label);
      }
    }
    if (d <= N && week && Y(d + 0.5) - monthY > 2.7) text(rulers, 'num', 1.9, 0, { x: f2(edge + side * 3.2), y: f2(Y(d + 0.5)), 'text-anchor': anchor, 'dominant-baseline': 'central', fill: SOFT }, dom);
  }
  el('path', { d: ticks, stroke: SOFT, 'stroke-width': 0.15, fill: 'none' }, rulers);
  el('path', { d: months, stroke: SOFT, 'stroke-width': 0.32, fill: 'none' }, rulers);
  // Without discs the months have the whole margin to themselves.
  if (ECL_ON && (seasonal || ECL_DISCS.length)) continue;
  const s0 = new Date(START);
  for (let y = s0.getUTCFullYear(), m = s0.getUTCMonth(), first = true; Date.UTC(y, m, 1) < END; m === 11 ? (m = 0, y++) : m++, first = false) {
    const d0 = Math.max(1, Math.round((Date.UTC(y, m, 1) - START) / DAY) + 1 - on), d1 = Math.min(N + 1, Math.round((Date.UTC(y, m + 1, 1) - START) / DAY) + 1 - on), ym = (Y(d0) + Y(d1)) / 2;
    const withYear = (first || m === 0) && N < 400 && (Q.get('from') || Q.get('to'));
    if (d1 - d0 < 8) continue;
    text(rulers, 'display', 3.6, 1, { x: f2(edge + side * 12.5), y: f2(withYear ? ym - 1.6 : ym), 'text-anchor': anchor, 'dominant-baseline': 'central', fill: INK }, MON[m]);
    if (withYear) text(rulers, 'label', 2.4, 0, { x: f2(edge + side * 12.5), y: f2(ym + 2.2), 'text-anchor': anchor, 'dominant-baseline': 'central', fill: SOFT }, y);
  }
}
el('rect', { x: PLOT.x, y: PLOT.y, width: PLOT.w, height: PLOT.h, fill: 'none', stroke: TH.frame, 'stroke-width': STYLE === 'claude-original' ? 0.2 : 0.3 });
// an ecliptic disc: in its ring (the paper's colour), the sky with its compass lines, the ecliptic dashed in
// gold where it's above the horizon, and the planets that are up as dots in their colours, each named beside its dot
// towards the middle (to the right of a dot on the left half, to the left of one on the right), nudged up or down off
// the others and kept inside the rim; the compass points in the ring, the month above its top left, and a dotted leader
// in from beyond the dates on its night's row
const ECL_MISSES = [];
const ECL_NAME = 2.2 / (TH.roles.name.scale || 1); // (the planets' names at 2.2 mm, about 6 pt, whatever the style's type)
// Noon fades from a pale zenith to the chart's daylight blue at the horizon.
if (ECL_ON) {
  const gradient = el('radialGradient', { id: 'noonSky' }, defs);
  for (const [offset, alt] of [[0, 55], [0.65, 35], [1, 15]]) {
    el('stop', { offset, 'stop-color': `rgb(${sunRGB(alt).join(', ')})` }, gradient);
  }
}
// a disc's sky, of radius R at (cx, cy): the sky with its compass lines, the ecliptic above the horizon (each stretch
// running out to the rim where it crosses the horizon), the horizon, and the planets that are up as dots; k, its size
// (smaller in the key). Its projection, P(alt, az), and the dots' places
function eclipticSky(g, cx, cy, R, { ecliptic, planets, hour, sun, f }, k = 1) {
  const noon = hour === 12, ink = c => noon && TH.sunShade !== false ? deepen(c) : c;
  const P = (alt, az) => { const r = R * (90 - alt) / 90, a = az * D2R; return [cx + FACING * r * Math.sin(a), cy + FACING * r * Math.cos(a)]; };
  const id = `ecl${defs.childElementCount}`;
  el('circle', { cx: f2(cx), cy: f2(cy), r: f2(R) }, el('clipPath', { id }, defs));
  const inner = el('g', { 'clip-path': `url(#${id})` }, g);
  el('circle', { cx: f2(cx), cy: f2(cy), r: f2(R), fill: noon ? 'url(#noonSky)' : SKY[0] }, inner);
  el('path', { d: `M${f2(cx - R)} ${f2(cy)}H${f2(cx + R)}M${f2(cx)} ${f2(cy - R)}V${f2(cy + R)}`, stroke: TH.grid[0], 'stroke-width': 0.1 }, inner);
  if (SHOW_PLANE) {
    const project = p => { const [x, y] = turnXY(p); return `${f2(cx + R * x)} ${f2(cy + R * y)}`; };
    drawPlane(inner, galaxyDisc(f, GC_V, POLE_V), project, Math.sqrt(k), ink(TH.gc));
  }
  let path = '', prev = null, pen = false;
  const to = ([x, y]) => { path += `${pen ? 'L' : 'M'}${f2(x)} ${f2(y)}`; };
  for (const q of ecliptic) {
    if (prev && (prev[0] >= 0) !== (q[0] >= 0)) { const t = prev[0] / (prev[0] - q[0]); to(P(0, prev[1] + t * (mod(q[1] - prev[1] + 180, 360) - 180))); pen = q[0] >= 0; }
    if (q[0] >= 0) { to(P(q[0], q[1])); pen = true; }
    prev = q;
  }
  const w = k ** 0.5;
  if (path) el('path', { d: path, fill: 'none', stroke: ink(SUNL.color), 'stroke-width': f2(0.35 * w), 'stroke-dasharray': `${f2(0.9 * w)} ${f2(0.6 * w)}`, 'stroke-linejoin': 'round' }, inner);
  el('circle', { cx: f2(cx), cy: f2(cy), r: f2(R), fill: 'none', stroke: SOFT, 'stroke-width': f2(0.18 * w) }, g);
  const sunAt = sun && P(...sun);
  if (sunAt) {
    const [x, y] = sunAt, gold = ink(SUNL.color);
    const rays = el('g', { transform: `translate(${f2(x)} ${f2(y)}) scale(${f2(w)})`, stroke: gold, 'stroke-width': 0.18 }, inner);
    for (let a = 0; a < 360; a += 45) el('path', { transform: `rotate(${a})`, d: 'M0 -1.12V-1.6' }, rays);
    el('circle', { r: 0.88, fill: TH.sunColor ? TH.paper : '#ffda58' }, rays);
  }
  const dots = planets.map(p => ({ p, at: P(p.alt, p.az), color: ink(p.o.color) }));
  for (const { at, color } of dots) el('circle', { cx: f2(at[0]), cy: f2(at[1]), r: f2(0.6 * Math.max(w, 0.7)), fill: color, stroke: TH.moonEdge, 'stroke-width': 0.15 }, g);
  return { dots, sunAt };
}
// an ecliptic disc: in its ring (the paper's colour), its sky, and each planet named beside its dot towards the middle
// (to the right of a dot on the left half, to the left of one on the right), nudged up or down off the others and kept
// inside the rim; the compass points in the ring, the month above its top left, and a dotted leader in from beyond the
// dates on its night's row (centred on it, or as near as placeEclipticDiscs could, the leader meeting the ring off-centre)
function eclipticDisc(g, o) {
  const { m, at, cy, hour } = o, RW = 2.1, R = DISC_OUT - RW;
  const side = hour === 12 ? -1 : 1, cx = 210 + side * (200 - DISC_OUT);
  const x0 = side < 0 ? PLOT.x - dateWidth - phaseWidth : PLOT.x + PLOT.w + dateWidth;
  const rim = cx - side * (Math.sqrt(DISC_OUT ** 2 - (at - cy) ** 2) + 0.5);
  el('path', { d: `M${f2(x0)} ${f2(at)}H${f2(rim)}`, fill: 'none', stroke: SOFT, 'stroke-width': 0.32, 'stroke-linecap': 'round', 'stroke-dasharray': '0.01 0.9' }, g);
  el('circle', { cx: f2(cx), cy: f2(cy), r: f2(DISC_OUT), fill: TH.paper, stroke: TH.frame, 'stroke-width': 0.2 }, g);
  const { dots, sunAt } = eclipticSky(g, cx, cy, R, o);
  const boxes = dots.map(({ at }) => ({ x: at[0] - 0.7, y: at[1] - 0.7, w: 1.4, h: 1.4 }));
  if (sunAt) boxes.push({ x: sunAt[0] - 1.65, y: sunAt[1] - 1.65, w: 3.3, h: 3.3 });
  const inside = b => [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].every(([x, y]) => Math.hypot(x - cx, y - cy) < R - 0.25);
  const hits = b => boxes.some(o => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h);
  for (const { p, at, color } of [...dots].sort((a, b) => ECL_PLANETS.indexOf(a.p.o.id) - ECL_PLANETS.indexOf(b.p.o.id))) {
    // beside its dot towards the middle, nudged up or down a little; then on its other side; then further up or down
    const name = nameOf(p.o), w = measure(name, 'name', ECL_NAME, 1), h = 2.2, toward = at[0] < cx;
    const near = [0, ...Array.from({ length: 20 }, (_, i) => (i % 2 ? -1 : 1) * 0.3 * Math.ceil((i + 1) / 2))];
    const far = Array.from({ length: 2 * Math.ceil(R / 0.3) }, (_, i) => (i % 2 ? -1 : 1) * 0.3 * (11 + Math.floor(i / 2))).filter(dy => Math.abs(dy) < R);
    let spot = null;
    for (const [right, dys] of [[toward, near], [!toward, near], [toward, far], [!toward, far]]) {
      const x = right ? at[0] + 1 : at[0] - 1 - w;
      spot = dys.map(dy => ({ right, x, y: at[1] + dy, b: { x, y: at[1] + dy - h / 2, w, h } })).find(c => inside(c.b) && !hits(c.b));
      if (spot) break;
    }
    if (spot) boxes.push(spot.b);
    else { ECL_MISSES.push(`${MON[m]} ${p.o.id}`); spot = { right: toward, x: toward ? at[0] + 1 : at[0] - 1 - w, y: at[1] }; } // (nowhere clear: beside its dot all the same)
    text(g, 'name', ECL_NAME, 1, { x: f2(spot.right ? spot.x : spot.x + w), y: f2(spot.y), 'text-anchor': spot.right ? 'start' : 'end', 'dominant-baseline': 'central', fill: color, ...halo(hour === 12 ? DAYFILL : TH.darkHalo, 0.45) }, name);
  }
  // the compass points in the ring, and the month
  for (const [t, x, y] of COMPASS_AT) text(g, 'num', 1.8, 1, { x: f2(cx + x * (R + RW / 2)), y: f2(cy + y * (R + RW / 2)), 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: SOFT }, t);
  const size = Math.min(2.6, 2 * DISC_OUT / measure(o.caption, 'display', 1));
  text(g, 'display', size, 1, { x: f2(cx - DISC_OUT), y: f2(cy - DISC_OUT - 0.6), fill: INK }, o.caption);
}
// the discs' heights: each centred on its row, unless that would take it (and its month) past the chart's top or
// bottom, as near a range's ends, or onto its neighbours, as it might then be: so moved just enough, but never so far
// its row misses its ring
function placeEclipticDiscs(discs) {
  const labelHeight = 3.4, slack = DISC_OUT - 1.5;
  const top = PLOT.y + DISC_OUT + labelHeight, bottom = PLOT.y + PLOT.h - DISC_OUT, gap = 2 * DISC_OUT + labelHeight + 0.6;
  for (const o of discs) { o.at = Y(o.d + 0.5); o.cy = clamp(o.at, top, bottom); }
  for (let pass = 0; pass < 4; pass++) {
    for (let i = discs.length - 2; i >= 0; i--) { const o = discs[i]; o.cy = Math.max(Math.min(o.cy, discs[i + 1].cy - gap), o.at - slack, top); }
    for (let i = 1; i < discs.length; i++) { const o = discs[i]; o.cy = Math.min(Math.max(o.cy, discs[i - 1].cy + gap), o.at + slack, bottom); }
  }
}
for (const hour of [0, 12]) placeEclipticDiscs(ECL_DISCS.filter(o => o.hour === hour));
for (const o of ECL_DISCS) eclipticDisc(el('g'), o);

const RANGE = Q.get('from') || Q.get('to') ? `${dateText(1)} ${new Date(START).getUTCFullYear()} – ${dateText(N)} ${rowDate(N).getUTCFullYear()}` : `${YEAR}`;
const fmtLat = `${Math.abs(LAT).toFixed(2)}° ${LAT < 0 ? 'S' : 'N'}, ${Math.abs(LON).toFixed(2)}° ${LON < 0 ? 'W' : 'E'}`;
const summer = SUMMER_ON && DST_SPANS.length ? `; in summer (the ${TH.words.summer} bar) clocks are an hour ahead` : '';

// ---------- key ----------
const key = el('g', { fill: INK });
// Its columns: the sky, then the planets, the Moon, the Milky Way and the Messier objects where anything of theirs is
// drawn, side by side from the left; in each, a row for each thing drawn. Up to four columns have their places; five
// are each as wide as their words, the words smaller if they must be to fit. So the rows are gathered first (with
// their words, for the widths), and drawn once the columns are placed.
const KY = 534, COLS = [18, 112, 212, 312], HEADS = TH.heads || ['The sky', 'The planets', 'The Moon', 'The Milky Way', 'Messier objects'], W = TH.words;
const PLANETS_ON = PLANETS.filter(p => linesOn(p.id.toLowerCase())), planetsHas = k => PLANETS_ON.some(p => shown(`${p.id.toLowerCase()}.${k}`));
const MOON_LINES = linesOn('moon'), GC_ON = linesOn('mw-centre'), UPRIGHT_ON = shown('mw-plane.upright');
const MOONLIT = !!TH.moonlight && MOONLIGHT;
const KEY_ALL = ['sky', 'planets', 'moon', 'mw', 'messier'];
const KEY_COLS = KEY_ALL.filter(c => ({ sky: true, planets: PLANETS_ON.length > 0 || ECL_DISCS.length > 0, moon: MOON_LINES || PHASES || MOONLIT, mw: GC_ON || POINTS.length || UPRIGHT_ON, messier: MESSIER_DRAWN.length > 0 })[c]);
const COLX = {}, KEY_DRAW = [], KEY_WORDS = Object.fromEntries(KEY_ALL.map(c => [c, []]));
let KEY_FS = 2.75; // (the rows' words: smaller with five columns, if they must be)
const colX = c => COLX[c], colEnd = c => COLX[KEY_COLS[KEY_COLS.indexOf(c) + 1]] ?? 412;
const headOf = c => HEADS[KEY_ALL.indexOf(c)];
const head = c => KEY_DRAW.push(() => text(key, 'display', 3.3, 2, { x: colX(c), y: KY }, headOf(c)));
const rowsIn = {}, rowY = c => KY + 6 + (rowsIn[c] || 0) * 5.2;
const row = (c, s, draw) => {
  const y = rowY(c);
  rowsIn[c] = (rowsIn[c] || 0) + 1;
  KEY_WORDS[c].push(s);
  KEY_DRAW.push(() => { const x = colX(c); draw(x, y); text(key, 'label', KEY_FS, 0, { x: x + 13, y: y + 0.05, 'dominant-baseline': 'central' }, s); });
};
const KEYC = TH.key || {};
const swatch = (...fills) => (x, y) => fills.forEach(c => el('rect', { x, y: y - 1.6, width: 10, height: 3.2, fill: c, stroke: KEYC.edge || TH.frame, 'stroke-width': 0.15, 'stroke-opacity': KEYC.edge ? null : 0.6 }, key));
// a twilight level as on the chart: the almagest's wash hatched as it is and as every level outside it is
const clipBox = b => { const id = `box${defs.childElementCount}`; el('rect', { x: f2(b.x), y: f2(b.y), width: f2(b.w), height: f2(b.h) }, el('clipPath', { id }, defs)); return `url(#${id})`; };
const skySwatch = k => (x, y) => {
  const b = { x, y: y - 1.6, w: 10, h: 3.2 };
  swatch(SKY[k])(x, y);
  if (TH.outline) { const [stroke, w, dash] = TH.outline[3 - k]; el('path', { d: `M${x + 3} ${y - 1.6}v3.2`, stroke, 'stroke-width': w * 1.5, 'stroke-dasharray': dash }, key); }
  if (TH.hatch) for (let i = 0; i <= 3 - k; i++) el('path', { d: hatchLines(HATCH[i], HATCH_GAP, b), stroke: TH.hatch, 'stroke-width': 0.1, fill: 'none', 'clip-path': clipBox(b) }, key);
};
const lineIcon = (c, kind, opts = {}) => (x, y) => {
  const r = [[0, 0], [0, 0]], runs = [[[0, 0], [1, 0]]];
  if (kind === 'line') el('path', { d: `M${x} ${y}H${x + 10}`, stroke: c, 'stroke-width': opts.w || 0.5, fill: 'none', 'stroke-dasharray': opts.dash, 'stroke-linecap': 'round' }, key);
  else { let d = ''; for (let i = 0; i < 3; i++) { const cx = x + 1.6 + i * 3.4, h = 0.38 * (kind === 'up' ? -1 : 1); d += `M${cx - 0.7} ${y - h}L${cx} ${y + h}L${cx + 0.7} ${y - h}`; } el('path', { d, stroke: c, 'stroke-width': 0.32, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, key); }
  void r; void runs;
};
// a Milky Way point's lines in one, over its haze, at its weight: its highest line, then two chevrons rising (either
// alone across the swatch, if the other's off)
const pointIcon = (o, high, rise) => (x, y) => {
  const c = o.color, end = high && rise ? x + 4.6 : x + 10;
  el('path', { d: `M${x} ${y}H${x + 10}`, stroke: c, 'stroke-opacity': f2(0.06 + 0.2 * o.haze), 'stroke-width': f2(0.6 + 1.4 * o.haze), fill: 'none' }, key);
  if (high || !rise) el('path', { d: `M${x} ${y}H${end}`, stroke: c, 'stroke-width': o.lw, fill: 'none', 'stroke-linecap': 'round' }, key);
  if (!rise) return;
  let d = '';
  for (const cx of high ? [x + 6.6, x + 9] : [x + 1.6, x + 5, x + 8.4]) d += `M${cx - 0.7} ${y + 0.38}L${cx} ${y - 0.38}L${cx + 0.7} ${y + 0.38}`;
  el('path', { d, stroke: c, 'stroke-width': o.cw, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, key);
};
const onDark = draw => (x, y) => { el('rect', { x: x - 0.6, y: y - 2, width: 11.2, height: 4, rx: 0.6, fill: SKY[0], stroke: TH.paper === SKY[0] ? TH.frame : null, 'stroke-width': 0.15 }, key); draw(x, y); };
const KEYLINE = PLANETS.find(p => p.id === 'Jupiter').color;
head('sky');
if (ATMOS) [['Night', 0], ['Astronomical twilight', 1], ['Nautical twilight', 2], ['Civil twilight', 3]].forEach(([t, k]) => row('sky', t, skySwatch(k)));
else row('sky', 'Night throughout: the sky isn’t shaded by the Sun', skySwatch(0));
// the daylight: shaded by the Sun's height and contoured, either, or plain
if (ATMOS && SUN && (SUN_SHADE || SUN_CONTOURS)) row('sky', SUN_SHADE && SUN_CONTOURS ? TH.sunKey || 'Daylight: glow, then blue, whiter higher; 10° contours' : SUN_SHADE ? 'Daylight: glow, then blue, whiter higher' : 'Daylight: a contour every 10° of the Sun’s height', (x, y) => {
  if (SUN_SHADE) for (let i = 0; i < 40; i++) el('rect', { x: f2(x + i * 0.25), y: y - 1.6, width: 0.3, height: 3.2, fill: `rgb(${sunRGB(i * 2)})` }, key); // 0° to 80°
  else swatch(DAYFILL)(x, y);
  if (SUN_CONTOURS) el('path', { d: [1, 2, 3, 4, 5, 6, 7].map(i => `M${f2(x + i * 1.25)} ${y - 1.6}v3.2`).join(''), stroke: SUN_INK[0], 'stroke-width': 0.16 }, key);
  el('rect', { x, y: y - 1.6, width: 10, height: 3.2, fill: 'none', stroke: KEYC.edge || TH.frame, 'stroke-width': 0.15 }, key);
});
else if (ATMOS) row('sky', 'Daylight', (x, y) => { swatch(DAYFILL)(x, y); if (TH.graph) el('path', { d: graphLines({ x, y: y - 1.6, w: 10, h: 3.2 }, CXW, ROW), stroke: TH.graph, 'stroke-width': 0.07 }, key); });
// the Sun's noon, glowing on the daylight; its rising and setting
if (SUN_NOON) row('sky', 'Glowing line: the Sun highest, its noon by the sundial', (x, y) => {
  if (SUN_SHADE) for (let i = 0; i < 40; i++) el('rect', { x: f2(x + i * 0.25), y: y - 1.6, width: 0.3, height: 3.2, fill: `rgb(${sunRGB(20 + i)})` }, key); else swatch(DAYFILL)(x, y);
  const glow = TH.sunGlow || '255, 176, 70', u = 0.5 / 1.9;
  for (const [w, a] of [[10, 0.3], [5, 0.12]]) el('path', { d: `M${x + 1.6} ${y}H${x + 8.4}`, stroke: `rgba(${glow}, ${a})`, 'stroke-width': f2(w * u), 'stroke-linecap': 'round' }, key);
  el('path', { d: `M${x + 1.6} ${y}H${x + 8.4}`, stroke: TH.sunCore || '#fff', 'stroke-width': f2(2.6 * u), 'stroke-linecap': 'round' }, key);
  el('rect', { x, y: y - 1.6, width: 10, height: 3.2, fill: 'none', stroke: KEYC.edge || TH.frame, 'stroke-width': 0.15 }, key);
});
if (SUNL.lines.rise.length || SUNL.lines.set.length) row('sky', `${W.sun || 'Gold'} chevrons: sunrise and sunset`, onDark(lineIcon(SUNL.color, 'up')));
// where a line's things are when they're highest: due south (north of the equator), unless one's declination is beyond
// the latitude, nearer the pole than overhead, when it's north of overhead; how many of decs are
const beyond = decs => decs.filter(d => (LAT >= 0 ? d > LAT : d < LAT)).length;
// the planets' declinations through the chart's dates, every 5 days, for those whose highest lines are drawn
const PLANET_DECS = PLANETS_ON.filter(p => shown(`${p.id.toLowerCase()}.high`)).flatMap(p => Array.from({ length: Math.ceil(N / 5) + 1 }, (_, i) => Planets.at(p.id, JD0 + Math.min(5 * i, N)).dec));
// the ecliptic discs' words in the key, by the planets: when, which way and how they're drawn
const summerOffset = Math.max(0, ...ECL_DISCS.map(o => zoneOffset(Math.round((o.jd - 2440587.5) * DAY)) - STD));
const discTimes = off => `${clock(12 + off)} left, ${clock(off)} right`;
const ECL_KEY = [`${seasonal ? 'Seasonal discs' : 'On the 15th'}: ${discTimes(0)}${summerOffset ? ` (summer +${summerOffset} h)` : ''}`, `Facing ${FACE}, overhead at centre, horizon at rim, ${E_SIDE}`, SHOW_PLANE ? `${W.sun || 'Gold'} dashes: ecliptic · ${W.gc} band: galactic plane` : `${W.sun || 'Gold'} dashes: the planets’ path; nearer the middle, higher in the sky`];
if (KEY_COLS.includes('planets')) {
  head('planets');
  const far = beyond(PLANET_DECS);
  if (planetsHas('high')) row('planets', `Solid line: highest in the sky (${far === PLANET_DECS.length ? `due ${AWAY}` : far ? `due ${FACE}, or ${AWAY} of overhead` : `due ${FACE}`})`, onDark(lineIcon(KEYLINE, 'line')));
  if (planetsHas('rise')) row('planets', `Up chevrons: rises${LABELS ? ' (named “Rise”)' : ''}`, onDark(lineIcon(KEYLINE, 'up')));
  if (planetsHas('rise')) row('planets', `Down chevrons: sets${LABELS ? ' (named “Set”)' : ''}`, onDark(lineIcon(KEYLINE, 'down')));
  KEY_DRAW.push(() => { // (the planets' names in chips, wrapped to the column once it's placed)
  const right = colEnd('planets') - 4;
  let x = colX('planets'), y = rowY('planets');
  for (const p of PLANETS_ON) {
    const w = measure(nameOf(p), 'name', 2.3) + 1.6;
    if (x + w > right) { x = colX('planets'); y += 4.4; }
    el('rect', { x, y: y - 1.6, width: f2(w), height: 3.2, rx: 0.6, fill: KEYC.chip || SKY[0], stroke: TH.paper === SKY[0] ? TH.frame : null, 'stroke-width': 0.15 }, key);
    text(key, 'name', 2.3, 1, { x: x + 0.8, y, 'dominant-baseline': 'central', fill: p.color }, nameOf(p));
    if (TH.dash?.[p.id]) el('path', { d: `M${f2(x + 0.8)} ${f2(y + 1.15)}h${f2(w - 1.6)}`, stroke: p.color, 'stroke-width': 0.25, 'stroke-dasharray': TH.dash[p.id] }, key);
    x += w + 1.2;
  }
  // right round the day: their deeper shades, as their lines and names are in the daylight
  if (ALLDAY && ATMOS) {
    x = colX('planets'); y += 5.2;
    text(key, 'label', 2.75, 0, { x, y: y + 0.05, 'dominant-baseline': 'central' }, 'In daylight:');
    x += measure('In daylight:', 'label', 2.75) + 1.6;
    for (const p of PLANETS_ON) {
      const w = measure(nameOf(p), 'name', 2.3) + 1.6;
      if (x + w > right) { x = colX('planets'); y += 4.4; }
      text(key, 'name', 2.3, 1, { x: x + 0.8, y, 'dominant-baseline': 'central', fill: deepen(p.color) }, nameOf(p));
      x += w + 1.2;
    }
  }
  // the ecliptic discs: one in small (the one with the most planets up, then the ecliptic highest) beside their words,
  // three lines a little closer than the rows, below the names (as they must fit above the footer right round the day,
  // with the names in daylight too)
  if (ECL_DISCS.length) {
    const y0 = PLANETS_ON.length ? y + 4.9 : y, top = o => o.planets.length * 100 + Math.max(...o.ecliptic.map(([a]) => a));
    const icon = ECL_DISCS.reduce((a, b) => (top(b) > top(a) ? b : a));
    el('circle', { cx: colX('planets') + 5, cy: f2(y0 + 3.3), r: 3.7, fill: 'none', stroke: TH.frame, 'stroke-width': 0.15 }, key);
    eclipticSky(key, colX('planets') + 5, y0 + 3.3, 3.35, icon, 0.3);
    ECL_KEY.forEach((t, i) => text(key, 'label', KEY_FS, 0, { x: colX('planets') + 13, y: f2(y0 + i * 3.3 + 0.05), 'dominant-baseline': 'central' }, t));
  }
  });
  KEY_WORDS.planets.push(...(ECL_DISCS.length ? ECL_KEY : []));
}
if (KEY_COLS.includes('moon')) {
head('moon');
if (shown('moon.high')) row('moon', `${W.moon} line: highest in the sky`, onDark(lineIcon(TH.moon, 'line', { w: 0.4 })));
if (shown('moon.rise')) row('moon', `${W.moon} chevrons: moonrise and moonset`, onDark((x, y) => {
  let d = '';
  for (const [cx, s] of [[x + 2.5, -1], [x + 7.5, 1]]) d += `M${cx - 0.8} ${y - 0.45 * s}L${cx} ${y + 0.45 * s}L${cx + 0.8} ${y - 0.45 * s}`;
  el('path', { d, stroke: TH.moon, 'stroke-width': 0.3, fill: 'none' }, key);
}));
if (MOON_LINES && ATMOS) row('moon', `${W.day}: the same lines through the daylight`, (x, y) => lineIcon(ALLDAY ? MOON_DAY : KEYC.moonDay || TH.moonDay, 'line', { w: 0.4 })(x, y));
if (PHASES) row('moon', 'New, first quarter, full and last quarter, at the moment', (x, y) => [0, 1, 2, 3].forEach(q => phaseMark(key, x + 1.2 + q * 2.55, y, 0.95, q)));
if (PHASES && !ALLDAY) row('moon', `(at the chart’s edge${LABELS ? ', with its time,' : ''} if it falls in the day)`, () => {});
if (PHASES) row('moon', 'Small Moons on the left mark the same rows', () => {});
if (MOONLIT) row('moon', 'Moonlight: brighter as the Moon is fuller and higher', swatch(TH.moonSwatch));
}
if (KEY_COLS.includes('mw')) {
head('mw');
// its lines over a haze as thick as the Milky Way is there (and named apart from the planets); then each point on a
// row, by its shade, its icon with what of its lines are on
const upTo = o => (o.highest > 0 ? ` (at most ${Math.round(o.highest)}° up)` : '');
const pointRow = (o, what) => {
  const high = shown(`${o.key}.high`), rise = shown(`${o.key}.rise`);
  const who = o === GC ? 'the centre' : o.what.split(',')[0].replace(/^its /, 'the ');
  row('mw', high ? `${o.word}: ${what}` : `${o.word} chevrons: ${who} rises and sets`, onDark(pointIcon(o, high, rise))); // (its chevrons in the icon)
};
if (GC_ON || POINTS.length) row('mw', `Over a haze, thicker where the Milky Way is${LABELS ? `; ${GALAXY_STYLE === 'italic' ? 'italic' : 'upright'} names` : ''}`, onDark(pointIcon(GC, false, false)));
if (GC_ON) pointRow(GC, `its centre, Sagittarius A*${upTo(GC)}`);
for (const o of POINTS) pointRow(o, o.low ? `${o.what}, highest as the plane lies lowest` : `${o.what}${upTo(o)}`);
if (UPRIGHT_ON) row('mw', `Soft band: upright, overhead${LABELS ? '; named by its horizon bearings' : ''}`, onDark((x, y) => { el('path', { d: `M${x} ${y}H${x + 10}`, stroke: `rgba(${TH.mw}, 0.3)`, 'stroke-width': 2.4 }, key); el('path', { d: `M${x} ${y}H${x + 10}`, stroke: `rgba(${TH.mw}, 0.9)`, 'stroke-width': 0.22 }, key); }));
// the discs, by one of them in small: the one with the centre highest, for the band's arc and its bright heart (an
// upright line straight across the middle reads as a sign); in one row where the column's full (seven fit)
if (SKY_DISCS.length) {
  const roomy = (rowsIn.mw || 0) <= 5, high = ({ f }) => f.up[0] * GC_V[0] + f.up[1] * GC_V[1] + f.up[2] * GC_V[2];
  const keySky = SKY_DISCS.reduce((a, b) => high(b) > high(a) ? b : a);
  row('mw', BETWEEN.length ? 'Smaller discs trace the rotation between named views' : `Disc below, joined to its line: ${roomy ? 'the whole sky, the same all along it' : `its whole sky (facing ${FACE}, ${E_SIDE})`}`, (x, y) => skyDisc(el('g', { transform: `translate(${x + 5} ${y}) scale(0.5)` }, key), 0, 0, keySky.f, false));
  if (roomy) row('mw', `(facing ${FACE}: overhead in the middle, the horizon round it, ${E_SIDE})`, () => {});
}
if ((rowsIn.mw || 0) < 7) row('mw', 'Best seen on moonless nights in full darkness', () => {});
}
if (KEY_COLS.includes('messier')) {
  head('messier');
  // what's drawn: all of the catalogue, whole kinds of it, or some; and how many of those never rise here
  const ink = TH.messier || TH.lit, kinds = Messier.KINDS.map(([k, name]) => [name, Messier.LIST.filter(m => m.kind === k).length, MESSIER.filter(o => o.cat.kind === k).length]);
  const KIND_WORD = { Other: 'the other three' }, list = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]);
  const which = MESSIER.length === Messier.LIST.length ? `All ${MESSIER.length} in Messier’s catalogue`
    : kinds.every(([, all, n]) => !n || n === all) ? `Messier’s ${list(kinds.filter(([, , n]) => n).map(([name]) => KIND_WORD[name] || name.toLowerCase()))}`
      : `${MESSIER.length} of Messier’s ${Messier.LIST.length} objects`;
  const never = MESSIER.length - MESSIER_DRAWN.length;
  const dash = (x, y) => el('path', { d: `M${x} ${y}H${x + 10}`, stroke: ink, 'stroke-width': f2(0.5 * 0.45 / 1.9), opacity: 0.45, 'stroke-dasharray': '1.3 0.9', fill: 'none' }, key);
  // (due south, or with those beyond the latitude, nearer the pole than overhead, its own row to say so)
  const far = beyond(MESSIER_DRAWN.map(o => o.cat.dec)), named = LABELS ? ', named by its number' : '';
  if (!far || far === MESSIER_DRAWN.length) row('messier', `${W.messier || 'White'} line: highest in the sky (due ${far ? AWAY : FACE})${named}`, onDark(lineIcon(ink, 'line', { w: 0.5 })));
  else {
    row('messier', `${W.messier || 'White'} line: highest in the sky${named}`, onDark(lineIcon(ink, 'line', { w: 0.5 })));
    row('messier', `(due ${FACE}; ${AWAY} of overhead for the ${far} nearest the pole)`, () => {});
  }
  row('messier', 'Brighter and heavier the higher it gets here', onDark((x, y) => [[0.1, 0, 2.6], [0.45, 3.7, 6.3], [1, 7.4, 10]].forEach(([k, a, b]) =>
    el('path', { d: `M${f2(x + a)} ${y}H${f2(x + b)}`, stroke: ink, 'stroke-width': f2(0.5 * (0.45 + 1.4 * k) / 1.9), opacity: f2(0.2 + 0.8 * k), 'stroke-linecap': 'round' }, key))));
  if (MESSIER_DRAWN.some(o => o.dash)) row('messier', 'Dashed: never 20° up here', onDark(dash));
  row('messier', `${which}${never ? `; ${never} never rise${never === 1 ? 's' : ''} here` : ''}`, () => {});
  if (!KEY_COLS.includes('mw') && (rowsIn.messier || 0) < 7) row('messier', 'Best seen on moonless nights in full darkness', () => {}); // (the Milky Way's column says so already)
}
// the columns' places: their own up to four; five, each as wide as its words, which shrink if they must to fit
if (KEY_COLS.length <= 4) KEY_COLS.forEach((c, i) => { COLX[c] = COLS[i]; });
else {
  const GAP = 5, words = c => Math.max(0, ...KEY_WORDS[c].map(s => measure(s, 'label', 2.75, 0))), w = KEY_COLS.map(words);
  const k = Math.min(1, (412 - 18 - GAP * (KEY_COLS.length - 1) - 13 * KEY_COLS.length) / w.reduce((a, b) => a + b, 0));
  KEY_FS = f2(2.75 * k);
  let x = 18;
  KEY_COLS.forEach((c, i) => { COLX[c] = x; x += Math.max(13 + w[i] * k, measure(headOf(c), 'display', 3.3, 2)) + GAP; });
}
for (const draw of KEY_DRAW) draw();
// the reading note; then the rights and the credits, the same in every style and edition, and the edition's interactive
// address: on one line, or where a style's letters are too wide for that, the rights still first and the credits that
// don't fit carried onto a second; then the style's own note. Four lines sit a little closer, clear of the sheet's edge.
const RIGHTS = '© cosmic-obs · CC BY-NC-SA 4.0';
const CREDITS = ['Planet positions after JPL’s Approximate Positions of the Planets (E. M. Standish, NASA/JPL);', 'Sun and Moon after Meeus, Astronomical Algorithms.', 'Not endorsed by NASA or JPL.', `Interactive version: cosmic-obs.github.io/calendar/${EDITION}`];
const fits = s => measure(s, 'label', 2.75, 0) <= 420 - 2 * 18; // (the sheet's width less its margins)
let credited = CREDITS.length;
while (credited && !fits(`${RIGHTS} · ${CREDITS.slice(0, credited).join(' ')}`)) credited--;
const FOOT = [
  `${PLACE.name}, ${fmtLat} · ${RANGE} · ${MIDNIGHT ? 'each row runs midnight to midnight: one day, its date down both sides' : ONE_DATE ? 'each row runs 3 am to 10 pm: one day, its date down both sides' : ALLDAY ? 'each row runs noon to noon: its first date on the left, the next on the right' : 'each row is one night: its evening’s date on the left, its morning’s on the right'} · read across a row: where a line crosses it is the time · times are ${STD_NAME}${summer}`,
  [RIGHTS, ...(credited ? [CREDITS.slice(0, credited).join(' ')] : [])].join(' · '),
  ...(credited < CREDITS.length ? [CREDITS.slice(credited).join(' ')] : []),
  ...(TH.footnote ? [TH.footnote] : []),
];
FOOT.forEach((s, i) => text(svg, 'label', 2.75, 0, { x: 18, y: f2(578 + i * (FOOT.length > 3 ? 4.2 : 5)), fill: SOFT }, s));

// ---------- the styles' finishing ----------
// a canvas drawn by fn(g, rnd, w, h), as an image's address
function canvasURL(w, h, fn, seed) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), rng(seed), w, h);
  return c.toDataURL();
}
const blob = (g, x, y, r, rgba) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba); gr.addColorStop(1, rgba.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const sheet = attrs => el('rect', { x: 0, y: 0, width: 420, height: 594, ...attrs });
// the almagest: a double rule round the sheet and round the chart, then the whole sheet browned: mottled, foxed,
// darker towards the edges, with the paper's fibres
function agedPaper() {
  el('rect', { x: PLOT.x - 1.5, y: PLOT.y - 1.5, width: PLOT.w + 3, height: PLOT.h + 3, fill: 'none', stroke: TH.frame, 'stroke-width': 0.45 });
  el('rect', { x: 7, y: 7, width: 406, height: 580, fill: 'none', stroke: INK, 'stroke-width': 0.55, opacity: 0.85 });
  el('rect', { x: 8.4, y: 8.4, width: 403.2, height: 577.2, fill: 'none', stroke: INK, 'stroke-width': 0.18, opacity: 0.85 });
  el('image', { x: 0, y: 0, width: 420, height: 594, preserveAspectRatio: 'none', href: canvasURL(840, 1188, (g, rnd, w, h) => {
    for (let i = 0; i < 240; i++) blob(g, rnd() * w, rnd() * h, 30 + rnd() * 170, `rgba(118, 76, 30, ${0.02 + rnd() * 0.05})`);
    for (let i = 0; i < 50; i++) blob(g, rnd() * w, rnd() * h, 20 + rnd() * 80, `rgba(255, 248, 226, ${0.04 + rnd() * 0.06})`);
    for (let i = 0; i < 80; i++) blob(g, rnd() * w, rnd() * h, 1.5 + rnd() * 6, `rgba(135, 72, 24, ${0.1 + rnd() * 0.22})`);
    for (const [x0, y0, x1, y1] of [[0, 0, 0, 110], [0, h, 0, h - 110], [0, 0, 110, 0], [w, 0, w - 110, 0]]) {
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(100, 62, 22, 0.5)'); gr.addColorStop(0.3, 'rgba(100, 62, 22, 0.16)'); gr.addColorStop(1, 'rgba(100, 62, 22, 0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  }, 7) });
  tiles(canvasURL(240, 240, (g, rnd, w, h) => {
    for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < 0.55 ? `rgba(90, 58, 26, ${0.06 + rnd() * 0.14})` : `rgba(255, 250, 236, ${0.06 + rnd() * 0.16})`; g.fillRect(rnd() * w, rnd() * h, 1, 1); }
    g.lineWidth = 0.7;
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * Math.PI, L = 4 + rnd() * 16; g.strokeStyle = `rgba(110, 78, 42, ${0.05 + rnd() * 0.08})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * L / 2, y + Math.sin(a + 0.4) * L / 2, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  }, 3), 24);
}
// the mission: registration marks in the corners of the sheet
function registration() {
  for (const [x, y] of [[10, 10], [410, 10], [10, 584], [410, 584]]) {
    el('circle', { cx: x, cy: y, r: 2.2, fill: 'none', stroke: INK, 'stroke-width': 0.2 });
    el('path', { d: `M${x - 3.6} ${y}H${x + 3.6}M${x} ${y - 3.6}V${y + 3.6}`, stroke: INK, 'stroke-width': 0.2 });
  }
}
if (TH.finish) TH.finish();

window.__ready = { style: STYLE, edition: EDITION, eclMisses: ECL_MISSES, ecliptic: ECL_DISCS.map(o => ({ month: MON[o.m], caption: o.caption, sun: o.sun, row: o.d, hour: o.hour, jd: o.jd, planets: o.planets.map(p => `${p.o.id} ${p.alt.toFixed(1)} ${p.az.toFixed(1)}`) })), discRow: DISC_ROW, intermediate: BETWEEN.map(o => o.lst), galacticPlane: SHOW_PLANE, seasons: SEASONS.map(s => `${s.name} ${s.at}`), names: names.length, gcHighest: GC.highest, tiltMin: TILT_MIN, upright: UPRIGHT.map(u => u.text), discs: SKY_DISCS.map(({ x, y }) => [Math.round(x), Math.round(y)]) };
})().catch(e => { window.__ready = { error: String(e.stack || e) }; });
