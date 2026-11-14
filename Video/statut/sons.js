// Bande-son du statut : sections musicales et bruitages calés sur statut/scene.html et la voix (lu par audio.js).
exports.sect = t => t < 7.35 ? 'intro' : t < 12.1 ? 'stats' : t < 19.6 ? 'galerie' : t < 23.45 ? 'logo' : t < 29.15 ? 'drop' : t < 46.5 ? 'etapes' : t < 50.4 ? 'galerie' : t < 61.1 ? 'drop' : t < 66 ? 'galerie' : 'fin';
exports.bruitages = ({ CFG, HK, mtof, rnd, PENTA, eOut, counter, key, pop, hit, bell, whoosh, riser, impact, crash }) => {
  const V = t => t / CFG.vitesseVoix + HK;
  const hitV = (t, g) => hit(V(t), g), popV = (t, g) => pop(V(t), g), bellV = (t, m, g, pan) => bell(V(t), mtof(m), g, pan), impactV = (t, g, l) => impact(V(t), g, l);
  const whooshV = (t, d, g, dir, f0, f1) => whoosh(V(t), d, g, dir, f0, f1), riserV = (a, b, g) => riser(V(a), V(b), g), crashV = (t, g) => crash(V(t), g);
  const vague = T => { riserV(T - 1, T, .18); whooshV(T - .1, 1.1, .4, 1, 300, 5000); impactV(T, .4); };
  const whip = T => whooshV(T, .5, .45, -1, 500, 6000);
  const zoomT = T => { riserV(T - 1.2, T, .28); whooshV(T, .8, .35); impactV(T, .55); crashV(T, .18); };

  impactV(0, .7, 1.3); crashV(0, .15);                                     // ouverture : le premier plan claque
  for (let j = 0; j < 20; j++) popV(.1 + j * .12, .05 + j * .003);           // les roses arrivent
  bellV(3.97, 74, .07); bellV(4.84, 78, .07);                              // il manque…
  whooshV(6.3, .6, .35, 1, 300, 4000); impactV(6.4, .9, 1.4); crashV(6.4, .25); // la vôtre
  for (let j = 0; j < 9; j++) bellV(6.5 + j * .07, PENTA[j + 3], .05, (rnd() - .5) * 1.2);
  vague(7.35);
  counter(V(7.9), V(9.7), CFG.rosesOffertes, CFG.rosesOffertes / 40, eOut); impactV(9.7, .55); bellV(9.7, 93, .12); bellV(9.72, 86, .1);
  bellV(11.1, 81, .07);
  whip(12.1); hitV(12.23, .5); popV(13.3, .2); popV(14.15, .2); popV(15.05, .2);
  whooshV(16.01, .7, .3, -1, 300, 3000); bellV(18.36, 86, .08);
  vague(19.6); riserV(19.8, 21.1, .1);
  for (let j = 0; j < 13; j++) bellV(21.2 + j * .08, PENTA[j], .05, (j / 12 - .5) * 1.2);
  zoomT(23.45);
  counter(V(23.8), V(24.78), CFG.objectif, CFG.objectif / 40, eOut); impactV(24.78, .8); crashV(24.78, .3);
  for (let j = 0; j < 9; j++) bellV(24.8 + j * .06, PENTA[12 - j], .05, (rnd() - .5) * 1.4);
  bellV(27.24, 86, .07); bellV(28.01, 90, .09);
  zoomT(29.15); hitV(29.24, .45); bellV(30.5, 86, .07);
  for (const [T, N] of [[31.6, 31.68], [35.9, 35.96], [42.5, 42.61]]) { whip(T); impactV(N, .55); whooshV(N + .35, .5, .15, 1, 800, 5000); }
  for (let k = 0; k < 21; k++) key(V(33.78 + k * 1.18 / 21));             // l'adresse se tape
  impactV(40.95, .6); whooshV(40.85, .5, .35, -1, 500, 5000);             // aucun argent à envoyer
  bellV(45.34, 86, .06);
  vague(46.5);
  for (let j = 0; j < 20; j++) popV(46.7 + j * .11, .05 + j * .003);      // le bouquet se reforme
  impactV(49.12, .7, 1.2); crashV(49.12, .2);
  whip(50.4); impactV(50.6, 1, 1.4); crashV(50.6, .3);                    // le 8
  for (let k = 0; k < 6; k++) key(V(51.1 + k * .45));                      // le temps file
  hitV(52.08, .6);
  zoomT(53.9);
  whip(56.5); hitV(56.6, .7); crashV(56.6, .2);                           // partagez-la
  for (let g = 0; g < 6; g++) popV(57.6 + g * .55, .12 + g * .02);        // les roses se multiplient
  vague(61.1); bellV(62.68, 81, .07); bellV(64.36, 86, .07); bellV(65.22, 90, .08);
  vague(66.0);
  for (let j = 0; j < 13; j++) bellV(66.1 + j * .09, PENTA[j], .04, (j / 12 - .5) * 1.2);
  for (let k = 0; k < 21; k++) key(V(68.6 + k * 1.3 / 21));
  popV(69.8, .45); impactV(69.9, .35); bellV(70, 86, .1);                 // bouton Je participe
};
