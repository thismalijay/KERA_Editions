/* Moteur des motifs de moucharabieh : paramètres, générateurs, épaississement, extrusion, exports.
   Script classique (pas de module) : il marche aussi en file://. Ses déclarations sont globales,
   donc visibles par les scripts de index.html et de projet.html.
   Dépend de ClipperLib (chargé avant) ; extruder() utilise window.THREE, que la page fournit. */
const CL = window.ClipperLib;
const SCALE = 1000;               // unités Clipper par mm (1 µm)

/* ====================================================================
   PARAMÈTRES
   ==================================================================== */
const PAVAGES = {
  '4.4.4.4':     'Carrés (4.4.4.4)',
  '4.8.8':       'Octogones + carrés (4.8.8)',
  '6.6.6':       'Hexagones (6.6.6)',
  '3.3.3.3.3.3': 'Triangles (3⁶)',
  '3.12.12':     'Dodécagones + triangles (3.12.12)',
};

// alea : plage « sûre » pour le tirage aléatoire ; zero : probabilité de laisser à 0 ; fige : non touché par Aléatoire/Muter
const SCHEMA = [
  {g:'Motif', k:'style', type:'select', options:{hankin:'Étoiles géométriques (Hankin)', organique:'Organique (brins libres qui se croisent)', vagues:'Vagues (ondes régulières)', vegetal:'Végétal (tiges et feuilles)', mosaique:'Mosaïque (éclats découpés)'}, def:'hankin', label:'Type de motif'},
  {g:'Motif', k:'pavage', type:'select', options:PAVAGES, def:'4.8.8', label:'Pavage de base', pour:'hankin'},
  {g:'Motif', k:'cellules', label:'Cellules sur la largeur', min:1, max:12, step:1, def:3, alea:[2,6], pour:'hankin'},
  {g:'Motif', k:'angle', label:'Angle de contact θ (°)', min:10, max:80, step:0.5, def:67.5, alea:[22,76], pour:'hankin'},
  {g:'Motif', k:'decalage', label:"Décalage sur l'arête", min:-0.45, max:0.45, step:0.01, def:0, alea:[-0.2,0.2], zero:0.5, pour:'hankin'},


  {g:'Motif organique', k:'orgNb', label:'Nombre de brins', min:2, max:24, step:1, def:8, alea:[5,12], pour:'organique'},
  {g:'Motif organique', k:'orgAmp', label:'Amplitude (× espacement)', min:0, max:2.5, step:0.01, def:0.8, alea:[0.3,1.4], pour:'organique'},
  {g:'Motif organique', k:'orgPeriodes', label:'Ondulations sur la largeur', min:0.25, max:5, step:0.05, def:1.2, alea:[0.6,2.2], pour:'organique'},
  {g:'Motif organique', k:'orgDephasage', label:'Décalage entre brins (tours)', min:0, max:1, step:0.01, def:0.12, alea:[0,0.5], pour:'organique'},
  {g:'Motif organique', k:'orgDesordre', label:'Désordre', min:0, max:1, step:0.01, def:0.7, alea:[0.2,1], pour:'organique'},
  {g:'Motif organique', k:'orgDouble', label:'Brins dédoublés (faisceaux)', min:0, max:1, step:0.01, def:0.5, alea:[0,1], pour:'organique'},
  {g:'Motif organique', k:'orgVariation', label:"Variation d'épaisseur (× brin)", min:0, max:3, step:0.05, def:1.2, alea:[0,2], pour:'organique'},
  {g:'Motif organique', k:'orgConge', label:'Congés aux croisements (mm)', min:0, max:10, step:0.1, def:2, alea:[0.5,4], pour:'organique'},
  {g:'Motif organique', k:'orgGraine', label:'Graine (tirage)', min:1, max:999, step:1, def:3, alea:[1,999], pour:'organique'},

  {g:'Vagues', k:'vagNb', label:'Nombre de lignes de vagues', min:2, max:30, step:1, def:9, alea:[5,14], pour:'vagues'},
  {g:'Vagues', k:'vagPeriodes', label:'Vagues sur la largeur', min:0.5, max:12, step:0.25, def:3, alea:[1.5,6], pour:'vagues'},
  {g:'Vagues', k:'vagAmp', label:'Hauteur des vagues (× espacement)', min:0, max:1.5, step:0.01, def:0.35, alea:[0.15,0.7], pour:'vagues'},
  {g:'Vagues', k:'vagCreux', label:'Crêtes : rondes → pointues', min:0, max:0.97, step:0.01, def:0.4, alea:[0,0.9], pour:'vagues'},
  {g:'Vagues', k:'vagDeferle', label:'Déferlante (inclinaison des crêtes)', min:-1.5, max:1.5, step:0.01, def:0, alea:[-1,1], zero:0.4, pour:'vagues'},
  {g:'Vagues', k:'vagDephasage', label:'Décalage entre lignes (tours)', min:0, max:1, step:0.01, def:0, alea:[0,0.5], zero:0.4, pour:'vagues'},
  {g:'Vagues', k:'vagCroissance', label:'Houle croissante (bas → haut)', min:-1, max:1, step:0.01, def:0, alea:[-0.8,0.8], zero:0.5, pour:'vagues'},
  {g:'Vagues', k:'vagHoule', label:'Trains de vagues (modulation)', min:0, max:1, step:0.01, def:0, alea:[0,0.8], zero:0.5, pour:'vagues'},


  {g:'Végétal', k:'vegTiges', label:'Nombre de tiges', min:1, max:10, step:1, def:4, alea:[3,6], pour:'vegetal'},
  {g:'Végétal', k:'vegPendantes', label:'Part de tiges qui retombent du haut', min:0, max:1, step:0.01, def:0.35, alea:[0,0.6], pour:'vegetal'},
  {g:'Végétal', k:'vegHauteur', label:'Longueur des tiges (× hauteur)', min:0.3, max:1.4, step:0.01, def:0.95, alea:[0.6,1.2], pour:'vegetal'},
  {g:'Végétal', k:'vegCourbure', label:'Courbure des tiges', min:0, max:1.5, step:0.01, def:0.6, alea:[0.2,1.1], pour:'vegetal'},
  {g:'Végétal', k:'vegBranches', label:'Ramification', min:0, max:1.5, step:0.01, def:0.6, alea:[0.2,1.1], pour:'vegetal'},
  {g:'Végétal', k:'vegFeuilles', label:'Densité de feuilles', min:0, max:1, step:0.01, def:0.55, alea:[0.3,0.85], pour:'vegetal'},
  {g:'Végétal', k:'vegTailleFeuille', label:'Longueur des feuilles (mm)', min:4, max:40, step:0.5, def:15, alea:[9,20], pour:'vegetal'},
  {g:'Végétal', k:'vegLargeurFeuille', label:'Largeur des feuilles (× longueur)', min:0.15, max:0.8, step:0.01, def:0.42, alea:[0.3,0.55], pour:'vegetal'},
  {g:'Végétal', k:'vegAngleFeuille', label:'Angle des feuilles sur la tige (°)', min:15, max:85, step:1, def:42, alea:[25,65], pour:'vegetal'},
  {g:'Végétal', k:'vegTige', label:'Épaisseur des tiges à la base (× brin)', min:1, max:4, step:0.05, def:1.6, alea:[1.2,2.4], pour:'vegetal'},
  {g:'Végétal', k:'vegEffilement', label:'Effilement des tiges', min:0, max:1, step:0.01, def:0.5, alea:[0.2,0.8], pour:'vegetal'},
  {g:'Végétal', k:'vegConge', label:'Congés aux attaches (mm)', min:0, max:5, step:0.1, def:1, alea:[0.5,2], pour:'vegetal'},
  {g:'Mosaïque', k:'mosTaille', label:'Taille des éclats (mm)', min:6, max:80, step:0.5, def:24, alea:[14,40], pour:'mosaique'},
  {g:'Mosaïque', k:'mosVariation', label:'Variété des tailles', min:0, max:1, step:0.01, def:0.6, alea:[0.2,0.9], pour:'mosaique'},
  {g:'Mosaïque', k:'mosAllonge', label:'Allongement maxi (bandes)', min:1.2, max:8, step:0.1, def:4, alea:[2.5,6], pour:'mosaique'},
  {g:'Mosaïque', k:'mosObliques', label:'Part de coupes en biais', min:0, max:1, step:0.01, def:0.3, alea:[0.1,0.6], pour:'mosaique'},
  {g:'Mosaïque', k:'mosTriangles', label:'Part de triangles', min:0, max:1, step:0.01, def:0.25, alea:[0.1,0.5], pour:'mosaique'},
  {g:'Mosaïque', k:'mosArrondi', label:'Arrondi des coins (mm)', min:0, max:10, step:0.1, def:0.8, alea:[0.3,2.5], pour:'mosaique'},
  {g:'Mosaïque', k:'mosGalets', label:'Part de galets (très arrondis)', min:0, max:1, step:0.01, def:0.1, alea:[0,0.3], pour:'mosaique'},
  {g:'Mosaïque', k:'mosGraine', label:'Graine (tirage)', min:1, max:999, step:1, def:5, alea:[1,999], pour:'mosaique'},
  {g:'Végétal', k:'vegGraine', label:'Graine (tirage)', min:1, max:999, step:1, def:8, alea:[1,999], pour:'vegetal'},

  {g:'Motif', k:'rotation', label:'Rotation (°)', min:0, max:90, step:0.5, def:0, alea:[0,90], zero:0.6},

  {g:'Déformations', k:'torsion', label:'Torsion radiale (°)', min:-180, max:180, step:1, def:0, alea:[-90,90], zero:0.5},
  {g:'Déformations', k:'ondeAmp', label:'Ondulation : amplitude (mm)', min:0, max:10, step:0.1, def:0, alea:[0,4], zero:0.6},
  {g:'Déformations', k:'ondeFreq', label:'Ondulation : fréquence', min:0.5, max:8, step:0.1, def:2, alea:[0.5,4]},
  {g:'Déformations', k:'courbure', label:'Courbure des brins', min:-1, max:1, step:0.01, def:0, alea:[-0.6,0.6], zero:0.4, pour:'hankin'},
  {g:'Déformations', k:'courbureMiroir', type:'check', label:'Courbure en miroir (pétales)', def:true, pour:'hankin'},
  {g:'Déformations', k:'bruitAmp', label:'Bruit : amplitude (mm)', min:0, max:8, step:0.1, def:0, alea:[0,3], zero:0.7},
  {g:'Déformations', k:'bruitEchelle', label:'Bruit : échelle (mm)', min:5, max:120, step:1, def:40, alea:[20,90]},
  {g:'Déformations', k:'graine', label:'Bruit : graine', min:1, max:999, step:1, def:7, alea:[1,999]},
  {g:'Déformations', k:'loupe', label:'Zoom radial (− pincé · + loupe)', min:-1, max:1, step:0.01, def:0, alea:[-0.7,0.7], zero:0.5},

  {g:'Fabrication', k:'cote', label:'Côté du carré (mm)', min:40, max:400, step:1, def:150, fige:true},
  {g:'Fabrication', k:'epaisseur', label:'Épaisseur Z (mm)', min:1, max:20, step:0.1, def:4, fige:true},
  {g:'Fabrication', k:'cadre', label:'Largeur du cadre (mm)', min:2, max:30, step:0.5, def:8, fige:true},
  {g:'Fabrication', k:'brin', label:'Largeur des brins (mm)', min:0.4, max:10, step:0.1, def:2, alea:[1.2,3.5]},
  {g:'Fabrication', k:'minBrin', label:'Largeur mini imprimable (mm)', min:0.4, max:3, step:0.05, def:0.8, fige:true},
  {g:'Fabrication', k:'minTrou', label:'Diamètre mini des trous (mm)', min:0.5, max:10, step:0.1, def:2, fige:true},
  {g:'Fabrication', k:'supprIlots', type:'check', label:'Supprimer les îlots flottants', def:false, fige:true},
  {g:'Fabrication', k:'boucherTrous', type:'check', label:'Boucher les trous trop petits', def:false, fige:true},
];
const DEFAUTS = Object.fromEntries(SCHEMA.map(s => [s.k, s.def]));

