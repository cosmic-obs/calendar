// The astronomy the calendars share that needs no chart: the Sun's place, the solstices and equinoxes, the Moon's place
// and phases, and a few numbers and colours. Pure functions of a moment (a Julian day), loaded before the rest; the
// planets' places are in planets.js.
//
// The calendar's scripts are plain ones, run in order, sharing their top-level names (no build step, and they work
// from a file as well as from the site): planets.js, astro.js, editions.js, bodies.js, then chart.js.
const D2R = Math.PI / 180, R2D = 180 / Math.PI, SID = 1.00273790935, DAY = 864e5;
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sunLon = n => {
  const L = (280.460 + 0.9856474 * n) * D2R, g = (357.528 + 0.9856003 * n) * D2R;
  return L + (1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R;
};
function sunRA(jd) {
  const n = jd - 2451545, lam = sunLon(n), eps = (23.439 - 4e-7 * n) * D2R;
  return mod(Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * R2D / 15, 24);
}
function sunVec(jd) { const n = jd - 2451545, lam = sunLon(n), eps = (23.439 - 4e-7 * n) * D2R; return [Math.cos(lam), Math.sin(lam) * Math.cos(eps), Math.sin(lam) * Math.sin(eps)]; }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const hm = h => { const m = mod(Math.round(h * 60), 1440); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

// the solstices and equinoxes at their exact moments (Meeus, Astronomical Algorithms ch. 27: good to a minute)
const SEASON_NAMES = ['March equinox', 'June solstice', 'September equinox', 'December solstice'];
const SEASON_MEAN = [[2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057], [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.00030],
  [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078], [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032]];
const SEASON_TERMS = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886],
  [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678],
  [50, 21.02, 2281.226], [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328], [17, 288.79, 4562.452],
  [16, 198.04, 62894.029], [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114],
  [8, 15.45, 16859.074]];
// the moment (Julian day, TT) of the March equinox (k 0), June solstice (1), September equinox (2) or December solstice (3)
function seasonJDE(year, k) {
  const Y = (year - 2000) / 1000, [a, b, c, e, f] = SEASON_MEAN[k], jde0 = a + Y * (b + Y * (c + Y * (e + Y * f)));
  const T = (jde0 - 2451545) / 36525, W = (35999.373 * T - 2.47) * D2R, dl = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W);
  return jde0 + 0.00001 * SEASON_TERMS.reduce((s, [A, B, C]) => s + A * Math.cos((B + C * T) * D2R), 0) / dl;
}

function bisect(f, a, b) {
  let fa = f(a);
  for (let i = 0; i < 28; i++) {
    const m = (a + b) / 2, fm = f(m);
    if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
  }
  return (a + b) / 2;
}

// ---------- the Moon ----------
// position from Meeus, Astronomical Algorithms ch. 47 (largest terms, good to well under 1′); phase times from ch. 49 (good to about a minute)
const DT = 69 / 86400; // TT − UT in 2027, days
// [D, M, M′, F, longitude (1e-6°), distance (m)]
const MOON_LR = [[0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743], [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321],
  [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636],
  [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403], [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0],
  [2, -1, -2, 0, 2390, 10056], [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751], [0, 2, 0, 0, -2069, 0]];
// [D, M, M′, F, latitude (1e-6°)]
const MOON_B = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200],
  [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794]];
