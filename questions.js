/* =====================================================================
   CLAP ! — LES THÈMES ET LE FORMAT DES QUESTIONS
   =====================================================================
   Les questions sont dans questions/<thème>.js, UNE PAR LIGNE :

     Question ? | bonne réponse | faux | faux | faux | anecdote

   Le jeu mélange les réponses. Au début de la ligne, on peut ajouter :
     @sy  Question…       montre la photo « sy » avec la question
     #  Question…         les 4 réponses sont 4 photos à toucher (identifiants)
     ~chute Question…     montre l'extrait vidéo « chute » (extraits.js)
   Au début de l'anecdote :
     +sy Anecdote…        montre la photo seulement après la réponse

   Photos : identifiants de outils/photos.txt. Extraits : outils/extraits.txt.
   Un extrait YouTube affiche le titre du film : ne jamais demander ce titre.
   À éviter dans le texte : le caractère | et l'accent grave seul (`).
   ===================================================================== */

// L'ordre compte : 1er = médaillon du haut, puis dans le sens des aiguilles d'une montre.
window.CATEGORIES = [
  { id: "comedies", nom: "Comédies",            couleur: "jaune",  icone: "😂" },
  { id: "polars",   nom: "Polars et frissons",  couleur: "bleu",   icone: "🔪" },
  { id: "drames",   nom: "Drames et vraies vies", couleur: "violet", icone: "💔" },
  { id: "epoque",   nom: "Époque et aventure",  couleur: "vert",   icone: "🏰" },
  { id: "acteurs",  nom: "Actrices et acteurs", couleur: "rouge",  icone: "🎭" },
  { id: "palmares", nom: "Cinéastes et palmarès", couleur: "orange", icone: "🏆" },
];

window.QUESTIONS = [];
window.questions = function (cat, texte) {
  texte.split("\n").map(l => l.trim()).filter(Boolean).forEach(ligne => {
    const p = ligne.replace(/'/g, "’").split("|").map(x => x.trim());
    const q = { cat, q: p[0], reponse: p[1], faux: p.slice(2, 5), info: p[5] };
    if (p.length !== 6) q.probleme = `il faut 6 parties séparées par | (trouvé ${p.length})`;
    let m;
    if ((m = q.q.match(/^@(\w+)\s+(.*)$/))) { q.image = m[1]; q.q = m[2]; }
    else if ((m = q.q.match(/^~(\w+)\s+(.*)$/))) { q.extrait = m[1]; q.q = m[2]; }
    else if ((m = q.q.match(/^#\s+(.*)$/))) { q.tableaux = true; q.q = m[1]; }
    if ((m = (q.info || "").match(/^\+(\w+)\s+(.*)$/))) { q.apres = m[1]; q.info = m[2]; }
    window.QUESTIONS.push(q);
  });
};
