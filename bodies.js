// ---------- the bodies ----------
// Everything the chart draws through the nights is a body, and every body is described in the same way, whatever it is,
// by three things:
//
//   shape   'point': one direction in the sky (a planet, the Moon, the Sun, the galactic centre or a pole; a star or a
//           Messier object would be one); 'plane': a great circle round the sky, known by its pole (the Milky Way's
//           plane; the ecliptic would be one); 'area': a stretch of sky, sampled as points weighted by how bright
//           each is (the Milky Way's band or its core; none drawn yet); 'group': others together (each of the bar's
//           menus is one: the Sun, the Moon, the planets, the Milky Way)
//   motion  'fixed': a right ascension and declination, precessed to the chart's years, so its height goes by the
//           sidereal time alone and its lines run parallel (fixedPoint); 'table': an ephemeris, sampled through the
//           rows (the planets); 'own': worked out its own way (the Sun, the Moon); 'derived': from other bodies (the
//           plane, from its pole; the anticentre is the centre's opposite)
//   light   'day': it makes the daylight (the Sun); 'night': it lights the night sky (the Moon); 'bright': seen once
//           the Sun is 6° down (the five bright planets); 'faint': seen only in full darkness (Uranus, Neptune, the
//           galactic centre); null: a point of reference that gives no light (the galactic poles, the anticentre):
//           never "seen", and rising and setting at 0°
//
// The chart only ever asks a body about these and the rest below, never which body it is, so a new one is a matter of
// describing it. A point also has its name on the chart (id); its row in its menu's Height matrix (name, color, and
// whose, for "all of …'s options"); its options there, as SHOW's names (keys: highest, rise/set, shading, contours),
// and which are on to begin with (on); horizon, the height it rises at; how its lines are drawn (style: 'line', or
// the Sun's or the Moon's own); pickable, if a tap or the pointer on its line picks it; sky, if the sky view
// (sky.html) knows it; and, worked out with the rows, its transit, rise and set (an hour on each row) and lines (their
// unbroken runs). It answers radec(jd), [right ascension in hours, declination in degrees] of date; alt(d, t), its
// height at hour t of row d, where that isn't simply from where it is (o.v for a fixed point, o.vec(jd) for a table);
// and info(jd, d, t), the top of its card.
const LIGHT_SEEN = { day: 4, night: 4, bright: 2, faint: 0 }; // the brightest sky it shows in (as skyIndex counts)
function point(o) {
  const rgb = o.rgb || hexRgb(o.color);
  return Object.assign({ shape: 'point', style: 'line', horizon: o.light ? HORIZON : 0, events: [], tw: {}, on: [], rgb, deep: deepen(rgb) }, o);
}
// what's on of a body's options: [highest, rise/set, shading, contours]
const bodyKeys = id => ['high', 'rise', 'shade', 'contours'].map(k => `${id}.${k}`);

// ---------- the Sun ----------
// Its noon (when it's highest each day: due south, or north, worked out from its right ascension as a planet's is),
// drawn when the chart runs right round the day as a glowing white line, its rising and setting, and its height.
const SUN_SHADE = [255, 200, 120]; // the Sun's wash is gold
const SUN = point({
  id: 'Sun', name: 'Sun', color: 'rgb(255, 200, 120)', rgb: SUN_SHADE, shadeDeep: SUN_SHADE, light: 'day', motion: 'own', horizon: -0.833,
  style: 'sun', keys: bodyKeys('sun'), on: [true, false, false, true], lines: { transit: [] },
  alt: (d, t) => sunAlt(d, t),
  radec(jd) { const n = jd - 2451545, eps = (23.439 - 4e-7 * n) * D2R; return [sunRA(jd), Math.asin(Math.sin(eps) * Math.sin(sunLon(n))) * R2D]; },
  info(jd, d, t) {
    const ev = CROSS[0][d], mo = CROSS[0][d - 1], next = nextAfter(SEASONS, d, t);
    let noon = SUN.transit[d]; // drawn right round the day; else worked out, for the row's date
    if (!Number.isFinite(noon)) { noon = 12; for (let k = 0; k < 3; k++) noon = transitHour(sunRA(jdAt(d, noon)), d); if (noon >= 24) noon -= 24; }
    const rise = mo ? mo[1] - 24 : NaN, set = ev ? ev[0] : NaN, len = set - rise;
    return {
      name: `highest ${Math.round(sunAlt(d, noon))}° up at ${clock(d, noon)}`,
      facts: !(len > 0) ? (ev ? "the Sun doesn't rise" : "the Sun doesn't set") : `sunrise ${clock(d, rise)} · sunset ${clock(d, set)} · ${Math.floor(len)} h ${Math.round((len % 1) * 60)} min of daylight`,
      best: next ? `next: ${next.name}` : 'no solstice or equinox after this on the chart',
    };
  },
});
function computeSunLine() {
  SUN.transit = new Float64Array(N + 2).fill(NaN);
  if (ALLDAY) for (let d = 1; d <= N; d++) {
    let t = T0 + 12;
    for (let k = 0; k < 3; k++) t = transitHour(sunRA(jdAt(d, t)), d);
    SUN.transit[d] = t;
  }
  SUN.rise = horizonCrossings(SUN, 1);
  SUN.set = horizonCrossings(SUN, -1);
  SUN.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(SUN[k], null)]));
}
// its noon line is drawn: only right round the day, as it's in the daylight
const sunNoonOn = () => ALLDAY && SHOW[SUN.keys[0]];

// the Sun's noon: a white line with a warm glow round it, so it shows even on the white of a high Sun; fainter while
// a planet is picked
function drawSunLine(lw) {
  ctx.save();
  ctx.globalAlpha = sel && sel !== SUN ? 0.55 : 1;
  ctx.beginPath();
  for (const r of SUN.lines.transit) trace(r);
  ctx.strokeStyle = 'rgba(255, 196, 110, 0.3)'; ctx.lineWidth = 10 * lw; ctx.stroke();
  // the glow: faint bands, each narrower than the last, building up as a soft blur of the line would fall off (a
  // canvas shadow does it smoothly, but is slow)
  for (const [r, a] of [[13, 0.006], [11.5, 0.008], [10, 0.014], [8.5, 0.024], [7, 0.035], [5.5, 0.045], [4, 0.048], [2.5, 0.034]]) {
    ctx.strokeStyle = `rgba(255, 176, 70, ${a})`; ctx.lineWidth = 2 * r * lw; ctx.stroke();
  }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6 * lw; ctx.stroke();
  ctx.restore();
}
// the Sun's, over the daylight shading on a halo of the shading there; or without the atmosphere, over the night in a
// pale gold on a dark halo
const drawSunContours = (dA, dB) => drawContours(SUN_GRID, dA, dB, SHOW.atmosphere
  ? { ink: SUN_INK, firm: SUN_INK_FIRM, label: SUN_LABEL, halo: L => `rgb(${sunRGB(L)})` }
  : { ink: 'rgba(240, 200, 140, 0.28)', firm: 'rgba(240, 200, 140, 0.5)', label: 'rgba(255, 226, 180, 0.95)', halo: () => 'rgba(11, 20, 38, 0.45)' });

