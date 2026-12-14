// The chart every calendar here is made of: the rows of nights and the hours across them, the twilight, the bodies'
// lines, shading and contours (the bodies themselves are in bodies.js), the bar's menus, a body's card, the dome and the
// sky view. The edition (editions.js) says which menus are in the bar and what's drawn to begin with; the chart only
// ever asks a body or a group about itself (see bodies.js), so it never needs to know which it is, but for the Sun,
// whose daylight and twilight the rows are made of.

// ---------- the page ----------
// built here, so each edition's page is only its title and its scripts: the chart, the bar (Chart, the place, Days,
// Hours, the edition's menus, then Labels, Dome, Sky and the Key), the menu, the zoom buttons, the readout, and the
// Key's, the location's, the dome's and a body's windows
const STORE = EDITION.store; // what this edition remembers is kept under its name
const BASE = new URL('.', document.currentScript.src).href; // where the shared files are, as the sky view
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const either = (list, word = 'or') => (list.length > 1 ? `${list.slice(0, -1).join(', ')} ${word} ${list[list.length - 1]}` : list[0] || '');
// the Key: what each colour, line and mark means, for the menus the edition has (an item's third part names the menu
// it's for)
const KEY = [
  ['style="background: var(--sky-0)"', 'Night'],
  ['style="background: var(--sky-1)"', 'Astronomical twilight'],
  ['style="background: var(--sky-2)"', 'Nautical twilight'],
  ['style="background: var(--sky-3)"', 'Civil twilight'],
  ['style="background: var(--sky-4)"', 'Daylight'],
  ['class="sun"', "With the whole day (Hours): the daylight shaded by the Sun's height, a sunset glow just above the horizon, then blue, whiter as it climbs, with a contour every 10°, as on a map (Sun menu). Atmosphere, in the Chart menu, turns all this colouring off, leaving night throughout under every layer", 'sun'],
  ['class="l1"', 'Solid line: when the planet is highest in the sky', 'planets'],
  ['class="up"', "Up chevrons: when it rises, where its height crosses the horizon (Rise/set, in each menu's Height). Labels, in the bar, names each line", 'planets'],
  ['class="down"', 'Down chevrons: when it sets. A body in focus keeps all three of its lines', 'planets'],
  ['class="sunl"', () => `Glowing white line, with the whole day: when the Sun is highest in the sky, its noon by the sundial${has('planets')
    ? ". Mercury's and Venus's lines cross over it while they're nearer than the Sun (passing in front where they cross), the other planets' and the Milky Way's under it, and the Moon's always over"
    : has('mw') ? `. The Milky Way's lines go under it${has('moon') ? ", the Moon's over it" : ''}` : has('moon') ? ". The Moon's lines go over it" : ''}`, 'sun'],
  ['class="vis"', () => `In focus (the reticle in each menu's Height: ${either([has('planets') && 'a planet', has('moon') && 'the Moon', has('mw') && 'the galactic centre'].filter(Boolean))}): shaded while it's up, solid where it's at least 10° up with the sky dark enough to see it`],
  ['class="vis10"', 'In focus: 10° up, the line for viewing; fainter dashed lines at 20° and 30°'],
  ['class="moon"', 'Moonlight (Moon menu): stronger as the Moon is fuller and higher', 'moon'],
  ['class="shade"', () => `Height shading and contours (the Height in each menu: a line, shading and contours for ${either(['the Sun', has('moon') && 'the Moon', has('planets') && 'each planet', has('mw') && "the Milky Way's centre"].filter(Boolean), 'and')}): how high it is, as a wash of its colour, deeper the higher it is (none below the horizon, the most overhead), and a contour every 10°, as for the Sun. Drawn where its lines are, in the daylight in its deeper shade; the Sun's wash is gold`],
  ['class="phases"', 'The Moon\'s phases (Moon menu): a small Moon at the moment of each new Moon, first quarter, full Moon and last quarter, lit on the side it is from here. The pointer over one names it, with the time. Moonlight goes right round the day with the whole day in Hours', 'moon'],
  ['class="ml"', 'Silver line (Moon menu): when the Moon is highest in the sky. Its lines carry on faintly through the daylight', 'moon'],
  ['class="mup"', 'Silver chevrons: moonrise (pointing up) and moonset (pointing down). The Moon comes round about 50 minutes later each night, so its lines slant across the chart, a new set each month', 'moon'],
  ['class="gc"', "Violet line (Milky Way menu): when the centre of the Milky Way (Sagittarius A*) is highest in the sky; violet chevrons: when it rises and sets. All the Milky Way is violet, named in italics, each line over a haze as thick as the Milky Way is there: the centre's boldest and haziest, the bright heart of it. With Sky discs on (Milky Way menu), the pointer over any of its lines, or a tap on one, shows beside it a small disc of the whole sky as the dome draws it, with the Milky Way alone: it lies the same way all along a line, on any night. The picked night has one where it crosses each line, and the poster a row of them under the chart, each dotted up to its line", 'mw'],
  ['class="anti"', "Pale violet (Milky Way menu), fainter, over less haze, looking out through the thin rim of the disc: the anticentre, the point straight opposite the centre, in Taurus, with the same Height options. It's highest when the centre is lowest, and up while the centre is down", 'mw'],
  ['class="poles"', "Blue-violet, thin, with hardly any haze (Milky Way menu), looking straight out of the disc: its north and south poles, the axis of its disc, with the same Height options as the rest. With one overhead the plane lies round the horizon; with one on the horizon, the plane stands upright. So the highest line of the pole on your side of the sky (the north pole's, north of the equator) is when the plane lies lowest", 'mw'],
  ['class="mwup"', "Soft violet band: the plane of the Milky Way stands upright, through the point overhead. It's named with the compass bearings where the band meets the horizon", 'mw'],
  ['class="mes1"', 'White line (Messier menu): when a Messier object is highest in the sky, named by its number; bright and heavy when it gets high here', 'messier'],
  ['class="mes2"', 'Faint, thin white line: it stays low', 'messier'],
  ['class="mes3"', 'Dashed: never more than 20° up here. Tap a line to focus on it: its card, its rising and setting, and in cyan where it can be seen and its height every 10°', 'messier'],
  ['class="pick"', 'Cyan line (Chart menu): the picked night, tonight to begin with, named with its sunset, darkness and sunrise. Tap a date for another'],
  ['class="nowk"', "Now (Chart menu): pulsing on tonight's row at the current time. Through the day, when that's off the chart, it waits hollow at the start of tonight's row"],
  ['class="season"', 'Dashed line (Chart menu): the night of a solstice or an equinox, a diamond at its moment, named with its date and time'],
  ['class="dst"', 'Summer time (Chart menu): the bar beside the dates, while clocks run ahead of standard time; the times up the hour lines turn lilac and show the clock, an hour ahead of the ruler, and each clock change is named. Labels, in the bar, turns the times and names off with the rest'],
];
const menuButton = (id, name, title, n = '') => `<button type="button" class="pill menubtn" data-menu="${id}" aria-haspopup="menu" aria-expanded="false" aria-controls="menu" title="${esc(title)}">${name}${n}</button>`;
document.body.insertAdjacentHTML('afterbegin', `<canvas id="chart" aria-label="${esc(EDITION.aria)}"></canvas>
<div class="nowmark" id="nowmark" hidden aria-hidden="true"></div>

<nav class="toolbar" id="toolbar" aria-label="Chart options">
  ${menuButton('chart', 'Chart', 'The chart itself: the atmosphere, the grid, the solstices and equinoxes, summer time, the picked night and now')}
  <button type="button" class="pill" id="placebtn" aria-expanded="false" aria-controls="place" title="The place the chart is worked out for: pick another">Dublin</button>
  ${menuButton('days', 'Days', 'The nights the chart runs through, as down its left: a year, from a solstice or an equinox to the same one a year on, or six months either side of now', '<span class="n" id="daysn"></span>')}
  ${menuButton('hours', 'Hours', "The chart's hours, as along its top: the night, the daytime, or the whole day", '<span class="n" id="hoursn"></span>')}
  ${ACTIVE.map(g => menuButton(g.id, g.name, g.title)).join('\n  ')}
  <span class="sep" aria-hidden="true"></span>
  <button type="button" class="pill toggle" id="labelsbtn" aria-pressed="true" title="Names and times on the chart: every line (the one under the mouse always is), the solstices and equinoxes, the clock changes and clock times of summer time, and the picked night's tag">Labels</button>
  <button type="button" class="pill toggle" id="domebtn" aria-pressed="false" aria-controls="dome" title="A window with the whole sky overhead at the moment under the pointer: what the chart draws${has('mw') ? ', with the Milky Way as its plane' : ''}">Dome</button>
  <button type="button" class="pill" id="skybtn" title="See the picked night as the sky overhead">Sky</button>
  ${EDITION.poster ? '<button type="button" class="pill" id="posterbtn" title="A printable A2 poster of the chart as it is now (its place, nights, hours and what’s on in the menus), in a new tab">Poster</button>' : ''}
  <button type="button" class="pill" id="keybtn" aria-expanded="false" aria-controls="key" title="What the colours, lines and marks mean, and how to use the chart">Key</button>
</nav>
<div class="menu" id="menu" role="menu" hidden></div>
<div class="zoom" id="zoom" hidden>
  <button type="button" class="zbtn" id="zin" aria-label="Zoom in">+</button>
  <button type="button" class="zbtn" id="zout" aria-label="Zoom out">−</button>
  <button type="button" class="zbtn" id="zfit" aria-label="Show the whole year">⤢</button>
</div>
<p class="hover" id="hover" hidden></p>
<div class="skytip" id="skytip" hidden aria-hidden="true"><canvas id="skytip-sky"></canvas><p class="name" id="skytip-name"></p><p id="skytip-words"></p></div>
<section class="panel dialog key" id="key" hidden>
  <div class="panel-top"><h2>${EDITION.title} · <span id="place-name">Dublin</span></h2><span></span><button type="button" class="x" id="key-close" aria-label="Close">×</button></div>
  <p>Each night is one row, earliest at the top: a calendar year (the arrows beside it pick which, 1900 to 2050), or the six months either side of tonight. ${EDITION.blurb}</p>
  <ul>
    ${KEY.filter(([, , g]) => !g || has(g)).map(([icon, text]) => `<li><i ${icon}></i>${typeof text === 'function' ? text() : text}</li>`).join('\n    ')}
  </ul>
  <p>${EDITION.help}</p>
</section>

<section class="panel dialog objs" id="objs" hidden>
  <div class="panel-top"><h2>Messier objects</h2><span id="objs-count"></span><button type="button" class="x" id="objs-close" aria-label="Close">×</button></div>
  <div class="objs-bar">
    <input id="objs-q" type="search" placeholder="M31, Orion, globular…" autocomplete="off" aria-label="Search the Messier objects">
    <div class="seg" role="group" aria-label="Order">
      <button type="button" class="pill toggle" data-sort="num" aria-pressed="false" title="By Messier's number">Number</button>
      <button type="button" class="pill toggle" data-sort="type" aria-pressed="false" title="By kind: galaxies, nebulae, globular clusters, open clusters and the rest">Type</button>
      <button type="button" class="pill toggle" data-sort="year" aria-pressed="false" title="Through the year, by when each is highest at midnight">Year</button>
      <button type="button" class="pill toggle" data-sort="night" aria-pressed="false" title="By when each is highest on the picked night">Highest</button>
      <button type="button" class="pill toggle" data-sort="rising" aria-pressed="false" title="By when each rises on the picked night">Rising</button>
    </div>
  </div>
  <div class="objs-acts">
    <button type="button" class="pill" id="objs-all" title="Tick every object listed">All</button>
    <button type="button" class="pill" id="objs-none" title="Untick every object listed">None</button>
    <button type="button" class="pill" id="objs-clear" title="Untick every object, including ones the search is hiding">Clear</button>
    <p class="sub" id="objs-hint"></p>
  </div>
  <div class="objs-list" id="objs-list"></div>
</section>
<section class="panel dialog place" id="place" hidden>
  <div class="panel-top"><h2>Location</h2><span></span><button type="button" class="x" id="place-close" aria-label="Close">×</button></div>
  <p class="now" id="place-now"></p>
  <form id="place-form" role="search">
    <input id="place-q" type="search" placeholder="Town or city" autocomplete="off" aria-label="Town or city">
    <button type="submit" class="pill">Search</button>
  </form>
  <ul id="place-results"></ul>
  <p class="sub msg" id="place-msg"></p>
  <h3 id="recent-h" hidden>Recent</h3>
  <ul id="place-recent"></ul>
  <details id="place-ll">
    <summary>Latitude and longitude</summary>
    <form id="ll-form">
      <div class="ll">
        <label>Latitude<input id="ll-lat" autocomplete="off" spellcheck="false" placeholder="53.35 or 53.35N"></label>
        <label>Longitude<input id="ll-lon" autocomplete="off" spellcheck="false" placeholder="-6.26 or 6.26W"></label>
      </div>
      <label>Name (optional)<input id="ll-name" autocomplete="off" placeholder="Shown on the button"></label>
      <button type="submit" class="pill">Go</button>
      <p class="sub msg" id="ll-msg"></p>
    </form>
  </details>
  <button type="button" class="pill" id="place-here">Use my location</button>
</section>

<section class="panel dialog dome" id="dome" hidden aria-label="The sky overhead">
  <div class="panel-top"><b>Dome</b><span id="dome-when"></span><button type="button" class="x" id="dome-close" aria-label="Close">×</button></div>
  <canvas id="dome-sky" role="img" aria-label="The whole sky at that moment, as on a map: the point overhead in the middle, the horizon at the rim, north at the top and east on the right"></canvas>
  <p id="dome-cap"></p>
</section>

<section class="panel dialog objcard" id="card" hidden>
  <div class="panel-top"><b id="c-id"></b><span id="c-name"></span><button type="button" class="pill mini" id="c-sky" title="See this moment as the sky overhead">Sky</button><button type="button" class="x fold" id="c-fold" aria-controls="c-body"></button><button type="button" class="x" id="c-close" aria-label="Close">×</button></div>
  <p class="obj-facts" id="c-brief"></p>
  <div id="c-body">
    <p class="obj-facts" id="c-facts"></p>
    <p class="obj-facts" id="c-best"></p>
    <div class="obj-row"><dl id="c-dl"></dl><canvas id="c-dial" aria-label="Where it is in the sky"></canvas></div>
    <canvas id="c-curve" aria-label="Its altitude through that night"></canvas>
  </div>
</section>
`);

// ---------- place and astronomy ----------
// the chart's hours, in standard time: 4 pm to 9 am for the nights; or with the daylight (ALLDAY), every line drawn
// through it to show what's overhead rather than what can be seen: 3 am to 10 pm for the days (HOURS 'daytime'), or the
// whole day, noon to noon ('day'), midnight to midnight, or the 24 hours centred on now ('now': worked out with the
// rows, in setRange). The address can ask for any (?hours=night, daytime, day, midnight or now).
const HOUR_RANGES = { night: [16, 33], daytime: [3, 22], day: [12, 36], midnight: [0, 24], now: [0, 24] };
let T0 = 16, T1 = 33, ALLDAY = false, HOURS = 'night';
const setHours = h => {
  HOURS = h in HOUR_RANGES ? h : 'night';
  ALLDAY = HOURS !== 'night';
  [T0, T1] = HOUR_RANGES[HOURS];
};
try { setHours(localStorage.getItem(`${STORE}-hours`)); } catch {}
{ const h = new URLSearchParams(location.search).get('hours'); if (h) setHours(h); }
// the place (longitude east positive) and its time zone: the chart is in its clock time, summer time included. Shared by
// every edition (and the sky view), so it's kept under the first calendar's name.
let PLACE = { name: 'Dublin', lat: 53.35, lon: -6.26, zone: 'Europe/Dublin' };
try {
  const p = JSON.parse(localStorage.getItem('planet-calendar-place') ?? localStorage.getItem('messier-calendar-place')); // (or the old Messier Calendar's)
  if (p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && typeof p.name === 'string' && new Intl.DateTimeFormat('en-US', { timeZone: p.zone })) PLACE = p;
} catch {}
let LAT = 0, LON = 0, sinLat = 0, cosLat = 1, zoneFmt = null, TZROW = [], STD = 0, DST_SPANS = [];
// the rows: N consecutive nights from START (UTC midnight of the first date), as picked in the Days menu: a calendar
// year, from a solstice or an equinox to the same one a year on (the season it starts in names it; YEAR is the year it
// starts), or a year centred on tonight. The address can ask for any (?days=year, summer, winter, spring, autumn or now).
const RANGES = ['year', 'summer', 'winter', 'spring', 'autumn', 'today'], SEASONAL = ['spring', 'summer', 'autumn', 'winter'];
const rangeName = r => ({ now: 'today', solstice: 'summer', equinox: 'autumn' })[r] || (RANGES.includes(r) ? r : null); // and the older names
let range = 'year', YEAR = 0, START = 0, N = 365, JD0 = 0, todayRow = 1, MONTHS = [], MONTH_ROWS = new Set(), SEASONS = [];
try { range = rangeName(localStorage.getItem(`${STORE}-range`)) || range; } catch {}
range = rangeName(new URLSearchParams(location.search).get('days')) || range;
// the night in progress or about to start: before 6 am it is still last night
const tonight = (() => { const n = new Date(); if (n.getHours() < 6) n.setDate(n.getDate() - 1); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); })();
// the year shown on Jan–Dec: this one when the page opens; the planets' orbits hold from 1800 to 2050
const YEAR_MIN = 1900, YEAR_MAX = 2050;
YEAR = new Date(tonight).getUTCFullYear();
function setPlace(p) {
  PLACE = p; LAT = p.lat; LON = p.lon;
  sinLat = Math.sin(LAT * D2R); cosLat = Math.cos(LAT * D2R);
  zoneFmt = new Intl.DateTimeFormat('en-US', { timeZone: p.zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
}
setPlace(PLACE);
// hours the place's clocks are ahead of UT at a moment (ms)
function zoneOffset(ms) {
  const v = Object.fromEntries(zoneFmt.formatToParts(ms).map(x => [x.type, x.value]));
  return (Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute) - Math.floor(ms / 6e4) * 6e4) / 3.6e6;
}
// the chart runs on standard time (STD, the zone's smallest offset over the range) so every line stays smooth;
// summer time is added back wherever a time is written out, using the offset in force at each night's local noon
const dstOf = day => (TZROW[clamp(Math.floor(day), 0, N + 2)] ?? STD) - STD;
const clock = (day, hour) => hm(hour + dstOf(day));
// the date and time on the clocks at an hour of a row: a row's hours can run on past midnight into the next date, or
// (with now in the middle) start the evening before. next: how many dates on from the row's (-1, 0 or 1)
function clockAt(day, hour) {
  const tc = Math.round((hour + dstOf(day)) * 60) / 60, next = Math.floor(tc / 24);
  return { date: dayLabel(day + next), time: hm(tc), next };
}
const fmtOff = h => { const m = Math.abs(Math.round(h * 60)); return `${h < 0 ? '−' : '+'}${m % 60 ? `${m} min` : `${m / 60} h`}`; };
const stdLabel = () => { const m = Math.abs(Math.round(STD * 60)); return `UTC${STD < 0 ? '−' : '+'}${Math.floor(m / 60)}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''}`; };
const jdAt = (day, hour) => JD0 + (day - 1) + (hour - STD) / 24;
const lstAt = jd => mod(18.697374558 + 24.06570982441908 * (jd - 2451545) + LON / 15, 24);
function sunAlt(day, hour) {
  const jd = jdAt(day, hour), n = jd - 2451545;
  const lam = sunLon(n), eps = (23.439 - 4e-7 * n) * D2R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * R2D / 15;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const H = (lstAt(jd) - ra) * 15 * D2R;
  return Math.asin(sinLat * Math.sin(dec) + cosLat * Math.cos(dec) * Math.cos(H)) * R2D;
}
// when something at right ascension ra is due south, in the 24 hours from the start of the chart's row
const transitHour = (ra, day) => T0 + mod(ra - lstAt(jdAt(day, T0)), 24) / SID;
const skyIndex = a => (a < -18 ? 0 : a < -12 ? 1 : a < -6 ? 2 : a < -0.833 ? 3 : 4);
const SKY = ['#0b1426', '#1e2a40', '#3b4760', '#77819a', '#ffffff'];
const SKY_PHRASE = ['full darkness', 'astronomical twilight', 'nautical twilight', 'civil twilight', 'daylight'];
const rowDate = d => new Date(START + (Math.round(d) - 1) * DAY);
const dayLabel = d => { const t = rowDate(d); return `${MON[t.getUTCMonth()]} ${t.getUTCDate()}`; };
// which of the year's solstices and equinoxes (k, as for seasonJDE) a season's range starts at: in the south, the
// summer solstice is December's
const seasonStart = mode => (SEASONAL.indexOf(mode) + (LAT < 0 ? 2 : 0)) % 4;
// the row (UTC midnight of its date, as START is) a moment (Julian day, UT) is drawn on, in the place's standard time:
// the one whose hours hold it, or in the day between the nights' ends, the nearer night (as the seasons' lines are)
function rowOfMoment(jd) {
  const ms = (jd - 2440587.5) * DAY, y = new Date(ms).getUTCFullYear();
  const std = Math.min(zoneOffset(Date.UTC(y, 0, 1)), zoneOffset(Date.UTC(y, 6, 1)));
  const u = ms / 3.6e6 + std, d = Math.floor((u - T0) / 24), t = u - d * 24;
  return (t > T1 && t - T1 > T0 + 24 - t ? d + 1 : d) * DAY;
}
const seasonRow = (mode, year) => rowOfMoment(seasonJDE(year, seasonStart(mode)) - DT);
const yearMax = mode => YEAR_MAX - (mode === 'year' ? 0 : 1);
// the YEAR of the range of a kind that holds a night (ms): its calendar year, or the year its run from season to
// season starts
function periodYear(mode, ms) {
  let y = new Date(ms).getUTCFullYear();
  if (SEASONAL.includes(mode) && seasonRow(mode, y) > ms) y--;
  return clamp(y, YEAR_MIN, yearMax(mode));
}

// twilight boundaries for every night: [evening, morning] in hours, or null when the sky never gets that dark
const LEVELS = [-0.833, -6, -12, -18];
let CROSS = [];
function computeTwilight() {
  CROSS = LEVELS.map(() => new Array(N + 2).fill(null));
  for (let d = 0; d <= N + 1; d++) { // the night before the first row and after the last too, for midnight to midnight
    let tmin = 24, amin = 99;
    for (let h = 18; h <= 30; h += 0.25) { const a = sunAlt(d, h); if (a < amin) { amin = a; tmin = h; } }
    LEVELS.forEach((L, k) => {
      if (amin >= L) return;
      const f = h => sunAlt(d, h) - L;
      CROSS[k][d] = [f(12) < 0 ? 12 : bisect(f, 12, tmin), f(36) < 0 ? 36 : bisect(f, tmin, 36)];
    });
  }
}

// ---------- right round the day: the Sun's height through the daylight ----------
// shaded smoothly by how high the Sun is, roughly as the sky looks: a soft sunset glow at the horizon, through rose and
// mauve into blue a few degrees up, then whiter as it climbs; and every 10°
// a contour as on a map (the 30° and 60° ones firmer), named here and there along its length
const SUN_STOPS = [[0, [242, 178, 144]], [2, [232, 178, 162]], [4, [208, 180, 198]], [6.5, [178, 190, 222]], [10, [162, 197, 229]], [20, [186, 212, 236]], [35, [210, 227, 243]], [50, [234, 242, 250]], [65, [255, 255, 255]]];
function sunRGB(alt) {
  const i = SUN_STOPS.findIndex(([a]) => a >= alt);
  if (i <= 0) return SUN_STOPS[i < 0 ? SUN_STOPS.length - 1 : 0][1];
  const [a0, c0] = SUN_STOPS[i - 1], [a1, c1] = SUN_STOPS[i], f = (alt - a0) / (a1 - a0);
  return c0.map((v, k) => Math.round(v + (c1[k] - v) * f));
}
const SUN_INK = 'rgba(84, 102, 124, 0.45)', SUN_INK_FIRM = 'rgba(72, 90, 112, 0.75)', SUN_LABEL = '#4a5d73', SUN_S = 12;
let SUN_GRID = null;
function computeSun() {
  const cols = (T1 - T0) * SUN_S + 1, A = new Float32Array((N + 2) * cols), at = (d, i) => A[d * cols + i];
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) A[d * cols + i] = sunAlt(d, T0 + i / SUN_S);
  // the shading: a pixel every five minutes of every row, the night left clear (the twilight is painted over it)
  const img = document.createElement('canvas');
  img.width = cols; img.height = N;
  const g = img.getContext('2d'), px = g.createImageData(cols, N);
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) {
    const a = at(d, i), k = ((d - 1) * cols + i) * 4;
    if (a < -4) continue; // a little way under the twilight, so its soft edge never shows
    px.data.set(sunRGB(a), k);
    px.data[k + 3] = 255;
  }
  g.putImageData(px, 0, 0);
  SUN_GRID = { A, cols, img, contours: contoursOf(A, cols) };
}
const drawSunShade = () => ctx.drawImage(SUN_GRID.img, X(T0 - 0.5 / SUN_S), Y(1), SUN_GRID.cols / SUN_S * kx(), N * ky());
// the contours of a grid of heights (A[d * cols + i]: row d at hour T0 + i / SUN_S), every 10°, by marching squares over
// the rows' middles and five-minute steps, the pieces joined end to end into lines (thousands of separate little
// strokes are slow to draw, above all in Safari): for each level, its lines as [hour, row, hour, row, …] one after
// another in xy, where each starts, and the rows each spans. A line is broken every CHUNK rows (the next piece starting
// where it left off), so only the pieces near the rows in view need drawing. For the Sun's, and any object's (heightOf).
const CHUNK = 12;
function contoursOf(A, cols) {
  const at = (d, i) => A[d * cols + i], contours = [], dt = 1 / SUN_S;
  // each point on a grid edge, by the edge it's on (a row's edge between two steps, or a step's edge between two rows),
  // is shared by the two cells either side: the pieces meeting there
  const edgeA = new Int32Array((N + 2) * cols * 2), edgeB = new Int32Array(edgeA.length);
  const hEdge = (d, i) => (d * cols + i) * 2, vEdge = (d, i) => (d * cols + i) * 2 + 1;
  for (let L = 10; L < 90; L += 10) {
    const pts = [], ends = []; // a piece's two points [x, y, x, y] and the edges they're on
    for (let d = 1; d < N; d++) {
      for (let i = 0; i < cols - 1; i++) {
        // the corners above or below the level: top left, top right, bottom right, bottom left
        const a = at(d, i) - L, b = at(d, i + 1) - L, c = at(d + 1, i + 1) - L, e = at(d + 1, i) - L;
        const k = (a > 0) | ((b > 0) << 1) | ((c > 0) << 2) | ((e > 0) << 3);
        if (k === 0 || k === 15) continue;
        const t = T0 + i / SUN_S, y = d + 0.5;
        const P = { T: [t + dt * a / (a - b), y], R: [t + dt, y + b / (b - c)], B: [t + dt * e / (e - c), y + 1], L: [t, y + a / (a - e)] };
        const E = { T: hEdge(d, i), B: hEdge(d + 1, i), L: vEdge(d, i), R: vEdge(d, i + 1) };
        const up = (a + b + c + e) / 4 > 0; // for a saddle: is the middle above?
        const pairs = { 1: ['LT'], 2: ['TR'], 3: ['LR'], 4: ['RB'], 5: up ? ['TR', 'BL'] : ['LT', 'RB'], 6: ['TB'], 7: ['LB'], 8: ['BL'], 9: ['TB'],
          10: up ? ['LT', 'RB'] : ['TR', 'BL'], 11: ['RB'], 12: ['LR'], 13: ['TR'], 14: ['LT'] }[k];
        for (const [p, q] of pairs) { pts.push(...P[p], ...P[q]); ends.push(E[p], E[q]); }
      }
    }
    const n = ends.length / 2;
    edgeA.fill(0); edgeB.fill(0);
    for (let s = 0; s < n; s++) for (const e of [ends[2 * s], ends[2 * s + 1]]) { if (edgeA[e]) edgeB[e] = s + 1; else edgeA[e] = s + 1; }
    const other = (e, s) => { const x = edgeA[e] - 1; return x === s ? edgeB[e] - 1 : x; }; // the next piece on from s, past edge e
    const far = (s, e) => (ends[2 * s] === e ? 1 : 0); // which end of piece s is away from edge e
    const done = new Uint8Array(n), xy = [], starts = [], lo = [], hi = [];
    let r0 = Infinity, r1 = -Infinity;
    const begin = (x, y) => { starts.push(xy.length); xy.push(x, y); r0 = r1 = y; };
    const add = (x, y) => { xy.push(x, y); r0 = Math.min(r0, y); r1 = Math.max(r1, y); };
    const finish = () => { lo.push(r0); hi.push(r1); };
    for (let s0 = 0; s0 < n; s0++) {
      if (done[s0]) continue;
      // back along the line to an end (or right round, for a loop), then forward from there, a point at a time
      let s = s0, e = ends[2 * s0];
      for (;;) { const t = other(e, s); if (t < 0 || t === s0) break; e = ends[2 * t + far(t, e)]; s = t; }
      let j = 1 - far(s, e);
      begin(pts[4 * s + 2 * j], pts[4 * s + 2 * j + 1]);
      let rows = Math.floor(xy[xy.length - 1] / CHUNK);
      while (s >= 0 && !done[s]) {
        done[s] = 1;
        j = far(s, e);
        const x = pts[4 * s + 2 * j], y = pts[4 * s + 2 * j + 1];
        add(x, y);
        if (Math.floor(y / CHUNK) !== rows) { rows = Math.floor(y / CHUNK); finish(); begin(x, y); } // a new piece on from here
        e = ends[2 * s + j];
        s = other(e, s);
      }
      finish();
    }
    starts.push(xy.length);
    contours.push({ L, xy: Float32Array.from(xy), starts: Int32Array.from(starts), lo: Float32Array.from(lo), hi: Float32Array.from(hi) });
  }
  return contours;
}
// a grid's contours, then their names: on rows spaced to suit the zoom (staggered level by level, and grid by grid),
// wherever the row crosses one, turned to run along it, on a halo that breaks the line. s: the ink, the firmer ink of
// the 30° and 60°, the names' colour and the halo at a level. Drawn in the daylight's pass (day true) or the night's
// (false), the pieces wholly in the other are left out.
function drawContours({ A, cols, contours }, dA, dB, s, stagger = 0, day = null) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const c of contours) {
    const { L, xy, starts, lo, hi } = c;
    ctx.strokeStyle = L % 30 ? s.ink : s.firm;
    ctx.lineWidth = L % 30 ? 1 : 1.4;
    ctx.beginPath();
    // which pieces have points at night (1), in the daylight (2) or both (3)
    if (day != null && !c.side) {
      c.side = new Uint8Array(starts.length - 1);
      for (let p = 0; p < c.side.length; p++) for (let i = starts[p]; i < starts[p + 1]; i += 2) c.side[p] |= atNight(Math.floor(xy[i + 1]), xy[i]) ? 1 : 2;
    }
    const skip = day == null ? 0 : day ? 1 : 2;
    // the pieces on the rows in view, leaving out points within a pixel or so of the last (when the rows are thin, the
    // five-minute steps are finer than the screen)
    for (let p = 0; p < starts.length - 1; p++) {
      if (hi[p] < dA - 1 || lo[p] > dB + 2 || c.side?.[p] === skip) continue;
      const i0 = starts[p], i1 = starts[p + 1] - 2;
      let lx = X(xy[i0]), ly = Y(xy[i0 + 1]);
      ctx.moveTo(lx, ly);
      for (let i = i0 + 2; i <= i1; i += 2) {
        const x = X(xy[i]), y = Y(xy[i + 1]);
        if (i < i1 && Math.abs(x - lx) + Math.abs(y - ly) < 1.5) continue;
        ctx.lineTo(x, y);
        lx = x; ly = y;
      }
    }
    ctx.stroke();
  }
  ctx.font = '500 9px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3.5;
  const at = (d, i) => A[d * cols + i], every = clamp(Math.round(150 / ky()), 3, 61);
  for (const { L } of contours) {
    const shift = Math.round(every * ((L / 10 * 3 + stagger) % 8) / 8), done = [];
    for (let d = Math.max(2, dA); d <= Math.min(N - 1, dB); d++) {
      if ((d + shift) % every) continue;
      for (let i = 0; i < cols - 1; i++) {
        const a = at(d, i) - L, b = at(d, i + 1) - L;
        if ((a > 0) === (b > 0)) continue;
        const t = T0 + (i + a / (a - b)) / SUN_S, x = X(t), y = Y(d + 0.5);
        if (x < plot.x + 12 || x > plot.x + plot.w - 12 || y < plot.y + 10 || y > plot.y + plot.h - 10) continue;
        if (done.some(([u, v]) => Math.hypot(u - x, v - y) < 60)) continue; // not twice close together, as across a small loop
        done.push([x, y]);
        // in a pass, not a name wholly in the other's half (some 14 px round it, either way)
        if (day != null) {
          const dt = 14 / kx(), dd = 14 / ky(), side = atNight(d, t - dt);
          if (side === day && side === atNight(d, t + dt) && side === atNight(Math.floor(d - dd), t) && side === atNight(Math.floor(d + 1 + dd), t)) continue;
        }
        // along the contour: across it the height changes by At an hour and Ad a row
        const At = (b - a) * SUN_S, Ad = (at(d + 1, i) - at(d - 1, i)) / 2;
        let ang = Math.atan2(-At * ky(), Ad * kx());
        if (ang > Math.PI / 2) ang -= Math.PI; else if (ang < -Math.PI / 2) ang += Math.PI;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.strokeStyle = s.halo(L); ctx.strokeText(`${L}°`, 0, 0.5);
        ctx.fillStyle = s.label; ctx.fillText(`${L}°`, 0, 0.5);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}
// a body's height at an hour of a row: its own way, or from where it is (o.v for a fixed point, o.vec(jd) for the rest)
const altAt = (o, d, t) => {
  if (o.alt) return o.alt(d, t);
  const jd = jdAt(d, t), [x, y, z] = o.v || o.vec(jd), lst = lstAt(jd) * 15 * D2R;
  return Math.asin(clamp(sinLat * z + cosLat * (Math.cos(lst) * x + Math.sin(lst) * y), -1, 1)) * R2D;
};
// a twilight level's dark stretches on a row, within the chart's hours: the night that starts that evening, and with
// the chart running midnight to midnight, the end of the one before as well (a night is CROSS[k][d], in hours of row d)
function spans(k, d) {
  const out = [];
  for (const s of [-1, 0, 1]) {
    const c = CROSS[k][d + s];
    if (!c) continue;
    const a = Math.max(T0, c[0] + 24 * s), b = Math.min(T1, c[1] + 24 * s);
    if (b > a) out.push([a, b]);
  }
  return out;
}
const inSpan = (k, d, t) => { for (const s of [-1, 0, 1]) { const c = CROSS[k][d + s]; if (c && t >= c[0] + 24 * s && t <= c[1] + 24 * s) return true; } return false; };
// the night that starts on the evening of row d, piece by piece on the chart: [row, from, to]
const nightPieces = d => { const c = CROSS[0][d]; return !c ? [] : [-1, 0, 1].map(s => [d + s, Math.max(T0, c[0] - 24 * s), Math.min(T1, c[1] - 24 * s)]).filter(([, a, b]) => b > a); };
// between sunset and sunrise: the only part of a line that is drawn, unless the chart runs right round the day
const atNight = (d, t) => inSpan(0, d, t);
const drawnAt = (d, t) => ALLDAY || atNight(d, t);
// when a planet climbs (dir 1) or sinks (dir -1) through an altitude on each night: hours, or NaN if it doesn't
// when a body rises (dir 1) or sets (dir -1) on each row: where its height grid (heightOf, every 5 minutes, as its
// contours use) crosses the horizon. That is its 0° contour, allowing for refraction, and for the Sun and the Moon
// their half-width; drawn as chevrons. Hours, or NaN if it doesn't.
function horizonCrossings(o, dir) {
  const { A, cols } = heightOf(o), level = o.horizon, out = new Float64Array(N + 2).fill(NaN);
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols - 1; i++) {
    const a = A[d * cols + i] - level, b = A[d * cols + i + 1] - level;
    if ((a < 0) !== (b < 0) && (b > a) === (dir > 0)) { out[d] = T0 + (i + a / (a - b)) / SUN_S; break; }
  }
  return out;
}
function crossings(o, level, dir) {
  const out = new Float64Array(N + 2).fill(NaN), dt = 1 / 6;
  for (let d = 1; d <= N; d++) {
    let a = altAt(o, d, T0) - level;
    for (let t = T0; t < T1 - 1e-9; t += dt) {
      const b = altAt(o, d, t + dt) - level;
      if ((a < 0) !== (b < 0) && (b > a) === (dir > 0)) { out[d] = t + dt * a / (a - b); break; }
      a = b;
    }
  }
  return out;
}
// a time for each night as unbroken stretches of [night, hour] to draw; ok(night, hour) leaves points out, and a jump
// of more than `jump` hours from one night to the next starts a new stretch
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
// Now ±12 hours: the 24 hours centred on the hour nearest now at the place, in its standard time. Each row is its
// middle's date, so it can start the evening before (T0 below 0): today's row holds now.
function nowHours() {
  const ms = Date.now(), y = new Date(ms).getUTCFullYear(), std = Math.min(zoneOffset(Date.UTC(y, 0, 1)), zoneOffset(Date.UTC(y, 6, 1)));
  const t0 = mod(Math.round(ms / 3.6e6 + std), 24) - 12;
  return [t0, t0 + 24];
}
function setRange(mode) {
  range = mode;
  if (HOURS === 'now') [T0, T1] = nowHours();
  const rowOf = t => Math.round((t - START) / DAY) + 1;
  if (mode === 'today') { START = tonight - 182 * DAY; N = 365; }
  else if (mode === 'year') { START = Date.UTC(YEAR, 0, 1); N = Math.round((Date.UTC(YEAR + 1, 0, 1) - START) / DAY); }
  else { START = seasonRow(mode, YEAR); N = Math.round((seasonRow(mode, YEAR + 1) - START) / DAY) + 1; } // the nights of both
  const y = new Date(START).getUTCFullYear();
  JD0 = 2440587.5 + START / DAY;
  todayRow = rowOf(tonight);
  TZROW = Array.from({ length: N + 3 }, (_, d) => zoneOffset(START + (d - 1) * DAY + (12 - LON / 15) * 3.6e6));
  STD = Math.min(...TZROW);
  DST_SPANS = [];
  for (let d = 1; d <= N; d++) {
    const off = dstOf(d), last = DST_SPANS[DST_SPANS.length - 1];
    if (!off) continue;
    if (last && last[1] === d - 1 && last[2] === off) last[1] = d;
    else DST_SPANS.push([d, d, off]);
  }
  MONTHS = [];
  for (let d = 1; d <= N; d++) if (d === 1 || rowDate(d).getUTCDate() === 1) MONTHS.push({ d0: d, m: rowDate(d).getUTCMonth() });
  MONTHS.forEach((x, i) => { x.d1 = i + 1 < MONTHS.length ? MONTHS[i + 1].d0 : N + 1; });
  MONTH_ROWS = new Set();
  for (let d = 1; d <= N + 1; d++) if (rowDate(d).getUTCDate() === 1) MONTH_ROWS.add(d);
  SEASONS = [];
  // each on the night it falls in; one in the day between the chart's ends (9 am to 4 pm) goes on the nearer night, at
  // that end. Named with the date and time on the clocks there.
  for (const yy of [y - 1, y, y + 1]) SEASON_NAMES.forEach((name, k) => {
    const jd = seasonJDE(yy, k) - DT, u = (jd - JD0) * 24 + STD, d0 = Math.floor((u - T0) / 24) + 1, t0 = u - (d0 - 1) * 24;
    let d = d0, t = t0, pinned = 0;
    if (t0 > T1) { if (t0 - T1 < T0 + 24 - t0) { t = T1; pinned = 1; } else { d = d0 + 1; t = T0; pinned = -1; } }
    if (d < 1 || d > N) return;
    const ms = Math.round((jd - 2440587.5) * DAY / 6e4) * 6e4, at = new Date(ms + zoneOffset(ms) * 3.6e6);
    SEASONS.push({ d, t, pinned, name: `${name} · ${MON[at.getUTCMonth()]} ${at.getUTCDate()} ${hm(at.getUTCHours() + at.getUTCMinutes() / 60)}` });
  });
  heightCache.clear(); visCache = null; altCache = null;
  computeTwilight();
  SUN_GRID = ALLDAY ? (computeSun(), SUN_GRID) : null;
  for (const g of BY_DEPTH) g.compute?.(); // each group's bodies, then anything that wants them all
  for (const g of BY_DEPTH) g.settle?.();
  if (domeMs != null && !inRows(domeMs)) domeMs = null; // the dome's moment, if it's left these rows: now, or the picked night
}
// each body's options in its menu's Height matrix: its highest line, rising and setting, shading and contours
const keysOf = o => o.keys;
// its lines drawn: its highest, or its rising and setting
const isShown = o => SHOW[o.keys[0]] || SHOW[o.keys[1]];
// any of a body's lines drawn (the Sun's highest only right round the day): it can be focused on while one is
const lineOn = o => { const [hi, rs] = o.keys; return (SHOW[hi] && (o.light !== 'day' || ALLDAY)) || SHOW[rs]; };
// anything of a body's drawn: its lines, or its height shading or contours
const bodyOn = o => o.keys.some(k => SHOW[k]);
// anything of a group's drawn, which lights its button and puts it in the readouts: its bodies' lines, shading or
// contours (the Sun's highest line and contours only right round the day), or any other of its options
const memberDrawn = o => o.keys.some((k, i) => SHOW[k] && (o.light !== 'day' || ALLDAY || i === 1 || i === 2));
const groupOn = g => g.members.some(memberDrawn) || (g.options || []).some(([, list]) => list.some(([k]) => SHOW[k] && !g.aids?.includes(k)));
// ---------- display options, set in the bar's menus ----------
// One record of them, remembered for the edition: the chart's own (the Chart menu, and Labels), then each of the
// edition's groups' (its bodies' as they're on to begin with, then its other options, off), then the edition's own
// starting choices. The address can set any by name (?labels=0, ?moon.light=1, ?mars.shade=1 …), or by its older name,
// or a menu's worth by the older names (?moon=1, ?galaxy=1, ?riseset=0, ?contours=0).
const SHOW = {
  atmosphere: true, // Atmosphere (Chart menu): the sky coloured by the Sun's height, or night throughout
  gridHours: true, gridDates: true, seasons: true, summerTime: true, pickedNight: true, now: true, // and the rest of the Chart menu
  labels: true, // every line named on the chart (the one under the mouse always is)
  ...Object.fromEntries(ACTIVE.flatMap(g => [
    ...g.members.flatMap(o => o.keys.map((k, i) => [k, !!o.on[i]])),
    ...(g.options || []).flatMap(([, list]) => list.map(([k]) => [k, !!g.aids?.includes(k)])), // (its aids on, the rest off)
  ])),
};
for (const k in EDITION.show) if (k in SHOW) SHOW[k] = EDITION.show[k];
// the names the options went by before (one or two had two), so choices kept then, and addresses with them, still work
const LEGACY = {
  dayNight: 'atmosphere', nowMark: 'now', names: 'labels', moonFull: 'moon.phases',
  sunNoon: 'sun.high', sunRise: 'sun.rise', sunShade: 'sun.shade', sunContours: 'sun.contours',
  moonHighest: 'moon.high', moonRiseSet: 'moon.rise', moonShade: 'moon.shade', moonContours: 'moon.contours', moonPhases: 'moon.phases', moonLight: 'moon.light',
  mwCentre: 'mw-centre.high', mwCentreRiseSet: 'mw-centre.rise', mwShade: 'mw-centre.shade', mwContours: 'mw-centre.contours',
  mwUpright: 'mw-plane.upright',
  ...Object.fromEntries([['gac', 'anticentre'], ['ngp', 'npole'], ['sgp', 'spole']].flatMap(([was, is]) => ['High', 'Rise', 'Shade', 'Contours'].map((k, i) => [was + k, bodyKeys(`mw-${is}`)[i]]))),
  ...Object.fromEntries(PLANETS.flatMap(o => ['high', 'rise', 'shade', 'contours'].map((k, i) => [k + o.id, o.keys[i]]))),
};
const OLDEST = ['names', 'moonFull']; // older still: where both are kept, the newer name wins
const SHOW_GROUPS = { moon: ['moon.light', 'moon.phases', 'moon.high', 'moon.rise'], galaxy: ['mw-centre.high', 'mw-centre.rise', 'mw-plane.upright'],
  riseset: PLANETS.map(o => o.keys[1]), contours: ['sun.contours'] };
try {
  const s = JSON.parse(localStorage.getItem(`${STORE}-show`));
  if (s && typeof s === 'object') {
    // the oldest names first, then the older, then today's, each later one winning
    const rank = k => (k in SHOW ? 2 : OLDEST.includes(k) ? 0 : 1);
    for (const k of Object.keys(s).sort((a, b) => rank(a) - rank(b))) { const to = k in SHOW ? k : LEGACY[k]; if (to in SHOW && typeof s[k] === 'boolean') SHOW[to] = s[k]; }
    // the planets drawn or not, and their rising and setting, as kept before the Height matrix
    let gone = [];
    try { gone = JSON.parse(localStorage.getItem(`${STORE}-hidden`)) || []; } catch {}
    for (const o of PLANETS) if (o.keys[0] in SHOW && typeof s[o.keys[0]] !== 'boolean' && typeof s[`high${o.id}`] !== 'boolean') { SHOW[o.keys[0]] = !gone.includes(o.id); SHOW[o.keys[1]] = !gone.includes(o.id) && s.riseSet !== false; }
  }
  else {
    for (const [g, keys] of Object.entries(SHOW_GROUPS)) { // as the single buttons before the menus left them
      const v = localStorage.getItem(`${STORE}-${g}`);
      if (v != null) for (const k of keys) if (k in SHOW) SHOW[k] = v === '1';
    }
    // the Messier objects the old Messier Calendar hid (kept under the same name), or older still, the kinds it showed
    if (EDITION.id === 'messier') {
      const hid = JSON.parse(localStorage.getItem(`${STORE}-hidden`)), kinds = JSON.parse(localStorage.getItem(`${STORE}-types`));
      for (const o of MESSIER) if (Array.isArray(hid) ? hid.includes(o.id) : Array.isArray(kinds) && !kinds.includes(o.cat.kind)) SHOW[o.keys[0]] = false;
    }
  }
} catch {}
{
  const q = new URLSearchParams(location.search), was = k => Object.keys(LEGACY).filter(n => LEGACY[n] === k).sort((a, b) => OLDEST.includes(a) - OLDEST.includes(b));
  for (const [g, keys] of Object.entries(SHOW_GROUPS)) { const v = q.get(g); if (v) for (const k of keys) if (k in SHOW) SHOW[k] = v !== '0'; }
  for (const k in SHOW) { const v = [k, ...was(k)].map(n => q.get(n)).find(Boolean); if (v) SHOW[k] = v !== '0'; }
}
const saveShow = () => { try { localStorage.setItem(`${STORE}-show`, JSON.stringify(SHOW)); } catch {} };
// the lines drawn for a body: those of its highest and its rising and setting that are on, or all three while it's
// picked; the plane's are its own
const kindsOf = o => {
  if (o.kinds) return o.kinds; // the Milky Way's plane
  if (o === sel) return KINDS; // in focus: all three
  const [hi, rs] = o.keys;
  return KINDS.filter(k => SHOW[k === 'transit' ? hi : rs]);
};
// where one of a body's lines is on a night, if it is drawn there (the Sun's rising and setting are the night's edges)
const lineAt = (o, kind, d) => { d = Math.round(d); const t = o[kind][d]; return d >= 1 && d <= N && t >= T0 && t <= T1 && (o.light === 'day' || drawnAt(d, t)) ? t : null; };
const lineName = (o, kind) => (kind === 'transit' ? o.id : `${o.id} ${kind === 'rise' ? 'rises' : 'sets'}`);

// ---------- view ----------
const cv = document.getElementById('chart'), chartCtx = cv.getContext('2d');
let ctx = chartCtx; // what's drawn on: the chart, or for a while a layer (onLayer)
const AX_TOP = 26, AX_LEFT = 50, MAXZ = 40;
let W = 0, H = 0, dpr = 1, kx0 = 1, ky0 = 1;
const plot = { x: AX_LEFT, y: AX_TOP, w: 0, h: 0 };
const view = { s: 1, ox: 0, oy: 0 };
const kx = () => kx0 * view.s, ky = () => ky0 * view.s;
const X = t => plot.x + view.ox + (t - T0) * kx();
const Y = d => plot.y + view.oy + (d - 1) * ky();
const tOfX = x => T0 + (x - plot.x - view.ox) / kx();
const dOfY = y => 1 + (y - plot.y - view.oy) / ky();
let sel = null, selDay = 1, placed = [], hoverPt = null, queued = false, pillBox = null;
let hov = null, hovDay = 0; // the line under the mouse, and the night it was touched at
let tagBox = null; // the picked night's label on the chart

function clampView() {
  const cw = (T1 - T0) * kx(), ch = N * ky();
  view.ox = cw <= plot.w ? (plot.w - cw) / 2 : clamp(view.ox, plot.w - cw, 0);
  view.oy = ch <= plot.h ? (plot.h - ch) / 2 : clamp(view.oy, plot.h - ch, 0);
}
function zoomAt(px, py, factor) {
  const t = tOfX(px), d = dOfY(py);
  view.s = clamp(view.s * factor, 1, MAXZ);
  view.ox = px - plot.x - (t - T0) * kx();
  view.oy = py - plot.y - (d - 1) * ky();
  clampView();
  redraw();
}
let anim = 0;
function animateZoom(px, py, factor) {
  cancelAnimationFrame(anim);
  const start = view.s, target = clamp(start * factor, 1, MAXZ), t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / 220), s = start * Math.pow(target / start, 1 - Math.pow(1 - k, 3));
    zoomAt(px, py, s / view.s);
    if (k < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const prevW = plot.w, prevH = plot.h, tc = prevW ? tOfX(plot.x + plot.w / 2) : null, dc = prevH ? dOfY(plot.y + plot.h / 2) : null;
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const barH = H - document.getElementById('toolbar').getBoundingClientRect().top;
  document.documentElement.style.setProperty('--bar-h', `${barH}px`);
  plot.w = W - AX_LEFT; plot.h = H - AX_TOP - barH;
  kx0 = plot.w / (T1 - T0); ky0 = plot.h / N;
  if (tc != null) { view.ox = plot.w / 2 - (tc - T0) * kx(); view.oy = plot.h / 2 - (dc - 1) * ky(); }
  clampView();
  redraw();
}
function redraw() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; draw(); });
}
// ---------- layers ----------
// Clipping to an intricate shape (the nights row by row, the gaps round the names) is slow, worst of all in Safari,
// where every stroke under such a clip pays for it again. So a part that's to be cut to one is drawn on a layer of its
// own, the size of the chart, then cut once and laid on the chart (or on the layer under it: they nest).
const LAYERS = [];
let layerDepth = 0;
const KEEP = ['font', 'textAlign', 'textBaseline', 'lineCap', 'lineJoin', 'lineWidth', 'miterLimit', 'strokeStyle', 'fillStyle', 'globalAlpha', 'globalCompositeOperation'];
function onLayer(fn) {
  const c = LAYERS[layerDepth] ||= document.createElement('canvas'), under = ctx;
  if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const k of KEEP) g[k] = under[k]; // drawing carries on as it would have
  g.setLineDash(under.getLineDash());
  ctx = g;
  layerDepth++;
  try { fn(); } finally { ctx = under; layerDepth--; }
  return c;
}
// lay a layer on what's being drawn, mixed in by op
function lay(c, op = 'source-over') {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = op;
  ctx.drawImage(c, 0, 0);
  ctx.restore();
}
// cut a shape out of what's being drawn
function cut(path, rule = 'nonzero') {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000'; // (only its opacity counts: wholly)
  ctx.fill(path, rule);
  ctx.restore();
}
// a twilight level's dark stretches on the rows in view, as a shape (each row's, edge to edge); and the rest of the
// chart, as a shape cut with the even-odd rule
function darkShape(k, dA, dB) {
  const p = new Path2D();
  for (let d = dA - 1; d <= dB + 1; d++) for (const [a, b] of spans(k, d)) p.rect(X(a), Y(d), X(b) - X(a), ky());
  return p;
}
function lightShape(k, dA, dB) {
  const p = darkShape(k, dA, dB);
  p.rect(-1, -1, W + 2, H + 2);
  return p;
}