function normaliser(p) {
  const out = {...DEFAUTS};
  for (const s of SCHEMA) {
    if (!(s.k in p)) continue;
    let v = p[s.k];
    if (s.type === 'select') { if (v in s.options) out[s.k] = v; }
    else if (s.type === 'check') out[s.k] = !!v;
    else { v = Number(v); if (isFinite(v)) out[s.k] = Math.min(s.max, Math.max(s.min, v)); }
  }
  return out;
}
const arrondirPas = (v, s) => Math.min(s.max, Math.max(s.min, Math.round(v / s.step) * s.step));

/* ====================================================================
   OUTILS
   ==================================================================== */
function mulberry32(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function creerBruit(graine) {           // bruit de Perlin 2D, résultat ≈ [-1, 1]
  const rnd = mulberry32(graine * 9973 + 1);
  const p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const perm = new Uint8Array(512); for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const grad = (h, x, y) => { switch (h & 7) { case 0: return x + y; case 1: return -x + y; case 2: return x - y;
    case 3: return -x - y; case 4: return x; case 5: return -x; case 6: return y; default: return -y; } };
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);
  return (x, y) => {
    let X = Math.floor(x), Y = Math.floor(y); const xf = x - X, yf = y - Y; X &= 255; Y &= 255;
    const u = fade(xf), v = fade(yf);
    const aa = perm[perm[X] + Y], ab = perm[perm[X] + Y + 1], ba = perm[perm[X + 1] + Y], bb = perm[perm[X + 1] + Y + 1];
    return lerp(lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u),
                lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u), v);
  };
}
function aireXY(pts) { let a = 0; for (let i = 0, n = pts.length; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function aireInt(r) { let a = 0; for (let i = 0, n = r.length; i < n; i++) { const p = r[i], q = r[(i + 1) % n]; a += p.X * q.Y - q.X * p.Y; } return a / 2; }
const lisse = u => u * u * (3 - 2 * u);                   // transition douce de 0 à 1
const centre = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const ngone = (cx, cy, R, m, a0) => Array.from({length: m}, (_, k) => [cx + R * Math.cos(a0 + 2 * Math.PI * k / m), cy + R * Math.sin(a0 + 2 * Math.PI * k / m)]);

/* ====================================================================
   1. PAVAGE DE BASE  (polygones en mm, centrés sur l'origine)
   ==================================================================== */
function demiZone(p) {
  const R = p.cote / 2;
  return R * Math.SQRT2 * 1.25 * (1 + 0.8 * Math.max(p.loupe, 0)) + p.ondeAmp + p.bruitAmp + p.brin;
}
function genererPavage(p) {
  const S = p.cote, n = p.cellules, G = demiZone(p);
  const polys = [];
  const ajouter = pts => { const c = centre(pts); if (Math.abs(c[0]) < G && Math.abs(c[1]) < G) polys.push(pts); };
  switch (p.pavage) {
    case '4.4.4.4': {
      const a = S / n, K = Math.ceil(G / a) + 1;
      for (let i = -K; i <= K; i++) for (let j = -K; j <= K; j++) ajouter(ngone(i * a, j * a, a / Math.SQRT2, 4, Math.PI / 4));
      break;
    }
    case '4.8.8': {
      const L = S / n, e = L / (1 + Math.SQRT2), R8 = e / (2 * Math.sin(Math.PI / 8)), K = Math.ceil(G / L) + 1;
      for (let i = -K; i <= K; i++) for (let j = -K; j <= K; j++) {
        ajouter(ngone(i * L, j * L, R8, 8, Math.PI / 8));
        ajouter(ngone((i + .5) * L, (j + .5) * L, e / Math.SQRT2, 4, 0));
      }
      break;
    }
    case '6.6.6': {
      const w = S / n, r = w / Math.sqrt(3), K = Math.ceil(G / (1.5 * r)) + 2;
      for (let j = -K; j <= K; j++) for (let i = -2 * K; i <= 2 * K; i++)
        ajouter(ngone(w * (i + j / 2), 1.5 * r * j, r, 6, Math.PI / 6));
      break;
    }
    case '3.3.3.3.3.3': {
      const a = S / n, h = a * Math.sqrt(3) / 2, K = Math.ceil(G / h) + 2;
      const P = (i, j) => [i * a + j * a / 2, j * h];
      for (let j = -K; j <= K; j++) for (let i = -2 * K; i <= 2 * K; i++) {
        ajouter([P(i, j), P(i + 1, j), P(i, j + 1)]);
        ajouter([P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]);
      }
      break;
    }
    case '3.12.12': {
      const d = S / n, e = d / (2 + Math.sqrt(3)), R12 = e / (2 * Math.sin(Math.PI / 12)), rT = e / Math.sqrt(3);
      const K = Math.ceil(G / (d * Math.sqrt(3) / 2)) + 2;
      const C = (i, j) => [d * (i + j / 2), d * j * Math.sqrt(3) / 2];
      const triangle = cs => { const g = centre(cs);
        return cs.map(c => { const dx = g[0] - c[0], dy = g[1] - c[1], l = Math.hypot(dx, dy); return [g[0] + rT * dx / l, g[1] + rT * dy / l]; }); };
      for (let j = -K; j <= K; j++) for (let i = -2 * K; i <= 2 * K; i++) {
        const c = C(i, j);
        ajouter(ngone(c[0], c[1], R12, 12, Math.PI / 12));
        ajouter(triangle([C(i, j), C(i + 1, j), C(i, j + 1)]));
        ajouter(triangle([C(i + 1, j), C(i + 1, j + 1), C(i, j + 1)]));
      }
      break;
    }
  }
  return polys;
}

/* ====================================================================
   2. MÉTHODE DE HANKIN (polygones en contact)
   ==================================================================== */
function interRayons(p, d, q, e) {          // p + s·d = q + u·e
  const det = -d[0] * e[1] + d[1] * e[0];
  if (Math.abs(det) < 1e-9) return null;
  const rx = q[0] - p[0], ry = q[1] - p[1];
  const s = (-rx * e[1] + ry * e[0]) / det, u = (d[0] * ry - d[1] * rx) / det;
  if (s <= 1e-9 || u <= 1e-9) return null;
  return {p: [p[0] + s * d[0], p[1] + s * d[1]], s, u};
}
function hankin(polys, p) {
  const th = p.angle * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
  const segs = [];
  for (let poly of polys) {
    if (aireXY(poly) < 0) poly = poly.slice().reverse();
    const m = poly.length, E = [];
    for (let i = 0; i < m; i++) {
      const A = poly[i], B = poly[(i + 1) % m];
      let tx = B[0] - A[0], ty = B[1] - A[1]; const L = Math.hypot(tx, ty); tx /= L; ty /= L;
      const nx = -ty, ny = tx, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, o = p.decalage * L;
      E.push({L,
        fP: [mx + o * tx, my + o * ty], fD: [c * tx + s * nx, c * ty + s * ny],      // rayon penché vers la fin de l'arête
        dP: [mx - o * tx, my - o * ty], dD: [-c * tx + s * nx, -c * ty + s * ny]});  // rayon penché vers le début
    }
    for (let i = 0; i < m; i++) {
      const a = E[i], b = E[(i + 1) % m];
      const X = interRayons(a.fP, a.fD, b.dP, b.dD);
      if (!X || X.s > 4 * a.L || X.u > 4 * b.L) continue;
      segs.push({a: a.fP, b: X.p, sens: 1});
      segs.push({a: b.dP, b: X.p, sens: -1});
    }
  }
  return segs;
}

/* ====================================================================
   3. DÉFORMATIONS
   ==================================================================== */
function creerTransformation(p) {
  const R = p.cote / 2, rot = p.rotation * Math.PI / 180, cr = Math.cos(rot), sr = Math.sin(rot);
  const L = p.loupe, a = 2.2 * Math.abs(L), sa = Math.sinh(a);
  const tw = p.torsion * Math.PI / 180;
  const bruit = p.bruitAmp > 0 ? creerBruit(p.graine) : null;
  const kOnde = 2 * Math.PI * p.ondeFreq / p.cote;
  return (x, y) => {
    let X = x * cr - y * sr, Y = x * sr + y * cr;
    if (a > 1e-6) {
      const r = Math.hypot(X, Y);
      if (r > 0) { const q = r / R; const r2 = L > 0 ? R * Math.asinh(sa * q) / a : R * Math.sinh(a * q) / sa; X *= r2 / r; Y *= r2 / r; }
    }
    if (tw) { const ang = tw * Math.hypot(X, Y) / R, c = Math.cos(ang), s = Math.sin(ang); const X0 = X; X = X0 * c - Y * s; Y = X0 * s + Y * c; }
    if (p.ondeAmp) { const X0 = X; X += p.ondeAmp * Math.sin(kOnde * Y); Y += p.ondeAmp * Math.sin(kOnde * X0); }
    if (bruit) { const sc = p.bruitEchelle, X0 = X;
      X += p.bruitAmp * bruit(X0 / sc, Y / sc); Y += p.bruitAmp * bruit(X0 / sc + 17.31, Y / sc - 9.17); }
    return [X, Y];
  };
}

/* ====================================================================
   2 bis. MOTIF ORGANIQUE : brins ondulés d'un bord à l'autre, qui se croisent et se dédoublent
   ==================================================================== */
function genererOrganique(p) {
  const R = p.cote / 2, Ri = Math.max(1, R - p.cadre), esp = 2 * Ri / p.orgNb;
  const rnd = mulberry32(p.orgGraine * 104729 + 7), T = creerTransformation(p), D = p.orgDesordre;
  const X0 = -R - p.brin, X1 = R + p.brin, m = Math.max(40, Math.ceil((X1 - X0) / (p.cote / 150)));
  const TR = 2 * Math.PI, out = [];
  // un brin = une courbe y(u) et un profil de largeur w(u) ; découpé en tronçons de largeur constante
  const tracer = (y, w) => {
    const tron = 6;
    for (let s0 = 0; s0 < m; s0 += tron) {
      const s1 = Math.min(m, s0 + tron), pl = [];
      for (let s = s0; s <= s1; s++) { const u = s / m; pl.push(T(X0 + u * (X1 - X0), y(u))); }
      pl.w = w((s0 + s1) / 2 / m); out.push(pl);
    }
  };
  for (let i = 0; i < p.orgNb; i++) {
    const y0 = -Ri + esp * (i + 0.5);
    const k1 = p.orgPeriodes * (1 + D * (rnd() - 0.5)), ph1 = TR * (p.orgDephasage * i + D * rnd());
    const k2 = k1 * (1.6 + rnd()), ph2 = TR * rnd(), a2 = 0.4 * D;
    const kw = 0.5 + 1.5 * rnd(), phw = TR * rnd();
    const y = u => y0 + p.orgAmp * esp * (Math.sin(TR * k1 * u + ph1) + a2 * Math.sin(TR * k2 * u + ph2)) / (1 + a2);
    const w = u => p.brin * (1 + p.orgVariation * (0.5 + 0.5 * Math.sin(TR * kw * u + phw)));
    tracer(y, w);
    if (rnd() < p.orgDouble) {        // brin jumeau : s'écarte en fuseau puis rejoint le premier
      const k3 = 0.5 + 1.5 * rnd(), ph3 = TR * rnd(), ecart = esp * (0.2 + 0.25 * rnd()) * (rnd() < 0.5 ? -1 : 1);
      tracer(u => y(u) + ecart * Math.max(0, Math.sin(TR * k3 * u + ph3)), u => 0.75 * w(u));
    }
  }
  return out;
}

/* ====================================================================
   2 ter. VAGUES : ondes régulières, crêtes en trochoïde (houle), éventuellement déferlantes
   ==================================================================== */
function genererVagues(p) {
  const R = p.cote / 2, Ri = Math.max(1, R - p.cadre), esp = 2 * Ri / p.vagNb, TR = 2 * Math.PI;
  const incline = p.rotation % 90 !== 0, ext = incline ? 1.45 : 1;     // motif tourné : on couvre aussi les coins
  const H = Ri * ext, nb = incline ? Math.round(2 * H / esp) : p.vagNb, yBas = -nb * esp / 2;
  const T = creerTransformation(p), k = TR * p.vagPeriodes / (2 * Ri), X0 = -R * ext - p.brin, X1 = R * ext + p.brin;
  const r = p.vagCreux, out = [];
  const n = Math.ceil((k * (X1 - X0) / TR + 2) * 28) + 20;   // ≈ 28 points par vague (θ couvre 2 vagues de marge)
  for (let i = 0; i < nb; i++) {
    const y0 = yBas + esp * (i + 0.5), A0 = p.vagAmp * esp * Math.max(0, 1 + p.vagCroissance * y0 / Ri);
    const ph = TR * p.vagDephasage * i, pl = [];
    // trochoïde : x = (θ − r·sin θ)/k, y = A·cos θ → les points se resserrent aux crêtes (r → 1 : crête en pointe)
    const th0 = k * X0 - TR, th1 = k * X1 + TR;
    for (let s = 0; s <= n; s++) {
      const th = th0 + (th1 - th0) * s / n;
      let x = (th - r * Math.sin(th + ph)) / k;
      const env = 1 - p.vagHoule * (0.5 - 0.5 * Math.cos(0.5 * k * x + ph));      // trains de vagues
      const yv = A0 * env * Math.cos(th + ph);
      x += p.vagDeferle * yv;                                                    // crêtes penchées
      if (x < X0 - p.cadre || x > X1 + p.cadre) continue;                    // inutile au-delà du cadre
      pl.push(T(x, y0 + yv));
    }
    out.push(pl);
  }
  return out;
}

/* ====================================================================
   2 quater. VÉGÉTAL : tiges qui poussent du cadre, se ramifient et portent des feuilles
   Tiges = traits de largeur variable (pl.w) ; feuilles = contours pleins (pl.ferme).
   ==================================================================== */
function genererVegetal(p) {
  const R = p.cote / 2, Ri = Math.max(1, R - p.cadre), TR = 2 * Math.PI;
  const rnd = mulberry32(p.vegGraine * 48271 + 5), T = creerTransformation(p), out = [];
  const ds = Math.max(0.8, p.cote / 220), Lf = p.vegTailleFeuille, aF = p.vegAngleFeuille * Math.PI / 180;
  const ecart = Math.max(0.5, p.minTrou), col = p.brin / 2;          // écart mini entre formes, demi-largeur du pétiole
  const dedans = (x, y, m = 0) => Math.abs(x) < Ri - m && Math.abs(y) < Ri - m;

  /* ---- 1. Les tiges (géométrie seule) : pas à pas, courbure lente + ondulation ---- */
  const tiges = [];
  const pousser = (x, y, a, L, w0, niveau, vers, couloir = x) => {
    const pts = [], courb = p.vegCourbure * (0.5 + rnd()) * (rnd() < 0.5 ? -1 : 1);
    const k1 = TR * (0.6 + rnd()) / (2 * Ri), ph = TR * rnd(), n = Math.ceil(L / ds);
    for (let i = 0; i <= n; i++) {
      pts.push([x, y, a]);
      const s = i * ds;
      a += ds * (0.010 * courb + 0.022 * p.vegCourbure * Math.sin(k1 * s + ph)) * (1 + niveau * 0.5);
      if (x < -Ri * 0.85 && Math.cos(a) < 0.3) a -= 0.06 * Math.sign(Math.sin(a) || 1);
      if (x > Ri * 0.85 && Math.cos(a) > -0.3) a += 0.06 * Math.sign(Math.sin(a) || 1);
      if (niveau === 0) {                      // la tige principale garde son couloir et son sens (monte ou descend)
        a += ds * 0.0025 * (x - couloir) * Math.sign(Math.sin(a) || vers);
        const v = vers * Math.PI / 2, d = Math.atan2(Math.sin(a - v), Math.cos(a - v));
        if (Math.abs(d) > 1.0) a = v + Math.sign(d) * 1.0;
      }
      x += Math.cos(a) * ds; y += Math.sin(a) * ds;
      if (Math.abs(y) > R || Math.abs(x) > R) break;           // a rejoint le cadre
    }
    const N = pts.length - 1; if (N < 2) return;
    const largeur = t => Math.max(p.brin, w0 * (1 - p.vegEffilement * t));
    tiges.push({pts, N, largeur, niveau, id: tiges.length});
    if (niveau < 2) {
      const nb = Math.round(p.vegBranches * (N * ds) / 45 * (niveau ? 0.6 : 1) + rnd() * 0.6);
      for (let b = 0; b < nb; b++) {
        const i = Math.floor(N * (0.12 + 0.7 * rnd())), [bx, by, ba] = pts[i];
        if (!dedans(bx, by)) continue;
        const da = (0.35 + 0.45 * rnd()) * (rnd() < 0.5 ? -1 : 1);
        pousser(bx, by, ba + da, Math.max(15, (N - i) * ds * (0.35 + 0.35 * rnd())), largeur(i / N) * 0.8, niveau + 1, vers);
      }
    }
  };
  for (let i = 0; i < p.vegTiges; i++) {
    const vers = rnd() < p.vegPendantes ? -1 : 1;
    const x = -Ri + 2 * Ri * (i + 0.5 + (rnd() - 0.5) * 0.6) / p.vegTiges, y = -vers * (R - p.cadre * 0.5);
    pousser(x, y, vers * Math.PI / 2 + (rnd() - 0.5) * 0.6, 2 * Ri * p.vegHauteur * (0.8 + 0.3 * rnd()), p.brin * p.vegTige, 0, vers);
  }
  for (const t of tiges) for (let s0 = 0; s0 < t.N; s0 += 6) {
    const s1 = Math.min(t.N, s0 + 6), pl = [];
    for (let i = s0; i <= s1; i++) pl.push(T(t.pts[i][0], t.pts[i][1]));
    pl.w = t.largeur((s0 + s1) / 2 / t.N); out.push(pl);
  }

  /* ---- 2. Grille d'encombrement : chaque forme = des disques le long de son axe ---- */
  const CELL = 4, grille = new Map(); let rMax = 0;
  const rejets = {'tige porteuse': 0, 'autre feuille': 0, 'autre tige': 0};   // diagnostic (out.rejets)
  const poser = (x, y, r, id, idx) => {
    const k = Math.floor(x / CELL) + ',' + Math.floor(y / CELL); let c = grille.get(k);
    if (!c) grille.set(k, c = []); c.push({x, y, r, id, idx}); rMax = Math.max(rMax, r);
  };
  for (const t of tiges) t.pts.forEach((q, i) => poser(q[0], q[1], t.largeur(i / t.N) / 2, t.id, i));
  // une feuille est acceptée si elle reste à « ecart » des autres feuilles et des autres tiges,
  // et si, hors de sa base, elle ne revient pas toucher sa propre tige (sinon elle enfermerait une poche)
  const libre = (disques, parent, iAtt, fenetre) => {
    for (const d of disques) {
      const port = d.r + rMax + ecart, i0 = Math.floor((d.x - port) / CELL), i1 = Math.floor((d.x + port) / CELL);
      const j0 = Math.floor((d.y - port) / CELL), j1 = Math.floor((d.y + port) / CELL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const c = grille.get(i + ',' + j); if (!c) continue;
        for (const o of c) {
          let marge = ecart;
          if (o.id === parent) { if (d.base || Math.abs(o.idx - iAtt) * ds < fenetre) continue; marge = 0.3; }
          if (Math.hypot(d.x - o.x, d.y - o.y) - d.r - o.r < marge) {
            rejets[o.id === parent ? 'tige porteuse' : typeof o.id === 'string' ? 'autre feuille' : 'autre tige']++; return false; }
        }
      }
    }
    return true;
  };

  /* ---- 3. Les feuilles : pétiole et limbe d'un seul tenant ----
     Le bord tourné vers la tige ne s'en rapproche jamais après s'en être écarté : pas de poche à l'aisselle. */
  const feuille = (x, y, dir, taille, cote, sinA, wTige) => {
    const L = Lf * taille, W = L * p.vegLargeurFeuille, lp = 0.22 * Lf * taille, Lt = lp + L, n = 26;
    const ux = Math.cos(dir), uy = Math.sin(dir), nx = -uy * cote, ny = ux * cote;    // n = côté extérieur
    const arc = Math.abs(rnd() - 0.5) * 0.35, ext = [], int = [], disques = [];
    for (let i = 0; i <= n; i++) {
      const s = Lt * i / n, t = (s - lp) / L;
      const amande = t <= 0 ? 0 : W / 2 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, t), 0.75)), 0.6) * lisse(Math.min(1, t / 0.25));
      const hExt = Math.max(i === n ? 0.3 : col, amande);
      const hInt = Math.min(hExt, Math.max(i === n ? 0.3 : col, s * sinA - wTige / 2));
      const b = t > 0 ? arc * L * t * t : 0;                                          // nervure arquée vers l'extérieur
      const cx = x + ux * s + nx * b, cy = y + uy * s + ny * b;
      ext.push([cx + nx * hExt, cy + ny * hExt]); int.push([cx - nx * hInt, cy - ny * hInt]);
      disques.push({x: cx + nx * (hExt - hInt) / 2, y: cy + ny * (hExt - hInt) / 2, r: (hExt + hInt) / 2, base: s < lp + 0.35 * L});
    }
    return {poly: ext.concat(int.reverse()), disques};
  };
  let nf = 0;
  // variantes essayées dans l'ordre : [écart d'angle, échelle, côté opposé]
  const VARIANTES = [[0, 1, 0], [0.25, 1, 0], [0, 1, 1], [0.25, 1, 1], [0.5, 0.85, 0], [0.5, 0.85, 1], [0.2, 0.65, 0], [0.2, 0.65, 1], [0.4, 0.5, 0], [0.4, 0.5, 1]];
  // glissements essayés le long de la tige (en fraction de l'espacement des feuilles)
  const GLISSE = [0, 0.18, -0.18, 0.36, -0.36];
  const essayer = (t, i0, dirRel, cote0, taille, terminale, pas) => {
    const variantes = terminale ? [[0, 1, 0], [0, 0.75, 0], [0, 0.55, 0]] : VARIANTES;
    for (const [da, k, inv] of variantes) for (const g of terminale ? [0] : GLISSE) {
      const i = Math.max(1, Math.min(t.N, Math.round(i0 + g * pas)));
      const [x, y, a] = t.pts[i], w = t.largeur(i / t.N), dir0 = a + dirRel;
      if (!dedans(x, y, 2)) continue;
      const cote = inv ? -cote0 : cote0;                       // côté opposé : même angle, en miroir sur la tige
      const dir = (inv ? a + cote * Math.abs(Math.atan2(Math.sin(dir0 - a), Math.cos(dir0 - a))) : dir0) + cote * da;
      const sinA = terminale ? 1 : Math.abs(Math.sin(dir - a));
      const F = feuille(x, y, dir, taille * k, cote, sinA, w);
      if (!libre(F.disques, t.id, i, 0.22 * Lf * taille * k + w)) continue;
      const id = 'f' + nf++;
      F.disques.forEach(d => poser(d.x, d.y, d.r, id, 0));
      const poly = F.poly.map(([u, v]) => T(u, v));
      if (aireXY(poly) < 0) poly.reverse();
      poly.ferme = true; out.push(poly);
      return cote;
    }
    return 0;
  };
  if (p.vegFeuilles > 0) for (const t of tiges) {
    const pas = Lf * (1.9 - 1.5 * p.vegFeuilles) / ds;
    let cote = rnd() < 0.5 ? 1 : -1;
    for (let f = t.N * (t.niveau ? 0.15 : 0.22) + rnd() * pas; f < t.N - 2; f += pas * (0.75 + 0.5 * rnd())) {
      const i = Math.floor(f), [fx, fy, fa] = t.pts[i];
      if (!dedans(fx, fy, 2)) continue;
      const pose = essayer(t, i, cote * (aF + (rnd() - 0.5) * 0.3), cote, (0.7 + 0.5 * rnd()) * (1 - 0.3 * f / t.N), false, pas);
      if (pose) cote = -pose;                                      // alternance selon le côté réellement posé
    }
    const [tx, ty, ta] = t.pts[t.N];
    if (dedans(tx, ty, 2)) essayer(t, t.N, 0, 1, 0.9, true, 0);
  }
  out.rejets = rejets;
  return out;
}