// ---------- the Moon ----------
const MOON_RGB = [214, 224, 240], MOON_INK = '#e4eaf4'; // silver
// hourly table through the rows, interpolated in between: unit vector (of date), parallax, lit fraction, brightness against a mean full Moon
let MT = null;
function moonTable() {
  if (MT) return MT;
  const n = (N + 1) * 24 + 1, arr = () => new Float64Array(n);
  MT = { jd0: jdAt(0, 12), n, x: arr(), y: arr(), z: arr(), par: arr(), frac: arr(), bri: arr() };
  for (let i = 0; i < n; i++) {
    const jd = MT.jd0 + i / 24, n = jd - 2451545, p = moonPos(jd), eps = (23.439 - 4e-7 * n) * D2R;
    const cb = Math.cos(p.bet), sb = Math.sin(p.bet), cl = Math.cos(p.lam), sl = Math.sin(p.lam);
    MT.x[i] = cb * cl;
    MT.y[i] = cb * sl * Math.cos(eps) - sb * Math.sin(eps);
    MT.z[i] = cb * sl * Math.sin(eps) + sb * Math.cos(eps);
    MT.par[i] = Math.asin(6378.14 / p.dist);
    // phase angle from the elongation; magnitude law from Krisciunas & Schaefer (1991)
    const alpha = 180 - Math.acos(cb * Math.cos(p.lam - sunLon(n))) * R2D;
    MT.frac[i] = (1 + Math.cos(alpha * D2R)) / 2;
    MT.bri[i] = 10 ** (-0.4 * (0.026 * alpha + 4e-9 * alpha ** 4)) * (384400 / p.dist) ** 2;
  }
  return MT;
}
function moonAt(jd) {
  const m = moonTable(), u = clamp((jd - m.jd0) * 24, 0, m.n - 1.000001), i = Math.floor(u), f = u - i;
  const lerp = a => a[i] + (a[i + 1] - a[i]) * f;
  const x = lerp(m.x), y = lerp(m.y), z = lerp(m.z), lst = lstAt(jd) * 15 * D2R;
  const geo = Math.asin(clamp(sinLat * z + cosLat * (Math.cos(lst) * x + Math.sin(lst) * y), -1, 1));
  return { x, y, z, alt: (geo - lerp(m.par) * Math.cos(geo)) * R2D, frac: lerp(m.frac), bri: lerp(m.bri) };
}
// how much the Moon lights the sky, 0–1 on a log scale: 1 is a full Moon overhead, and each 0.5 down is ten times fainter
function moonLight(m) {
  if (m.alt < -0.833) return 0;
  const h = Math.max(m.alt, 0), airmass = 1 / (Math.sin(h * D2R) + 0.50572 * (h + 6.07995) ** -1.6364);
  return clamp(1 + Math.log10(m.bri * 10 ** (-0.4 * 0.172 * (airmass - 1))) / 2, 0, 1);
}
// the Moon's three lines, drawn with the Moon on, as a planet's are: highest in the sky (on the meridian, while it's up),
// rising and setting. It comes round about 50 minutes later each night, so its lines slant across the chart, a set
// each month. Worked out from the hourly table when first wanted (lines).
const MOON = point({
  id: 'Moon', name: 'Moon', color: MOON_INK, rgb: hexRgb(MOON_INK), shadeRGB: MOON_RGB, deep: deepen(MOON_RGB), light: 'night', motion: 'own',
  horizon: -0.833, // its centre, allowing for refraction and its half-width (the altitude allows for parallax)
  style: 'moon', keys: bodyKeys('moon'), lines: null,
  alt: (d, t) => moonAt(jdAt(d, t)).alt,
  altJD: jd => moonAt(jd).alt,
  radec(jd) { const m = moonAt(jd); return [mod(Math.atan2(m.y, m.x) * R2D / 15, 24), Math.asin(clamp(m.z, -1, 1)) * R2D]; },
  ensureLines: () => moonLines(),
  info(jd, d, t) {
    const m = moonAt(jd), p = moonPos(jd), el = mod((p.lam - sunLon(jd - 2451545)) * R2D, 360), waxing = el < 180, pct = Math.round(100 * m.frac);
    const phase = pct <= 2 ? 'new' : pct >= 98 ? 'full' : Math.abs(pct - 50) <= 4 ? (waxing ? 'first quarter' : 'last quarter') : `${waxing ? 'waxing' : 'waning'} ${pct < 50 ? 'crescent' : 'gibbous'}`;
    const full = nextAfter(PHASES.filter(x => x.q === 2), d, t), nw = nextAfter(PHASES.filter(x => x.q === 0), d, t);
    return {
      name: `${phase} · ${pct}% lit`,
      facts: `${Math.round(p.dist).toLocaleString('en-GB')} km away · ${(2 * Math.asin(1737.4 / p.dist) * R2D * 60).toFixed(1)}′ across · ${Math.round(Math.min(el, 360 - el))}° from the Sun`,
      best: [full && [full, 'full'], nw && [nw, 'new']].filter(Boolean).sort((x, y) => x[0].d - y[0].d || x[0].t - y[0].t).map(([x, k], i) => `${i ? '' : 'next '}${k} Moon ${x.when}`).join(' · ') || 'no more phases on this chart',
    };
  },
});
// the Moon's phases: new (q 0), first quarter (1), full (2) and last quarter (3), each on the row its moment falls in,
// at that hour; one in the day between the nights' ends goes on the nearer night, at that end, as the seasons do.
// Named with the date and time on the clocks there.
const PHASE_NAMES = ['New Moon', 'First quarter', 'Full Moon', 'Last quarter'];
let PHASES = [];
function computePhases() {
  PHASES = [];
  const k0 = Math.floor((JD0 - 2451550.1) / 29.530588861) - 1;
  for (let k = k0; k < k0 + 15; k++) for (let q = 0; q < 4; q++) {
    const jd = phaseJD(k, q), u = (jd - JD0) * 24 + STD, d0 = Math.floor((u - T0) / 24) + 1, t0 = u - (d0 - 1) * 24;
    let d = d0, t = t0, pinned = 0;
    if (t0 > T1) { if (t0 - T1 < T0 + 24 - t0) { t = T1; pinned = 1; } else { d = d0 + 1; t = T0; pinned = -1; } }
    if (d < 1 || d > N) continue;
    const ms = Math.round((jd - 2440587.5) * DAY / 6e4) * 6e4, at = new Date(ms + zoneOffset(ms) * 3.6e6);
    const when = `${MON[at.getUTCMonth()]} ${at.getUTCDate()} ${hm(at.getUTCHours() + at.getUTCMinutes() / 60)}`;
    PHASES.push({ d, t, q, pinned, when, name: `${PHASE_NAMES[q]} · ${when}` });
  }
}
// moonlight for every row, sampled every 5 minutes into a small image, in silver or (for the daylight) the Moon's deeper
// shade and fainter; each row is 3 identical pixel rows so smoothing never mixes rows
let moonImgs = {};
function moonImage(deep) {
  const key = deep ? 'deep' : 'plain';
  if (moonImgs[key]) return moonImgs[key];
  const rgb = deep ? rgbOf(deepen(MOON_RGB)) : MOON_RGB, cols = (T1 - T0) * MSTEP + 1, c = document.createElement('canvas');
  c.width = cols; c.height = N * 3;
  const g = c.getContext('2d'), img = g.createImageData(cols, c.height);
  for (let d = 1; d <= N; d++) for (let i = 0; i < cols; i++) {
    const t = T0 + i / MSTEP, v = moonLight(moonAt(jdAt(d, t)));
    for (let r = 0; r < 3; r++) {
      const k = ((3 * (d - 1) + r) * cols + i) * 4;
      img.data.set(rgb, k);
      img.data[k + 3] = Math.round(255 * (deep ? 0.45 : 0.75) * v ** 1.6);
    }
  }
  g.putImageData(img, 0, 0);
  return moonImgs[key] = c;
}
function moonNight(d) {
  const f = h => moonAt(jdAt(d, h)).alt + 0.833, ev = [];
  for (let h = T0; h < T1; h += 0.25) {
    const a = f(h) > 0;
    if (a !== f(h + 0.25) > 0) ev.push(`${a ? 'sets' : 'rises'} ${clock(d, bisect(f, h, h + 0.25))}`);
  }
  const pct = Math.round(100 * moonAt(jdAt(d, 24)).frac);
  return ` · moon ${pct}%, ${ev.length ? ev.join(', ') : f(T0) > 0 ? 'up all night' : 'down all night'}`;
}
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
function moonLines() {
  if (MOON.lines) return MOON.lines;
  const ra = jd => { const m = moonAt(jd); return mod(Math.atan2(m.y, m.x) * R2D / 15, 24); };
  MOON.transit = new Float64Array(N + 2).fill(NaN);
  for (let d = 1; d <= N; d++) {
    // a first guess in the row's 24 hours, then closed in on the nearest moment it's due south (it moves on fast enough
    // that guessing again within the 24 hours can jump between their ends); then the one in those hours, if any. Kept
    // even while it's down, as a planet's is: far north or south it can stay down for days, and the line runs on.
    const near = t => { for (let k = 0; k < 4; k++) { const jd = jdAt(d, t); t += (mod(ra(jd) - lstAt(jd) + 12, 24) - 12) / SID; } return t; };
    let t = near(transitHour(ra(jdAt(d, T0 + 12)), d));
    if (t < T0) t = near(t + 24.84); else if (t >= T0 + 24) t = near(t - 24.84);
    if (t >= T0 && t < T0 + 24) MOON.transit[d] = t;
  }
  MOON.rise = horizonCrossings(MOON, 1);
  MOON.set = horizonCrossings(MOON, -1);
  // unlike a planet's, they run on through the daylight. Its rising and setting times can shift by well over an hour
  // from one night to the next, so only a jump of hours (round to the next month's line) breaks a line
  return MOON.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(MOON[k], null, 3).map(toEdges)]));
}
// at night, in silver over a thin dark edge, so they still show where the moonlight is brightest (which is where it's
// highest); in daylight, washed out to a faint grey. Over the planets and the Sun, being nearer than any, and fainter
// while a planet is picked. Drawn in the daylight's pass (day true) or the night's (false), or on its own (null).
function drawMoonLines(lw, day = null) {
  const lines = moonLines(), dA = Math.max(1, Math.floor(dOfY(plot.y))), dB = Math.min(N, Math.ceil(dOfY(plot.y + plot.h)));
  const stroke = (color, extra) => {
    ctx.strokeStyle = color;
    for (const kind of kindsOf(MOON)) {
      ctx.lineWidth = (kind === 'transit' ? 1.5 : 1.1) * lw + extra;
      ctx.beginPath();
      if (kind === 'transit') for (const r of lines[kind]) trace(r);
      else chevrons(lines[kind], kind === 'rise' ? -1 : 1, 1.1, 16); // spaced out: along a line this flat, close ones run together into a zigzag
      ctx.stroke();
    }
  };
  const night = () => {
    ctx.globalAlpha = sel && sel !== MOON ? 0.45 : 0.9;
    stroke('rgba(7, 13, 26, 0.6)', 1.6);
    stroke(MOON_INK, 0);
  };
  ctx.save();
  if (SHOW.atmosphere) {
    ctx.globalAlpha = sel && sel !== MOON ? 0.5 : 1;
    stroke(ALLDAY ? 'rgba(92, 104, 128, 0.85)' : 'rgba(110, 122, 146, 0.45)', 0); // the whole line: all that shows in daylight (faint unless the chart runs right round the day), covered at night
    // then the night, sunset to sunrise on each row, in full (without the daylight drawn, all of it): in the night's
    // pass, or on its own cut to the night on a layer
    if (day == null) lay(onLayer(() => { night(); cut(lightShape(0, dA, dB), 'evenodd'); }));
    else if (!day) night();
  } else night();
  ctx.restore();
}
// a small Moon at a phase (0 new, 1 first quarter, 2 full, 3 last quarter), lit on the side it is from here (the right
// while waxing in the north, the left in the south), on a dark edge so it shows on the daylight too
function moonGlyph(x, y, r, q) {
  const disc = () => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
  ctx.beginPath(); ctx.arc(x, y, r + 1.3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(7, 13, 26, 0.85)'; ctx.fill();
  disc(); ctx.fillStyle = q === 2 ? MOON_INK : '#0b1426'; ctx.fill();
  if (q % 2) {
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, (q === 1) !== (LAT >= 0)); ctx.closePath();
    ctx.fillStyle = MOON_INK; ctx.fill();
  }
  disc(); ctx.lineWidth = 1.2; ctx.strokeStyle = MOON_INK; ctx.stroke();
}