// ---------- drawing ----------
const FONT = '500 11px "IBM Plex Mono", ui-monospace, Menlo, monospace', FONT_I = `italic ${FONT}`; // (the Milky Way's names in italics, as wide)
const FONT_S = '400 10px "IBM Plex Mono", ui-monospace, Menlo, monospace';
const GRID = 'rgba(127, 138, 154, 0.38)', GRID_FAINT = 'rgba(127, 138, 154, 0.16)';
const ACCENT = '#5fd0dc', TEXT = '#e3e9f2', SOFT = '#93a0b5';
function pickStep(px, steps, min) { let s = steps[0]; for (const x of steps) if (x * px >= min) s = x; return s; }
// rows named on the date ruler: none (month names only), weekly, every other day, or every day
function dateStep() { const k = ky(); return k < 3.2 ? 0 : k < 7.5 ? 7 : k < 15 ? 2 : 1; }
function labelDay(d, step) {
  const dom = rowDate(d).getUTCDate();
  return step === 1 || (step === 2 ? dom % 2 === 1 && dom !== 31 : dom % 7 === 1 && dom < 29);
}
// hours named on the ruler: every hour once there's room, else every 2 or 3
function hourLabelStep() {
  const s = pickStep(kx(), [1, 0.5, 0.25, 1 / 6, 1 / 12], 52);
  return s === 1 && kx() < 40 ? (kx() < 22 ? 3 : 2) : s;
}
const SUMMER = '#c3a6f0';
// clock times written faintly up the hour lines: near the top and bottom of the chart and as a pair either side of a
// clock change (every other line, in the dark), and on every line where it meets the edge of daylight, just inside the white
function drawClockLabels() {
  const isDay = (d, h) => SHOW.atmosphere && !atNight(d, h);
  const hoursEvery = step => {
    const out = [];
    for (let i = Math.ceil(Math.max(T0, tOfX(plot.x)) / step - 1e-9); i * step <= Math.min(T1, tOfX(plot.x + plot.w)) + 1e-9; i++) {
      const x = X(i * step);
      if (x >= plot.x + 8 && x <= plot.x + plot.w - 14) out.push(i * step);
    }
    return out;
  };
  // set beside the line, on its left when given a negative side (the sunset edge, so the text stays in the white)
  const label = (h, y, inDay, side = 1) => {
    if (y < plot.y + 14 || y > plot.y + plot.h - 14) return;
    const off = dstOf(clamp(Math.floor(dOfY(y)), 1, N));
    ctx.save();
    ctx.translate(X(h) + 6 * side, y);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = inDay ? (off ? 'rgba(112, 82, 170, 0.85)' : 'rgba(70, 82, 104, 0.75)') : (off ? SUMMER : 'rgba(147, 160, 181, 0.8)');
    ctx.fillText(hm(h + off), 0, 0.5);
    ctx.restore();
  };
  ctx.font = '500 9px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = hourLabelStep();
  for (let a = 1, d = 2; d <= N + 1; d++) {
    if (d <= N && dstOf(d) === dstOf(a)) continue;
    const ya = Math.max(Y(a), plot.y), yb = Math.min(Y(d), plot.y + plot.h);
    if (yb - ya >= 44) for (const y of [ya + 22, yb - 22]) {
      const row = clamp(Math.floor(dOfY(y)), 1, N);
      for (const h of hoursEvery(2 * step)) if (!isDay(row, h)) label(h, y, false);
    }
    a = d;
  }
  const dA = Math.max(1, Math.floor(dOfY(plot.y)) - 1), dB = Math.min(N - 1, Math.ceil(dOfY(plot.y + plot.h)));
  for (const h of hoursEvery(step)) {
    let last = -Infinity; // where a line only grazes daylight, its two edges are too close for two labels
    for (let d = dA; d <= dB; d++) {
      const above = isDay(d, h);
      if (above === isDay(d + 1, h)) continue;
      const y = above ? Y(d + 1) - 22 : Y(d + 1) + 22;
      if (y - last < 40) continue;
      label(h, y, true, h < 24 ? -1 : 1);
      last = y;
    }
  }
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#070d1a';
  ctx.fillRect(0, 0, W, H);
  const dA = Math.max(1, Math.floor(dOfY(plot.y))), dB = Math.min(N, Math.ceil(dOfY(plot.y + plot.h)));
  const lw = clamp(Math.sqrt(view.s), 1, 2.4);
  // the nights on the rows in view, and the daylight round them
  let nights = null, days = null;
  const nightShapes = () => { if (!nights) { nights = darkShape(0, dA, dB); days = lightShape(0, dA, dB); } };
  // a part drawn twice, cut to the daylight (fn(true), in deeper shades) and to the night (fn(false)), each on a layer
  // and laid on the chart (the night's mixed in by op); with the daylight not drawn, just the once, uncut. A part only
  // drawn where the lines are (nightOnly: shading and contours) is cut to the night with the nights only.
  const byDayAndNight = (fn, op = 'source-over', nightOnly = false) => {
    const both = ALLDAY && SHOW.atmosphere;
    if (!both && !(nightOnly && !ALLDAY)) return fn(false);
    nightShapes();
    if (both) lay(onLayer(() => { fn(true); cut(nights); }));
    lay(onLayer(() => { fn(false); cut(days, 'evenodd'); }), op);
  };
  const whereDrawn = (fn, op) => byDayAndNight(fn, op, true);

  ctx.save();
  ctx.beginPath();
  ctx.rect(plot.x, plot.y, plot.w, plot.h);
  ctx.clip();
  // the atmosphere (Chart menu): the daylight, shaded by the Sun's height right round the day, under the twilights
  // and the night; without it, night throughout
  ctx.fillStyle = SKY[SHOW.atmosphere ? 4 : 0];
  ctx.fillRect(X(T0), Y(1), (T1 - T0) * kx(), N * ky());
  if (SHOW.atmosphere) {
    if (SUN_GRID) drawSunShade();
    for (let k = 0; k < 4; k++) { // each level's stretches as one shape
      ctx.fillStyle = SKY[3 - k];
      ctx.beginPath();
      for (let d = dA; d <= dB; d++) for (const [a, b] of spans(k, d)) ctx.rect(X(a), Y(d), X(b) - X(a), ky() + 0.6);
      ctx.fill();
    }
  }
  // heights: the Sun's over everything, its own daylight included; then every other body's, far to near (the Milky
  // Way's, the planets', the Moon's), then the light a group adds to the sky (moonlight), all where their lines are
  // drawn (in the daylight in their deeper shades). Once the rows are
  // a few pixels or more, each row is drawn on its own, snapped to device pixels so the translucent strips tile without
  // seams and keep their steps; thinner, the rows in view in one go (the smoothing between them lost in the pixels).
  const snap = y => Math.round(y * dpr) / dpr;
  const rows = img => {
    if (ky() * dpr < 8) { ctx.drawImage(img, 0.5, 3 * (dA - 1), img.width - 1, 3 * (dB - dA + 1), X(T0), Y(dA), (T1 - T0) * kx(), (dB - dA + 1) * ky()); return; }
    for (let d = dA; d <= dB; d++) { const y0 = snap(Y(d)), y1 = snap(Y(d + 1)); if (y1 > y0) ctx.drawImage(img, 0.5, 3 * (d - 1) + 1, img.width - 1, 1, X(T0), y0, (T1 - T0) * kx(), y1 - y0); }
  };
  if (SHOW['sun.shade']) rows(heightImage(SUN, false));
  const shaded = BODIES.filter(o => o.light !== 'day' && SHOW[o.keys[2]]);
  if (shaded.length) whereDrawn(day => {
    ctx.save();
    ctx.globalCompositeOperation = day ? 'source-over' : 'screen'; // at night, washes over washes mix brighter, as light does
    for (const o of shaded) rows(heightImage(o, day));
    ctx.restore();
  }, 'screen');
  for (const g of BY_DEPTH) g.light?.(whereDrawn, rows);
  if (sel && sel.light && sel.light !== 'day') rows(visibility(sel).img); // (a light, other than the Sun)

  // labels, placed greedily so they never overlap, before any line is drawn: each line is broken where its name sits
  placed = [];
  for (const g of ACTIVE) g.prepare?.();
  ctx.font = FONT_S;
  if (SHOW.seasons) for (const s of SEASONS) {
    const w = ctx.measureText(s.name).width + 8, cy = Y(s.d + 0.5), y = cy - 3 < plot.y + 12 ? cy + 2 : cy - 16;
    if (SHOW.labels) placed.push({ x: Math.min(X(T1), plot.x + plot.w) - 4 - w - (s.pinned > 0 ? 15 : 0), y, w, h: 14, o: null });
    placed.push({ x: momentX(s) - 7, y: Y(s.d + 0.5) - 7, w: 14, h: 14, o: null });
  }
  // the picked night's tag (Chart menu, with its name going with Labels), before the groups' marks, so the Milky Way's
  // discs on the night keep clear of it
  const nText = nightText(selDay, plot.w - 24), nw = ctx.measureText(nText).width + 10;
  let ny = Y(selDay) - 17;
  if (ny < plot.y + 2) ny = Y(selDay + 1) + 2;
  const nightBox = SHOW.pickedNight && SHOW.labels ? { x: Math.min(X(T1), plot.x + plot.w) - 6 - nw, y: ny, w: nw, h: 15, o: null } : null;
  if (nightBox) placed.push(nightBox);
  tagBox = nightBox;
  ctx.font = FONT_S;
  for (const g of ACTIVE) g.place?.(placed); // a group's marks (the Moon's phases), kept clear of names
  const dstMarks = [], clockText = SHOW.summerTime && SHOW.labels; // summer time's names and times (Chart menu, Labels)
  if (clockText) for (const [d0, d1, off] of DST_SPANS) for (const [d, text] of [[d0, `clocks go forward ${fmtOff(off).slice(1)}`], [d1 + 1, 'clocks go back']]) {
    if (d <= 1 || d > N) continue;
    const w = ctx.measureText(text).width + 8, x = Math.max(X(T0), plot.x) + 2, y = Y(d) - 16;
    dstMarks.push({ x: x + 4, y: y + 13, text });
    placed.push({ x, y, w, h: 14, o: null });
  }
  ctx.font = FONT;
  // every line is named once, about the middle of what's in view; the line under the mouse is named by the pointer
  if (hov && isShown(hov)) placeLabel(hov, hovKind, hovDay);
  // (with Labels off in the bar, only the line under the mouse is named): the picked body's first, then each group's in
  // turn (the planets', the Moon's, the Sun's, the Milky Way's)
  const named = SHOW.labels ? [sel, ...BY_LABEL.flatMap(g => (g.labelled ? g.labelled() : g.members))] : [];
  for (const o of named) if (o) for (const kind of kindsOf(o)) {
    if (placed.some(b => b.o === o && b.kind === kind)) continue;
    const d0 = nameDay(o, kind, dA, dB);
    if (d0) placeLabel(o, kind, d0);
  }
  // the chosen night, under the grid and the lines
  if (SHOW.pickedNight) {
    const y0 = Y(selDay), h = ky();
    ctx.fillStyle = 'rgba(95, 208, 220, 0.16)';
    ctx.fillRect(plot.x, y0, plot.w, Math.max(h, 2));
    ctx.strokeStyle = 'rgba(95, 208, 220, 0.9)';
    ctx.beginPath();
    if (h >= 5) {
      ctx.lineWidth = 1;
      ctx.moveTo(plot.x, Math.round(y0) + 0.5); ctx.lineTo(plot.x + plot.w, Math.round(y0) + 0.5);
      ctx.moveTo(plot.x, Math.round(y0 + h) - 0.5); ctx.lineTo(plot.x + plot.w, Math.round(y0 + h) - 0.5);
    } else {
      ctx.lineWidth = 2;
      ctx.moveTo(plot.x, y0 + h / 2); ctx.lineTo(plot.x + plot.w, y0 + h / 2);
    }
    ctx.stroke();
  }

  // the grid, the contours and the lines. The lines by depth: the Milky Way's plane, the picked planet's altitude
  // lines, the galactic centre's, each planet's, then the one under the mouse, then the picked one. With the Sun's noon
  // line, it goes over them, then over it Mercury's and Venus's while they're nearer than the Sun, then the Moon's,
  // nearest of all. All of it is drawn round the labels, as turned, so each name sits in a gap in its line, as a
  // contour's height does. Right round the day with the daylight drawn, it's all drawn twice, each time on a layer: cut
  // to the daylight, with the lines and contours in their deeper shades, then to the night as ever (the grid the same
  // in both); otherwise once, on a layer only if there are gaps to cut.
  const gaps = placed.filter(b => b.o), gapShape = new Path2D();
  for (const b of gaps) {
    const c = Math.cos(b.ang), sn = Math.sin(b.ang), u = b.bw / 2, v = b.bh / 2 - 1;
    gapShape.moveTo(b.cx - u * c + v * sn, b.cy - u * sn - v * c);
    gapShape.lineTo(b.cx + u * c + v * sn, b.cy + u * sn - v * c);
    gapShape.lineTo(b.cx + u * c - v * sn, b.cy + u * sn + v * c);
    gapShape.lineTo(b.cx - u * c - v * sn, b.cy - u * sn + v * c);
    gapShape.closePath();
  }
  const both = ALLDAY && SHOW.atmosphere, sunLine = sunNoonOn();
  let noonDark = false; // a row in view with the Sun down all day (its noon in the night)
  for (let d = dA - 1; d <= dB + 1; d++) { const c = CROSS[0][d]; if (c && (c[0] === 12 || c[1] === 36)) noonDark = true; } // (a night from noon, or to the next)
  // (a Messier object has no Height options: the one in focus is contoured)
  const contoured = BODIES.filter(o => o.light !== 'day' && (SHOW[o.keys[3]] || (o === sel && o.messier)));
  // each body's lines, far to near (the Sun's only its rising and setting: its highest is the glowing line), with those
  // that can be picked under the one under the mouse and the picked one; a group with lines of its own draws them over
  // the lot (the Moon's). With part 'far', only the rows when each is farther than the Sun; with 'near', the rest.
  const lines = (day, part) => {
    for (const o of BODIES) if (o.style !== 'moon' && !(o.pickable && (o === sel || o === hov)) && kindsOf(o).length) drawLine(o, lw, day, part);
    if (hov && hov !== sel && isShown(hov)) drawLine(hov, lw, day, part);
    if (sel?.pickable) drawLine(sel, lw, day, part);
  };
  const ink = day => {
    // the grid (Chart menu): the hours, closer as the chart's zoomed in, with midnight brighter; the dates, the same
    ctx.lineWidth = 1;
    if (SHOW.gridHours) {
      const hStep = pickStep(kx(), [1, 0.5, 0.25, 1 / 6, 1 / 12], 40);
      for (let i = Math.ceil(Math.max(T0, tOfX(plot.x)) / hStep - 1e-9); i * hStep <= Math.min(T1, tOfX(plot.x + plot.w)) + 1e-9; i++) {
        const h = i * hStep;
        ctx.strokeStyle = Math.abs(h - Math.round(h)) < 1e-6 ? GRID : GRID_FAINT;
        ctx.beginPath(); ctx.moveTo(Math.round(X(h)) + 0.5, plot.y); ctx.lineTo(Math.round(X(h)) + 0.5, plot.y + plot.h); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(232, 237, 245, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(X(24), plot.y); ctx.lineTo(X(24), plot.y + plot.h); ctx.stroke();
      ctx.lineWidth = 1;
    }
    const dStep = dateStep();
    if (SHOW.gridDates) for (let d = dA; d <= dB + 1; d++) {
      const month = MONTH_ROWS.has(d);
      if (!month && !(dStep && d <= N && labelDay(d, dStep))) continue;
      ctx.strokeStyle = month ? GRID : GRID_FAINT;
      ctx.beginPath(); ctx.moveTo(plot.x, Math.round(Y(d)) + 0.5); ctx.lineTo(plot.x + plot.w, Math.round(Y(d)) + 0.5); ctx.stroke();
    }
    if (SUN_GRID && SHOW['sun.contours'] && (day || !both)) drawSunContours(dA, dB); // (all in the daylight, being 10° up or more)
    // the other heights' contours, in their colours, where their lines are drawn (with the nights only, cut to them)
    const contours = dd => {
      for (const o of contoured) {
        const h = withContours(o), c = dd ? h.deep : h.rgb;
        const at = CONTOURED.indexOf(o); // (its labels staggered from the others', a Messier object's after them all)
        drawContours(h, dA, dB, { ink: `rgba(${c}, 0.5)`, firm: `rgba(${c}, 0.85)`, label: `rgb(${c})`, halo: () => (dd ? 'rgba(255, 255, 255, 0.8)' : 'rgba(7, 13, 26, 0.8)') }, at < 0 ? CONTOURED.length : at, both ? dd : null);
      }
    };
    if (contoured.length) (ALLDAY ? contours(day) : whereDrawn(contours));
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(147, 160, 181, 0.75)';
    if (SHOW.seasons) for (const { d } of SEASONS) { ctx.beginPath(); ctx.moveTo(plot.x, Y(d + 0.5)); ctx.lineTo(plot.x + plot.w, Y(d + 0.5)); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.lineCap = 'round';
    for (const g of BY_DEPTH) g.under?.(lw, day); // (the Milky Way's plane)
    if (!day && sel && sel.light !== 'day') drawAltLines(sel); // (only ever in the dark)
    lines(day, sunLine ? 'far' : null);
    if (sunLine) {
      if (day || !both || noonDark) drawSunLine(lw); // (in the daylight, unless the Sun stays down all day)
      lines(day, 'near');
    }
    for (const g of BY_DEPTH) g.over?.(lw, both ? day : null);
  };
  if (both) {
    nightShapes();
    lay(onLayer(() => { ink(true); cut(nights); if (gaps.length) cut(gapShape); }));
    lay(onLayer(() => { ink(false); cut(days, 'evenodd'); if (gaps.length) cut(gapShape); }));
  } else if (gaps.length) lay(onLayer(() => { ink(false); cut(gapShape); }));
  else ink(false);
  ctx.lineCap = 'round';
  for (const g of BY_DEPTH) g.marks?.(lw); // (the Moon's phases)
  drawMoment();
  if (DST_SPANS.length && clockText) drawClockLabels();

  // each name in the gap in its line, turned to run along it, on a thin halo: dark at night; in the daylight light,
  // with the name in its line's deeper shade there
  ctx.font = FONT;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const b of gaps) {
    const day = ALLDAY && SHOW.atmosphere && !atNight(b.d, b.t);
    ctx.globalAlpha = sel && b.o !== sel && b.o !== hov ? 0.5 : 1;
    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate(b.ang);
    ctx.lineWidth = 3;
    ctx.font = b.o.galaxy ? FONT_I : FONT; // the Milky Way's in italics
    ctx.strokeStyle = day ? 'rgba(255, 255, 255, 0.8)' : 'rgba(7, 13, 26, 0.8)';
    ctx.strokeText(b.text, 0, 0.5);
    ctx.fillStyle = day || b.o.inner ? b.o.deep || b.o.color : b.o.color; // Mercury's and Venus's in their lines' deeper shade
    ctx.fillText(b.text, 0, 0.5);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  // the solstices' and equinoxes' moments, a little diamond on their lines; their names pinned to the right edge, over
  // the line, or under it at the top (where a range starts with one)
  ctx.font = FONT_S;
  ctx.textAlign = 'right';
  if (SHOW.seasons) for (const s of SEASONS) {
    const cy = Y(s.d + 0.5), under = cy - 3 < plot.y + 12, y = under ? cy + 4 : cy - 3, x = Math.min(X(T1), plot.x + plot.w) - 6 - (s.pinned > 0 ? 15 : 0), mx = momentX(s);
    if (cy < plot.y || y > plot.y + plot.h) continue;
    ctx.textBaseline = under ? 'top' : 'bottom';
    ctx.beginPath(); ctx.moveTo(mx, cy - 5); ctx.lineTo(mx + 5, cy); ctx.lineTo(mx, cy + 5); ctx.lineTo(mx - 5, cy); ctx.closePath();
    ctx.fillStyle = '#c9d1dc'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(7, 13, 26, 0.85)'; ctx.stroke();
    if (!SHOW.labels) continue; // the name goes with Labels; the diamond stays
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(7, 13, 26, 0.8)'; ctx.strokeText(s.name, x, y);
    ctx.fillStyle = '#c9d1dc'; ctx.fillText(s.name, x, y);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  for (const m of dstMarks) {
    if (m.y < plot.y + 12 || m.y > plot.y + plot.h) continue;
    ctx.fillStyle = 'rgba(11, 20, 38, 0.85)';
    ctx.beginPath(); ctx.roundRect(m.x - 4, m.y - 13, ctx.measureText(m.text).width + 8, 14, 3); ctx.fill();
    ctx.fillStyle = SUMMER; ctx.fillText(m.text, m.x, m.y - 2);
  }
  if (nightBox) {
    ctx.fillStyle = 'rgba(6, 30, 36, 0.92)';
    ctx.beginPath(); ctx.roundRect(nightBox.x, nightBox.y, nightBox.w, nightBox.h, 3); ctx.fill();
    ctx.fillStyle = ACCENT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(nText, nightBox.x + 5, nightBox.y + nightBox.h / 2 + 0.5);
  }
  ctx.restore();

  drawRulers();
  if (morph) drawMorph();
  placeNow();
  requestDome(); // what's drawn may have changed (it's only redrawn if it has)
}
// now on the chart: the night in progress, at the current time. Through the day, when that's off the chart (after 9 am
// and before 4 pm, standard time), it waits just inside the start of tonight's row.
function nowSpot() {
  const u = (Date.now() - START) / 3.6e6 + STD, d = Math.floor((u - T0) / 24) + 1, t = u - (d - 1) * 24;
  return t <= T1 ? { d, x: X(t), waiting: false } : { d: d + 1, x: X(T0) + 7, waiting: true };
}
function placeNow() {
  const el = document.getElementById('nowmark'), n = nowSpot(), y = Y(n.d + 0.5);
  const show = SHOW.now && n.d >= 1 && n.d <= N && n.x >= plot.x && n.x <= plot.x + plot.w && y >= plot.y && y <= plot.y + plot.h;
  el.hidden = !show;
  if (!show) return;
  el.style.transform = `translate(${n.x}px, ${y}px)`;
  el.classList.toggle('waiting', n.waiting);
}
setInterval(requestDome, 10000); // the dome, showing now, moves on with it
setInterval(placeNow, 10000);
// ---------- the picked planet's visibility through the year ----------
// in view: at least 10° up with the sky dark enough to see it (the Sun 6° down for the five bright planets; full
// darkness for Uranus and Neptune, which want binoculars)
let visCache = null, altCache = null;
// (the Sun and the Moon whenever they're up; the galactic centre, as Uranus and Neptune, only in full darkness)
const darkEnough = (o, sky) => sky <= (LIGHT_SEEN[o.light] ?? 2);
// moonlight and visibility are sampled every 5 minutes
const MSTEP = 12;
function visibility(o) {
  if (visCache && visCache.id === o.id) return visCache;
  const cols = (T1 - T0) * MSTEP + 1, c = document.createElement('canvas');
  c.width = cols; c.height = N * 3;
  const g = c.getContext('2d'), img = g.createImageData(cols, c.height);
  const MUTE = [1, 1, 0.85, 0.65, 0.35], rgb = o.visRgb || o.rgb || hexRgb(o.color); // by sky: night, astronomical, nautical, civil twilight, day
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) {
    const t = T0 + i / MSTEP, alt = altAt(o, d, t);
    let sky = 4, a = 0;
    for (let k = 0; k < 4; k++) if (inSpan(k, d, t)) sky = 3 - k;
    if (alt > 0) a = alt >= VIS_ALT && darkEnough(o, sky) ? 0.4 + 0.2 * alt / 90 : (0.06 + 0.22 * alt / 90) * MUTE[sky];
    for (let r = 0; r < 3; r++) {
      const k = ((3 * (d - 1) + r) * cols + i) * 4;
      img.data.set(rgb, k);
      img.data[k + 3] = Math.round(255 * a);
    }
  }
  g.putImageData(img, 0, 0);
  return visCache = { id: o.id, img: c };
}
function nightText(d, maxW) {
  const pre = d === todayRow ? 'tonight · ' : '', sun = CROSS[0][d], astro = CROSS[3][d];
  if (!sun) return `${pre}the Sun doesn't set`;
  if (sun[0] === 12 && sun[1] === 36) return `${pre}the Sun doesn't rise`;
  const dark = astro ? `dark ${clock(d, astro[0])}–${clock(d, astro[1])}` : 'no full darkness';
  const moon = ACTIVE.map(g => g.nightNote?.(d) || '').join(''); // (the Moon's rising and setting, and how full)
  const opts = [`${pre}sunset ${clock(d, sun[0])} · ${dark} · sunrise ${clock(d, sun[1])}${moon}`, pre + dark + moon, pre + dark];
  return opts.find(s => ctx.measureText(s).width + 10 <= maxW) || opts[2];
}
// ---------- every object's height: shading and contours, as the Sun's daylight has ----------
// For each body, as picked in the menus: its height above the horizon every 5 minutes of every row, shown as a wash of
// its colour (or its shade's: the Sun's is gold), deeper the higher it is (none below the horizon, the most overhead,
// evenly between), and as contours every 10° like the Sun's. Worked out when first wanted.
const heightCache = new Map();
function heightOf(o) {
  let h = heightCache.get(o);
  if (h) return h;
  const cols = (T1 - T0) * SUN_S + 1, A = new Float32Array((N + 2) * cols);
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) A[d * cols + i] = altAt(o, d, T0 + i / SUN_S);
  const rgb = o.shadeRGB || o.rgb;
  if (o.messier) for (const k of heightCache.keys()) if (k.messier) heightCache.delete(k); // (only the one in focus kept: 110 would be a lot)
  h = { A, cols, rgb, deep: o.shadeDeep || rgbOf(deepen(rgb)), imgs: {}, contours: null };
  heightCache.set(o, h);
  return h;
}
// its shading, in its colour or (for the daylight) its deeper shade: each row 3 identical pixel rows, so smoothing
// never mixes rows
function heightImage(o, deep) {
  const h = heightOf(o), key = deep ? 'deep' : 'plain';
  if (h.imgs[key]) return h.imgs[key];
  const { A, cols } = h, c = document.createElement('canvas');
  c.width = cols; c.height = N * 3;
  const g = c.getContext('2d'), img = g.createImageData(cols, c.height), rgb = deep ? h.deep : h.rgb;
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) {
    const a = A[d * cols + i];
    if (a <= 0) continue;
    for (let r = 0; r < 3; r++) {
      const k = ((3 * (d - 1) + r) * cols + i) * 4;
      img.data.set(rgb, k);
      img.data[k + 3] = Math.round(255 * (deep ? 0.45 : 0.7) * Math.min(a, 90) / 90); // lighter over the daylight
    }
  }
  g.putImageData(img, 0, 0);
  return h.imgs[key] = c;
}
function withContours(o) {
  const h = heightOf(o);
  if (!h.contours) h.contours = contoursOf(h.A, h.cols);
  return h;
}
// the picked planet's altitude lines: 10° (the viewing threshold) solid, 20° and 30° dashed, on the rising side and
// the setting side. They show only while the sky is dark enough to see it, each stretch labelled at its middle.
const ALT_LINES = [
  { alt: 10, alpha: 0.95, width: 1.5, dash: [], font: '600 10px' },
  { alt: 20, alpha: 0.65, width: 1, dash: [5, 3], font: '500 9px' },
  { alt: 30, alpha: 0.5, width: 1, dash: [2, 3], font: '500 9px' },
];
function drawAltLines(o) {
  if (!altCache || altCache.id !== o.id) {
    altCache = { id: o.id, lines: ALT_LINES.map(L => ({ L, sides: [[-1, runsOf(crossings(o, L.alt, 1))], [1, runsOf(crossings(o, L.alt, -1))]] })) };
  }
  const dA = Math.max(1, Math.floor(dOfY(plot.y)) - 1), dB = Math.min(N, Math.ceil(dOfY(plot.y + plot.h)) + 1);
  const DARK = o.light === 'faint' ? 3 : 1, labels = [];
  // (the Moon's, and a point of reference's, are named anywhere along them)
  const inDark = (d, t) => (o.light === 'night' || !o.light || inSpan(DARK, d, t)) && X(t) >= plot.x && X(t) <= plot.x + plot.w && Y(d) >= plot.y && Y(d + 1) <= plot.y + plot.h;
  // (cut to the dark, on a layer: see onLayer)
  lay(onLayer(() => {
    ctx.strokeStyle = o.color;
    for (const { L, sides } of altCache.lines) {
      ctx.globalAlpha = L.alpha;
      ctx.lineWidth = L.width;
      ctx.setLineDash(L.dash);
      ctx.beginPath();
      for (const [side, runs] of sides) for (const r of runs) {
        let dark = [];
        const endStretch = () => { if (dark.length >= 6) labels.push({ L, side, p: dark[dark.length >> 1] }); dark = []; };
        r.forEach(([d, t], i) => {
          i ? ctx.lineTo(X(t), Y(d + 0.5)) : ctx.moveTo(X(t), Y(d + 0.5));
          if (d >= dA && d <= dB && inDark(d, t)) dark.push([t, d]); else endStretch();
        });
        endStretch();
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    cut(lightShape(DARK, dA, dB), 'evenodd');
  }));
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(7, 13, 26, 0.85)';
  ctx.fillStyle = o.color;
  for (const { L, side, p: [t, d] } of labels) {
    const x = X(t) + side * 5, y = Y(d + 0.5), text = `${L.alt}°`;
    ctx.font = `${L.font} "IBM Plex Mono", ui-monospace, Menlo, monospace`;
    ctx.textAlign = side < 0 ? 'right' : 'left';
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  }
}
// a planet's three lines in its colour: solid where it's highest, a row of chevrons where it rises (pointing up) and
// where it sets (pointing down). With part 'near', only the rows when it's nearer than the Sun; with 'far', the rest.
function drawLine(o, lw, day = false, part = null) {
  const rows = part && o.nearRows?.length ? o.nearRows : null;
  if (part === 'near' && !rows) return;
  if (rows) {
    // whole rows, their edges on whole pixels so the two parts meet without a seam
    const snap = y => Math.round(y * dpr) / dpr;
    ctx.save();
    ctx.beginPath();
    if (part === 'far') ctx.rect(-1e5, -1e5, 2e5, 2e5);
    for (const [a, b] of rows) ctx.rect(-1e4, snap(Y(a)), 2e4, snap(Y(b + 1)) - snap(Y(a)));
    ctx.clip('evenodd');
    drawLine(o, lw, day);
    ctx.restore();
    return;
  }
  const isSel = o === sel, isHov = (o === hov || o === hovG?.o) && !isSel, hk = o === hov ? hovKind : hovG?.kind; // (a Milky Way line under the pointer too)
  ctx.strokeStyle = ctx.fillStyle = day || o.inner ? o.deep : o.color; // Mercury and Venus always deeper: pale, they'd pass for the Sun's line
  ctx.globalAlpha = isSel || isHov ? 1 : (sel ? 0.35 : 0.92) * (o.light === 'faint' && !o.galaxy && !o.messier ? 0.75 : 1) * (o.alpha ?? 1); // (a Messier object's by its height)
  if (o.galaxy && day && !isSel) ctx.globalAlpha *= 0.55 + 0.45 * o.haze; // (in the daylight, where every line deepens, the Milky Way's fainter points fainter still)
  const kinds = kindsOf(o);
  if (o.galaxy) {
    // the Milky Way's: a haze under each of its lines, as under its plane's, as thick as the Milky Way is there
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * (0.06 + 0.18 * o.haze) * (day ? 0.7 : 1);
    ctx.lineWidth = (3 + 4 * o.haze) * lw * (isSel ? 1.3 : 1);
    ctx.beginPath();
    for (const kind of kinds) for (const r of o.lines[kind]) trace(r);
    ctx.stroke();
    ctx.globalAlpha = a;
  }
  for (const kind of kinds) {
    if (o.light === 'day' && kind === 'transit') continue; // the Sun's highest is its glowing line
    ctx.lineWidth = (kind === 'transit' ? 1.9 : 1.2) * lw * (o.weight || 1) * (isSel ? 1.5 : 1) + (isHov && kind === hk ? 1 : 0);
    ctx.setLineDash(o.dash && kind === 'transit' && !isSel ? [5, 3.5] : []); // (a Messier object never 20° up)
    ctx.beginPath();
    if (kind === 'transit') for (const r of o.lines[kind]) trace(r);
    else chevrons(o.lines[kind], kind === 'rise' ? -1 : 1, isSel ? 1.12 : 0.8);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}
// the moment the picked planet's panel describes, or with none the dome's (where the chart was last touched), unless
// the mouse is on the chart (the pointer is the marker then)
// where a season's or a phase's moment is drawn on its row: at its hour, or pinned just inside the end of the night
const momentX = s => (s.pinned > 0 ? X(T1) - 7.5 : s.pinned < 0 ? X(T0) + 7.5 : X(s.t));
function drawMoment() {
  const m = sel ? moment : domeOn && domeMs != null ? rowAtMs(domeMs) : null;
  if (m && !hoverPt && m.d >= 1 && m.d <= N && m.t >= T0 && m.t <= T1) {
    const mx = X(m.t), my = Y(Math.floor(m.d) + 0.5);
    ctx.strokeStyle = ACCENT; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2);
    ctx.moveTo(mx - 11, my); ctx.lineTo(mx - 7, my); ctx.moveTo(mx + 7, my); ctx.lineTo(mx + 11, my);
    ctx.moveTo(mx, my - 11); ctx.lineTo(mx, my - 7); ctx.moveTo(mx, my + 7); ctx.lineTo(mx, my + 11);
    ctx.stroke();
  }
}
// a run of a line's points ([row, hour], a row apart) added to the path through their rows' middles: from just before
// the rows in view to just after, leaving out points within a pixel or so of the last (finer than the screen when the
// rows are thin; long lines with many joins are slow to draw)
function trace(r) {
  if (!r.length) return;
  const top = plot.y - 20, bot = plot.y + plot.h + 20;
  let i0 = 0, i1 = r.length - 1;
  while (i0 < i1 && Y(r[i0 + 1][0] + 0.5) < top) i0++;
  while (i1 > i0 && Y(r[i1 - 1][0] + 0.5) > bot) i1--;
  let lx = X(r[i0][1]), ly = Y(r[i0][0] + 0.5);
  ctx.moveTo(lx, ly);
  for (let i = i0 + 1; i <= i1; i++) {
    const x = X(r[i][1]), y = Y(r[i][0] + 0.5);
    if (i < i1 && Math.abs(x - lx) + Math.abs(y - ly) < 1.5) continue;
    ctx.lineTo(x, y);
    lx = x; ly = y;
  }
}
// chevrons spaced evenly along a line on screen, each pointing up (dir -1) or down (dir 1), added to the current path
function chevrons(runs, dir, k, gap = 9 * k) {
  const w = 3 * k, h = 1.6 * k * dir;
  for (const r of runs) {
    let px = 0, py = 0, next = gap / 2;
    r.forEach(([d, t], i) => {
      const x = X(t), y = Y(d + 0.5);
      if (i) {
        const len = Math.hypot(x - px, y - py);
        for (; next <= len; next += gap) {
          const f = next / len, cx = px + (x - px) * f, cy = py + (y - py) * f;
          if (cy < -10 || cy > H + 10) continue;
          ctx.moveTo(cx - w, cy - h); ctx.lineTo(cx, cy + h); ctx.lineTo(cx + w, cy - h);
        }
        next -= len;
      }
      px = x; py = y;
    });
  }
}
// the middle of the longest stretch of a line among the rows in view: where its name goes
function nameDay(o, kind, dA, dB) {
  let best = 0, d0 = 0;
  for (const r of o.lines[kind]) {
    const a = Math.max(r[0][0], dA), b = Math.min(r[r.length - 1][0], dB);
    if (b - a > best) { best = b - a; d0 = (a + b) / 2; }
  }
  return d0;
}
// which way a line runs on screen at row d, from its points some 20 px either side (as far as its stretch goes), so
// its name can run along it: an angle kept readable, from straight up to straight down
function lineAngle(o, kind, d) {
  const k = Math.max(1, Math.round(10 / ky())), t = lineAt(o, kind, d);
  let dt = 0, dd = 0;
  for (const s of [-k, k]) {
    const u = lineAt(o, kind, d + s);
    if (u == null || Math.abs(u - t) > 2) continue; // off the chart, or a stretch of its own
    dt += (u - t) * Math.sign(s); dd += Math.abs(s);
  }
  if (!dd) return 0;
  let ang = Math.atan2(dd * ky(), dt * kx());
  if (ang > Math.PI / 2) ang -= Math.PI;
  if (Math.abs(ang) > Math.PI / 2 - 0.04) ang = -Math.PI / 2; // straight up the chart: read from the bottom
  return ang;
}
// a label on a line, centred on it and turned along it, as near the night d0 as there's room for (kept clear of the
// others by the box round it, as turned)
function placeLabel(o, kind, d0) {
  const text = lineName(o, kind);
  if (o.tw[kind] == null) o.tw[kind] = ctx.measureText(text).width;
  const bw = o.tw[kind] + 8, bh = 14, stepD = 18 / ky();
  for (let k = 0; k < 64; k++) {
    const d = Math.round(d0 + (k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * stepD));
    if (d < 1 || d > N) continue;
    const t = lineAt(o, kind, d);
    if (t == null) continue;
    const ang = lineAngle(o, kind, d), c = Math.abs(Math.cos(ang)), sn = Math.abs(Math.sin(ang));
    const cx = X(t), cy = Y(d + 0.5), w = bw * c + bh * sn, h = bw * sn + bh * c, x = cx - w / 2, y = cy - h / 2;
    if (x < plot.x || x + w > plot.x + plot.w || y < plot.y || y + h > plot.y + plot.h) continue;
    if (placed.some(b => x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h)) continue;
    placed.push({ x, y, w, h, cx, cy, ang, bw, bh, o, kind, text, d, t });
    return;
  }
}
function drawRulers() {
  ctx.fillStyle = '#070d1a';
  ctx.fillRect(0, 0, W, AX_TOP);
  ctx.fillRect(0, AX_TOP, AX_LEFT, H - AX_TOP);
  ctx.strokeStyle = 'rgba(147, 160, 181, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(AX_LEFT, AX_TOP - 0.5); ctx.lineTo(W, AX_TOP - 0.5); ctx.moveTo(AX_LEFT - 0.5, AX_TOP); ctx.lineTo(AX_LEFT - 0.5, plot.y + plot.h); ctx.stroke();
  // hours
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const hStepL = hourLabelStep();
  for (let i = Math.ceil(Math.max(T0, tOfX(plot.x)) / hStepL - 1e-9); i * hStepL <= Math.min(T1, tOfX(W)) + 1e-9; i++) {
    const h = i * hStepL, x = X(h);
    if (x < AX_LEFT + 14 || x > W - 14) continue;
    ctx.fillStyle = Math.abs(mod(h + 12, 24) - 12) < 1e-6 ? TEXT : SOFT; // midnight
    ctx.fillText(hm(h), x, AX_TOP / 2 + 1);
  }
  // dates: month names for the whole year, real dates once there's room; nothing under the tag
  const tagY = clamp(Y(selDay + 0.5) - 8, plot.y + 7, plot.y + plot.h - 23) + 8;
  const clearOfTag = y => Math.abs(y - tagY) > 15;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, plot.y, AX_LEFT, plot.h); ctx.clip();
  const dStepL = dateStep();
  if (!dStepL) {
    ctx.font = FONT;
    for (const { d0, d1, m } of MONTHS) {
      const y0 = Math.max(Y(d0), plot.y), y1 = Math.min(Y(d1), plot.y + plot.h);
      if (y1 - y0 < 12 || !clearOfTag((y0 + y1) / 2)) continue;
      ctx.fillStyle = SOFT;
      ctx.fillText(MON[m], AX_LEFT / 2, (y0 + y1) / 2);
    }
  } else {
    ctx.font = FONT_S;
    const dA = Math.max(1, Math.floor(dOfY(plot.y))), dB = Math.min(N, Math.ceil(dOfY(plot.y + plot.h)));
    for (let d = dA; d <= dB; d++) {
      if (!labelDay(d, dStepL) || !clearOfTag(Y(d + 0.5))) continue;
      const date = rowDate(d), dom = date.getUTCDate();
      ctx.fillStyle = dom === 1 ? TEXT : SOFT;
      ctx.fillText(`${MON[date.getUTCMonth()]} ${dom}`, AX_LEFT / 2, Y(d + 0.5));
    }
  }
  ctx.restore();
  ctx.fillStyle = SUMMER;
  if (SHOW.summerTime) for (const [d0, d1] of DST_SPANS) {
    const y0 = Math.max(Y(d0), plot.y), y1 = Math.min(Y(d1 + 1), plot.y + plot.h);
    if (y1 > y0) ctx.fillRect(1, y0, 2.5, y1 - y0);
  }
  {
    const h = 16, w = AX_LEFT - 6, cy = Y(selDay + 0.5);
    const y = clamp(cy - h / 2, plot.y + 7, plot.y + plot.h - h - 7);
    pillBox = { x: 3, y, w, h, pinned: cy < y || cy > y + h };
    ctx.fillStyle = ACCENT;
    ctx.beginPath(); ctx.roundRect(3, y, w, h, 4); ctx.fill();
    if (cy < y || cy > y + h) {
      const up = cy < y, ty = up ? y - 1 : y + h + 1;
      ctx.beginPath(); ctx.moveTo(3 + w / 2 - 4, ty); ctx.lineTo(3 + w / 2 + 4, ty); ctx.lineTo(3 + w / 2, up ? ty - 5 : ty + 5); ctx.closePath(); ctx.fill();
    }
    ctx.font = '600 10px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    ctx.fillStyle = '#06222a';
    ctx.fillText(dayLabel(selDay), 3 + w / 2, y + h / 2 + 0.5);
  }
  ctx.font = FONT_S;
  ctx.fillStyle = SOFT;
  ctx.fillText(stdLabel(), AX_LEFT / 2, AX_TOP / 2 + 1);
}


// ---------- picking ----------
// the body whose label or line is at a point, of those that can be picked: { o, kind, d, t } (the Moon's and the Milky
// Way's lines run too close to others to aim at, so they're picked from their menus)
function pick(px, py, radius) {
  for (let i = placed.length - 1; i >= 0; i--) {
    const b = placed[i];
    if (b.o?.pickable && px >= b.x - 2 && px <= b.x + b.w + 2 && py >= b.y - 2 && py <= b.y + b.h + 2) return { o: b.o, kind: b.kind, d: b.d, t: lineAt(b.o, b.kind, b.d) ?? 24, dist: 0 };
  }
  let best = null, bd = radius;
  for (const o of PICKABLE) {
    if (!isShown(o)) continue;
    for (const kind of kindsOf(o)) for (const r of o.lines[kind]) for (let i = 1; i < r.length; i++) {
      const ax = X(r[i - 1][1]), ay = Y(r[i - 1][0] + 0.5), bx = X(r[i][1]), by = Y(r[i][0] + 0.5);
      if (ay > py + bd || by < py - bd) continue;
      const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy || 1;
      const u = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);
      const dd = Math.hypot(ax + u * vx - px, ay + u * vy - py);
      if (dd >= bd) continue;
      bd = dd;
      best = { o, kind, d: clamp(Math.round(r[i - 1][0] + u), 1, N), t: r[i - 1][1] + u * (r[i][1] - r[i - 1][1]), dist: dd };
    }
  }
  return best;
}
// the Milky Way's line under the pointer, as pick() finds a planet's: one of its points' lines (or their names), or
// else where its plane stands upright, anywhere across the band; { o, kind, d, t: the moment on it, dist }
function galaxyHit(px, py, radius) {
  if (!has('mw') || !SHOW['mw-plane.discs'] || !(px > plot.x && py > plot.y && py < plot.y + plot.h)) return null; // (with Sky discs off, as before them: not lit, and a tap's for the planets)
  const nd = NIGHT_DISCS.find(n => Math.hypot(n.x - px, n.cy - py) < n.r + 2); // (one of the picked night's: its line)
  if (nd) return { o: nd.o, kind: nd.kind, d: nd.d, t: nd.t, dist: 0 };
  for (let i = placed.length - 1; i >= 0; i--) {
    const b = placed[i];
    if (b.o?.galaxy && b.t != null && px >= b.x - 2 && px <= b.x + b.w + 2 && py >= b.y - 2 && py <= b.y + b.h + 2) return { o: b.o, kind: b.kind, d: b.d, t: b.t, dist: 0 };
  }
  let best = null, bd = radius;
  const near = (o, kind, pad) => {
    for (const r of o.lines[kind]) for (let i = 1; i < r.length; i++) {
      const ax = X(r[i - 1][1]), ay = Y(r[i - 1][0] + 0.5), bx = X(r[i][1]), by = Y(r[i][0] + 0.5);
      if (ay > py + bd + pad || by < py - bd - pad) continue;
      const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy || 1;
      const u = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);
      const dd = Math.max(0, Math.hypot(ax + u * vx - px, ay + u * vy - py) - pad);
      if (dd >= bd) continue;
      bd = dd;
      best = { o, kind, d: clamp(Math.round(r[i - 1][0] + u), 1, N), t: r[i - 1][1] + u * (r[i][1] - r[i - 1][1]), dist: dd };
    }
  };
  for (const o of GALAXY) if (isShown(o)) for (const kind of kindsOf(o)) near(o, kind, 0);
  if (!best && planePartOn()) for (const o of MW_PLANE.parts) near(o, 'transit', 4.5 * clamp(Math.sqrt(view.s), 1, 2.4)); // (half the band, as drawPlane draws it)
  return best;
}
const $ = id => document.getElementById(id);
// the night and time the picked object's panel describes: under the mouse, or where it was last tapped
let moment = null;
function setMoment(d, t) {
  moment = { d: clamp(Math.floor(d), 1, N), t: clamp(t, T0, T1) };
  domeAt(moment.d, moment.t);
  if (sel) fillCard();
}
// hit: { o, d, t } — the object and the moment to show it at
function select(hit) {
  sel = hit ? hit.o : null;
  $('card').hidden = !sel;
  if (sel) {
    showPanel(null);
    setMoment(hit.d, hit.t);
    DIALOGS.card.open();
  }
  showHover();
  syncMenus();
  redraw();
}
// the next of some marks on the chart ({ d, t }) after a moment
const nextAfter = (list, d, t) => list.find(x => x.d > d || (x.d === d && x.t > t));
// what it is and its year in a line each, then where it is at the moment: the rows, the sky dial and the curve of its
// height through that night (the Sun's through that day)
function fillCard() {
  const o = sel, { d, t } = moment, jd = jdAt(d, t), [ra, dc] = o.radec(jd);
  const H = (lstAt(jd) - ra) * 15 * D2R, dec = dc * D2R;
  const alt = o.altJD ? o.altJD(jd) : Math.asin(sinLat * Math.sin(dec) + cosLat * Math.cos(dec) * Math.cos(H)) * R2D, az = azimuth(ra, dc, jd);
  const sky = skyIndex(sunAlt(d, t)), when = clockAt(d, t), ok = alt >= VIS_ALT && darkEnough(o, sky);
  const info = o.info(jd, d, t);
  $('c-id').textContent = o.id;
  $('c-id').style.color = o.color;
  $('c-name').textContent = info.name;
  $('c-facts').textContent = info.facts;
  $('c-best').textContent = info.best;
  const where = `${Math.round(az)}° ${COMPASS[Math.round(az / 22.5) % 16]}`;
  const view = o.light === 'day' || !o.light ? null : ok ? 'yes' : alt < 0 ? 'no, not up' : alt < VIS_ALT ? `no, under ${VIS_ALT}°` : 'no, the sky is too bright';
  const rows = [
    ['When', `${when.date} ${when.time}${when.next > 0 ? ` · night of ${ordinal(rowDate(d).getUTCDate())}` : ''}`],
    ['Alt', `${Math.round(alt)}°${alt < 0 ? ' (below the horizon)' : ''}`],
    ['Az', where],
    ['Sky', SKY_PHRASE[sky]],
  ];
  for (const g of ACTIVE) { const r = g.cardRow?.(o, d, t, jd); if (r) rows.push(r); } // (where the Moon and the Milky Way are)
  if (view) rows.push(['View', view]);
  $('c-brief').textContent = `${when.date} ${when.time} · ${alt < 0 ? 'below the horizon' : `${Math.round(alt)}° up, ${COMPASS[Math.round(az / 22.5) % 16]}`} · ${view ? (ok ? 'in view' : 'not in view') : SKY_PHRASE[sky]}`;
  const dl = $('c-dl');
  dl.replaceChildren();
  for (const [k, v] of rows) {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = k;
    dd.textContent = v;
    if (k === 'View' && ok) dd.className = 'yes';
    if (k === 'When') dd.className = 'wrap'; // the small hours add the night's date; let that wrap, not vanish
    dl.append(dt, dd);
  }
  if (cardFolded) return; // nothing to draw on while its canvases are folded away
  drawDial(o, alt, az, jd);
  drawNightCurve(o, d, t);
}