function moonPos(jd) {
  const T = (jd + DT - 2451545) / 36525, E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const L = (218.3164477 + 481267.88123421 * T - 0.0015786 * T * T) * D2R;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * D2R;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * D2R;
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * D2R;
  const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * D2R;
  const A1 = (119.75 + 131.849 * T) * D2R, A2 = (53.09 + 479264.29 * T) * D2R, A3 = (313.45 + 481266.484 * T) * D2R;
  let sl = 3958 * Math.sin(A1) + 1962 * Math.sin(L - F) + 318 * Math.sin(A2), sr = 0;
  let sb = -2235 * Math.sin(L) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(L - Mp) - 115 * Math.sin(L + Mp);
  for (const [d, m, mp, f, l, r] of MOON_LR) {
    const a = d * D + m * M + mp * Mp + f * F, e = E ** Math.abs(m);
    sl += l * e * Math.sin(a); sr += r * e * Math.cos(a);
  }
  for (const [d, m, mp, f, b] of MOON_B) sb += b * E ** Math.abs(m) * Math.sin(d * D + m * M + mp * Mp + f * F);
  return { lam: L + sl * 1e-6 * D2R, bet: sb * 1e-6 * D2R, dist: 385000.56 + sr / 1000 };
}
// the instant of phase q (0 new, 1 first quarter, 2 full, 3 last quarter) in lunation k, as a JD in UT
function phaseJD(k, q) {
  k += q / 4;
  const T = k / 1236.85, E = 1 - 0.002516 * T - 0.0000074 * T * T, s = Math.sin;
  const M = (2.5534 + 29.1053567 * k - 0.0000014 * T * T) * D2R;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3) * D2R;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T - 0.00000227 * T ** 3) * D2R;
  const Om = (124.7746 - 1.56375588 * k + 0.0020672 * T * T) * D2R;
  let jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.00000015 * T ** 3;
  if (q % 2 === 0) {
    const c = q === 0 ? [-0.40720, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208] : [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209];
    jd += c[0] * s(Mp) + c[1] * E * s(M) + c[2] * s(2 * Mp) + c[3] * s(2 * F) + c[4] * E * s(Mp - M) + c[5] * E * s(Mp + M) + c[6] * E * E * s(2 * M)
      - 0.00111 * s(Mp - 2 * F) - 0.00057 * s(Mp + 2 * F) + 0.00056 * E * s(2 * Mp + M) - 0.00042 * s(3 * Mp) + 0.00042 * E * s(M + 2 * F)
      + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * Mp - M) - 0.00017 * s(Om) - 0.00007 * s(Mp + 2 * M) + 0.00004 * s(2 * Mp - 2 * F)
      + 0.00004 * s(3 * M) + 0.00003 * s(Mp + M - 2 * F) + 0.00003 * s(2 * Mp + 2 * F) - 0.00003 * s(Mp + M + 2 * F) + 0.00003 * s(Mp - M + 2 * F)
      - 0.00002 * s(Mp - M - 2 * F) - 0.00002 * s(3 * Mp + M) + 0.00002 * s(4 * Mp);
  } else {
    jd += -0.62801 * s(Mp) + 0.17172 * E * s(M) - 0.01183 * E * s(Mp + M) + 0.00862 * s(2 * Mp) + 0.00804 * s(2 * F) + 0.00454 * E * s(Mp - M)
      + 0.00204 * E * E * s(2 * M) - 0.00180 * s(Mp - 2 * F) - 0.00070 * s(Mp + 2 * F) - 0.00040 * s(3 * Mp) - 0.00034 * E * s(2 * Mp - M)
      + 0.00032 * E * s(M + 2 * F) + 0.00032 * E * s(M - 2 * F) - 0.00028 * E * E * s(Mp + 2 * M) + 0.00027 * E * s(2 * Mp + M) - 0.00017 * s(Om)
      - 0.00005 * s(Mp - M - 2 * F) + 0.00004 * s(2 * Mp + 2 * F) - 0.00004 * s(Mp + M + 2 * F) + 0.00004 * s(Mp - 2 * M) + 0.00003 * s(Mp + M - 2 * F)
      + 0.00003 * s(3 * M) + 0.00002 * s(2 * Mp - 2 * F) + 0.00002 * s(Mp - M + 2 * F) - 0.00002 * s(3 * Mp + M);
    const W = 0.00306 - 0.00038 * E * Math.cos(M) + 0.00026 * Math.cos(Mp) - 0.00002 * Math.cos(Mp - M) + 0.00002 * Math.cos(Mp + M) + 0.00002 * Math.cos(2 * F);
    jd += q === 1 ? W : -W;
  }
  const A = [[299.77 - 0.009173 * T * T, 0.107408, 325], [251.88, 0.016321, 165], [251.83, 26.651886, 164], [349.42, 36.412478, 126], [84.66, 18.206239, 110],
    [141.74, 53.303771, 62], [207.14, 2.453732, 60], [154.84, 7.30686, 56], [34.52, 27.261239, 47], [207.19, 0.121824, 42], [291.34, 1.844379, 40],
    [161.72, 24.198154, 37], [239.56, 25.513099, 35], [331.55, 3.592518, 23]];
  for (const [a0, a1, c] of A) jd += c * 1e-6 * s((a0 + a1 * k) * D2R);
  return jd - DT;
}

const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// a deeper shade of a colour (its lightness about halved), for a line through the daylight, where the pale ones would
// be lost on the white
function deepen([r, g, b]) {
  [r, g, b] = [r, g, b].map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, c = mx - mn;
  const h = !c ? 0 : mx === r ? mod((g - b) / c, 6) : mx === g ? (b - r) / c + 2 : (r - g) / c + 4, s = c ? c / (1 - Math.abs(2 * l - 1)) : 0;
  const L = l * 0.55, C = (1 - Math.abs(2 * L - 1)) * Math.min(1, s * 1.1), x = C * (1 - Math.abs((h % 2) - 1)), m = L - C / 2;
  const v = [[C, x, 0], [x, C, 0], [0, C, x], [0, x, C], [x, 0, C], [C, 0, x]][Math.floor(h) % 6];
  return `rgb(${v.map(u => Math.round((u + m) * 255)).join(', ')})`;
}
const rgba = (rgb, a) => rgb.replace('rgb(', 'rgba(').replace(')', `, ${a})`);
const rgbOf = css => css.match(/\d+/g).slice(0, 3).map(Number);
// the horizon, allowing for refraction; how high counts as in view; the three lines drawn for a body: when it's highest,
// when it rises and when it sets
const HORIZON = -0.5667, VIS_ALT = 10, KINDS = ['transit', 'rise', 'set'];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const radecVec = (raH, decD) => { const r = raH * 15 * D2R, d = decD * D2R; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; };

