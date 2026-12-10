/* Kera Editions : en-tête, menu mobile, pied de page et bandeau défilant, communs à toutes les pages.
   L'en-tête et le pied sont écrits ici une seule fois ; chaque page n'a qu'à appeler les balises
   <header data-page="…"> et <footer> vides. */
(function () {
  const PAGES = [
    ['index.html', 'Accueil', 'accueil'],
    ['maison-kera.html', 'Maison Kéra', 'maison'],
    ['edition.html', 'Edition', 'edition'],
    ['creer-son-projet.html', 'Créer son projet', 'projet'],
    ['contact.html', 'Contact', 'contact'],
  ];
  const entete = document.querySelector('header[data-page]');
  if (entete) {
    const ici = entete.dataset.page;
    entete.className = 'entete';
    entete.innerHTML = `
      <a class="logo" href="index.html" aria-label="Kera Editions, accueil"><b>KERA</b><i>EDITIONS</i></a>
      <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span></button>
      <nav class="menu" id="menu" aria-label="Menu principal">
        ${PAGES.map(([href, nom, id]) => `<a href="${href}"${id === 'projet' ? ' class="projet"' : ''}${id === ici ? ' aria-current="page"' : ''}>${nom}</a>`).join('')}
        <a class="panier" href="#" aria-label="Panier"><svg viewBox="0 0 22 26" aria-hidden="true"><path d="M2 8h18l-1 16.5H3z"/><path d="M7 10V5.5a4 4 0 0 1 8 0V10"/></svg></a>
      </nav>`;
    const b = entete.querySelector('.burger'), m = entete.querySelector('.menu');
    b.onclick = () => { const o = m.classList.toggle('ouvert'); b.setAttribute('aria-expanded', o); };
    addEventListener('scroll', () => entete.classList.toggle('defile', scrollY > 10), {passive: true});
  }
  const pied = document.querySelector('footer.pied');
  if (pied) {
    pied.innerHTML = `
      <div class="grille">
        <div><a class="logo" href="index.html" aria-label="Kera Editions"><b>KERA</b><i>EDITIONS</i></a>
          <p style="margin-top:18px;max-width:340px">Céramique d'exception pour lieux d'exception, près de Limoges. Nous co-créons pièces et espaces, imprimés en 3D, de l'idée à la pose.</p></div>
        <div><h3>Contact</h3><p><a href="mailto:contact@kera-editions.com">contact@kera-editions.com</a><br><a href="tel:+33637799547">+33 6 37 79 95 47</a></p></div>
        <div><h3>Newsletter</h3><p style="margin:0 0 10px">Nos nouveautés, de temps en temps.</p>
          <form class="lettre"><label class="cache" for="lettre">Votre adresse mail</label><input id="lettre" type="email" placeholder="Votre adresse mail" required><button>Envoyer</button></form>
          <p class="merci" role="status" aria-live="polite" style="margin:8px 0 0;font-size:14px"></p></div>
      </div>
      <div class="bas"><span>© ${new Date().getFullYear()} Kera Editions</span><a href="#">Conditions générales</a></div>`;
    // pas de serveur derrière cette maquette : on remercie sans rien envoyer
    pied.querySelector('.lettre').onsubmit = e => { e.preventDefault(); pied.querySelector('.merci').textContent = 'Merci, c\'est noté.'; e.target.reset(); };
  }
})();

/* Bandeau défilant : une suite de toiles <canvas> déjà dessinées, flèches et points accessibles */
function bandeauDefilant(racine, toiles, delai = 6000) {
  let i = 0, minut = null;
  const points = racine.querySelector('.points');
  points.innerHTML = toiles.map((_, k) => `<button aria-label="Image ${k + 1}"></button>`).join('');
  const aller = k => {
    i = (k + toiles.length) % toiles.length;
    toiles.forEach((c, j) => c.classList.toggle('on', j === i));
    points.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-current', j === i));
    clearTimeout(minut); minut = setTimeout(() => aller(i + 1), delai);
  };
  racine.querySelector('.g').onclick = () => aller(i - 1);
  racine.querySelector('.d').onclick = () => aller(i + 1);
  points.querySelectorAll('button').forEach((b, j) => b.onclick = () => aller(j));
  aller(0);
}

/* Rendu différé d'une pièce dans une toile, une à la fois pour ne pas figer la page */
const fileRendu = [];
let renduEnCours = false;
function rendreDans(canvas, p, opts = {}) {
  fileRendu.push(() => { dessinerArgile(canvas, p, calculer(p), opts); opts.fin && opts.fin(); });
  if (!renduEnCours) (function suite() {
    const f = fileRendu.shift(); if (!f) { renduEnCours = false; return; }
    renduEnCours = true; setTimeout(() => { try { f(); } catch (e) { console.error(e); } suite(); }, 0);
  })();
}