// ---------- gestures: drag to move, pinch or scroll to zoom, tap to pick ----------
const pointers = new Map();
let gesture = null, fling = null, lastTap = null;
const coarse = matchMedia('(pointer: coarse)').matches;
cv.addEventListener('pointerdown', e => {
  cv.classList.remove('on-line');
  cv.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  cancelAnimationFrame(anim);
  fling = null;
  if (pointers.size === 1) gesture = { x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: false, vx: 0, vy: 0, lt: performance.now() };
  else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    gesture = { pinch: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, moved: true };
  }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && !pointers.size) {
    hoverPt = { x: e.clientX, y: e.clientY };
    showHover();
    hoverLine(e.clientX, e.clientY);
    return;
  }
  const p = pointers.get(e.pointerId);
  if (!p || !gesture) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 2 && gesture.pinch) {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    view.ox += mx - gesture.mx; view.oy += my - gesture.my;
    gesture.mx = mx; gesture.my = my;
    zoomAt(mx, my, dist / gesture.pinch);
    gesture.pinch = dist;
    return;
  }
  if (Math.hypot(e.clientX - gesture.x0, e.clientY - gesture.y0) > 6) { gesture.moved = true; cv.classList.add('dragging'); }
  if (!gesture.moved) return;
  const now = performance.now(), dt = Math.max(1, now - gesture.lt);
  gesture.vx = 0.8 * (dx / dt) + 0.2 * gesture.vx;
  gesture.vy = 0.8 * (dy / dt) + 0.2 * gesture.vy;
  gesture.lt = now;
  view.ox += dx; view.oy += dy;
  clampView();
  redraw();
});
function endPointer(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  cv.classList.remove('dragging');
  if (pointers.size === 1 && gesture?.pinch) { const [q] = [...pointers.values()]; gesture = { x0: q.x, y0: q.y, t0: 0, moved: true, vx: 0, vy: 0, lt: performance.now() }; return; }
  if (pointers.size) return;
  const swallow = swallowTap; // the tap that closed a menu
  swallowTap = false;
  if (swallow && gesture && !gesture.moved) { gesture = null; return; }
  if (gesture && !gesture.moved && performance.now() - gesture.t0 < 500) {
    const now = performance.now();
    if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
      lastTap = null;
      animateZoom(e.clientX, e.clientY, 2);
    } else {
      lastTap = { t: now, x: e.clientX, y: e.clientY };
      const x = e.clientX, y = e.clientY;
      if (y > plot.y && y < plot.y + plot.h) {
        if (x > plot.x) {
          // with an object picked, a touch tap always moves its moment: the lines are too close to aim between, so
          // switching means closing it first. A mouse sees the line it's on lit and labelled, so its click can switch.
          if (tagBox && x >= tagBox.x && x <= tagBox.x + tagBox.w && y >= tagBox.y - 3 && y <= tagBox.y + tagBox.h + 3) { gesture = null; openSkyAt(selDay); return; }
          // (a Milky Way line nearer than any planet's isn't picked: its sky shows beside the tap, until the next)
          const near = sel && e.pointerType !== 'mouse' ? null : pick(x, y, coarse ? 16 : 8), mw = galaxyHit(x, y, coarse ? 16 : 8), d = Math.floor(dOfY(y)), t = tOfX(x);
          const onMw = mw && (!near || mw.dist < near.dist), hit = onMw ? null : near;
          skyTip(onMw ? mw : null, x, y);
          if (hit && hit.o !== sel) select({ o: hit.o, d, t });
          else if (sel) { setMoment(d, t); redraw(); }
          else { domeAt(d, t); redraw(); } // on a touch screen, the tap is the pointer the dome follows
        }
        else if (pillBox?.pinned && y >= pillBox.y - 4 && y <= pillBox.y + pillBox.h + 4) centreOn(selDay);
        else if (pillBox && y >= pillBox.y - 2 && y <= pillBox.y + pillBox.h + 2) openSkyAt(selDay);
        else pickNight(Math.floor(dOfY(y)));
      }
    }
  } else if (gesture?.moved && performance.now() - gesture.lt < 60 && Math.hypot(gesture.vx, gesture.vy) > 0.25) {
    startFling(gesture.vx, gesture.vy);
  }
  gesture = null;
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);
// (a touch leaves as it lifts: the Milky Way's sky it showed stays, till the next press)
cv.addEventListener('pointerleave', e => { hoverPt = null; $('hover').hidden = true; if (e.pointerType === 'mouse') hoverLine(-1, -1); if (sel || domeOn) redraw(); });
// which line the mouse is on, of the planets' and the Milky Way's, whichever is nearer: it is thickened, and a planet's
// named by the pointer, a Milky Way line's shown in the sky beside it
let hovKind = 'transit', hovG = null;
function hoverLine(x, y) {
  let hit = x > plot.x && y > plot.y && y < plot.y + plot.h ? pick(x, y, 8) : null, mw = galaxyHit(x, y, 8);
  if (mw && hit && hit.dist <= mw.dist) mw = null; else if (mw) hit = null;
  const o = hit ? hit.o : null;
  cv.classList.toggle('on-line', !!o);
  skyTip(mw, x, y);
  const same = mw ? !!hovG && hovG.o === mw.o && hovG.kind === mw.kind : !hovG;
  hovG = mw;
  if (same && o === hov && (!o || (hit.kind === hovKind && Math.abs(hit.d - hovDay) < 3))) return;
  hov = o;
  hovDay = hit ? hit.d : 0;
  if (hit) hovKind = hit.kind;
  redraw();
}
// the Milky Way's sky beside the pointer (h, its line under it, from galaxyHit; null hides it): each of its lines is
// one moment of the turning sky, so wherever the pointer is along one, on any night, the Milky Way lies the same way.
// A small disc of the whole sky, as the dome draws it, with the Milky Way alone; named as the line is, and in words.
// Not while the dome is open, which shows it larger.
let tipKey = '';
document.addEventListener('pointerdown', () => skyTip(null), true); // (any press: a drag or a pinch moves the line from under it; a tap on one shows it again)
function skyTip(h, x, y) {
  const tip = $('skytip');
  if (!h || h.t == null || domeOn) { tip.hidden = true; return; }
  const key = [h.o.id, h.kind, LAT, LON, bodyOn(GAC)].join('|'), was = tip.hidden;
  tip.hidden = false;
  if (was || key !== tipKey) {
    tipKey = key;
    const [g, w, ht] = fitCanvas($('skytip-sky'));
    const s = drawGalaxyDisc(g, w / 2, ht / 2, Math.min(w, ht) / 2 - 14, horizonFrame(jdAt(h.d, h.t)));
    const name = $('skytip-name');
    name.textContent = h.o.keys ? lineName(h.o, h.kind) : h.o.id.replace('upright ', 'upright\n'); // (the plane's: with its bearings below)
    name.style.color = h.o.color;
    $('skytip-words').textContent = galaxyWords(s).join('\n');
  }
  // below and to the right of the pointer, or where there's room: above it, or to its left; clear of the bar
  const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 16, floor = $('toolbar').getBoundingClientRect().top - 6;
  const left = x + gap + tw <= innerWidth - 6 ? x + gap : x - gap - tw, top = y + gap + th <= floor ? y + gap : y - gap - th;
  tip.style.left = `${Math.max(6, left)}px`; tip.style.top = `${Math.max(6, top)}px`;
}
function pickNight(d) {
  selDay = clamp(d, 1, N);
  if (sel) setMoment(selDay, moment.t);
  redraw();
}
function centreOn(d) {
  view.oy = plot.h / 2 - (d - 0.5) * ky();
  clampView();
  redraw();
}
function startFling(vx, vy) {
  fling = { vx, vy, t: performance.now() };
  const step = now => {
    if (!fling) return;
    const dt = now - fling.t;
    fling.t = now;
    view.ox += fling.vx * dt; view.oy += fling.vy * dt;
    const f = Math.pow(0.94, dt / 16);
    fling.vx *= f; fling.vy *= f;
    clampView();
    draw();
    if (Math.hypot(fling.vx, fling.vy) > 0.02) requestAnimationFrame(step); else fling = null;
  };
  requestAnimationFrame(step);
}
cv.addEventListener('wheel', e => {
  e.preventDefault();
  const k = e.deltaMode === 1 ? 0.05 : e.ctrlKey ? 0.01 : 0.002;
  zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * k));
}, { passive: false });
const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
// azimuth from north through east, in degrees, for a position (RA hours, Dec degrees) at a moment
function azimuth(raH, decDeg, jd) {
  const H = (lstAt(jd) - raH) * 15 * D2R, dec = decDeg * D2R;
  return mod(Math.atan2(Math.sin(H), Math.cos(H) * sinLat - Math.tan(dec) * cosLat) * R2D + 180, 360);
}
// size a canvas to its CSS box at the screen's pixel density and hand back a context in CSS pixels
function fitCanvas(c) {
  const w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d');
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  return [g, w, h];
}
// the sky seen from overhead, as on a map: north up, east right, the horizon at the rim and the zenith in the middle
function drawDial(o, alt, az, jd) {
  const [g, w, h] = fitCanvas($('c-dial')), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 11;
  const at = (a, z) => { const r = R * (90 - Math.max(a, 0)) / 90; return [cx + r * Math.sin(z * D2R), cy - r * Math.cos(z * D2R)]; };
  g.fillStyle = '#0b1426';
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(147, 160, 181, 0.45)'; g.lineWidth = 1; g.stroke();
  g.setLineDash([3, 2]); g.strokeStyle = 'rgba(95, 208, 220, 0.6)';
  g.beginPath(); g.arc(cx, cy, R * (90 - VIS_ALT) / 90, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.font = '500 9px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  g.fillStyle = SOFT; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('N', cx, cy - R - 6); g.fillText('S', cx, cy + R + 6); g.fillText('E', cx + R + 6, cy); g.fillText('W', cx - R - 6, cy);
  for (const gr of BY_DEPTH) gr.dial?.(g, at, o, jd); // (the Milky Way's centre, the Moon)
  const [x, y] = at(alt, az);
  g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2);
  if (alt >= 0) { g.fillStyle = ACCENT; g.fill(); } else { g.strokeStyle = SOFT; g.lineWidth = 1.5; g.stroke(); }
}
// the night under the pointer, sunset to sunrise: the sky's darkness behind, the 10° line, the object's altitude
// (and the Moon's and the Milky Way's centre's, with theirs on), and the pointer's moment
function drawNightCurve(o, d, t) {
  let a, b, from = 'sunset', to = 'sunrise';
  if (o.light === 'day') {
    // its day: sunrise to sunset on that date (or midnight to midnight, while it doesn't rise or set)
    if (t >= 24) { d += 1; t -= 24; } else if (t < 0) { d -= 1; t += 24; }
    const ev = CROSS[0][d], mo = CROSS[0][d - 1];
    if (ev && mo && ev[0] > mo[1] - 24) { a = mo[1] - 24; b = ev[0]; from = 'sunrise'; to = 'sunset'; } else { a = 0; b = 24; from = to = 'midnight'; }
  } else {
    if (t < 12) { d -= 1; t += 24; } // the small hours or the morning, on rows that start before noon: the end of the night before
    [a, b] = CROSS[0][d] || [T0, T1];
  }
  const [g, w, h] = fitCanvas($('c-curve')), base = h - 12;
  const x = tt => (tt - a) / (b - a) * w, y = alt => base - (clamp(alt, -10, 90) + 10) / 100 * (base - 2);
  for (let i = 0; i < w; i += 2) g.fillStyle = SKY[skyIndex(sunAlt(d, a + (i + 1) / w * (b - a)))], g.fillRect(i, 0, 2, base);
  g.strokeStyle = 'rgba(147, 160, 181, 0.5)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, Math.round(y(0)) + 0.5); g.lineTo(w, Math.round(y(0)) + 0.5); g.stroke();
  g.setLineDash([3, 2]); g.strokeStyle = 'rgba(95, 208, 220, 0.6)';
  g.beginPath(); g.moveTo(0, Math.round(y(VIS_ALT)) + 0.5); g.lineTo(w, Math.round(y(VIS_ALT)) + 0.5); g.stroke();
  g.setLineDash([]);
  const curve = (f, color, width) => {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (let i = 0; i <= 80; i++) { const tt = a + i / 80 * (b - a), px = x(tt), py = y(f(tt)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
  };
  for (const gr of BY_DEPTH) gr.curve?.(o, d, curve);
  curve(tt => altAt(o, d, tt), ACCENT, 1.8);
  if (t >= a && t <= b) {
    g.fillStyle = TEXT; g.fillRect(Math.round(x(t)), 0, 1, base);
    g.beginPath(); g.arc(x(t), y(altAt(o, d, t)), 3, 0, Math.PI * 2); g.fill();
  }
  g.font = '400 9px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  g.fillStyle = SOFT; g.textBaseline = 'bottom';
  g.textAlign = 'left'; g.fillText(`${from} ${clock(d, a)}`, 0, h);
  g.textAlign = 'right'; g.fillText(`${to} ${clock(d, b)}`, w, h);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(95, 208, 220, 0.85)'; g.fillText(`${VIS_ALT}°`, 2, y(VIS_ALT) - 6);
}
function showHover() {
  const hv = $('hover');
  if (!hoverPt || hoverPt.x < plot.x || hoverPt.y < plot.y) { hv.hidden = true; return; }
  let t = tOfX(hoverPt.x), d = Math.floor(dOfY(hoverPt.y));
  if (t < T0 || t > T1 || d < 1 || d > N) { hv.hidden = true; return; }
  if (sel) { hv.hidden = true; setMoment(d, t); return; }
  // over a group's mark (one of the Moon's phases), the readout is for its moment, named with its date and time
  const ph = ACTIVE.map(g => g.markAt?.(hoverPt.x, hoverPt.y)).find(Boolean);
  if (ph) [d, t] = [ph.d, ph.t];
  domeAt(d, t);
  hv.hidden = false;
  const when = clockAt(d, t);
  let text = `${ph ? ph.name : `${when.date} · ${when.time}`} · ${SKY_PHRASE[skyIndex(sunAlt(d, t))]}`;
  for (const g of ACTIVE) text += g.readout?.(d, t) || ''; // (where the Moon and the Milky Way are)
  hv.textContent = text;
}

// ---------- buttons and keys ----------
if (!coarse) $('zoom').hidden = false;
const centre = () => [plot.x + plot.w / 2, plot.y + plot.h / 2];
$('zin').addEventListener('click', () => animateZoom(...centre(), 2));
$('zout').addEventListener('click', () => animateZoom(...centre(), 0.5));
$('zfit').addEventListener('click', () => { view.s = 1; clampView(); redraw(); });
$('c-close').addEventListener('click', () => select(null));
// the card folds up to its title and one line, so it covers less of the chart (most use on a phone); remembered
let cardFolded = false;
try { cardFolded = localStorage.getItem('planet-calendar-card-folded') === '1'; } catch {}
function syncFold() {
  const b = $('c-fold');
  $('card').classList.toggle('folded', cardFolded);
  b.textContent = cardFolded ? '▾' : '▴';
  b.setAttribute('aria-expanded', String(!cardFolded));
  b.setAttribute('aria-label', cardFolded ? 'Unfold the card' : 'Fold the card up');
}
$('c-fold').addEventListener('click', () => {
  cardFolded = !cardFolded;
  try { localStorage.setItem('planet-calendar-card-folded', cardFolded ? '1' : '0'); } catch {}
  syncFold();
  if (sel) { fillCard(); DIALOGS.card.open(); }
});
syncFold();
// the key and the location panel: one at a time; either closes the planet's card, and any of them closes a menu
const PANELS = { key: 'keybtn', place: 'placebtn', objs: null }; // (the Objects dialog opens from the Messier menu)
function showPanel(id) {
  closeMenu();
  for (const [p, b] of Object.entries(PANELS)) { $(p).hidden = p !== id; if (b) $(b).setAttribute('aria-expanded', String(p === id)); }
  if (id) DIALOGS[id].open();
  if (id && sel) select(null);
}
$('keybtn').addEventListener('click', () => showPanel($('key').hidden ? 'key' : null));
$('placebtn').addEventListener('click', () => { showPanel($('place').hidden ? 'place' : null); if (!$('place').hidden) $('place-q').focus(); });
$('place-close').addEventListener('click', () => showPanel(null));
// a display option from a menu: remembered, and the chart, card and readout follow
// several options at once (a row or a column of the Height matrix)
function setShowMany(keys, v) {
  for (const k of keys) SHOW[k] = v;
  if (keys.length) setShow(keys[0], v);
  if (!$('objs').hidden) syncObjs();
}
function setShow(k, v) {
  SHOW[k] = v;
  saveShow();
  if (sel && !lineOn(sel)) select(null); // its lines turned off
  if (hov && !kindsOf(hov).includes(hovKind)) hov = null;
  if (sel) fillCard();
  showHover();
  syncMenus();
  redraw();
}
// the chart's hours, from the Hours menu: every line is worked out again, and the view zooms back out. Now ±12 hours
// picks the row now is on (again, if it's picked again later).
function setHoursMode(h) {
  if (h === HOURS && h !== 'now') return;
  setHours(h);
  try { localStorage.setItem(`${STORE}-hours`, HOURS); } catch {}
  newHours(HOURS === 'now');
  view.s = 1;
  centreOn(selDay);
}
// the hours changed: the rows again (a season's moment can fall on the row before with other hours), the picked night
// kept, or moved to now's row; the picked moment at the same time of day
function newHours(toNow) {
  const picked = rowDate(selDay);
  setRange(range);
  keepPicked(picked);
  if (toNow) selDay = nowRow();
  if (sel && !lineOn(sel)) select(null); // the Sun's line is only there right round the day
  if (sel) { let t = moment ? moment.t : 24; if (t > T1) t -= 24; else if (t < T0) t += 24; setMoment(selDay, t); }
  kx0 = plot.w / (T1 - T0);
  showHover();
  syncMenus();
}
const nowRow = () => clamp(nowSpot().d, 1, N);
// Now ±12 hours keeps now in the middle: on the hour the hours move on, the picked night with them if it was now's
setInterval(() => {
  if (HOURS !== 'now' || nowHours()[0] === T0) return;
  const wasNow = selDay === nowRow();
  newHours(wasNow);
  centreOn(selDay);
}, 30000);
$('key-close').addEventListener('click', () => showPanel(null));
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (openMenu) closeMenu(true); else { select(null); showPanel(null); } }
  else if (e.target.closest?.('input, .menu')) return;
  else if (e.key === '+' || e.key === '=') animateZoom(...centre(), 2);
  else if (e.key === '-') animateZoom(...centre(), 0.5);
  else if (e.key === '0') { view.s = 1; clampView(); redraw(); }
  else if (e.key.startsWith('Arrow')) {
    view.ox += e.key === 'ArrowLeft' ? 80 : e.key === 'ArrowRight' ? -80 : 0;
    view.oy += e.key === 'ArrowUp' ? 80 : e.key === 'ArrowDown' ? -80 : 0;
    clampView();
    redraw();
  }
});


