/* Kera Editions : éléments partagés par la vitrine (projet.html) et l'atelier (index.html).
   Familles de formes, tirages et variantes, cache de calcul, rendu « argile imprimée ».
   Script classique, chargé après moteur.js. */
/* ====================================================================
   FAMILLES DE FORMES
   ==================================================================== */
const FAMILLES = [
  {style:'hankin',    nom:'Étoiles géométriques', court:'Étoiles', texte:'Entrelacs orientaux tracés sur un pavage.'},
  {style:'organique', nom:'Organique',            court:'Organique', texte:'Brins libres qui ondulent et se croisent.'},
  {style:'vagues',    nom:'Vagues',               court:'Vagues', texte:'Houle régulière, crêtes rondes ou vives.'},
  {style:'vegetal',   nom:'Végétal',              court:'Végétal', texte:'Tiges, branches et feuilles en amande.'},
  {style:'mosaique',  nom:'Mosaïque',             court:'Mosaïque', texte:'Éclats découpés, bandes et triangles.'},
];
const famille = s => FAMILLES.find(f => f.style === s);

// réglages proposés dans l'éditeur : ceux de la famille + rotation et épaisseur de matière
const GENERAUX = ['rotation', 'brin'];
const reglagesDe = style => SCHEMA.filter(s => (s.pour === style && s.type !== 'check' && !/raine$/.test(s.k)) || GENERAUX.includes(s.k));
// libellés simples pour le public (sinon celui du schéma)
const LIBELLES = {
  brin:'Épaisseur de matière (mm)', rotation:'Rotation (°)', cote:'Côté de la pièce (mm)', epaisseur:'Épaisseur de la pièce (mm)',
  pavage:'Pavage', cellules:'Nombre de motifs', angle:'Ouverture des étoiles (°)',
  orgNb:'Nombre de brins', orgAmp:'Amplitude des ondulations', orgDouble:'Brins dédoublés',
  vagNb:'Lignes de vagues', vagPeriodes:'Vagues par ligne', vagAmp:'Hauteur des vagues', vagCreux:'Crêtes : rondes → vives',
  vegTiges:'Nombre de tiges', vegBranches:'Ramification', vegFeuilles:'Densité de feuilles', vegTailleFeuille:'Taille des feuilles (mm)',
  mosTaille:'Taille des éclats (mm)', mosVariation:'Variété des tailles', mosObliques:'Coupes en biais', mosArrondi:'Arrondi des coins (mm)',
};
const libelle = s => LIBELLES[s.k] || s.label;
// réglages mis en avant dans l'atelier, par famille (les autres sont repliés)
const ESSENTIELS = {
  hankin: ['pavage', 'cellules', 'angle'], organique: ['orgNb', 'orgAmp', 'orgDouble'],
  vagues: ['vagNb', 'vagPeriodes', 'vagAmp', 'vagCreux'], vegetal: ['vegTiges', 'vegBranches', 'vegFeuilles', 'vegTailleFeuille'],
  mosaique: ['mosTaille', 'mosVariation', 'mosObliques', 'mosArrondi'],
};
// réglages de fabrication, gardés d'une pièce à l'autre
const FABRICATION = ['cote', 'epaisseur', 'cadre', 'minBrin', 'minTrou', 'supprIlots', 'boucherTrous'];

