// Mode hors ligne : ne s'active qu'en HTTPS (GitHub Pages) ou sur localhost.
// Fichiers du jeu : réseau d'abord, cache en secours. Images : cache d'abord (ils ne changent pas).
// Changer VERSION à chaque mise en ligne ; changer IMAGES seulement si une image est remplacée.
const VERSION = "clap-v3";
const IMAGES = "clap-images-v1";
self.window = self;
importScripts("photos.js");
const ids = Object.keys(self.PHOTOS);
const TABLEAUX = [...ids.map(i => `img/photos/${i}.jpg`), ...ids.filter(i => self.PHOTOS[i].de).map(i => `img/details/${i}.jpg`)];
const CARTES = ["rouge", "bleu", "jaune", "vert", "violet", "orange", "noir", "argent", "victoire"].map(c => `img/theme-${c}.jpg`).concat(["img/plateau-fond.jpg"]);
const QUESTIONS = ["comedies", "polars", "drames", "epoque", "acteurs", "palmares"].map(t => `questions/${t}.js`);
const CORE = [...QUESTIONS, "./", "index.html", "style.css", "game.js", "questions.js", "photos.js", "extraits.js", "sons.js", "manifest.webmanifest",
  "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png", ...CARTES];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION), im = await caches.open(IMAGES);
    await Promise.allSettled(CORE.map(u => c.add(u)));
    const manque = [];
    for (const u of TABLEAUX) if (!(await im.match(u))) manque.push(u);
    // par paquets de 8, pour ne pas saturer le Wi-Fi
    for (let i = 0; i < manque.length; i += 8) await Promise.allSettled(manque.slice(i, i + 8).map(u => im.add(u)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("clap-") && k !== VERSION && k !== IMAGES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const tableau = /\/img\/(photos|details)\//.test(e.request.url);
  const reseau = () => fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(tableau ? IMAGES : VERSION).then(c => c.put(e.request.url.split("?")[0], copy)); }
    return res;
  });
  // ignoreSearch : index.html charge les fichiers avec ?t=… (anti-cache)
  const cache = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(tableau ? cache().then(r => r || reseau()) : reseau().catch(cache));
});
