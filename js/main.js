/* AFC Restaurant, scripts du site
   Le site fonctionne aussi sans ce script : tout le contenu est visible.
   Le script ajoute seulement :
   1. Ouvert ou fermé maintenant (heure de Niamey)
   2. En-tête au défilement et menu mobile
   3. Lien actif dans la navigation
   4. Carte officielle en images (fenêtre)
*/

/* ---------- Réglages faciles à modifier ---------- */
// Horaires par jour (0 = dimanche, 1 = lundi ... 6 = samedi).
// « fermeture » est l'heure du lendemain matin : 3 = 3h, 1 = 1h.
const HORAIRES = {
  0: { ouverture: 10, fermeture: 1 }, // dimanche : 10h à 1h
  1: { ouverture: 10, fermeture: 3 }, // lundi : 10h à 3h
  2: { ouverture: 10, fermeture: 3 },
  3: { ouverture: 10, fermeture: 3 },
  4: { ouverture: 10, fermeture: 3 },
  5: { ouverture: 10, fermeture: 3 },
  6: { ouverture: 10, fermeture: 3 }, // samedi : 10h à 3h
};
const CARTES = [
  { titre: "Poulet", src: "images/carte-poulet.webp", alt: "Carte du poulet avec les prix" },
  { titre: "Plats", src: "images/carte-plats.webp", alt: "Carte des plats et grillades avec les prix" },
  { titre: "Sandwichs et boissons", src: "images/carte-sandwichs.webp", alt: "Carte des burgers, sandwichs, accompagnements et boissons" },
];

/* ---------- 1. Ouvert maintenant ---------- */
// Le service de la veille continue après minuit jusqu'à son heure de fermeture
// (par exemple samedi soir jusqu'à dimanche 3h).
function calculerEtat(jour, heure) {
  const veille = (jour + 6) % 7;
  if (heure < HORAIRES[veille].fermeture) {
    return { ouvert: true, jourService: veille, fermeture: HORAIRES[veille].fermeture };
  }
  if (heure >= HORAIRES[jour].ouverture) {
    return { ouvert: true, jourService: jour, fermeture: HORAIRES[jour].fermeture };
  }
  return { ouvert: false, jourService: jour, ouverture: HORAIRES[jour].ouverture };
}

(function ouvertMaintenant() {
  let heure, jour;
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Niamey", hour: "numeric", hourCycle: "h23", weekday: "short",
    }).formatToParts(new Date());
    heure = parseInt(parts.find(p => p.type === "hour").value, 10);
    jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find(p => p.type === "weekday").value);
  } catch (e) {
    const d = new Date(Date.now() + 60 * 60 * 1000); // Niamey = UTC+1
    heure = d.getUTCHours();
    jour = d.getUTCDay();
  }

  const etat = calculerEtat(jour, heure);
  const ligne = document.querySelector(`[data-hours] li[data-day="${etat.jourService}"]`);
  if (ligne) ligne.classList.add("is-today");

  const bloc = document.querySelector("[data-open-now]");
  const texte = document.querySelector("[data-open-text]");
  if (!bloc || !texte) return;
  bloc.classList.add(etat.ouvert ? "is-open" : "is-closed");
  texte.textContent = etat.ouvert
    ? `Ouvert maintenant, jusqu'à ${etat.fermeture}h`
    : `Fermé pour le moment, ouverture à ${etat.ouverture}h`;
})();

/* ---------- 2. En-tête et menu mobile ---------- */
(function entete() {
  const nav = document.querySelector("[data-nav]");
  if (nav) {
    const maj = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    maj();
    window.addEventListener("scroll", maj, { passive: true });
  }

  const bouton = document.querySelector(".nav__toggle");
  const menu = document.getElementById("menu-mobile");
  if (!bouton || !menu) return;
  const fermer = () => {
    bouton.setAttribute("aria-expanded", "false");
    bouton.querySelector(".sr").textContent = "Ouvrir le menu";
    menu.hidden = true;
    document.body.style.overflow = "";
  };
  bouton.addEventListener("click", () => {
    if (bouton.getAttribute("aria-expanded") === "true") return fermer();
    bouton.setAttribute("aria-expanded", "true");
    bouton.querySelector(".sr").textContent = "Fermer le menu";
    menu.hidden = false;
    document.body.style.overflow = "hidden";
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", fermer));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) fermer(); });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", e => { if (e.matches) fermer(); });
})();

/* ---------- 3. Lien actif ---------- */
(function lienActif() {
  const liens = [...document.querySelectorAll(".nav__links a")];
  const sections = liens.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window) || !sections.length) return;
  const obs = new IntersectionObserver(entrees => {
    entrees.forEach(en => {
      if (!en.isIntersecting) return;
      liens.forEach(a => a.removeAttribute("aria-current"));
      const actif = liens.find(a => a.getAttribute("href") === "#" + en.target.id);
      if (actif) actif.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => obs.observe(s));
})();

/* ---------- 4. Carte officielle en images ---------- */
(function carteImages() {
  const dlg = document.getElementById("carte-images");
  const boutons = document.querySelectorAll("[data-open-carte]");
  if (!dlg || typeof dlg.showModal !== "function") {
    boutons.forEach(b => b.addEventListener("click", () => window.open(CARTES[+b.dataset.openCarte || 0].src, "_blank")));
    return;
  }
  const img = dlg.querySelector("[data-carte-img]");
  const titre = dlg.querySelector("[data-carte-title]");
  const zone = dlg.querySelector(".lightbox__img");
  let i = 0;
  const afficher = n => {
    i = (n + CARTES.length) % CARTES.length;
    img.src = CARTES[i].src;
    img.alt = CARTES[i].alt;
    titre.textContent = `${CARTES[i].titre} (${i + 1}/${CARTES.length})`;
    zone.scrollTop = 0;
  };
  boutons.forEach(b => b.addEventListener("click", () => { afficher(+b.dataset.openCarte || 0); dlg.showModal(); }));
  dlg.querySelector("[data-carte-prev]").addEventListener("click", () => afficher(i - 1));
  dlg.querySelector("[data-carte-next]").addEventListener("click", () => afficher(i + 1));
  dlg.querySelector("[data-carte-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") afficher(i + 1);
    if (e.key === "ArrowLeft") afficher(i - 1);
  });
})();

/* ---------- Année ---------- */
document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