const toolbar = $('toolbar');
// ---------- the bar's menus: Chart, Days, Hours, then each of the edition's groups, with the options that belong to it ----------
// An item is [option, name, what it draws, and for one that only works sometimes, a test giving why it can't now].
// what the Days and Hours buttons say beside their names: the nights and the hours the chart runs through, short
const daysTag = (mode, year) => (mode === 'year' ? String(year) : mode === 'today' ? 'now ±6 mo' : `${MON[3 * seasonStart(mode) + 2]} ${year}–${String(year + 1).slice(2)}`);
const HOURS_TAGS = { night: '16–09', daytime: '03–22', day: '12–12', midnight: '00–24', now: 'now ±12 h' };
const WHOLE_DAY = () => (ALLDAY ? '' : 'Only with the daylight: pick Daytime or a whole day in Hours');
const MENUS = {
  days: { name: 'Days', days: true },
  hours: { name: 'Hours', radio: [
    ['night', 'Night-time', 'Sunset to sunrise: the lines where they can be seen'],
    ['daytime', 'Daytime', "Sunrise to sunset: every line through the daylight, to show what's overhead"],
    ['day', 'Noon to noon', 'The whole day, every line right round it'],
    ['midnight', 'Midnight to midnight', 'The whole day, each row one date'],
    ['now', 'Now in the middle', 'The whole day, moving on with the hour'],
  ] },
  // the chart's own parts, under every layer; their names and times go with Labels
  chart: { name: 'Chart', groups: [
    ['Sky', [['atmosphere', 'Atmosphere', "The sky's colour by the Sun's height, under every layer: daylight, the three twilights and night. Off, night throughout"]]],
    ['Grid', [
      ['gridHours', 'Hours', 'A line every hour, closer as you zoom in, and a brighter one at midnight'],
      ['gridDates', 'Dates', 'A line at each month, then weeks and days as you zoom in'],
    ]],
    ['Markers', [
      ['seasons', 'Solstices and equinoxes', 'A dashed line on the night of each, a diamond at its moment, and its date and time'],
      ['summerTime', 'Summer time', 'A bar beside the dates while clocks run ahead, the clock changes, and clock times up the hour lines', () => (DST_SPANS.length ? '' : 'No summer time here in these dates')],
    ]],
    ['Tonight', [
      ['pickedNight', 'Picked night', 'A line across the night picked (tonight to begin with; tap a date for another), named with its sunset, darkness and sunrise'],
      ['now', 'Now', "A beacon pulsing on tonight's row at the current time; through the day it waits, hollow, at the start of the row"],
    ]],
  ], note: 'Their names and times go on and off with Labels in the bar' },
  // each group's: its bodies' Height matrix, then its other options
  ...Object.fromEntries(ACTIVE.map(g => [g.id, { name: g.name, group: g, groups: g.options }])),
};
// the Height matrix: for each body its highest line, its rising and setting (the horizon, as a contour of chevrons),
// shading and contours, each [on, toggle, why it can't be now]; and focus
const HEIGHT_COLS = ['Highest', 'Rise/set', 'Shading', 'Contours', 'Focus'];
// the chart's finder reticle: focus on a body
const FOCUS_ICON = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="10" r="5.6"/><path d="M10 1.5v3.4M10 15.1v3.4M1.5 10h3.4M15.1 10h3.4"/></g><circle cx="10" cy="10" r="1.7" fill="currentColor"/></svg>';
function heightRows(g) {
  const opt = (k, why = '') => [SHOW[k], () => setShow(k, !SHOW[k]), why, k];
  // the Sun's highest line and contours are in the daylight, so want the whole day
  return g.members.map(o => { const [hi, rs, sh, co] = o.keys, why = o.light === 'day' ? WHOLE_DAY() : ''; return { o, name: o.name, color: o.color, cells: [opt(hi, why), opt(rs), opt(sh), opt(co, why)] }; });
}
const menuEl = $('menu'), menuBtns = [...toolbar.querySelectorAll('[data-menu]')];
let openMenu = null, swallowTap = false;
// a button lit while something of its menu is drawn
function syncMenus() {
  $('labelsbtn').setAttribute('aria-pressed', String(SHOW.labels));
  const lit = { days: true, hours: ALLDAY, chart: SHOW.atmosphere || SHOW.gridHours || SHOW.gridDates || SHOW.seasons || (SHOW.summerTime && DST_SPANS.length > 0) || SHOW.pickedNight || SHOW.now,
    ...Object.fromEntries(ACTIVE.map(g => [g.id, groupOn(g)])) };
  $('daysn').textContent = daysTag(range, YEAR);
  $('hoursn').textContent = HOURS_TAGS[HOURS];
  for (const b of menuBtns) { b.classList.toggle('lit', !!lit[b.dataset.menu]); b.setAttribute('aria-expanded', String(b.dataset.menu === openMenu)); }
  if (openMenu) renderMenu();
}
function renderMenu() {
  const m = MENUS[openMenu], items = () => [...menuEl.querySelectorAll('button')];
  const focused = items().indexOf(document.activeElement);
  menuEl.replaceChildren();
  menuEl.setAttribute('aria-label', m.name);
  const head = text => { if (text) menuEl.append(Object.assign(document.createElement('h3'), { textContent: text })); };
  const item = (role, checked, name, note, act, why, color, tag) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'item';
    b.setAttribute('role', role);
    b.setAttribute('aria-checked', String(checked));
    if (color) b.style.setProperty('--c', color);
    const box = document.createElement('i');
    box.className = 'box';
    const nm = Object.assign(document.createElement('b'), { textContent: name });
    if (tag) nm.prepend(Object.assign(document.createElement('span'), { className: 'tag', textContent: tag })); // (floated right)
    b.append(box, nm);
    if (why || note) b.append(Object.assign(document.createElement('small'), { textContent: why || note }));
    b.disabled = !!why;
    b.addEventListener('click', act);
    return b;
  };
  if (m.days) {
    // the first and last nights, with arrows a year back and on (not for the months round now); then the kinds of range
    const row = document.createElement('div'), when = d => { const t = rowDate(d); return `${MON[t.getUTCMonth()]} ${t.getUTCDate()} ${t.getUTCFullYear()}`; };
    const arrow = dir => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = dir < 0 ? '‹' : '›';
      b.setAttribute('aria-label', dir < 0 ? 'A year back' : 'A year on');
      b.disabled = range === 'today' || (dir < 0 ? YEAR <= YEAR_MIN : YEAR >= yearMax(range));
      b.addEventListener('click', () => stepYear(dir));
      return b;
    };
    row.className = 'span';
    row.append(arrow(-1), Object.assign(document.createElement('b'), { textContent: range === 'year' ? YEAR : `${when(1)} – ${when(N)}` }), arrow(1));
    menuEl.append(row);
    const radio = (r, name, note) => menuEl.append(item('menuitemradio', range === r, name, note, () => showRange(r), '', null,
      daysTag(r, r === range ? YEAR : periodYear(r, rowDate(selDay).getTime()))));
    const months = r => { const m = ['March', 'June', 'September', 'December'][seasonStart(r)]; return `${m} to ${m}`; };
    radio('year', 'Year', 'January to December');
    head('Solstice to solstice');
    radio('summer', 'Summer solstice', `${months('summer')}: winter's long nights unbroken in the middle`);
    radio('winter', 'Winter solstice', `${months('winter')}: summer's short nights in the middle`);
    head('Equinox to equinox');
    radio('spring', 'Spring equinox', `${months('spring')}: the shorter nights first, then the longer`);
    radio('autumn', 'Autumn equinox', `${months('autumn')}: the longer nights first, then the shorter`);
    menuEl.append(Object.assign(document.createElement('hr'), { className: 'rule' }));
    radio('today', 'Now ±6 months', 'Tonight in the middle');
  }
  for (const [h, name, note] of m.radio || []) menuEl.append(item('menuitemradio', HOURS === h, name, note, () => { closeMenu(true); setHoursMode(h); }, '', null, HOURS_TAGS[h]));
  if (m.group && !m.group.kinds) {
    // each body's height, the same options in every menu: a row for each of the group's bodies. A row's name turns all
    // its options on (or, all on, off); with several rows, so does a column's heading, down the column. Focus is one
    // body at a time, so its heading is only a heading.
    head('Height');
    const g = m.group, rows = heightRows(g), grid = document.createElement('div'), span = (cls, text = '') => Object.assign(document.createElement('span'), { className: cls, textContent: text });
    const group = (cls, text, cells, label, color) => {
      const b = document.createElement('button'), live = cells.filter(c => !c[2]), all = live.length && live.every(c => c[0]);
      b.type = 'button';
      b.className = cls;
      b.textContent = text;
      b.setAttribute('role', 'menuitemcheckbox');
      b.setAttribute('aria-checked', all ? 'true' : live.some(c => c[0]) ? 'mixed' : 'false');
      b.setAttribute('aria-label', `${label}: ${all ? 'all off' : 'all on'}`);
      b.title = all ? `Turn off ${label}` : `Turn on ${label}`;
      if (color) b.style.setProperty('--c', color);
      b.disabled = !live.length;
      b.addEventListener('click', () => setShowMany(live.map(c => c[3]), !all));
      return b;
    };
    grid.className = 'matrix';
    grid.append(span(''), ...HEIGHT_COLS.map((c, i) => (rows.length > 1 && i < 4 ? group('hd', c, rows.map(r => r.cells[i]), `${c.toLowerCase()} for ${g.everyone}`) : span('hd', c))));
    for (const r of rows) {
      grid.append(group('nm', r.name, r.cells, `all of ${r.o.whose || `${r.name}'s`} options`, r.color));
      r.cells.forEach(([on, act, why], i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cell';
        b.setAttribute('role', 'menuitemcheckbox');
        b.setAttribute('aria-checked', String(!!on));
        b.setAttribute('aria-label', `${r.name}: ${HEIGHT_COLS[i].toLowerCase()}`);
        b.style.setProperty('--c', r.color);
        b.append(Object.assign(document.createElement('i'), { className: 'box' }));
        b.disabled = !!why;
        if (why) b.title = why;
        b.addEventListener('click', act);
        grid.append(b);
      });
      // focus: its card opens, and it's picked out on the chart (one at a time; again to let go)
      const o = r.o, on = sel === o, f = document.createElement('button');
      f.type = 'button';
      f.className = 'focus';
      f.style.setProperty('--c', r.color);
      f.innerHTML = FOCUS_ICON;
      f.setAttribute('aria-pressed', String(on));
      f.setAttribute('aria-label', on ? `Stop focusing on ${r.name}` : `Focus on ${r.name}`);
      f.title = !lineOn(o) ? `Turn its line on to focus on it` : on ? 'Focused: its card is open. Click again to let go'
        : `Focus on it: open its card${o.light === 'day' ? '' : ', shade when it can be seen and draw its 10°, 20° and 30° lines'}`;
      f.disabled = !lineOn(o);
      f.addEventListener('click', () => { if (on) select(null); else { closeMenu(); focusOn(o); } });
      grid.append(f);
    }
    menuEl.append(grid);
    const note = text => menuEl.append(Object.assign(document.createElement('p'), { className: 'note', textContent: text }));
    note('Rise/set: crossing the horizon · Shading: deeper the higher · Contours: every 10° · Focus: its card');
    note(rows.length > 1 ? 'A name or a heading turns its row or column all on, or all off' : 'Its name turns them all on, or all off');
    if (g.dayNote && !ALLDAY) note(g.dayNote);
  }
  if (m.group?.kinds) {
    // the Messier objects: a tick box for each kind, turning its objects all on, or (all on) all off; mixed while some are
    head('Kinds');
    for (const [kind, name, , what] of m.group.kinds) {
      const keys = messierKeys(kind), on = keys.filter(k => SHOW[k]).length, n = keys.length;
      menuEl.append(item('menuitemcheckbox', on === n ? true : on ? 'mixed' : false, name, `${what} · ${on === n ? `all ${n}` : on ? `${on} of ${n}` : `${n}, none`} drawn`, () => setShowMany(keys, on < n)));
    }
    menuEl.append(item('menuitem', false, 'Objects…', 'Pick them one by one: search, or list them by number, type, the time of year, or when each is highest or rises tonight', () => { closeMenu(); openObjs(); }));
    menuEl.lastChild.classList.add('open'); // (a button opening a dialog, not a tick box)
    menuEl.lastChild.removeAttribute('aria-checked');
    menuEl.lastChild.setAttribute('aria-haspopup', 'dialog');
    menuEl.append(Object.assign(document.createElement('p'), { className: 'note', textContent: 'Tap a line to focus on it: its card, its rising and setting, and in cyan where it can be seen and its height every 10°' }));
  }
  for (const [title, list] of m.groups || []) {
    head(title);
    for (const [k, name, note, test] of list) menuEl.append(item('menuitemcheckbox', SHOW[k], name, note, () => setShow(k, !SHOW[k]), test ? test() : ''));
  }
  if (m.note) menuEl.append(Object.assign(document.createElement('p'), { className: 'note', textContent: m.note }));
  if (focused >= 0) items()[Math.min(focused, items().length - 1)]?.focus();
  placeMenu();
}
// just above the bar, under its button and kept on screen
function placeMenu() {
  if (!openMenu) return;
  const r = menuBtns.find(b => b.dataset.menu === openMenu).getBoundingClientRect(), top = toolbar.getBoundingClientRect().top;
  menuEl.style.maxHeight = `${top - 16}px`;
  menuEl.style.bottom = `${window.innerHeight - top + 8}px`;
  menuEl.style.left = `${clamp(r.left, 8, window.innerWidth - menuEl.offsetWidth - 8)}px`;
}
function showMenu(name, byKey) {
  showPanel(null);
  openMenu = name;
  menuEl.hidden = false;
  syncMenus();
  if (byKey) menuEl.querySelector('button:not(:disabled)')?.focus();
}
function closeMenu(refocus) {
  if (!openMenu) return;
  const b = menuBtns.find(b => b.dataset.menu === openMenu);
  openMenu = null;
  menuEl.hidden = true;
  syncMenus();
  if (refocus) b.focus();
}
for (const b of menuBtns) b.addEventListener('click', e => (openMenu === b.dataset.menu ? closeMenu() : showMenu(b.dataset.menu, e.detail === 0)));
// a tap anywhere else closes it (on the chart, without also picking there)
document.addEventListener('pointerdown', e => {
  if (!openMenu || menuEl.contains(e.target) || e.target.closest('[data-menu]')) return;
  swallowTap = e.target === cv;
  closeMenu();
}, true);
// up and down step through its items; in Days, left and right a year back and on
menuEl.addEventListener('keydown', e => {
  if (openMenu === 'days' && range !== 'today' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); stepYear(e.key === 'ArrowLeft' ? -1 : 1); return; }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const list = [...menuEl.querySelectorAll('button:not(:disabled)')], i = list.indexOf(document.activeElement);
  list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus();
});
toolbar.addEventListener('scroll', placeMenu);
window.addEventListener('resize', placeMenu);
// picked from the menu: on the picked night, where it's highest, or else where it rises or sets, or else at midnight
// focus on a body, from its menu: on the picked night, where it's highest, or else where it rises or sets, or else at
// midnight
function focusOn(o) {
  o.ensureLines?.(); // (the Moon's are worked out when first wanted)
  const d = selDay, t = KINDS.map(k => (o[k] ? lineAt(o, k, d) : null)).find(t => t != null) ?? 24;
  select({ o, d, t });
}
// each dialog opens centred over the chart (or at its home), or where it was last dragged (remembered); a double-click
// on the title bar (or wherever it's grabbed by) puts it back. It is kept on screen, and its height capped to the room
// below its top.
const DIALOGS = {};
function makeDialog(id, { dock = false, home = null, grab = null } = {}) {
  const box = $(id), bar = grab || box.querySelector('.panel-top'), store = `planet-calendar-pos-${id}`;
  const room = () => window.innerHeight - (parseFloat(document.documentElement.style.getPropertyValue('--bar-h')) || 52);
  const place = (x, y) => {
    const r = box.getBoundingClientRect(), H = room();
    const left = clamp(x, 0, Math.max(0, window.innerWidth - r.width)), top = clamp(y, 0, Math.max(0, H - Math.min(r.height, H - 12) - 12));
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
    box.style.maxHeight = `${H - top - 12}px`;
  };
  // centred; or, for a docking dialog on a narrow screen, along the bottom above the bar
  const centre = () => {
    box.style.maxHeight = '';
    const r = box.getBoundingClientRect();
    if (home) place(...home(r));
    else place((window.innerWidth - r.width) / 2, dock && window.innerWidth < 600 ? room() - r.height - 8 : (room() - r.height) / 2);
  };
  let saved = null;
  try { const p = JSON.parse(localStorage.getItem(store)); if (Array.isArray(p)) saved = p; } catch {}
  DIALOGS[id] = { open: () => { box.style.maxHeight = ''; saved ? place(...saved) : centre(); } };
  let drag = null;
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = box.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    bar.setPointerCapture(e.pointerId);
    bar.classList.add('dragging');
  });
  bar.addEventListener('pointermove', e => { if (drag) place(e.clientX - drag.dx, e.clientY - drag.dy); });
  const drop = () => {
    if (!drag) return;
    drag = null;
    bar.classList.remove('dragging');
    saved = [parseFloat(box.style.left), parseFloat(box.style.top)];
    try { localStorage.setItem(store, JSON.stringify(saved)); } catch {}
  };
  bar.addEventListener('pointerup', drop);
  bar.addEventListener('pointercancel', drop);
  bar.addEventListener('dblclick', () => {
    saved = null;
    try { localStorage.removeItem(store); } catch {}
    centre();
  });
  window.addEventListener('resize', () => { if (!box.hidden) saved ? place(...saved) : centre(); });
}
for (const id of ['key', 'place', 'objs']) makeDialog(id);
makeDialog('card', { dock: true });
makeDialog('dome', { grab: $('dome'), home: () => [plot.x + 10, plot.y + 10] }); // top left of the chart
const refreshObjs = syncMenus;
refreshObjs();
// The days, from the Days menu. Switching to another kind of range takes the one holding the picked night; stepping a
// year keeps its day and month.
function showRange(mode, year = periodYear(mode, rowDate(selDay).getTime())) {
  if (mode === range && (mode === 'today' || year === YEAR)) return;
  const picked = rowDate(selDay);
  if (mode !== 'today') YEAR = year;
  setRange(mode);
  try { localStorage.setItem(`${STORE}-range`, range); } catch {}
  keepPicked(picked);
  if (sel) setMoment(selDay, moment.t);
  refreshObjs();
  ky0 = plot.h / N;
  centreOn(selDay);
}
const stepYear = dir => showRange(range, clamp(YEAR + dir, YEAR_MIN, yearMax(range)));
// the picked night (a date) back on the rows after they change: the same date if it's there, else the same day and
// month, else tonight
function keepPicked(picked) {
  const rowOf = ms => Math.round((ms - START) / DAY) + 1, inside = d => d >= 1 && d <= N;
  let d = rowOf(picked.getTime());
  if (!inside(d)) d = range === 'today' ? todayRow : [YEAR, YEAR + 1].map(y => rowOf(Date.UTC(y, picked.getUTCMonth(), picked.getUTCDate()))).find(inside) ?? 1;
  selDay = clamp(d, 1, N);
}
// ---------- the Messier objects, one by one: search, five orders, and a tick box for each ----------
// Each object's tick box is its option (messier.m31 …); a group's box ticks or unticks all of its objects, and is mixed
// while some are ticked. Its title folds it away (for this visit). The order is remembered.
let objSort = 'type';
try { objSort = localStorage.getItem(`${STORE}-sort`) || objSort; } catch {} // (the old Messier Calendar's, kept under the same name)
if (!['num', 'type', 'year', 'night', 'rising'].includes(objSort)) objSort = 'type';
const MONTH_NAME = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const byNum = (a, b) => parseInt(a.id.slice(1)) - parseInt(b.id.slice(1));
const rises = o => o.highest > 0.5;
const objName = o => o.cat.name || o.cat.what;
function objMatches(o, q) {
  if (!q) return true;
  if (/^m?\d+$/.test(q)) return o.id.toLowerCase() === (q[0] === 'm' ? q : 'm' + q);
  return `${o.id} ${o.cat.name} ${o.cat.what} ${o.cat.con}`.toLowerCase().includes(q);
}
// [{ title, items, meta }] for the order: meta is the line under each name
function objGroups(list) {
  const night = selDay, kind = o => (o.cat.name ? `${o.cat.what} · ` : ''); // (an unnamed one shows its type as its name)
  const typeMeta = o => `${kind(o)}${o.cat.con}`;
  if (objSort === 'num') return [{ title: null, items: [...list].sort(byNum), meta: typeMeta }];
  if (objSort === 'type') return Messier.KINDS.map(([k, name]) => ({ title: name, items: list.filter(o => o.cat.kind === k).sort(byNum), meta: o => `${kind(o)}${o.cat.con} · mag ${o.cat.mag.toFixed(1)}` }));
  if (objSort === 'year') {
    const out = [];
    for (const o of [...list].sort((a, b) => a.bestDay - b.bestDay || byNum(a, b))) {
      const title = MONTH_NAME[rowDate(o.bestDay).getUTCMonth()];
      if (out[out.length - 1]?.title !== title) out.push({ title, items: [], meta: o => `midnight ~${dayLabel(o.bestDay)} · ${o.cat.con}` });
      out[out.length - 1].items.push(o);
    }
    return out;
  }
  if (objSort === 'rising') return risingGroups(list);
  // highest: by when each is highest on the picked night, by clock hour; those highest in the daylight last
  const t = o => transitHour(o.ra, night), dark = [], light = [], meta = o => `highest ${clock(night, t(o))} · ${o.cat.con}`;
  for (const o of list) (sunAlt(night, t(o)) < -0.833 ? dark : light).push(o);
  const out = byHour(night, [], dark.sort((a, b) => t(a) - t(b)).map(o => [o, t(o)]), { title: 'Highest in daylight', items: light.sort((a, b) => t(a) - t(b)), meta });
  for (const g of out) g.meta ||= meta;
  return out;
}
// runs of the same clock hour become groups, between groups that lead and one that tails
function byHour(night, leads, timed, tail) {
  const out = leads.filter(g => g.items.length);
  for (const [o, t] of timed) {
    const h = Math.floor(t + dstOf(night)), title = `${hm(h)}–${hm(h + 1)}`;
    if (out[out.length - 1]?.title !== title) out.push({ title, items: [], meta: timed.meta });
    out[out.length - 1].items.push(o);
  }
  if (tail.items.length) out.push(tail);
  return out;
}
// rising: when each comes up on the picked night; those that never set first, then those already up at sunset
// (soonest to set first), then by when each rises, and those rising after sunrise last
function risingGroups(list) {
  const night = selDay, sun = CROSS[0][night] || [T0, T1], SD = 24 / SID, never = [], up = [], timed = [], late = [];
  for (const o of list) {
    const tr = transitHour(o.ra, night), dec = o.dec * D2R, c = (Math.sin(o.horizon * D2R) - sinLat * Math.sin(dec)) / (cosLat * Math.cos(dec));
    if (c < -1) { never.push(o); continue; }
    if (c > 1) { late.push(o); continue; }
    const H = Math.acos(c) * R2D / 15 / SID;
    if (altAt(o, night, sun[0]) > o.horizon) { let set = tr + H; while (set < sun[0]) set += SD; while (set - SD >= sun[0]) set -= SD; up.push([o, set]); continue; }
    let rise = tr - H;
    while (rise < sun[0]) rise += SD;
    while (rise - SD >= sun[0]) rise -= SD;
    if (rise > sun[1]) late.push(o); else timed.push([o, rise]);
  }
  timed.sort((a, b) => a[1] - b[1]);
  const riseOf = new Map(timed), setOf = new Map(up);
  timed.meta = o => `rises ${clock(night, riseOf.get(o))} · ${o.cat.con}`;
  up.sort((a, b) => a[1] - b[1]);
  return byHour(night, [
    { title: 'Never sets', items: never.sort(byNum), meta: o => o.cat.con },
    { title: 'Up at sunset, setting', items: up.map(x => x[0]), meta: o => `sets ${clock(night, setOf.get(o))} · ${o.cat.con}` },
  ], timed, { title: 'Rises after sunrise', items: late, meta: o => o.cat.con });
}
const objsFolded = new Set(); // groups folded away, by order and title, for this visit
function renderObjs() {
  const q = $('objs-q').value.trim().toLowerCase(), list = MESSIER.filter(o => objMatches(o, q)), root = $('objs-list');
  for (const b of document.querySelectorAll('[data-sort]')) b.setAttribute('aria-pressed', String(b.dataset.sort === objSort));
  $('objs-hint').textContent = { night: `highest on the night of ${dayLabel(selDay)}`, rising: `rising on the night of ${dayLabel(selDay)}`, year: 'by when each is highest at midnight' }[objSort] || '';
  root.replaceChildren();
  if (!list.length) { root.append(Object.assign(document.createElement('p'), { className: 'objs-empty', textContent: 'No objects match.' })); syncObjs(); return; }
  for (const g of objGroups(list)) {
    if (!g.items.length) continue;
    const sec = document.createElement('section');
    sec.dataset.ids = g.items.map(o => o.id).join(' ');
    if (g.title) {
      // the box ticks the whole group; the title folds it away
      const head = document.createElement('div'), box = document.createElement('input'), fold = document.createElement('button'), n = document.createElement('span'), key = `${objSort}:${g.title}`;
      head.className = 'grp';
      box.type = 'checkbox';
      box.dataset.group = '1';
      box.setAttribute('aria-label', `All of ${g.title}`);
      fold.type = 'button';
      fold.className = 'fold';
      fold.setAttribute('aria-expanded', String(!objsFolded.has(key)));
      n.className = 'n';
      fold.append(g.title, n);
      fold.addEventListener('click', () => {
        const open = objsFolded.has(key);
        if (open) objsFolded.delete(key); else objsFolded.add(key);
        sec.classList.toggle('closed', !open);
        fold.setAttribute('aria-expanded', String(open));
      });
      sec.classList.toggle('closed', objsFolded.has(key));
      head.append(box, fold);
      sec.append(head);
    }
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const o of g.items) {
      const row = document.createElement('label'), box = document.createElement('input'), id = document.createElement('b'), nm = document.createElement('span'), meta = document.createElement('small');
      row.className = 'obj' + (rises(o) ? '' : ' never');
      box.type = 'checkbox';
      box.dataset.id = o.id;
      box.disabled = !rises(o);
      id.textContent = o.id;
      nm.className = 'nm' + (o.cat.name ? '' : ' plain');
      nm.textContent = objName(o);
      meta.textContent = rises(o) ? g.meta(o) : 'never rises here';
      row.append(box, id, nm, meta);
      grid.append(row);
    }
    sec.append(grid);
    root.append(sec);
  }
  syncObjs();
}
// the tick boxes, the group boxes (ticked, mixed or clear) and the counts, from what's on
const objOn = o => !!SHOW[o.keys[0]], objById = id => MESSIER.find(o => o.id === id);
function syncObjs() {
  const able = MESSIER.filter(rises), on = able.filter(objOn).length;
  $('objs-count').textContent = `${on} of ${able.length} drawn`;
  for (const box of document.querySelectorAll('#objs-list input[data-id]')) box.checked = objOn(objById(box.dataset.id));
  for (const sec of document.querySelectorAll('#objs-list section')) {
    const box = sec.querySelector('input[data-group]');
    if (!box) continue;
    const list = sec.dataset.ids.split(' ').map(objById).filter(rises), k = list.filter(objOn).length;
    box.checked = k === list.length && k > 0;
    box.indeterminate = k > 0 && k < list.length;
    sec.querySelector('.fold .n').textContent = `${k}/${list.length}`;
  }
}
// ticked or unticked: drawn or not (a picked one let go of)
function setObjs(ids, on) {
  setShowMany(ids.map(id => objById(id).keys[0]), on);
  if (sel?.messier && !objOn(sel)) select(null);
}
function openObjs() {
  showPanel('objs');
  renderObjs();
}
$('objs-list').addEventListener('change', e => {
  const box = e.target;
  if (box.dataset.id) setObjs([box.dataset.id], box.checked);
  else if (box.dataset.group) setObjs(box.closest('section').dataset.ids.split(' '), box.checked);
});
const listedObjs = () => [...document.querySelectorAll('#objs-list input[data-id]')].map(b => b.dataset.id);
$('objs-all').addEventListener('click', () => setObjs(listedObjs(), true));
$('objs-none').addEventListener('click', () => setObjs(listedObjs(), false));
$('objs-clear').addEventListener('click', () => setObjs(MESSIER.map(o => o.id), false)); // (all of them, not just those listed)
$('objs-q').addEventListener('input', renderObjs);
for (const b of document.querySelectorAll('[data-sort]')) b.addEventListener('click', () => {
  objSort = b.dataset.sort;
  try { localStorage.setItem(`${STORE}-sort`, objSort); } catch {}
  renderObjs();
  $('objs-list').scrollTop = 0;
});
$('objs-close').addEventListener('click', () => showPanel(null));