/* ====================================================================
   MOSAÏQUE : la fenêtre est découpée en éclats (rectangles, bandes, trapèzes, triangles,
   galets) séparés par des joints de matière de largeur constante (= largeur des brins).
   Ici ce sont les ouvertures qui sont dessinées : le générateur renvoie [] avec .ouvertures
   (unités Clipper), et epaissir() en déduit la matière.
   ==================================================================== */
function genererMosaique(p) {
  const R = p.cote / 2, Ri = Math.max(1, R - p.cadre), joint = p.brin;
  const rnd = mulberry32(p.mosGraine * 69621 + 11), T = creerTransformation(p);
  const incline = p.rotation % 90 !== 0;
  const h0 = (Ri - joint / 2) * (incline ? 1.45 : 1);
  const taille = p.mosTaille, var_ = p.mosVariation, mini = Math.max(p.minTrou * 1.6, joint * 1.5);
  const aire = q => Math.abs(aireXY(q));
  const centre = q => { let x = 0, y = 0; for (const v of q) { x += v[0]; y += v[1]; } return [x / q.length, y / q.length]; };
  // étendue d'un polygone convexe le long d'une direction unitaire
  const etendue = (q, ux, uy) => { let a = Infinity, b = -Infinity; for (const v of q) { const d = v[0] * ux + v[1] * uy; if (d < a) a = d; if (d > b) b = d; } return [a, b]; };
  // largeur mini (sur les normales des arêtes) et direction de la longueur correspondante
  const gabarit = q => {
    let W = Infinity, dir = [1, 0];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-9) continue;
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, [m0, m1] = etendue(q, -uy, ux);
      if (m1 - m0 < W) { W = m1 - m0; dir = [ux, uy]; }
    }
    const [l0, l1] = etendue(q, dir[0], dir[1]);
    return {W, L: l1 - l0, dir};
  };
  // demi-plans : n·v ≤ c  et  n·v ≥ c
  const couper = (q, nx, ny, c) => {
    const A = [], B = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c;
      if (da <= 0) A.push(a); if (da >= 0) B.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db), v = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; A.push(v); B.push(v); }
    }
    return [A, B];
  };
  const eclats = [];
  const diviser = (q, prof) => {
    const ar = aire(q), g = gabarit(q), cible = taille * Math.exp(var_ * (rnd() - 0.5) * 1.6);
    const bande = g.L / Math.max(g.W, 1e-9) > p.mosAllonge;
    const fini = g.W < 2 * mini + joint || prof > 18 ||
      (!bande && Math.sqrt(ar) < cible) || (!bande && Math.sqrt(ar) < 2.2 * taille && rnd() < var_ * 0.2);
    if (fini) { eclats.push(q); return; }
    // les grandes coupes restent droites (trame orthogonale) ; biais et triangles viennent dans les petits éclats
    const ech = Math.sqrt(ar) / taille, pBiais = p.mosObliques * (ech < 3 ? 1 : 0.1), pTri = ech < 2.2 ? p.mosTriangles : 0;
    for (let essai = 0; essai < 6; essai++) {
      let nx = g.dir[0], ny = g.dir[1], c, triangle = false;
      if (q.length === 4 && !bande && rnd() < pTri) {               // coupe d'un coin à l'autre
        const i = Math.floor(rnd() * 2), a = q[i], b = q[i + 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        nx = -(b[1] - a[1]) / L; ny = (b[0] - a[0]) / L; c = a[0] * nx + a[1] * ny; triangle = true;
      } else {
        if (rnd() < pBiais) {                                            // coupe en biais
          const da = (0.2 + 0.55 * rnd()) * (rnd() < 0.5 ? -1 : 1), cs = Math.cos(da), sn = Math.sin(da);
          [nx, ny] = [nx * cs - ny * sn, nx * sn + ny * cs];
        } else if (!bande && rnd() < 0.3) [nx, ny] = [-ny, nx];                  // parfois dans l'autre sens
        const [m0, m1] = etendue(q, nx, ny), [cx, cy] = centre(q);
        c = (cx * nx + cy * ny) + (m1 - m0) * (rnd() - 0.5) * 0.4 * (0.3 + var_);
      }
      const [A, B] = couper(q, nx, ny, c);
      if (A.length < 3 || B.length < 3) continue;
      const gA = gabarit(A), gB = gabarit(B);
      if (!triangle && (gA.W < mini || gB.W < mini)) continue;                  // pas de lamelle
      if (Math.min(aire(A), aire(B)) < 0.12 * ar) continue;
      diviser(A, prof + 1); diviser(B, prof + 1); return;
    }
    eclats.push(q);
  };
  diviser([[-h0, -h0], [h0, -h0], [h0, h0], [-h0, h0]], 0);

  // déformations globales : on échantillonne les bords avant de transformer
  const deforme = p.torsion || p.ondeAmp || p.bruitAmp || p.loupe, pas = p.cote / 150;
  const versClipper = q => {
    const pts = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], n = deforme ? Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / pas)) : 1;
      for (let j = 0; j < n; j++) { const [x, y] = T(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n); pts.push({X: Math.round(x * SCALE), Y: Math.round(y * SCALE)}); }
    }
    if (CL.Clipper.Area(pts) < 0) pts.reverse();
    return pts;
  };
  const decalerMitre = (paths, d) => { const co = new CL.ClipperOffset(4, 0.05 * SCALE); co.AddPaths(paths, CL.JoinType.jtMiter, CL.EndType.etClosedPolygon); const sol = new CL.Paths(); co.Execute(sol, d); return sol; };
  const decalerRond = (paths, d) => { const co = new CL.ClipperOffset(2, 0.03 * SCALE); co.AddPaths(paths, CL.JoinType.jtRound, CL.EndType.etClosedPolygon); const sol = new CL.Paths(); co.Execute(sol, d); return sol; };
  const fenetre = [[{X: -(Ri - joint) * SCALE, Y: -(Ri - joint) * SCALE}, {X: (Ri - joint) * SCALE, Y: -(Ri - joint) * SCALE}, {X: (Ri - joint) * SCALE, Y: (Ri - joint) * SCALE}, {X: -(Ri - joint) * SCALE, Y: (Ri - joint) * SCALE}]];
  const ouvertures = []; let galets = 0;
  for (const q of eclats) {
    let o = decalerMitre([versClipper(q)], -joint / 2 * SCALE);               // demi-joint de chaque côté
    if (!o.length) continue;
    o = booleen(CL.ClipType.ctIntersection, o, fenetre);
    if (!o.length) continue;
    // arrondi des coins : rétrécir puis regonfler du rayon (les galets sont arrondis au maximum)
    const g = gabarit(q), galet = rnd() < p.mosGalets;
    let r = Math.min(galet ? g.W / 2 : p.mosArrondi * (0.5 + rnd()), g.W / 2 - joint / 2) * 0.98;
    if (galet) galets++;
    // le rayon ne doit pas dépasser le cercle inscrit (triangles) : on le réduit tant que l'éclat disparaît
    while (r > 0.05) { const c = decalerMitre(o, -r * SCALE); if (c.length) { o = decalerRond(c, r * SCALE); break; } r *= 0.8; }
    // un éclat dans lequel ne tient pas un trou de ⌀ mini reste plein
    if (!o.length || !decalerMitre(o, -p.minTrou / 2 * SCALE * 0.999).length) continue;
    ouvertures.push(...o);
  }
  const out = [];
  out.ouvertures = ouvertures; out.nbEclats = ouvertures.length; out.galets = galets;
  return out;
}