// ---------- the planets ----------
// Positions come from planets.js. Each planet gets a table through the chart's rows (a unit vector toward it every six
// hours, interpolated in between), so its lines and shading are quick to work out.
const PLANETS = Planets.LIST.map(p => point({
  id: p.id, name: p.id, color: p.color, light: p.faint ? 'faint' : 'bright', inner: !!p.inner, motion: 'table',
  keys: bodyKeys(p.id.toLowerCase()), on: [true, true, false, false], pickable: true, sky: true,
  vec(jd) { return vecAt(this, jd); },
  radec(jd) { const q = Planets.at(this.id, jd); return [q.ra, q.dec]; },
  info(jd) {
    const q = Planets.at(this.id, jd), e = Math.abs(q.elong);
    return {
      name: `${e < 10 ? "in the Sun's glare" : e > 150 ? 'up most of the night' : q.elong > 0 ? 'evening sky' : 'morning sky'} · ${Math.round(e)}° from the Sun`,
      facts: `mag ≈${fmtMag(q.mag)} · ${q.diam.toFixed(q.diam < 10 ? 1 : 0)}″ across · ${Math.round(100 * q.lit)}% lit · ${q.dist.toFixed(2)} au away${this.light === 'faint' ? ' · wants binoculars' : ''}`,
      best: eventText(this),
    };
  },
}));
// table steps a day
const PSTEP = 4;
let PT0 = 0;
function vecAt(o, jd) {
  const u = clamp((jd - PT0) * PSTEP, 0, o.x.length - 1.000001), i = Math.floor(u), f = u - i;
  return [o.x[i] + (o.x[i + 1] - o.x[i]) * f, o.y[i] + (o.y[i + 1] - o.y[i]) * f, o.z[i] + (o.z[i + 1] - o.z[i]) * f];
}
const raAt = (o, jd) => { const [x, y] = vecAt(o, jd); return mod(Math.atan2(y, x) * R2D / 15, 24); };
function computePlanets() {
  PT0 = jdAt(0, 12);
  const n = (N + 3) * PSTEP + 1;
  for (const o of PLANETS) {
    o.x = new Float64Array(n); o.y = new Float64Array(n); o.z = new Float64Array(n);
    const el = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const p = Planets.at(o.id, PT0 + i / PSTEP), ra = p.ra * 15 * D2R, dec = p.dec * D2R;
      o.x[i] = Math.cos(dec) * Math.cos(ra); o.y[i] = Math.cos(dec) * Math.sin(ra); o.z[i] = Math.sin(dec);
      el[i] = p.elong;
    }
    o.tw = {};
    // highest in the sky: on the meridian (it moves through the night, so the time is settled in a few passes)
    o.transit = new Float64Array(N + 3);
    for (let d = 0; d <= N + 2; d++) {
      let t = 24;
      for (let k = 0; k < 3; k++) t = transitHour(raAt(o, jdAt(d, t)), d);
      o.transit[d] = t;
    }
    o.rise = horizonCrossings(o, 1);
    o.set = horizonCrossings(o, -1);
    o.lines = { transit: runsOf(o.transit, drawnAt), rise: runsOf(o.rise, drawnAt), set: runsOf(o.set, drawnAt) };
    // when it's farthest from the Sun, for its card: a greatest elongation for Mercury and Venus, in the evening (east
    // of the Sun) or the morning; opposition for the rest
    o.events = [];
    const E = d => el[d * PSTEP + PSTEP / 2]; // at the night's midnight
    for (let d = 2; d < N; d++) {
      const a = Math.abs(E(d));
      if (a <= Math.abs(E(d - 1)) || a < Math.abs(E(d + 1)) || (!o.inner && a < 150)) continue;
      const kind = !o.inner ? 'transit' : E(d) > 0 ? 'set' : 'rise', t = o[kind][d];
      o.events.push({ d, deg: a, kind, t: t >= T0 && t <= T1 && drawnAt(d, t) ? t : null });
    }
  }
}
// the runs of rows when Mercury or Venus is nearer than the Sun, where its lines are drawn over the Sun's (where they
// cross it, it's passing in front); the rest of the time, and for the other planets, under it
function computeNearRows() {
  if (!ALLDAY) return;
  const st = SUN.transit;
  for (const o of PLANETS) {
    o.nearRows = [];
    if (!o.inner) continue;
    let start = 0;
    for (let d = 1; d <= N + 1; d++) {
      const near = d <= N && Planets.at(o.id, jdAt(d, st[d])).dist < 1;
      if (near && !start) start = d;
      else if (!near && start) { o.nearRows.push([start, d - 1]); start = 0; }
    }
  }
}
// when it's farthest from the Sun on this chart, in one line
function eventText(o) {
  if (!o.events.length) return o.inner ? 'no greatest elongation on this chart' : 'no opposition on this chart';
  return o.events.map(e => (o.inner ? `greatest elongation ~${dayLabel(e.d)}, ${e.kind === 'set' ? 'evening' : 'morning'} (${Math.round(e.deg)}° from the Sun)` : `opposition ~${dayLabel(e.d)}`)).join(' · ');
}