// ---------- the Milky Way in a disc: how it lies across the sky at one moment ----------
// The whole sky as on a map, as the calendar's dome and dials draw it: the point overhead in the middle, the horizon at
// the rim, north at the top and east on the right, the height falling off evenly to the rim. Each of the charts' Milky
// Way lines is one sidereal time (its centre highest, rising or setting, a pole highest, the plane upright), so all
// along a line, on any night, the Milky Way lies the same way: one disc tells a line's whole story.
// skyFrame: the sky's directions at a sidereal time (hours) and latitude, as unit vectors in the equatorial frame of
// date: overhead, north and east.
const skyFrame = (lstH, sinLat, cosLat) => {
  const th = lstH * 15 * D2R, c = Math.cos(th), s = Math.sin(th);
  return { up: [cosLat * c, cosLat * s, sinLat], north: [-sinLat * c, -sinLat * s, cosLat], east: [-s, c, 0] };
};
// galaxyDisc: the Milky Way in that sky, from its centre's direction and either of its poles': its plane as a band
// about as wide as the bright Milky Way, broadest towards the centre (band, and its brighter core: polygons, to fill
// even-odd, as a ring when the plane lies round the horizon), the line down its middle (runs), and its centre, the
// anticentre and the pole that's up ([x, y, height in degrees]); tilt, the plane's angle to the horizon. In the disc's
// units, radius 1 and y down: what's under the horizon falls outside the rim, to be clipped. cell(x, y, px) says what's
// at a point, for drawing in pixels (px, a pixel's size in those units): 'line', 'core', 'band' or null.
function galaxyDisc(f, gc, pole, halfWidth = null) {
  const xy = v => {
    const alt = Math.asin(clamp(dot3(f.up, v), -1, 1)) * R2D, az = Math.atan2(dot3(f.east, v), dot3(f.north, v)), r = (90 - alt) / 90;
    return [r * Math.sin(az), -r * Math.cos(az), alt];
  };
  // the galaxy's own directions: towards its centre (longitude 0), a right angle on round the plane, and the pole
  const k = dot3(gc, pole), u = gc.map((x, i) => x - k * pole[i]), n = Math.hypot(...u), e1 = u.map(x => x / n);
  const e2 = [pole[1] * e1[2] - pole[2] * e1[1], pole[2] * e1[0] - pole[0] * e1[2], pole[0] * e1[1] - pole[1] * e1[0]];
  const dir = (l, b) => { const cl = Math.cos(l * D2R), sl = Math.sin(l * D2R), cb = Math.cos(b * D2R), sb = Math.sin(b * D2R); return [0, 1, 2].map(j => cb * (cl * e1[j] + sl * e2[j]) + sb * pole[j]); };
  // the band's half-width: 13° towards the centre, where the Milky Way is broad and bright, down to 4.5° away from it
  const half = halfWidth || (l => { const c = (1 + Math.cos(l * D2R)) / 2; return 4.5 + 8.5 * c * c; });
  // the plane every 2°, kept where its band could reach above the horizon: a stretch of it, or (lying round the
  // horizon) all the way round
  const L = Array.from({ length: 180 }, (_, i) => 2 * i), keep = L.map(l => dot3(f.up, dir(l, 0)) > Math.sin(-(half(l) + 3) * D2R));
  const full = keep.every(Boolean), runs = [];
  if (full) runs.push([...L, 360]);
  else for (let i = 1, s0 = keep.indexOf(false), cur = null; i <= L.length; i++) {
    const j = (s0 + i) % L.length;
    if (!keep[j]) cur = null; else { if (!cur) runs.push(cur = []); cur.push(L[j]); }
  }
  // Galactic longitude and latitude in degrees, relative to the supplied pole.
  const project = (l, b) => xy(dir(l, b));
  const edge = (run, w) => run.map(l => project(l, w * half(l)).slice(0, 2));
  const polys = w => runs.flatMap(run => (full ? [edge(run, w), edge(run, -w)] : [[...edge(run, w), ...edge(run, -w).reverse()]]));
  const poleUp = dot3(f.up, pole) >= 0 ? pole : pole.map(x => -x);
  return {
    project, contours: polys, band: polys(1), core: polys(0.45), line: runs.map(run => edge(run, 0)),
    centre: xy(gc), anti: xy(gc.map(x => -x)), pole: xy(poleUp),
    tilt: 90 - Math.abs(Math.asin(clamp(dot3(f.up, pole), -1, 1)) * R2D),
    cell(x, y, px) {
      const r = Math.hypot(x, y);
      if (r > 1) return null;
      const alt = (1 - r) * 90 * D2R, az = Math.atan2(x, -y), ca = Math.cos(alt), sa = Math.sin(alt);
      const v = [0, 1, 2].map(j => ca * (Math.sin(az) * f.east[j] + Math.cos(az) * f.north[j]) + sa * f.up[j]);
      const b = Math.abs(Math.asin(clamp(dot3(v, pole), -1, 1)) * R2D), w = half(Math.atan2(dot3(v, e2), dot3(v, e1)) * R2D);
      return b < px * 45 ? 'line' : b < 0.45 * w ? 'core' : b < w ? 'band' : null;
    },
  };
}
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const fmtMag = m => `${m < 0 ? '−' : ''}${Math.abs(m).toFixed(1)}`;