/** genererMotif(params) → polylignes en mm (chaque polyligne = tableau de [x, y]) */
function genererMotif(p) {
  if (p.style === 'vegetal') return genererVegetal(p);
  if (p.style === 'mosaique') return genererMosaique(p);
  if (p.style === 'organique') return genererOrganique(p);
  if (p.style === 'vagues') return genererVagues(p);
  const segs = hankin(genererPavage(p), p);
  const T = creerTransformation(p);
  const deforme = p.torsion || p.ondeAmp || p.bruitAmp || p.loupe || p.courbure;
  const pas = p.cote / 120, lim = p.cote / 2 - p.cadre + p.brin;
  const tracer = sg => {
    const [ax, ay] = sg.a, [bx, by] = sg.b, len = Math.hypot(bx - ax, by - ay);
    const n = deforme ? Math.min(32, Math.max(1, Math.ceil(len / pas))) : 1;
    let cx = (ax + bx) / 2, cy = (ay + by) / 2;
    if (p.courbure && len > 1e-9) {
      const sgn = (p.courbureMiroir && sg.sens < 0) ? -1 : 1, k = p.courbure * len * 0.6 * sgn;
      cx += -(by - ay) / len * k; cy += (bx - ax) / len * k;
    }
    const pl = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pl.push(T(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by));
    }
    return pl;
  };
  const out = [];
  // les segments vont par paires qui se rejoignent au point X : on les relie en une seule polyligne
  for (let i = 0; i < segs.length; i += 2) {
    const p1 = tracer(segs[i]), p2 = tracer(segs[i + 1]);
    const pl = p1.concat(p2.slice(0, -1).reverse());
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const q of pl) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    if (x1 < -lim || x0 > lim || y1 < -lim || y0 > lim) continue;   // hors de la fenêtre
    out.push(pl);
  }
  return out;
}