// ---------- the Milky Way ----------
// its centre (Sagittarius A*), and the galactic pole on the side of the sky above the place, both precessed from J2000
// to the middle of the chart's rows. The plane of the Milky Way stands upright, through the point overhead, when that
// pole is on the horizon, and lies lowest when the pole is highest; at any moment it's tilted to the horizon by the
// pole's distance from the zenith.
// All of the Milky Way is violet, its centre, anticentre, poles and plane, so it reads as one thing apart from the
// planets, and its names are in italics. Each point's lines are over a haze as thick as the Milky Way is there (haze,
// 0 to 1), with a weight to match: the centre's boldest and haziest, the dense bright heart of it and the one of them
// you can see; the anticentre's fainter, out through the thin rim of the disc, in a paler violet; the poles' thin, with
// hardly any haze (they look straight out of the disc), in a bluer violet.
const GC_COLOR = '#b48aff', MW_RGB = [180, 138, 255], GAC_COLOR = '#d4c2ff', POLE_COLOR = '#9282ff';
// a fixed point's card: when it's highest at midnight, and at noon
function fixedInfo() {
  const o = this, at = h => { let best = 0, bd = 9; for (let k = 1; k <= N; k++) { const x = Math.abs(mod(o.transit[k] - h + 12, 24) - 12); if (x < bd) { bd = x; best = k; } } return bd < 0.5 ? dayLabel(best) : null; };
  const mid = at(24), noon = at(12), high = o.highest > 0 ? `${Math.round(o.highest)}° up at its highest here` : 'never up here';
  return { name: o.what, facts: o.facts(high), best: o.highest > 0 ? [mid && `highest at midnight ~${mid}`, noon && `at noon ~${noon}`].filter(Boolean).join(' · ') : '' };
}
const fixed = o => point({ motion: 'fixed', galaxy: true, radec() { return [this.ra, this.dec]; }, info: fixedInfo, ...o });
const GC = fixed({ id: 'Galactic centre', name: 'Its centre', whose: "the Milky Way centre's", color: GC_COLOR, weight: 1, haze: 1, light: 'faint', keys: bodyKeys('mw-centre'),
  what: "Sagittarius A*, the Milky Way's centre", facts: high => `about 26,000 light-years away · ${high}` });
// the galactic anticentre, straight opposite the centre (in Taurus, looking out through the rim of the disc): its
// height is always the centre's turned upside down, so it's highest when the centre is lowest. A point of reference, as
// the poles.
const GAC = fixed({ id: 'Galactic anticentre', short: 'Anticentre', name: 'Anticentre', whose: "the anticentre's", color: GAC_COLOR, weight: 0.75, haze: 0.45, light: null, keys: bodyKeys('mw-anticentre'),
  what: "opposite the Milky Way's centre", facts: high => `in Taurus, out through the rim of the disc · ${high}` });
// the galactic poles, the axis of the Milky Way's disc: with one overhead the plane lies round the horizon, with one on
// the horizon it stands upright. Points, not lights, so never "seen": no visibility, and they rise and set at 0°. The
// pole on the place's side is highest when the plane lies lowest, round the horizon.
const poleFacts = high => `${high} · overhead, the plane lies round the horizon; on it, the plane stands upright`;
const NGP = fixed({ id: 'North galactic pole', short: 'N pole', name: 'North pole', whose: "the north pole's", color: POLE_COLOR, weight: 0.6, haze: 0.12, light: null, keys: bodyKeys('mw-npole'),
  what: "the Milky Way's north pole, the axis of its disc", facts: poleFacts });
const SGP = fixed({ id: 'South galactic pole', short: 'S pole', name: 'South pole', whose: "the south pole's", color: POLE_COLOR, weight: 0.6, haze: 0.12, light: null, keys: bodyKeys('mw-spole'),
  what: "the Milky Way's south pole, the axis of its disc", facts: poleFacts });