// ---------- location: search (Open-Meteo geocoding, which also gives the time zone), a recent place, a latitude and ----------
// longitude (its time zone from Open-Meteo's forecast service), or the device's own position
const fmtLatLon = (lat, lon) => `${Math.abs(lat).toFixed(2)}°${lat < 0 ? 'S' : 'N'} ${Math.abs(lon).toFixed(2)}°${lon < 0 ? 'W' : 'E'}`;
// a place's region, latitude and longitude (unless they're its name) and time zone, after its name if asked
const placeLine = (p, named) => { const ll = fmtLatLon(p.lat, p.lon); return [named && p.name, p.where, ll !== p.name && ll, p.zone].filter(Boolean).join(' · '); };
function showPlace() {
  $('placebtn').textContent = $('place-name').textContent = PLACE.name;
  $('place-now').textContent = `Now: ${placeLine(PLACE, true)}`;
  $('ll-lat').placeholder = `${PLACE.lat.toFixed(2)} or ${fmtLatLon(PLACE.lat, PLACE.lon).split(' ')[0]}`;
  $('ll-lon').placeholder = `${PLACE.lon.toFixed(2)} or ${fmtLatLon(PLACE.lat, PLACE.lon).split(' ')[1]}`;
  showRecent();
}
// the places used lately, newest first, remembered: one per spot (to about a kilometre), the one in use not listed
const RECENT_MAX = 8, spot = p => `${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
let recent = [];
try {
  const r = JSON.parse(localStorage.getItem('planet-calendar-places'));
  if (Array.isArray(r)) recent = r.filter(p => p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && typeof p.name === 'string' && typeof p.zone === 'string');
} catch {}
const saveRecent = () => { try { localStorage.setItem('planet-calendar-places', JSON.stringify(recent)); } catch {} };
function remember(...ps) {
  for (const p of ps.reverse()) recent = [p, ...recent.filter(q => spot(q) !== spot(p))];
  recent = recent.slice(0, RECENT_MAX + 1);
  saveRecent();
}
function showRecent() {
  const list = $('place-recent'), shown = recent.filter(p => spot(p) !== spot(PLACE)).slice(0, RECENT_MAX);
  list.replaceChildren();
  $('recent-h').hidden = !shown.length;
  for (const p of shown) {
    const li = document.createElement('li'), b = document.createElement('button'), small = document.createElement('small'), rm = document.createElement('button');
    b.type = rm.type = 'button';
    b.textContent = p.name;
    small.textContent = placeLine(p);
    b.append(small);
    b.addEventListener('click', () => applyPlace(p));
    rm.className = 'x rm';
    rm.textContent = '×';
    rm.setAttribute('aria-label', `Forget ${p.name}`);
    rm.addEventListener('click', () => { recent = recent.filter(q => q !== p); saveRecent(); showRecent(); });
    li.append(b, rm);
    list.append(li);
  }
}
function applyPlace(p) {
  const picked = rowDate(selDay);
  remember(p, PLACE); // the one left too, so it can be had back
  setPlace(p);
  try { localStorage.setItem('planet-calendar-place', JSON.stringify(p)); } catch {}
  // across the equator, solstice to solstice and equinox to equinox start half a year apart: the run holding the picked night
  if (range !== 'today') YEAR = periodYear(range, picked.getTime());
  setRange(range);
  keepPicked(picked);
  showPlace();
  refreshObjs();
  if (sel && !lineOn(sel)) select(null);
  else if (sel) setMoment(selDay, moment.t);
  $('place-results').replaceChildren();
  $('place-msg').textContent = '';
  showPanel(null);
  redraw();
}
$('place-form').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('place-q').value.trim(), list = $('place-results'), msg = $('place-msg');
  if (!q) return;
  list.replaceChildren();
  msg.textContent = 'Searching…';
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
    if (!r.ok) throw new Error(r.status);
    const found = ((await r.json()).results || []).filter(x => x.timezone);
    msg.textContent = found.length ? '' : `No places found for “${q}”.`;
    for (const x of found) {
      const li = document.createElement('li'), b = document.createElement('button'), small = document.createElement('small');
      b.type = 'button';
      b.textContent = x.name;
      const where = [x.admin1, x.country].filter(Boolean).join(', ');
      small.textContent = `${where} · ${fmtLatLon(x.latitude, x.longitude)}`;
      b.append(small);
      b.addEventListener('click', () => applyPlace({ name: x.name, where, lat: x.latitude, lon: x.longitude, zone: x.timezone }));
      li.append(b);
      list.append(li);
    }
  } catch {
    msg.textContent = "Couldn't reach the place search. Check your connection and try again.";
  }
});
$('place-here').addEventListener('click', () => {
  const msg = $('place-msg');
  if (!navigator.geolocation) { msg.textContent = "This browser can't share its location."; return; }
  msg.textContent = 'Finding you…';
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => applyPlace({ name: 'My location', lat: +coords.latitude.toFixed(3), lon: +coords.longitude.toFixed(3), zone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    err => { msg.textContent = err.code === 1 ? 'Location access was turned down.' : "Couldn't find your location."; },
    { timeout: 10000, maximumAge: 6e5 });
});
// degrees from what's typed: 53.35, -6.26, 53.35N, 6.26 W, 53°21′N, 53 21 0 N. NaN if it isn't one, or names the
// other axis's hemisphere.
function parseDeg(s, pos, neg) {
  s = s.trim().toUpperCase().replace(/−/g, '-');
  const nums = s.match(/\d+(?:[.,]\d+)?/g), letters = s.replace(/[^A-Z]/g, '');
  if (!nums || nums.length > 3 || letters.length > 1 || (letters && letters !== pos && letters !== neg)) return NaN;
  if (/[^\d\s.,°'′"″NSEW+-]/.test(s) || (nums.length > 1 && nums.slice(0, -1).some(n => /[.,]/.test(n)))) return NaN;
  const [d, m = 0, sec = 0] = nums.map(n => +n.replace(',', '.'));
  if (m >= 60 || sec >= 60) return NaN;
  return (s.startsWith('-') || letters === neg ? -1 : 1) * (d + m / 60 + sec / 3600);
}
// both pasted into the latitude's box: split at a semicolon, after its N or S, at a comma between decimals with points
// (or followed by a space), or between two bare numbers
function splitPair(s) {
  let m;
  if (s.includes(';')) return s.split(';');
  if ((m = s.match(/^(.*?\d.*?[NS])[\s,]*(.+)$/i)) && /\d/.test(m[2])) return [m[1], m[2]];
  if ((m = s.match(/^(.*?\d),\s*(.+)$/)) && (s.includes('.') || /,\s/.test(s))) return [m[1], m[2]];
  if ((m = s.trim().match(/^([-−+]?\d+(?:\.\d+)?)\s+([-−+]?\d+(?:\.\d+)?)$/))) return [m[1], m[2]];
  return [s, ''];
}
// the time zone at a spot: the one there, or out at sea (or offline) the hour nearest its longitude's solar time
async function zoneAt(lat, lon) {
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=1`);
    const z = r.ok ? (await r.json()).timezone : null;
    if (z) { new Intl.DateTimeFormat('en-US', { timeZone: z }); return z; }
  } catch {}
  const h = Math.round(lon / 15);
  return h ? `Etc/GMT${h > 0 ? '-' : '+'}${Math.abs(h)}` : 'UTC';
}
$('ll-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('ll-msg');
  let a = $('ll-lat').value, b = $('ll-lon').value;
  if (!b.trim()) [a, b] = splitPair(a);
  const lat = parseDeg(a, 'N', 'S'), lon = parseDeg(b, 'E', 'W');
  if (!(Math.abs(lat) <= 90)) { msg.textContent = 'Latitude: degrees north or south, up to 90 (53.35, 53.35N, or −33.87 for 33.87°S).'; return; }
  if (!(Math.abs(lon) <= 180)) { msg.textContent = 'Longitude: degrees east or west, up to 180 (18.96, 18.96E, or −6.26 for 6.26°W).'; return; }
  msg.textContent = 'Finding its time zone…';
  const p = { name: $('ll-name').value.trim() || fmtLatLon(lat, lon), lat: +lat.toFixed(4), lon: +lon.toFixed(4) };
  p.zone = await zoneAt(p.lat, p.lon);
  msg.textContent = '';
  $('ll-form').reset();
  $('place-ll').open = false;
  applyPlace(p);
});