/* ====================================================================
   4. ÉPAISSISSEMENT + CADRE + ANALYSE DE FABRICATION
   ==================================================================== */
const carre = h => [[{X: -h, Y: -h}, {X: h, Y: -h}, {X: h, Y: h}, {X: -h, Y: h}]];
function booleen(type, subj, clip, arbre) {
  const c = new CL.Clipper(); c.StrictlySimple = true;
  c.AddPaths(subj, CL.PolyType.ptSubject, true);
  c.AddPaths(clip, CL.PolyType.ptClip, true);
  const sol = arbre ? new CL.PolyTree() : new CL.Paths();
  c.Execute(type, sol, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
  return sol;
}
function decaler(paths, delta, ouvert, tolerance = 0.02) {
  const co = new CL.ClipperOffset(2, tolerance * SCALE);
  co.AddPaths(paths, CL.JoinType.jtRound, ouvert ? CL.EndType.etOpenRound : CL.EndType.etClosedPolygon);
  const sol = new CL.Paths(); co.Execute(sol, delta); return sol;
}

/** epaissir(polylignes, params) → pièces (polygones avec trous, unités Clipper) + diagnostics */
function epaissir(polylignes, p) {
  const R = p.cote / 2, Ri = Math.max(1, R - p.cadre);
  const chemins = polylignes.map(pl => pl.map(([x, y]) => ({X: Math.round(x * SCALE), Y: Math.round(y * SCALE)})));
  const t0 = performance.now();
  let motif, ouvertures = null;
  if (polylignes.ouvertures) ouvertures = polylignes.ouvertures;             // mosaïque : les ajours sont donnés
  else if (polylignes.some(pl => pl.w || pl.ferme)) {
    // largeurs variables : un décalage par classe de largeur (pas de 0,25 mm), puis congés par fermeture
    const classes = new Map();
    const pleins = [];
    polylignes.forEach((pl, i) => { if (pl.ferme) { pleins.push(chemins[i]); return; } const w = Math.round((pl.w || p.brin) * 4) / 4; if (!classes.has(w)) classes.set(w, []); classes.get(w).push(chemins[i]); });
    // fermeture morphologique en une passe : brins élargis de f, union, puis rétrécissement de f
    const f = ((p.style === 'vegetal' ? p.vegConge : p.orgConge) || 0) * SCALE;
    motif = [];
    for (const [w, cs] of classes) motif.push(...decaler(cs, w / 2 * SCALE + f, true, 0.05));
    if (pleins.length) motif.push(...decaler(pleins, f + 1, false, 0.05));      // feuilles : contours pleins
    motif = booleen(CL.ClipType.ctUnion, motif, []);
    if (f > 0) motif = decaler(motif, -f, false, 0.05);
  } else motif = decaler(chemins, p.brin / 2 * SCALE, true, p.style === 'vagues' ? 0.05 : 0.02);
  const t1 = performance.now();
  if (!ouvertures) ouvertures = booleen(CL.ClipType.ctDifference, carre(Ri * SCALE), motif);
  const arbre = booleen(CL.ClipType.ctDifference, carre(R * SCALE), ouvertures, true);
  const t2 = performance.now();

  // parcours de l'arbre : contour extérieur → trous → îlots dans les trous → …
  const A = c => Math.abs(CL.Clipper.Area(c));
  const seuilTrou = Math.PI * (p.minTrou / 2 * SCALE) ** 2;
  const pieces = [], petitsTrous = []; let trousBouches = 0;
  const miette = 0.01 * SCALE * SCALE;     // < 0,01 mm² : artefact numérique des booléens, ignoré
  const visiter = node => {
    if (A(node.Contour()) < miette) return;
    const pc = {outer: node.Contour(), holes: [], aireExt: A(node.Contour())}; pc.aire = pc.aireExt; pieces.push(pc);
    for (const h of node.Childs()) {
      const c = h.Contour(), a = A(c);
      if (a < miette) { for (const o of h.Childs()) visiter(o); continue; }
      if (a < seuilTrou) { if (p.boucherTrous || p.style === 'vegetal') { trousBouches++; continue; } petitsTrous.push(c); }
      pc.holes.push(c); pc.aire -= a;
      for (const o of h.Childs()) visiter(o);
    }
  };
  for (const n of arbre.Childs()) visiter(n);

  let iMain = 0; pieces.forEach((pc, i) => { if (pc.aireExt > pieces[iMain].aireExt) iMain = i; });
  const nbIlots = Math.max(0, pieces.length - 1);
  const gardees = p.supprIlots ? pieces.filter((_, i) => i === iMain) : pieces;
  pieces.forEach((pc, i) => pc.ilot = i !== iMain);

  // zones trop fines : ouverture morphologique (érosion puis dilatation de minBrin/2).
  // La matière est une union de brins de largeur « brin » + un cadre : si les deux sont ≥ minBrin,
  // aucune zone ne peut être plus fine, on évite donc ce calcul coûteux.
  let zonesFines = [];
  if (p.brin < p.minBrin || p.cadre < p.minBrin) {
    const solide = gardees.flatMap(pc => [pc.outer, ...pc.holes]);
    const m = p.minBrin * SCALE;
    const ouvert = decaler(decaler(solide, -m / 2, false), m / 2 * 1.002, false);
    zonesFines = booleen(CL.ClipType.ctDifference, solide, ouvert).filter(c => A(c) > 0.25 * m * m);
  }

  const aireMatiere = gardees.reduce((s, pc) => s + pc.aire, 0);
  return {
    pieces: gardees, toutes: pieces, nbIlots, ilotsSupprimes: p.supprIlots ? nbIlots : 0,
    petitsTrous, trousBouches, zonesFines,
    ouverture: 1 - aireMatiere / (p.cote * SCALE) ** 2,
    temps: {offset: t1 - t0, booleens: t2 - t1, fines: performance.now() - t2},
  };
}

/* ====================================================================
   5. EXTRUSION → maillage triangulé (mm)
   ==================================================================== */
function nettoyerAnneau(r) {
  let a = [];
  for (const q of r) { const d = a[a.length - 1]; if (!d || d.X !== q.X || d.Y !== q.Y) a.push(q); }
  while (a.length > 1 && a[0].X === a[a.length - 1].X && a[0].Y === a[a.length - 1].Y) a.pop();
  let change = true;
  while (change && a.length >= 3) {          // retire les sommets exactement alignés
    change = false; const b = [];
    for (let i = 0, n = a.length; i < n; i++) {
      const p = a[(i - 1 + n) % n], q = a[i], s = a[(i + 1) % n];
      const cr = (q.X - p.X) * (s.Y - q.Y) - (q.Y - p.Y) * (s.X - q.X);
      if (cr === 0) change = true; else b.push(q);
    }
    a = b;
  }
  return a;
}

/** earcut écarte les triangles plats (sommets alignés), ce qui laisse des « jonctions en T » :
    une arête de la face qui enjambe un sommet. On redécoupe ces triangles en éventail. */
function reparerTJonctions(faces, pts, anneaux) {
  const N = pts.length, canon = new Map();
  const ci = pts.map((q, i) => { const k = q.X + ',' + q.Y; if (!canon.has(k)) canon.set(k, i); return canon.get(k); });
  const uniques = [...canon.values()];
  faces = faces.map(f => f.map(i => ci[i]));
  const bord = new Set(); let o = 0;
  for (const r of anneaux) { for (let i = 0; i < r.length; i++) bord.add(ci[o + i] * N + ci[o + (i + 1) % r.length]); o += r.length; }
  const surSegment = (u, v) => {
    const U = pts[u], V = pts[v], dx = V.X - U.X, dy = V.Y - U.Y, l2 = dx * dx + dy * dy, res = [];
    for (const w of uniques) {
      if (w === u || w === v) continue;
      const W = pts[w], ex = W.X - U.X, ey = W.Y - U.Y;
      if (dx * ey - dy * ex !== 0) continue;
      const t = dx * ex + dy * ey; if (t > 0 && t < l2) res.push([t, w]);
    }
    return res.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  for (let it = 0; it < 8; it++) {
    const E = new Set(); for (const f of faces) for (let k = 0; k < 3; k++) E.add(f[k] * N + f[(k + 1) % 3]);
    let modif = false; const nf = [];
    for (const f of faces) {
      let fait = false;
      for (let k = 0; k < 3 && !fait; k++) {
        const u = f[k], v = f[(k + 1) % 3], x = f[(k + 2) % 3];
        if (E.has(v * N + u) || bord.has(u * N + v)) continue;
        const ws = surSegment(u, v); if (!ws.length) continue;
        const ch = [u, ...ws, v];
        for (let j = 0; j < ch.length - 1; j++) nf.push([ch[j], ch[j + 1], x]);
        fait = modif = true;
      }
      if (!fait) nf.push(f);
    }
    faces = nf; if (!modif) break;
  }
  return faces;
}

/** extruder(pièces, params) → Float32Array de triangles (9 flottants par triangle, en mm) */
function extruder(pieces, p) {
  const h = p.epaisseur, k = 1 / SCALE, out = [];
  const tri = (a, za, b, zb, c, zc) => out.push(a.X * k, a.Y * k, za, b.X * k, b.Y * k, zb, c.X * k, c.Y * k, zc);
  for (const pc of pieces) {
    const outer = nettoyerAnneau(pc.outer); if (outer.length < 3) continue;
    if (aireInt(outer) < 0) outer.reverse();                       // extérieur : sens trigo
    const holes = pc.holes.map(nettoyerAnneau).filter(r => r.length >= 3)
      .map(r => aireInt(r) > 0 ? r.reverse() : r);                  // trous : sens horaire
    const v2 = r => r.map(q => new THREE.Vector2(q.X, q.Y));
    const tous = outer.concat(...holes);
    let faces = THREE.ShapeUtils.triangulateShape(v2(outer), holes.map(v2)).map(f => {
      const [a, b, c] = f.map(i => tous[i]);
      return (b.X - a.X) * (c.Y - a.Y) - (b.Y - a.Y) * (c.X - a.X) < 0 ? [f[0], f[2], f[1]] : f;   // sens trigo
    });
    faces = reparerTJonctions(faces, tous, [outer, ...holes]);
    for (const f of faces) {
      const [a, b, c] = f.map(i => tous[i]);
      tri(a, h, b, h, c, h);      // dessus
      tri(a, 0, c, 0, b, 0);      // dessous
    }
    for (const r of [outer, ...holes]) {
      for (let i = 0, n = r.length; i < n; i++) {
        const a = r[i], b = r[(i + 1) % n];
        tri(a, 0, b, 0, b, h); tri(a, 0, b, h, a, h);
      }
    }
  }
  return new Float32Array(out);
}

/** Vérifie que chaque arête orientée a exactement une jumelle inverse (maillage fermé et bien orienté). */
function verifierEtanche(pos) {
  const ids = new Map(); let nid = 0;
  const id = i => { const key = Math.round(pos[i] * SCALE) + ',' + Math.round(pos[i + 1] * SCALE) + ',' + Math.round(pos[i + 2] * 100);
    let v = ids.get(key); if (v === undefined) { v = nid++; ids.set(key, v); } return v; };
  const B = 4194304, aretes = new Map(), nt = pos.length / 9;
  for (let t = 0; t < nt; t++) {
    const a = id(t * 9), b = id(t * 9 + 3), c = id(t * 9 + 6);
    for (const [u, v] of [[a, b], [b, c], [c, a]]) { const kk = u * B + v; aretes.set(kk, (aretes.get(kk) || 0) + 1); }
  }
  let mauvaises = 0;
  for (const [kk, n] of aretes) { const u = Math.floor(kk / B), v = kk % B; if (n !== 1 || aretes.get(v * B + u) !== 1) mauvaises++; }
  return {triangles: nt, sommets: nid, aretesMauvaises: mauvaises, etanche: mauvaises === 0 && nt > 0};
}

function versSTL(pos) {
  const n = pos.length / 9, buf = new ArrayBuffer(84 + 50 * n), dv = new DataView(buf);
  const entete = 'Moucharabieh - STL binaire en mm';
  for (let i = 0; i < entete.length; i++) dv.setUint8(i, entete.charCodeAt(i));
  dv.setUint32(80, n, true);
  let o = 84;
  for (let t = 0; t < n; t++) {
    const i = t * 9;
    const ux = pos[i + 3] - pos[i], uy = pos[i + 4] - pos[i + 1], uz = pos[i + 5] - pos[i + 2];
    const vx = pos[i + 6] - pos[i], vy = pos[i + 7] - pos[i + 1], vz = pos[i + 8] - pos[i + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
    for (const v of [nx / l, ny / l, nz / l]) { dv.setFloat32(o, v, true); o += 4; }
    for (let j = 0; j < 9; j++) { dv.setFloat32(o, pos[i + j], true); o += 4; }
    dv.setUint16(o, 0, true); o += 2;
  }
  return buf;
}

function versSVG(pieces, p) {
  const S = p.cote, k = 1 / SCALE, f = v => (+v).toFixed(3);
  const anneau = r => 'M' + r.map(q => f(q.X * k + S / 2) + ' ' + f(S / 2 - q.Y * k)).join('L') + 'Z';
  const d = pieces.map(pc => [pc.outer, ...pc.holes].map(anneau).join('')).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${S}mm" height="${S}mm" viewBox="0 0 ${S} ${S}">
<!-- Moucharabieh : ${JSON.stringify(p).replace(/--/g, '- -')} -->
<path d="${d}" fill="#000" fill-rule="evenodd"/>
</svg>`;
}