const GALAXY = [GC, GAC, NGP, SGP];
// the plane: a great circle, known by its pole (the one on the place's side); drawn where it stands upright, each of
// those lines named as a line of its own (parts). (Where it lies lowest is that pole's highest line.)
let POLE = null;
const MW_PLANE = { id: 'Milky Way plane', shape: 'plane', motion: 'derived', light: null, keys: ['mw-plane.upright'], parts: [] };
function fixedPoint(o, raH, decD) {
  const [ra, dec] = Planets.precess(raH, decD, (JD0 + N / 2 - 2451545) / 365.25);
  o.ra = ra; o.dec = dec; o.highest = 90 - Math.abs(LAT - dec);
  o.v = [Math.cos(dec * D2R) * Math.cos(ra * 15 * D2R), Math.cos(dec * D2R) * Math.sin(ra * 15 * D2R), Math.sin(dec * D2R)];
  o.transit = new Float64Array(N + 2).fill(NaN);
  if (o.highest > HORIZON) for (let d = 1; d <= N; d++) o.transit[d] = transitHour(ra, d);
  return o;
}
function computeGalaxy() {
  fixedPoint(GC, 17 + 45 / 60 + 40.04 / 3600, -(29 + 28.1 / 3600));
  fixedPoint(GAC, 5 + 45 / 60 + 40.04 / 3600, 29 + 28.1 / 3600); // the point opposite: 12 hours round, as far north
  fixedPoint(NGP, 12 + 51 / 60 + 26.28 / 3600, 27 + 7 / 60 + 41.7 / 3600);
  fixedPoint(SGP, 51 / 60 + 26.28 / 3600, -(27 + 7 / 60 + 41.7 / 3600));
  for (const o of GALAXY) {
    o.rise = horizonCrossings(o, 1);
    o.set = horizonCrossings(o, -1);
    o.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(o[k], drawnAt)]));
  }
  POLE = LAT >= 0 ? NGP : SGP; // the pole on the place's side, for where the plane stands upright
  const line = (id, times) => ({ id, galaxy: true, color: `rgb(${MW_RGB})`, deep: deepen(MW_RGB), transit: times, lines: { transit: runsOf(times, drawnAt) }, kinds: ['transit'], tw: {} });
  const C8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], point = a => C8[Math.round(a / 45) % 8];
  const cosAz = Math.sin(POLE.dec * D2R) / cosLat; // where the pole crosses the horizon, if it does
  const MW = MW_PLANE.parts = [];
  if (Math.abs(cosAz) < 1) for (const dir of [1, -1]) {
    // the band meets the horizon a right angle either side of where the pole rises (in the east) or sets
    const az = dir > 0 ? Math.acos(cosAz) * R2D : 360 - Math.acos(cosAz) * R2D;
    const ends = [az + 90, az - 90].map(a => mod(a, 360)).sort((a, b) => a - b).map(a => `${point(a)} ${Math.round(a)}°`);
    MW.push(line(`Milky Way upright ${ends.join('–')}`, crossings(POLE, 0, dir)));
  }
}
// whether the plane's lines are on
const planePartOn = () => SHOW['mw-plane.upright'];
// the Milky Way's plane where it stands upright, as a soft band with a fine line down its middle; fainter while a
// planet is picked; under the pointer, its line thicker
function drawPlane(lw, day) {
  ctx.save();
  ctx.globalAlpha = sel ? 0.5 : 1;
  for (const o of MW_PLANE.parts) {
    const c = a => rgba(day ? o.deep : o.color, a);
    ctx.beginPath();
    for (const r of o.lines.transit) trace(r);
    ctx.strokeStyle = c(day ? 0.16 : 0.2); ctx.lineWidth = 9 * lw; ctx.stroke();
    ctx.strokeStyle = c(0.85); ctx.lineWidth = 0.9 * lw + (hovG?.o === o ? 1 : 0); ctx.stroke();
  }
  ctx.restore();
}
// the galactic centre's height and the plane's tilt at a moment, for the readouts
function galaxyAt(d, t) {
  const c = altAt(GC, d, t), tilt = 90 - Math.abs(altAt(POLE, d, t)); // either pole: the plane's angle to the horizon
  return { centre: c > HORIZON ? `centre ${Math.max(0, Math.round(c))}° up` : 'centre down', tilt: `tilted ${Math.round(tilt)}°${tilt > 88 ? ' (upright)' : ''}` };
}
// the Milky Way in the dome: its plane, a great circle at right angles to the galactic pole, every degree round from the
// centre, as a broad band and a bold line above the horizon and a thin dashed line below; its pole a small cross (unless
// the poles are drawn as bodies of their own); and its centre, the anticentre and the poles as dots
function domePlane({ g, f, P, R, disc, bodies }) {
  const p = POLE.v, k = dot3(GC.v, p), u = GC.v.map((x, i) => x - k * p[i]), n = Math.hypot(...u), e1 = u.map(x => x / n);
  const e2 = [p[1] * e1[2] - p[2] * e1[1], p[2] * e1[0] - p[0] * e1[2], p[0] * e1[1] - p[1] * e1[0]], pts = [];
  for (let i = 0; i <= 360; i++) { const cl = Math.cos(i * D2R), sl = Math.sin(i * D2R); pts.push(altAzOf(f, [0, 1, 2].map(j => cl * e1[j] + sl * e2[j]))); }
  // above the horizon, a broad soft band about as wide as the bright Milky Way (its upper edge shows while the
  // plane lies a little under the horizon)...
  g.save(); disc(); g.clip();
  g.beginPath();
  let prev = null;
  for (const [a, z] of pts) { const q = P(a, z, false); if (!prev || Math.hypot(q[0] - prev[0], q[1] - prev[1]) > R / 3) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); prev = q; }
  g.lineJoin = 'round';
  g.strokeStyle = `rgba(${MW_RGB}, 0.09)`; g.lineWidth = R * 20 / 90; g.stroke();
  g.strokeStyle = `rgba(${MW_RGB}, 0.11)`; g.lineWidth = R * 10 / 90; g.stroke();
  g.restore();
  // ...and its line, bold; under the horizon a thin dashed line, seen through the ground. Within a couple of degrees
  // of the horizon one fades into the other, so a plane lying along it reads as one ring rather than two halves
  const above = a => { const x = clamp((a + 2) / 4, 0, 1); return x * x * (3 - 2 * x); };
  g.setLineDash([3, 3]); g.lineWidth = 1; g.strokeStyle = `rgba(${MW_RGB}, 0.6)`;
  strokeRuns(g, pts.map(([a, z]) => [...P(a, z, true), 1 - above(a)]));
  g.setLineDash([]); g.lineWidth = 2.4; g.strokeStyle = `rgb(${MW_RGB})`;
  strokeRuns(g, pts.map(([a, z]) => [...P(a, z, false), above(a)]));
  // the pole that's up, as a small cross (overhead, the plane lies flat round the horizon; on the horizon, it stands
  // upright), unless the poles are drawn as bodies of their own
  const poles = [NGP, SGP].filter(bodyOn);
  if (!poles.length) {
    const [pa, pz] = altAzOf(f, POLE.v), [px, py] = pa >= 0 ? P(pa, pz, false) : P(-pa, mod(pz + 180, 360), false);
    g.strokeStyle = `rgba(${MW_RGB}, 0.8)`; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(px - 3.5, py); g.lineTo(px + 3.5, py); g.moveTo(px, py - 3.5); g.lineTo(px, py + 3.5); g.stroke();
  }
  for (const o of poles) { const [a, z] = altAzOf(f, o.v); bodies.push({ name: o.short, alt: a, az: z, color: o.color, r: 5, rank: sel === o ? 9 : 2, picked: sel === o, dist: Infinity, cross: true, rise: 0 }); }
  // the anticentre, on the plane straight across from the centre, while anything of its is on
  if (bodyOn(GAC)) { const [a, z] = altAzOf(f, GAC.v); bodies.push({ name: GAC.short, alt: a, az: z, color: GAC.color, r: 4, rank: sel === GAC ? 9 : 2, picked: sel === GAC, dist: Infinity, rise: 0 }); }
  const [ga, gz] = altAzOf(f, GC.v);
  bodies.push({ name: 'Sgr A*', alt: ga, az: gz, color: GC_COLOR, r: 4, rank: sel === GC ? 9 : 2, picked: sel === GC, dist: Infinity });
}
// the ecliptic in the dome (Planets menu, Ecliptic): the planets' path, the Sun's through the year, a great circle tilted
// by the obliquity of date to the equator, every degree round; above the horizon dashed in the Sun's gold, under it a
// faint dotted line seen through the ground, the one fading into the other within a couple of degrees of the horizon
function domeEcliptic({ g, f, P, jd }) {
  const eps = (23.439 - 4e-7 * (jd - 2451545)) * D2R, pts = [];
  for (let l = 0; l <= 360; l++) { const c = Math.cos(l * D2R), s = Math.sin(l * D2R); pts.push(altAzOf(f, [c, s * Math.cos(eps), s * Math.sin(eps)])); }
  const above = a => { const x = clamp((a + 2) / 4, 0, 1); return x * x * (3 - 2 * x); };
  g.lineCap = 'round';
  g.setLineDash([1, 4]); g.lineWidth = 1.2; g.strokeStyle = `${rgba(SUN.color, 0.55)}`;
  strokeRuns(g, pts.map(([a, z]) => [...P(a, z, true), 1 - above(a)]));
  g.setLineDash([7, 5]); g.lineWidth = 2; g.strokeStyle = SUN.color;
  strokeRuns(g, pts.map(([a, z]) => [...P(a, z, false), above(a)]));
  g.setLineDash([]); g.lineCap = 'butt';
}
// the Milky Way alone in a small disc of radius R at (cx, cy), as it lies at a moment (f, its horizonFrame), for the
// sky by the pointer over one of its lines: the night sky as on a map (galaxyDisc, astro.js), its band broadest
// towards the centre with its line down the middle, then over the horizon's rim the pole that's up as a small cross,
// the anticentre (while anything of its is on) and the centre as dots, each on the rim while it's on the horizon and
// left out while it's under it, and the compass points round the rim. Small (on the picked night): no compass points,
// finer marks, and rimmed in the picked night's colour
function drawGalaxyDisc(g, cx, cy, R, f, small = false) {
  const s = galaxyDisc(f, GC.v, POLE.v), P = ([x, y]) => [cx + R * x, cy + R * y];
  const disc = () => { g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); };
  const path = (list, close) => { g.beginPath(); for (const pts of list) { pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(p))); if (close) g.closePath(); } };
  g.save();
  disc(); g.fillStyle = '#0b1426'; g.fill(); g.clip();
  g.strokeStyle = 'rgba(147, 160, 181, 0.2)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
  path(s.band, true); g.fillStyle = `rgba(${MW_RGB}, 0.22)`; g.fill('evenodd');
  path(s.core, true); g.fillStyle = `rgba(${MW_RGB}, 0.28)`; g.fill('evenodd');
  path(s.line, false); g.strokeStyle = GC_COLOR; g.lineWidth = small ? 1.1 : 1.6; g.lineJoin = 'round'; g.stroke();
  g.restore();
  disc(); g.strokeStyle = small ? 'rgba(95, 208, 220, 0.9)' : 'rgba(147, 160, 181, 0.6)'; g.lineWidth = 1.2; g.stroke(); // the horizon
  const spot = ([x, y, alt]) => (alt < -1.5 ? null : alt < 0 ? P([x / Math.hypot(x, y), y / Math.hypot(x, y)]) : P([x, y]));
  const edge = 'rgba(7, 13, 26, 0.85)', pole = spot(s.pole);
  if (pole) {
    const [x, y] = pole, a = small ? 2.6 : 4, cr = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x + a, y); g.moveTo(x, y - a); g.lineTo(x, y + a); g.stroke(); };
    g.lineCap = 'round'; cr(small ? 3 : 4, edge); cr(small ? 1.3 : 1.8, POLE_COLOR); g.lineCap = 'butt';
  }
  for (const [p, r, c] of [[bodyOn(GAC) && spot(s.anti), small ? 2.1 : 3, GAC_COLOR], [spot(s.centre), small ? 2.7 : 3.8, GC_COLOR]]) {
    if (!p) continue;
    g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.2; g.stroke();
  }
  if (small) return s;
  g.font = '600 9.5px "IBM Plex Mono", ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#93a0b5';
  for (const [t, x, y] of [['N', cx, cy - R - 7], ['S', cx, cy + R + 7.5], ['E', cx + R + 7, cy], ['W', cx - R - 7, cy]]) g.fillText(t, x, y + 0.5);
  return s;
}
// the picked night's discs (Sky discs, with the Chart menu's Picked night): where the night crosses each of the Milky
// Way's lines, the sky then in a small disc on the crossing. Lines crossing it together (the same sky) share one; a disc
// that would cover another moves above or below the night, on a stem. Placed with the names (kept clear of them), drawn
// over the lines, and under the pointer, as its line, it shows the sky beside it (galaxyHit)
let NIGHT_DISCS = [];
function placeNightDiscs() {
  NIGHT_DISCS = [];
  if (!SHOW['mw-plane.discs'] || !SHOW.pickedNight) return;
  const d = selDay, y = Y(d + 0.5), r = 11, all = [];
  if (y < plot.y || y > plot.y + plot.h) return;
  for (const o of [...GALAXY, ...MW_PLANE.parts.filter(planePartOn)]) for (const kind of kindsOf(o)) {
    const t = lineAt(o, kind, d), x = t == null ? NaN : X(t);
    if (x > plot.x + r && x < plot.x + plot.w - r) all.push({ o, kind, t, x });
  }
  for (const c of all.sort((a, b) => a.x - b.x)) {
    const jd = jdAt(d, c.t), lst = lstAt(jd);
    if (NIGHT_DISCS.some(n => Math.abs(mod(n.lst - lst + 12, 24) - 12) < 0.15)) continue;
    const tag = v => tagBox && c.x + r > tagBox.x && c.x - r < tagBox.x + tagBox.w && v + r > tagBox.y && v - r < tagBox.y + tagBox.h; // (the night's tag)
    const cy = [y, y - 2 * r - 8, y + 2 * r + 8].find(v => v - r > plot.y && v + r < plot.y + plot.h && !tag(v) && !NIGHT_DISCS.some(n => Math.hypot(n.x - c.x, n.cy - v) < 2 * r + 3));
    if (cy != null) NIGHT_DISCS.push({ ...c, d, y, cy, r, lst, f: horizonFrame(jd) });
  }
}
function drawNightDiscs() {
  for (const n of NIGHT_DISCS) {
    if (n.cy !== n.y) { ctx.strokeStyle = 'rgba(95, 208, 220, 0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(n.x, n.cy + (n.cy < n.y ? n.r : -n.r)); ctx.stroke(); }
    drawGalaxyDisc(ctx, n.x, n.cy, n.r, n.f, true);
  }
}
// in words: the plane's tilt (lowest, where the pole on the place's side is highest) and where the centre is (on the
// horizon, rising in the east or setting in the west)
function galaxyWords(s) {
  const tilt = Math.round(s.tilt), [x, y, alt] = s.centre, z = mod(Math.atan2(x, -y) * R2D, 360), dir = COMPASS[Math.round(z / 22.5) % 16];
  return [tilt < 3 ? 'flat on the horizon' : tilt > 87 ? 'upright, overhead' : `${Math.abs(s.tilt - (90 - POLE.highest)) < 0.5 ? 'lowest: ' : ''}tilted ${tilt}°`,
    Math.abs(alt - HORIZON) < 0.6 ? `centre ${z < 180 ? 'rising' : 'setting'} ${dir}` : alt > HORIZON ? `centre ${Math.round(alt)}° up ${dir}` : 'centre down'];
}

// ---------- the Messier objects ----------
// The 110 of Messier's catalogue (messier.js), each a fixed point with one line, its highest, white: brighter and
// heavier the higher it gets here, dashed if it never gets 20° up. Named by its number. Each is on or off on its own
// (messier.m31 …: the Objects dialog), and a kind's tick box in the menu turns its objects all on or all off; there's
// no Height matrix, so rising, setting and the shading where it can be seen are for the one in focus. Seen in full
// darkness only, as the faint planets are.
const MESSIER = Messier.LIST.map(m => point({
  id: m.id, name: m.id, cat: m, motion: 'fixed', light: 'faint', messier: true, color: '#ffffff',
  // in focus, where it can be seen is shaded, and its height contoured, in the picked night's cyan, as the old Messier
  // Calendar picked one out (white would pass for moonlight)
  visRgb: [95, 208, 220], shadeRGB: [95, 208, 220],
  keys: [`messier.${m.id.toLowerCase()}`], on: [false], pickable: true, sky: true,
  radec() { return [this.ra, this.dec]; },
  info: messierInfo,
}));
// a size on the sky to enough figures to read, whatever its scale: "1.3°", "0.12°", "0.013°"
const fmtDeg = arcmin => { const d = arcmin / 60; return `${d.toFixed(d >= 1 ? 1 : d >= 0.1 ? 2 : 3)}°`; };
// light-years to two or three significant figures, in millions past a million
function fmtLy(ly) {
  if (ly >= 1e6) return `${+(ly / 1e6).toPrecision(ly < 1e7 ? 3 : 2)} million ly`;
  if (ly >= 1) return `${Math.round(+ly.toPrecision(ly < 1e4 ? 3 : 2)).toLocaleString('en')} ly`;
  return `${+ly.toPrecision(2)} ly`;
}
// a Messier object's card: what it is, where, how bright and how big on the sky, how far and how big that makes it
// (along its long axis); then how high it gets here, when it's highest at midnight, and the nights it's highest in
// full darkness
function messierInfo() {
  const o = this, m = o.cat, [a, b] = m.size, across = m.dist * a / 60 * D2R;
  const facts = `${m.name ? `${m.what} · ` : ''}in ${m.con} · magnitude ${m.mag.toFixed(1)} · ${b ? `${fmtDeg(a)} × ${fmtDeg(b)}` : fmtDeg(a)} on the sky · ≈${fmtLy(m.dist)} away, ≈${fmtLy(across)} across`;
  if (!(o.highest > 0)) return { name: m.name || m.what, facts, best: 'never up here' };
  const span = ([x, y]) => (x === y ? dayLabel(x) : `${dayLabel(x)}–${dayLabel(y)}`);
  const dark = o.darkSpans.length ? `highest in full darkness ${o.darkSpans.map(span).join(', ')}` : 'never highest in full darkness here';
  return { name: m.name || m.what, facts, best: `${Math.round(o.highest)}° up at its highest here · at midnight ~${dayLabel(o.bestDay)} · ${dark}` };
}
// when a fixed point rises (dir 1) or sets (dir -1) on each row, worked out from its hour angle at the horizon (quicker
// than searching its heights, for 110 of them): hours, or NaN if it doesn't
function fixedCrossings(o, dir) {
  const out = new Float64Array(N + 2).fill(NaN), dec = o.dec * D2R;
  const c = (Math.sin(o.horizon * D2R) - sinLat * Math.sin(dec)) / (cosLat * Math.cos(dec));
  if (!(Math.abs(c) < 1)) return out; // (never up, or never down)
  const h = Math.acos(c) * R2D / 15; // hours of sidereal time from rising to its highest
  for (let d = 1; d <= N; d++) out[d] = T0 + mod(o.ra - dir * h - lstAt(jdAt(d, T0)), 24) / SID;
  return out;
}
function computeMessier() {
  for (const o of MESSIER) {
    fixedPoint(o, o.cat.ra, o.cat.dec);
    const k = clamp(o.highest / 90, 0, 1);
    o.alpha = 0.2 + 0.8 * k; o.weight = (0.45 + 1.4 * k) / 1.9; o.dash = o.highest < 20;
    // the row it's highest nearest midnight, and the nights it's highest in full darkness, as spans of rows (joined
    // across the ends: the rows are always twelve months, so those are the same dates a year apart)
    let bd = 99;
    const dark = o.darkSpans = [];
    for (let d = 1; d <= N; d++) {
      const t = transitHour(o.ra, d), x = Math.abs(mod(t - 24 + 12, 24) - 12);
      if (x < bd) { bd = x; o.bestDay = d; }
      if (!(o.highest > 0) || !inSpan(3, d, t)) continue;
      if (dark.length && dark[dark.length - 1][1] === d - 1) dark[dark.length - 1][1] = d; else dark.push([d, d]);
    }
    if (dark.length > 1 && dark[0][0] === 1 && dark[dark.length - 1][1] === N) dark[0][0] = dark.pop()[0];
    o.rise = fixedCrossings(o, 1);
    o.set = fixedCrossings(o, -1);
    o.lines = Object.fromEntries(KINDS.map(k => [k, runsOf(o[k], drawnAt)]));
  }
}
// the keys of a kind's objects (or all of them)
const messierKeys = kind => MESSIER.filter(o => !kind || o.cat.kind === kind).map(o => o.keys[0]);

// ---------- the groups: the bar's menus, each a group of bodies ----------
// An edition (editions.js) picks which are in its bar, in its order. Each has its bodies (members: its Height matrix's
// rows; planes: its great circles), its other options (as the Chart menu's: [heading, [option, name, what it draws,
// why it can't be now?]]), and the parts it adds to the chart, each a hook the chart calls if it's there:
//   compute()            with the rows, after the twilight (settle(), once every group has)
//   labelled()           what's named on the chart, in order (its members, if not)
//   light(where, rows)   a wash over the night sky, after the bodies' shading (moonlight)
//   prepare()            before the names are placed;  place(boxes): marks the names keep clear of
//   under(lw, day)       under the bodies' lines (the plane);  over(lw, day): over all of them;  marks(lw): after them
//   markAt(x, y)         its mark under the pointer, { d, t, name }
//   readout(d, t)        added to the readout under the pointer;  nightNote(d): to the picked night's tag
//   cardRow(o, d, t, jd) a row for a body's card;  curve(o, d, draw): a line on its night curve;  dial(g, at, o, jd):
//                        a dot on its sky dial
//   domeSky(dome)        drawn in the dome under the horizon's rim, and its bodies;  domeBodies(f, jd): bodies for the
//                        dome;  domeCaption(f): a line under it
// depth orders them far to near (how the chart stacks their shading and lines); labelRank, which are named first.
const GROUPS = {
  sun: {
    id: 'sun', name: 'Sun', depth: 0, labelRank: 2, members: [SUN],
    title: 'The Sun: its highest line, rising and setting, height shading and contours, and focus',
    dayNote: 'Its highest line and contours are in the daylight: pick Daytime or a whole day in Hours',
    compute: computeSunLine,
  },
  moon: {
    id: 'moon', name: 'Moon', depth: 3, labelRank: 1, members: [MOON],
    title: 'The Moon: its highest line, rising and setting, height shading and contours, focus, its phases and its light',
    options: [
      ['Markers', [['moon.phases', 'Phases', 'New, first quarter, full and last quarter: a small Moon at each moment (the pointer names it), with a small Moon beside each corresponding date on the poster']]],
      ['Sky', [['moon.light', 'Moonlight', 'Stronger as the Moon is fuller and higher']]],
    ],
    compute() { MT = null; moonImgs = {}; MOON.lines = null; computePhases(); },
    light(whereDrawn, rows) { if (SHOW['moon.light']) whereDrawn(day => rows(moonImage(day))); },
    prepare() { if (kindsOf(MOON).length) moonLines(); }, // its lines, for its names
    place(placed) { if (SHOW['moon.phases']) for (const p of PHASES) placed.push({ x: momentX(p) - 8, y: Y(p.d + 0.5) - 8, w: 16, h: 16, o: null }); }, // kept clear of names
    over(lw, day) { if (kindsOf(MOON).length) drawMoonLines(lw, day); },
    marks(lw) { if (SHOW['moon.phases']) for (const p of PHASES) { const y = Y(p.d + 0.5); if (y > plot.y - 8 && y < plot.y + plot.h + 8) moonGlyph(momentX(p), y, 3.6 + 0.8 * lw, p.q); } },
    // the phase under the pointer, if any
    markAt: (x, y) => (SHOW['moon.phases'] ? PHASES.find(p => Math.hypot(momentX(p) - x, Y(p.d + 0.5) - y) < 9) : null),
    readout(d, t) {
      if (!groupOn(this)) return '';
      const m = moonAt(jdAt(d, t));
      return m.alt > -0.833 ? ` · moon ${Math.max(0, Math.round(m.alt))}° up, ${Math.round(100 * m.frac)}% lit` : ' · moon down';
    },
    nightNote(d) { return groupOn(this) ? moonNight(d) : ''; },
    cardRow(o, d, t, jd) {
      if (o === MOON || !groupOn(this)) return null;
      const m = moonAt(jd);
      return ['Moon', m.alt > -0.833 ? `${Math.max(0, Math.round(m.alt))}° up, ${Math.round(100 * m.frac)}% lit` : 'down'];
    },
    curve(o, d, draw) { if (o !== MOON && groupOn(this)) draw(tt => moonAt(jdAt(d, tt)).alt, 'rgba(228, 234, 244, 0.75)', 1.2); },
    dial(g, at, o, jd) {
      if (o === MOON || !groupOn(this)) return;
      const moon = moonAt(jd);
      if (moon.alt <= -0.833) return;
      const ra = Math.atan2(moon.y, moon.x) * R2D / 15, dec = Math.asin(clamp(moon.z, -1, 1)) * R2D;
      const [mx, my] = at(moon.alt, azimuth(ra, dec, jd));
      g.fillStyle = MOON_INK; g.beginPath(); g.arc(mx, my, 3.5, 0, Math.PI * 2); g.fill();
    },
    domeBodies(f, jd) {
      if (!groupOn(this)) return [];
      const m = moonAt(jd), [, z] = altAzOf(f, [m.x, m.y, m.z]);
      return [{ name: 'Moon', alt: m.alt, az: z, color: MOON_INK, r: 5, rank: sel === MOON ? 9 : 4, picked: sel === MOON, rise: -0.833, dist: moonPos(jd).dist / 149597870.7 }];
    },
  },
  planets: {
    id: 'planets', name: 'Planets', depth: 2, labelRank: 0, members: PLANETS, everyone: 'every planet',
    title: 'Each planet: its highest line, rising and setting, height shading and contours, and focus',
    options: [
      ['Their path', [
        ['planets.ecliptic', 'Ecliptic', "The planets' path round the sky, and the Sun's through the year: in the dome, dashed in gold (dotted where it's under the horizon); on the poster, paired discs for the eight seasonal dates by default or the 15th of each month, noon on the left and midnight on the right (1 pm and 1 am during daylight saving) with the ecliptic, the planets above the horizon and the Sun at noon"],
      ]],
    ],
    compute: computePlanets,
    settle: computeNearRows,
    domeSky(dome) { if (SHOW['planets.ecliptic']) domeEcliptic(dome); },
    domeBodies(f, jd) {
      return PLANETS.filter(bodyOn).map(o => {
        const p = Planets.at(o.id, jd), [a, z] = altAzOf(f, radecVec(p.ra, p.dec));
        return { name: o.id, alt: a, az: z, color: o.color, r: o.light === 'faint' ? 2.6 : p.mag < -1.5 ? 4.2 : 3.5, rank: o === sel ? 9 : 1, picked: o === sel, dist: p.dist };
      });
    },
  },
  mw: {
    id: 'mw', name: 'Milky Way', depth: 1, labelRank: 3, members: GALAXY, planes: [MW_PLANE], everyone: 'the centre, the anticentre and both poles',
    title: "The Milky Way: its centre's, anticentre's and poles' highest lines, rising and setting, height shading and contours and focus, and its plane upright",
    options: [
      ['Its plane', [
        ['mw-plane.upright', 'Upright', 'Standing through the point overhead: named with its bearings on the horizon. (It lies lowest when the pole on your side of the sky is highest)'],
        ['mw-plane.discs', 'Sky discs', "The whole sky in a small disc, overhead in the middle and the horizon round it, with the Milky Way alone: beside the pointer over any of its lines (or a tap on one), on the picked night where it crosses them, and on the poster in a row under the chart, each dotted up to its line. It lies the same way all along a line"],
      ]],
    ],
    aids: ['mw-plane.discs'], // (on to begin with: a way its lines show, not a thing drawn, so alone it doesn't light the menu)
    compute: computeGalaxy,
    labelled: () => [...GALAXY, ...MW_PLANE.parts.filter(planePartOn)],
    under(lw, day) { if (MW_PLANE.keys.some(k => SHOW[k])) drawPlane(lw, day); },
    place(placed) { placeNightDiscs(); for (const n of NIGHT_DISCS) placed.push({ x: n.x - n.r - 2, y: n.cy - n.r - 2, w: 2 * n.r + 4, h: 2 * n.r + 4, o: null }); },
    marks: drawNightDiscs,
    readout(d, t) { if (!groupOn(this)) return ''; const g = galaxyAt(d, t); return ` · Milky Way ${g.centre}, ${g.tilt}`; },
    cardRow(o, d, t) { if (o === GC || !groupOn(this)) return null; const g = galaxyAt(d, t); return ['Galaxy', `${g.centre}, ${g.tilt}`]; },
    curve(o, d, draw) { if (o !== GC && groupOn(this)) draw(tt => altAt(GC, d, tt), `rgba(${MW_RGB}, 0.85)`, 1.2); },
    dial(g, at, o, jd) {
      if (!groupOn(this)) return;
      const gc = Math.asin(clamp(sinLat * Math.sin(GC.dec * D2R) + cosLat * Math.cos(GC.dec * D2R) * Math.cos((lstAt(jd) - GC.ra) * 15 * D2R), -1, 1)) * R2D;
      if (gc > 0) { const [gx, gy] = at(gc, azimuth(GC.ra, GC.dec, jd)); g.fillStyle = GC_COLOR; g.beginPath(); g.arc(gx, gy, 3, 0, Math.PI * 2); g.fill(); }
    },
    domeSky(dome) { if (groupOn(this)) domePlane(dome); },
    domeCaption(f) {
      if (!groupOn(this)) return null;
      const tilt = 90 - Math.abs(altAzOf(f, POLE.v)[0]), [ga, gz] = altAzOf(f, GC.v);
      return `Milky Way ${tilt < 3 ? 'flat on the horizon' : tilt > 87 ? 'upright' : `tilted ${Math.round(tilt)}°`} · centre ${ga > HORIZON ? `${Math.max(0, Math.round(ga))}° up ${COMPASS[Math.round(gz / 22.5) % 16]}` : 'down'}`;
    },
  },
  messier: {
    id: 'messier', name: 'Messier', depth: 1.5, labelRank: 4, members: MESSIER,
    title: 'The Messier objects: when each is highest, by kind, or one by one in the Objects dialog',
    kinds: Messier.KINDS, // (its menu: a tick box for each kind, and the Objects dialog)
    compute: computeMessier,
    // in the dome, those drawn that are up, as small white rings (the one in focus even under the horizon), named
    // where there's room once everything else is; and how many are up
    domeBodies(f) {
      const out = [];
      for (const o of MESSIER) {
        if (!isShown(o)) continue;
        const [a, z] = altAzOf(f, radecVec(o.ra, o.dec));
        if (a > 0 || o === sel) out.push({ name: o.id, alt: a, az: z, color: '#e6ecf5', r: 2.6, ring: true, rank: o === sel ? 9 : -1, picked: o === sel, dist: 1e9 });
      }
      return out;
    },
    domeCaption(f) {
      const on = MESSIER.filter(isShown);
      return on.length ? `${on.filter(o => altAzOf(f, radecVec(o.ra, o.dec))[0] > 0).length} of ${on.length} Messier objects up` : '';
    },
  },
};
// the edition's groups, in its bar's order; all its bodies, far to near (the Sun first); which of them a tap or the
// pointer picks, and which fly into the sky view
const ACTIVE = EDITION.groups.map(id => GROUPS[id]);
const has = id => EDITION.groups.includes(id);
const BY_DEPTH = [...ACTIVE].sort((a, b) => a.depth - b.depth), BY_LABEL = [...ACTIVE].sort((a, b) => a.labelRank - b.labelRank);
const BODIES = BY_DEPTH.flatMap(g => g.members);
const PICKABLE = BODIES.filter(o => o.pickable), SKY_BODIES = BODIES.filter(o => o.sky);
const CONTOURED = BODIES.filter(o => !o.messier); // the bodies that can have contours, each's labels staggered by its place here