// ---------- the sky view: a night's row morphs into the sky at one moment, then sky.html takes over ----------
// sky.html runs in a frame over the chart, loaded only when asked for. The morph is drawn here, on the chart's canvas,
// and ends on exactly the picture the sky view opens with: its camera (a perspective view from the ground, looking at
// v.az, v.alt with a vertical field of v.fov) and its positions (from planets.js, as here) are copied below.
function skyAltAz(o, jd) {
  const [ra, dec] = o.radec(jd), H = (lstAt(jd) - ra) * 15 * D2R, dc = dec * D2R;
  return [Math.asin(sinLat * Math.sin(dc) + cosLat * Math.cos(dc) * Math.cos(H)) * R2D, azimuth(ra, dec, jd)];
}
// screen position of a direction in the sky view, and whether it is in front of the camera
function skyProject(alt, az, v) {
  const a = alt * D2R, z = (az - v.az) * D2R, p = v.alt * D2R;
  const x = Math.cos(a) * Math.sin(z), y = Math.sin(a), f = Math.cos(a) * Math.cos(z);
  const fw = f * Math.cos(p) + y * Math.sin(p), up = y * Math.cos(p) - f * Math.sin(p), k = H / 2 / Math.tan(v.fov / 2 * D2R);
  return [W / 2 + x / fw * k, H / 2 - up / fw * k, fw > 0.05];
}
// the sky view's colours by the Sun's altitude: zenith, horizon, ground
const SKY_KEYS = [[-18, '#010308', '#070e1b', '#010204'], [-12, '#030915', '#0f1a2f', '#020306'], [-6, '#08142c', '#223354', '#04060a'],
  [-0.8, '#173058', '#57709d', '#090c12'], [8, '#3a64a6', '#9db6d8', '#1b2129']];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function skyColours(sunA) {
  let i = 0;
  while (i < SKY_KEYS.length - 2 && sunA > SKY_KEYS[i + 1][0]) i++;
  const a = SKY_KEYS[i], b = SKY_KEYS[i + 1], t = clamp((sunA - a[0]) / (b[0] - a[0]), 0, 1);
  return [1, 2, 3].map(k => mix(hexRgb(a[k]), hexRgb(b[k]), t));
}
const midDark = d => { const c = CROSS[3][d] || CROSS[2][d] || CROSS[1][d] || CROSS[0][d] || [22, 26], m = (c[0] + c[1]) / 2; return clamp(m > T1 ? m - 24 : m, T0, T1); };
const msAt = (d, t) => (jdAt(d, t) - 2440587.5) * DAY;
let morph = null, skyBack = null;
const MORPH_MS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1300;
// where the sky view looks: at the picked planet if it's up, else toward the equator
function skyView(o, d, t) {
  const v = { az: LAT >= 0 ? 180 : 0, alt: 30, fov: matchMedia('(orientation: portrait)').matches ? 72 : 58 };
  if (o) { const [alt, az] = skyAltAz(o, jdAt(d, t)); if (alt > 5) { v.az = az; v.alt = clamp(alt, 15, 65); } }
  return v;
}
// each drawn body the sky view knows (the planets): from where its solid line crosses the night's row to where it stands
// in the sky
function morphDots(m) {
  const jd = jdAt(m.d, m.t), dk = Math.pow(clamp((-0.833 - sunAlt(m.d, m.t)) / 17.167, 0, 1), 0.6);
  m.dk = dk;
  m.dots = SKY_BODIES.filter(isShown).map(o => {
    const tr = o.transit[m.d], onRow = lineAt(o, 'transit', m.d) != null, [alt, az] = skyAltAz(o, jd), [ex, ey, front] = skyProject(alt, az, m.v), isSel = o === m.o;
    return { o, tr: clamp(tr, T0, T1), a0: onRow ? 1 : 0, ex, ey, front, up: alt > 0, a1: !front ? 0 : alt > 0 ? (isSel ? 1 : 0.3 + 0.6 * dk) : (isSel ? 0.7 : 0.2 + 0.15 * dk), isSel };
  });
}
function drawMorph() {
  const m = morph, e = m.p, v = m.v, rowY = Y(m.d + 0.5), tf = Math.tan(v.fov / 2 * D2R), pr = v.alt * D2R;
  const hy = H / 2 * (1 + Math.tan(pr) / tf), shift = (1 - e) * (rowY - hy); // the horizon starts on the row
  const [zen, hor, gnd] = skyColours(sunAlt(m.d, m.t));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = clamp(e * 1.5, 0, 1);
  for (let y = 0; y < H; y += 3) {
    const yn = 1 - 2 * (y + 1.5 - shift) / H, dy = (yn * tf * Math.cos(pr) + Math.sin(pr)) / Math.hypot(1, yn * tf);
    const sm = clamp(-dy / 0.16, 0, 1), c = dy < 0 ? mix(hor.map(x => x * 0.45), gnd, sm * sm * (3 - 2 * sm)).map((x, i) => x + [36, 31, 25][i]) : mix(hor, zen, Math.sqrt(dy));
    ctx.fillStyle = `rgb(${c.map(Math.round).join(',')})`;
    ctx.fillRect(0, y, W, 3);
  }
  // the night's row, lifting off as the horizon
  ctx.globalAlpha = (1 - e) * clamp(e * 6, 0, 1);
  ctx.strokeStyle = ACCENT; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, hy + shift); ctx.lineTo(W, hy + shift); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 13px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  ctx.fillStyle = 'rgb(142, 155, 176)';
  ctx.globalAlpha = 0.75 * e * e * (0.45 + 0.55 * m.dk);
  for (const [name, az] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]]) {
    const [x, y, front] = skyProject(-3.5, az, v);
    if (front) ctx.fillText(name, x, y + shift);
  }
  ctx.textAlign = 'left';
  ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  for (const q of m.dots) {
    const sx = X(q.tr), a = q.a0 + (q.a1 - q.a0) * e;
    if (a < 0.01) continue;
    const x = q.front ? sx + (q.ex - sx) * e : sx, y = q.front ? rowY + (q.ey - rowY) * e : rowY;
    ctx.globalAlpha = a;
    ctx.fillStyle = ctx.strokeStyle = q.o.color;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.4 * e, 0, Math.PI * 2);
    if (q.o.messier) { ctx.lineWidth = 1.2; ctx.stroke(); } else ctx.fill(); // (a Messier object a ring, as in the sky view)
    if (q.isSel) { ctx.globalAlpha = a * e; ctx.strokeStyle = ACCENT; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 1 + 9.5 * e, 0, Math.PI * 2); ctx.stroke(); }
    const la = clamp((e - 0.6) / 0.4, 0, 1) * (q.a1 > 0 ? 1 : 0) * (0.45 + 0.55 * m.dk) * (q.up ? 1 : 0.55);
    if (la > 0.01) { ctx.globalAlpha = la; ctx.fillStyle = q.o.color; ctx.fillText(q.o.id, x + (q.isSel ? 15 : 10), y + 0.5); }
  }
  ctx.globalAlpha = 1;
}
// run the morph toward the sky (dir 1) or back to the chart (dir -1), then call done
function runMorph(dir, done) {
  const m = morph, t0 = performance.now(), from = m.p;
  cancelAnimationFrame(m.raf);
  const step = now => {
    const k = clamp((now - t0) / MORPH_MS, 0, 1), u = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    m.p = dir > 0 ? from + (1 - from) * u : from * (1 - u);
    draw();
    if (k < 1) m.raf = requestAnimationFrame(step); else done();
  };
  m.raf = requestAnimationFrame(step);
}
function openSkyAt(d) {
  if (morph) return;
  // iPhones share the compass and tilt sensors only when asked during a tap, and this is the tap: asking here lets
  // the sky view hold the sky in its true position from the start (unless its compass was turned off)
  try {
    if (coarse && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'
      && localStorage.getItem('planet-sky-compass') !== '0') DeviceOrientationEvent.requestPermission().catch(() => {});
  } catch {}
  d = clamp(d, 1, N);
  const o = sel?.sky && isShown(sel) ? sel : null, t = sel && moment && moment.d === d ? moment.t : midDark(d);
  if (Y(d + 0.5) < plot.y + 12 || Y(d + 0.5) > plot.y + plot.h - 12) centreOn(d);
  const v = skyView(o, d, t), f = document.createElement('iframe');
  const q = new URLSearchParams({ embed: 1, lat: LAT, lon: LON, zone: PLACE.zone, t: Math.round(msAt(d, t)), az: v.az.toFixed(3), alt: v.alt.toFixed(3) });
  if (o) q.set('obj', o.id);
  const mes = MESSIER.filter(isShown); // (the Messier objects drawn: their numbers, or all)
  q.set('m', mes.length === MESSIER.length ? 'all' : mes.map(x => x.id.slice(1)).join(','));
  f.id = 'skyframe';
  f.title = 'Sky view';
  f.allow = 'accelerometer; gyroscope; magnetometer';
  f.src = `${BASE}sky.html?${q}`;
  document.body.append(f);
  morph = { d, t, o, v, p: 0, raf: 0, frame: f, ready: false, arrived: false };
  morphDots(morph);
  showPanel(null);
  hoverPt = null; hov = null; hovG = null; $('hover').hidden = true; skyTip(null);
  document.body.classList.add('morphing');
  try { history.pushState({ sky: true }, ''); } catch {}
  const reveal = () => { if (morph && morph.arrived && morph.ready) f.classList.add('on'); };
  morph.reveal = reveal;
  runMorph(1, () => { morph.arrived = true; reveal(); });
  setTimeout(() => { if (morph && morph.frame === f) { morph.ready = true; reveal(); } }, MORPH_MS + 6000); // show it even if it never reports in
}
// back from the sky view: take up the moment and object it was left on, and morph from where its camera was looking
function closeSky() {
  const m = morph, b = skyBack;
  if (!m || m.closing) return;
  m.closing = true;
  skyBack = null;
  if (b) {
    const u = (b.t / DAY + 2440587.5 - JD0) * 24 + STD, d = Math.floor((u - T0) / 24) + 1, t = Math.min(u - (d - 1) * 24, T1);
    if (d >= 1 && d <= N) { m.d = selDay = d; m.t = t; }
    const o = b.obj ? SKY_BODIES.find(x => x.id === b.obj && isShown(x)) : null;
    if (o || sel?.sky) sel = o || null; // a planet, as left in the sky view; any other focus kept
    m.o = sel?.sky ? sel : null;
    if (sel) setMoment(m.d, m.t);
    $('card').hidden = !sel;
    if (Number.isFinite(b.az) && Number.isFinite(b.alt)) m.v = { az: b.az, alt: clamp(b.alt, -60, 85), fov: Number.isFinite(b.fov) ? b.fov : m.v.fov };
    if (Y(m.d + 0.5) < plot.y + 12 || Y(m.d + 0.5) > plot.y + plot.h - 12) centreOn(m.d);
    refreshObjs();
  }
  morphDots(m);
  m.p = 1;
  draw();
  m.frame.classList.remove('on');
  setTimeout(() => m.frame.remove(), 400);
  setTimeout(() => runMorph(-1, () => {
    morph = null;
    document.body.classList.remove('morphing');
    if (sel) DIALOGS.card.open();
    redraw();
  }), m.frame.classList.contains('on') ? 0 : 150);
}
window.addEventListener('message', e => {
  if (!morph || e.source !== morph.frame.contentWindow || !e.data) return;
  if (e.data.type === 'sky-ready') { morph.ready = true; morph.reveal(); }
  else if (e.data.type === 'sky-back') { skyBack = e.data; if (history.state && history.state.sky) history.back(); else closeSky(); }
});
window.addEventListener('popstate', () => { if (morph) closeSky(); });
$('skybtn').addEventListener('click', () => openSkyAt(sel && moment ? moment.d : selDay));
// the printed poster (poster/) in a new tab, as an export of the chart as it is: its place, its nights (a calendar year,
// or from the range's first night up to the day after its last), its hours, and what's on in its menus (&show=, by
// their names: the poster draws what it can of them). Now, the 24 hours round the moment, becomes the nearer of the
// poster's whole days: noon to noon round midnight, or midnight to midnight round noon.
if (EDITION.poster) $('posterbtn').addEventListener('click', () => {
  const q = new URLSearchParams({ name: PLACE.name, lat: PLACE.lat, lon: PLACE.lon, zone: PLACE.zone }), iso = ms => new Date(ms).toISOString().slice(0, 10);
  if (range === 'year') q.set('year', YEAR); else { q.set('from', iso(START)); q.set('to', iso(START + N * DAY)); }
  const mid = mod((T0 + T1) / 2, 24), hours = HOURS === 'now' ? (mid >= 6 && mid < 18 ? 'midnight' : 'day') : HOURS;
  if (hours !== 'night') q.set('hours', hours);
  const show = Object.keys(SHOW).filter(k => SHOW[k]).join(','); // (the names need no escaping)
  q.set('edition', EDITION.id); // (the poster's way back, and the address printed on it)
  open(`${BASE}poster/${location.protocol === 'file:' ? 'index.html' : ''}?${q}&show=${show}`, '_blank', 'noopener');
});
$('c-sky').addEventListener('click', () => openSkyAt(moment.d));