// arrondi au pas du réglage, sans traîne de flottants (0.47 et non 0.4700000000003)
const arr = (v, s) => { const d = (String(s.step).split('.')[1] || '').length; return +arrondirPas(v, s).toFixed(d); };
/* tirage d'une pièce dans une famille : réglages de la famille dans leurs plages « sûres » */
function tirer(style, graine) {
  const r = mulberry32(graine * 2654435761 >>> 0);
  const p = {...DEFAUTS, style};
  for (const s of SCHEMA) {
    if (s.pour !== style || s.fige) continue;
    if (s.type === 'select') { const ks = Object.keys(s.options); p[s.k] = ks[Math.floor(r() * ks.length)]; continue; }
    if (s.type === 'check') continue;
    if (/raine$/.test(s.k)) { p[s.k] = 1 + Math.floor(r() * 999); continue; }
    const [a, b] = s.alea || [s.min, s.max];
    p[s.k] = (s.zero && r() < s.zero) ? s.def : arr(a + (b - a) * r(), s);
  }
  p.brin = arr(1.6 + 1.4 * r(), SCHEMA.find(s => s.k === 'brin'));
  if (style === 'hankin') p.cellules = Math.min(p.cellules, 4);
  return normaliser(p);
}
/* variante proche : petits écarts sur quelques réglages */
function varier(p, graine, force = 0.25) {
  const r = mulberry32(graine * 40503 + 17), q = {...p};
  for (const s of reglagesDe(p.style)) {
    if (s.type === 'select') { if (r() < 0.12) { const ks = Object.keys(s.options); q[s.k] = ks[Math.floor(r() * ks.length)]; } continue; }
    if (r() > 0.5) continue;
    const [a, b] = s.alea || [s.min, s.max];
    q[s.k] = arr(q[s.k] + (r() - 0.5) * 2 * force * (b - a), s);
  }
  for (const s of SCHEMA) if (s.pour === p.style && /raine$/.test(s.k) && r() < 0.45) q[s.k] = 1 + Math.floor(r() * 999);
  return normaliser(q);
}

/* ====================================================================
   RENDU « CÉRAMIQUE » : matière sable striée (couches d'impression), ombre portée
   ==================================================================== */
const cache = new Map();
const cle = p => JSON.stringify(p);
function calculer(p) {
  const k = cle(p);
  if (!cache.has(k)) {
    const pl = genererMotif(p), res = epaissir(pl, p);
    cache.set(k, res);
    if (cache.size > 160) cache.delete(cache.keys().next().value);
  }
  return cache.get(k);
}
const motifs = new Map();
function stries(ctx, pas) {
  const k = Math.round(pas * 10);
  if (!motifs.has(k)) {
    const c = document.createElement('canvas'); c.width = 8; c.height = Math.max(2, Math.round(pas));
    const g = c.getContext('2d');
    g.fillStyle = '#ddd3c4'; g.fillRect(0, 0, 8, c.height);
    g.fillStyle = 'rgba(120,100,78,.16)'; g.fillRect(0, c.height - Math.max(1, c.height * 0.35), 8, Math.max(1, c.height * 0.35));
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 8, 1);
    motifs.set(k, c);
  }
  return ctx.createPattern(motifs.get(k), 'repeat');
}
function dessinerArgile(canvas, p, res, opts = {}) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = canvas.clientWidth || opts.w || 300, H = canvas.clientHeight || opts.h || W;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // fond : lumière douce derrière la pièce
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, opts.fond1 || '#f7f4ef'); g.addColorStop(1, opts.fond2 || '#ece6dd');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const marge = opts.marge ?? 0.1, S = p.cote;
  const k = Math.min(W, H) * (1 - 2 * marge) / S, cx = W / 2 + (opts.dx || 0), cy = H / 2;
  const kk = k / SCALE;
  const chemin = new Path2D();
  for (const pc of res.pieces) for (const r of [pc.outer, ...pc.holes]) {
    r.forEach((q, i) => i ? chemin.lineTo(cx + q.X * kk, cy - q.Y * kk) : chemin.moveTo(cx + q.X * kk, cy - q.Y * kk)); chemin.closePath();
  }
  // ombre portée sur le mur
  ctx.save(); ctx.translate(k * 2.2, k * 3.2);
  ctx.filter = `blur(${Math.max(1, k * 1.6)}px)`; ctx.fillStyle = 'rgba(70,55,40,.22)'; ctx.fill(chemin, 'evenodd');
  ctx.restore(); ctx.filter = 'none';
  // matière
  ctx.fillStyle = stries(ctx, Math.max(2, k * 0.9)); ctx.fill(chemin, 'evenodd');
  // modelé : lumière rasante en haut à gauche
  const l = ctx.createLinearGradient(cx - S * k / 2, cy - S * k / 2, cx + S * k / 2, cy + S * k / 2);
  l.addColorStop(0, 'rgba(255,255,255,.18)'); l.addColorStop(1, 'rgba(90,70,50,.12)');
  ctx.fillStyle = l; ctx.fill(chemin, 'evenodd');
}