// ---------- the dome: the whole sky at one moment, in a window of its own ----------
// The sky as on a map, as the card's dial is: the point overhead in the middle, the horizon at the rim, north at the
// top and east on the right, the altitude falling off evenly to the rim (rings at 30° and 60°). It
// shows what the chart draws: the Sun always, the Moon and the Milky Way with anything of theirs drawn, and the planets
// drawn. What's under the horizon shows through the ground, hollow and faint: mirrored up into the dome, as if the sky
// were a glass globe seen from straight above. The Milky Way is its plane, a great circle round the sky: a broad band
// with a bold line above the horizon and a thin dashed one below, its centre (Sagittarius A*) a dot on it and its pole
// a small cross. It follows the pointer over the chart, a tap, or the picked planet's moment; with none of those yet
// (or once that's off the rows), now, or the middle of the picked night.
let domeOn = false, domeMs = null, domeSig = '', domeQueued = false;
try { domeOn = localStorage.getItem(`${STORE}-dome`) === '1'; } catch {}
// a moment (ms) as a row and an hour of it; whether it's on the chart's rows
const rowAtMs = ms => { const u = (ms / DAY + 2440587.5 - JD0) * 24 + STD, d = Math.floor((u - T0) / 24) + 1; return { d, t: u - (d - 1) * 24 }; };
const inRows = ms => ms >= msAt(1, T0) && ms <= msAt(N, T1);
const domeTime = () => domeMs ?? (inRows(Date.now()) ? Date.now() : msAt(selDay, midDark(selDay)));
function domeAt(d, t) { domeMs = msAt(Math.floor(d), t); requestDome(); }
function requestDome() {
  if (!domeOn || domeQueued) return;
  domeQueued = true;
  requestAnimationFrame(() => { domeQueued = false; drawDome(); });
}
// the horizon's directions at a moment, as unit vectors in the equatorial frame of date: overhead, north and east
function horizonFrame(jd) {
  const th = lstAt(jd) * 15 * D2R, c = Math.cos(th), s = Math.sin(th);
  return { up: [cosLat * c, cosLat * s, sinLat], north: [-sinLat * c, -sinLat * s, cosLat], east: [-s, c, 0] };
}
// a direction's [altitude, azimuth from north through east], in degrees
const altAzOf = (f, v) => [Math.asin(clamp(dot3(f.up, v), -1, 1)) * R2D, mod(Math.atan2(dot3(f.east, v), dot3(f.north, v)) * R2D, 360)];
// its sky by the Sun's height: night blue, lighter through the twilight into a muted daytime blue (deep enough that
// the pale colours still show)
const DOME_SKY = [[-18, [10, 18, 34]], [-12, [14, 25, 46]], [-6, [22, 36, 62]], [-0.8, [34, 52, 86]], [8, [46, 74, 118]]];
function domeSky(a) {
  let i = 0;
  while (i < DOME_SKY.length - 2 && a > DOME_SKY[i + 1][0]) i++;
  const [a0, c0] = DOME_SKY[i], [a1, c1] = DOME_SKY[i + 1];
  return mix(c0, c1, clamp((a - a0) / (a1 - a0), 0, 1)).map(Math.round);
}
// a curve through pts ([x, y, strength 0–1]) stroked a stretch at a time at each stretch's strength (none: left out),
// its dashes, if any, running on unbroken from one stretch to the next
function strokeRuns(g, pts) {
  const k = i => Math.round((pts[i][2] + pts[i + 1][2]) * 4) / 8;
  let len = 0;
  for (let i = 0; i < pts.length - 1;) {
    const a = k(i), start = len;
    g.beginPath(); g.moveTo(pts[i][0], pts[i][1]);
    for (; i < pts.length - 1 && k(i) === a; i++) { g.lineTo(pts[i + 1][0], pts[i + 1][1]); len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); }
    if (a > 0) { g.globalAlpha = a; g.lineDashOffset = start; g.stroke(); }
  }
  g.globalAlpha = 1;
}
function drawDome() {
  const c = $('dome-sky');
  if (!domeOn || !c.clientWidth) return;
  const ms = domeTime(), sig = [Math.round(ms / 6e4), domeMs == null, LAT, LON, JSON.stringify(SHOW), ALLDAY, sel && sel.id, dpr, c.clientWidth].join('|');
  if (sig === domeSig) return; // nothing it shows has changed
  domeSig = sig;
  const jd = ms / DAY + 2440587.5, f = horizonFrame(jd);
  const [g, w, h] = fitCanvas(c), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 16;
  // east on the right, as on a map; under the horizon (mirror), where it would show through the ground
  const P = (alt, az, mirror) => { const r = R * (90 - (mirror ? -alt : alt)) / 90, a = az * D2R; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  const disc = () => { g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); };
  const compass = z => COMPASS[Math.round(z / 22.5) % 16];
  const [sunA, sunZ] = altAzOf(f, sunVec(jd));
  // the sky, a little lighter toward the horizon, with a glow toward the Sun from late twilight on
  g.save();
  disc(); g.fillStyle = `rgb(${SHOW.atmosphere ? domeSky(sunA) : DOME_SKY[0][1]})`; g.fill(); g.clip(); // night throughout without the atmosphere
  let grad = g.createRadialGradient(cx, cy, 0, cx, cy, R);
  grad.addColorStop(0, 'rgba(160, 180, 210, 0)'); grad.addColorStop(1, 'rgba(160, 180, 210, 0.08)');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  if (SHOW.atmosphere && sunA > -18) {
    const [sx, sy] = P(sunA, sunZ, sunA < 0), k = clamp((sunA + 18) / 16, 0, 1) * (sunA > 10 ? 0.5 : 1);
    grad = g.createRadialGradient(sx, sy, 0, sx, sy, R * 1.1);
    grad.addColorStop(0, `rgba(255, 186, 128, ${0.3 * k})`); grad.addColorStop(1, 'rgba(255, 186, 128, 0)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  }
  // the compass lines, and rings at 30° and 60° up
  g.strokeStyle = 'rgba(147, 160, 181, 0.28)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
  g.setLineDash([3, 3]);
  g.beginPath(); for (const a of [30, 60]) { const r = R * (90 - a) / 90; g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2); } g.stroke();
  g.setLineDash([]);
  g.restore();
  // what the groups draw under the rim (the Milky Way), with their bodies; the horizon; then the Sun and the other groups' bodies
  const bodies = [];
  for (const gr of ACTIVE) gr.domeSky?.({ g, f, P, R, disc, bodies, jd });
  disc(); g.strokeStyle = 'rgba(147, 160, 181, 0.6)'; g.lineWidth = 1.2; g.stroke(); // the horizon
  const g0 = (357.528 + 0.9856003 * (jd - 2451545)) * D2R; // the Sun's mean anomaly, for its distance
  bodies.push({ name: 'Sun', alt: sunA, az: sunZ, color: '#ffe9b0', r: 6, rank: sel === SUN ? 9 : 5, picked: sel === SUN, sun: true, rise: -0.833, dist: 1.00014 - 0.01671 * Math.cos(g0) - 0.00014 * Math.cos(2 * g0) });
  for (const gr of ACTIVE) bodies.push(...(gr.domeBodies?.(f, jd) || []));
  for (const b of bodies) { b.up = b.alt > (b.rise ?? HORIZON); [b.x, b.y] = P(b.alt, b.az, !b.up); } // up as the chart has it rising
  // under the horizon first, hollow and faint; then the rest by distance, farthest first, so each covers what's behind
  // it: the galactic centre, the planets, the Sun, then the Moon. Mercury and Venus come in front of the Sun only while
  // they're nearer than it. The focused body's ring goes over the lot.
  for (const b of [...bodies].sort((a, b) => a.up - b.up || b.dist - a.dist)) {
    if (b.cross) { // a pole: a cross, on a dark edge; under the horizon thin and faint
      const cr = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(b.x - b.r, b.y); g.lineTo(b.x + b.r, b.y); g.moveTo(b.x, b.y - b.r); g.lineTo(b.x, b.y + b.r); g.stroke(); };
      g.lineCap = 'round';
      if (b.up) { cr(4.2, 'rgba(7, 13, 26, 0.85)'); cr(2, b.color); } else { g.globalAlpha = 0.6; cr(1.2, b.color); g.globalAlpha = 1; }
      g.lineCap = 'butt';
      continue;
    }
    g.beginPath(); g.arc(b.x, b.y, b.up ? b.r : b.r - 0.8, 0, Math.PI * 2);
    if (b.ring && b.up) { g.strokeStyle = 'rgba(7, 13, 26, 0.85)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = b.color; g.lineWidth = 1.2; g.stroke(); continue; } // (a Messier object)
    if (!b.up) { g.globalAlpha = 0.6; g.strokeStyle = b.color; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1; continue; }
    if (b.sun) { g.shadowColor = 'rgba(255, 186, 90, 0.95)'; g.shadowBlur = 12; }
    g.fillStyle = b.color; g.fill();
    g.shadowBlur = 0;
    if (!b.sun) { g.strokeStyle = 'rgba(7, 13, 26, 0.85)'; g.lineWidth = 1.2; g.stroke(); }
  }
  for (const b of bodies) if (b.picked && b.up) { g.strokeStyle = ACCENT; g.lineWidth = 1.5; g.beginPath(); g.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2); g.stroke(); }
  // names, placed greedily (the picked planet first, then what's up, the Sun and Moon before the rest) beside, before,
  // over or under each, clear of the dots, the compass letters and each other
  g.font = '500 9.5px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  g.textBaseline = 'middle'; g.textAlign = 'left';
  const C = [['N', cx, cy - R - 9], ['S', cx, cy + R + 9], ['E', cx + R + 9, cy], ['W', cx - R - 9, cy]];
  const boxes = [...bodies.map(b => ({ x: b.x - b.r, y: b.y - b.r, w: 2 * b.r, h: 2 * b.r })), ...C.map(([, x, y]) => ({ x: x - 6, y: y - 6, w: 12, h: 12 }))];
  const clash = q => q.x < 1 || q.y < 1 || q.x + q.w > w - 1 || q.y + q.h > h - 1 || boxes.some(o => q.x < o.x + o.w && o.x < q.x + q.w && q.y < o.y + o.h && o.y < q.y + q.h);
  for (const b of [...bodies].sort((a, b) => b.rank === 9 ? 1 : a.rank === 9 ? -1 : b.up - a.up || b.rank - a.rank)) {
    const tw = g.measureText(b.name).width, s = b.r + 3;
    for (const [x, y] of [[b.x + s, b.y], [b.x - s - tw, b.y], [b.x - tw / 2, b.y - s - 6], [b.x - tw / 2, b.y + s + 6]]) {
      const q = { x: x - 1, y: y - 6, w: tw + 2, h: 12 };
      if (clash(q)) continue;
      boxes.push(q);
      g.globalAlpha = b.up ? 1 : 0.6;
      g.lineWidth = 3; g.strokeStyle = 'rgba(7, 13, 26, 0.85)'; g.strokeText(b.name, x, y + 0.5);
      g.fillStyle = b.color; g.fillText(b.name, x, y + 0.5);
      break;
    }
  }
  g.globalAlpha = 1;
  g.font = '600 10px "IBM Plex Mono", ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.fillStyle = SOFT;
  for (const [t, x, y] of C) g.fillText(t, x, y + 0.5);
  // when (on the clocks there), and in words: the sky, the Sun, and the Milky Way's tilt and centre
  const mr = Math.round(ms / 6e4) * 6e4, at = new Date(mr + zoneOffset(mr) * 3.6e6);
  $('dome-when').textContent = `${domeMs == null ? 'now · ' : ''}${MON[at.getUTCMonth()]} ${at.getUTCDate()} ${hm(at.getUTCHours() + at.getUTCMinutes() / 60)}`;
  const cap = [`${SKY_PHRASE[skyIndex(sunA)]} · Sun ${sunA <= -0.833 ? `${Math.max(1, Math.round(-sunA))}° down` : sunA < 0.5 ? `on the horizon ${compass(sunZ)}` : `${Math.round(sunA)}° up ${compass(sunZ)}`}`];
  for (const gr of ACTIVE) { const line = gr.domeCaption?.(f); if (line) cap.push(line); } // (the Milky Way's)
  $('dome-cap').textContent = cap.join('\n');
}
function showDome(on) {
  domeOn = on;
  try { localStorage.setItem(`${STORE}-dome`, on ? '1' : '0'); } catch {}
  $('dome').hidden = !on;
  $('domebtn').setAttribute('aria-pressed', String(on));
  domeSig = '';
  if (on) { skyTip(null); DIALOGS.dome.open(); drawDome(); } // (the dome shows what the sky by the pointer would, larger)
  redraw(); // the marker for its moment
}
$('domebtn').addEventListener('click', () => showDome(!domeOn));
$('labelsbtn').addEventListener('click', () => setShow('labels', !SHOW.labels));
$('dome-close').addEventListener('click', () => showDome(false));

if (range !== 'today') YEAR = periodYear(range, tonight);
setRange(range);
selDay = HOURS === 'now' ? nowRow() : todayRow;
showPlace();
refreshObjs();

window.addEventListener('resize', resize);
resize();
if (domeOn) showDome(true);
// the names' widths again, once the fonts are in
document.fonts && Promise.all([document.fonts.ready, document.fonts.load(FONT_I).catch(() => {})]).then(() => { for (const o of [...BODIES, ...ACTIVE.flatMap(g => (g.planes || []).flatMap(p => p.parts))]) o.tw = {}; domeSig = ''; redraw(); });
