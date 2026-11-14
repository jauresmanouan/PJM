// Bande-son du film d'inscription : sections musicales et bruitages calés sur scene.html et la voix (lu par audio.js).
exports.sect = (t, HK) => t < HK ? 'hook' : t < 20 ? 'intro' : t < 28 ? 'logo' : t < 37 ? 'stats' : t < 52 ? 'galerie' : t < 71 ? 'etapes' : t < 81 ? 'drop' : 'fin';
exports.bruitages = ({ CFG, HK, mtof, rnd, PENTA, eOut, counter, tick, key, pop, hit, bell, whoosh, riser, impact, crash, kick, clap }) => {
// hook (temps film) : trois coups, puis tout s'arrête sur « Il manque encore la vôtre. »
counter(.05, .7, CFG.rosesOffertes, CFG.rosesOffertes / 24, eOut);
for (const T of [0, .75, 1.5]) { hit(T, .85); impact(T, .6); crash(T, .15); }
whoosh(.75, .4, .4, 1, 500, 6000); whoosh(1.5, .4, .4, -1, 500, 6000);
impact(2.25, 1, 1.6); whoosh(2.25, .5, .3, 1, 300, 3000);
bell(2.95, mtof(81), .13); bell(2.97, mtof(88), .09);                  // « la vôtre. »
bell(HK, mtof(86), .07);                                               // la voix entre, la rose s'ouvre

// le reste en temps voix, comme scene.html et voix/mots.json
const V = t => t / CFG.vitesseVoix + HK;
const hitV = (t, g) => hit(V(t), g), popV = (t, g) => pop(V(t), g), bellV = (t, m, g, pan) => bell(V(t), mtof(m), g, pan), impactV = (t, g, l) => impact(V(t), g, l);
const whooshV = (t, d, g, dir, f0, f1) => whoosh(V(t), d, g, dir, f0, f1), riserV = (a, b, g) => riser(V(a), V(b), g), crashV = (t, g) => crash(V(t), g);
const vague = T => { riserV(T - 1, T, .18); whooshV(T - .1, 1.1, .4, 1, 300, 5000); impactV(T, .4); }; // vague de pétales
const whip = T => whooshV(T, .5, .45, -1, 500, 6000);
const zoomT = T => { riserV(T - 1.2, T, .28); whooshV(T, .8, .35); impactV(T, .55); crashV(T, .18); };

bellV(4.0, 74, .06); bellV(5.24, 78, .06); bellV(6.39, 81, .07);       // intention, prière, merci
riserV(8.9, 10.5, .08);
for (let j = 0; j < 13; j++) bellV(9.7 + j * .09, PENTA[j], .05, (j / 12 - .5) * 1.2); // étoiles de Marie
vague(10.55); impactV(10.95, .7, 1.3); crashV(10.95, .2); whooshV(11.16, .6, .3, -1, 400, 5000); // le « 8 »
bellV(12.46, 81, .06); bellV(13.08, 86, .07);                          // Immaculée Conception
vague(15.7);
for (let j = 0; j < 22; j++) popV(16.4 + j * .15, .05 + j * .004);     // les roses arrivent
impactV(19.56, .8, 1.2); crashV(19.56, .25);                           // le bouquet est là
for (let j = 0; j < 9; j++) bellV(19.6 + j * .08, PENTA[j + 2], .05, (rnd() - .5) * 1.2);
bellV(22.9, 86, .08);
vague(23.6); bellV(24.8, 81, .07);
zoomT(26.05);
counter(V(26.7), V(28.0), CFG.rosesOffertes, CFG.rosesOffertes / 40, eOut); impactV(28.0, .55); bellV(28.0, 93, .12); bellV(28.02, 86, .1);
whip(29.95); hitV(30.16, .5); popV(30.78, .2); popV(31.46, .3); popV(31.78, .2);
riserV(32.3, 32.85, .2); whip(32.85);
riserV(33, 35, .1);
for (let j = 0; j < 13; j++) bellV(34.7 + j * .09, PENTA[j], .06, (j / 12 - .5) * 1.2);
popV(34.68, .3); whooshV(35.85, .9, .25, -1, 400, 4000);
vague(39.1); bellV(39.27, 81, .07); bellV(40.54, 86, .08);
bellV(43.1, 88, .07); vague(45.7); impactV(46.7, .5); bellV(46.7, 90, .1);
riserV(47.2, 48.45, .2);
zoomT(48.45); popV(48.62, .25); hitV(49.8, .5); hitV(50.55, .4);
for (const [T, N] of [[51.5, 51.74], [56.6, 56.75], [63.4, 63.64]]) { whip(T); impactV(N, .55); whooshV(N + .35, .5, .15, 1, 800, 5000); }
for (let k = 0; k < 21; k++) key(V(52.92 + k * 1.46 / 21));            // l'adresse se tape
popV(52.62, .25); bellV(55.82, 86, .06); bellV(60.44, 88, .06);
impactV(61.49, .6); whooshV(61.4, .5, .35, -1, 500, 5000);             // aucun argent à envoyer
zoomT(67.25); hitV(67.4, .6); hitV(67.98, .7);
impactV(68.85, 1, 1.5); crashV(68.85, .35); whooshV(69.06, .6, .35, -1, 400, 5000); whooshV(69.7, .6, .3, -1, 400, 5000);
bellV(71.24, 86, .08);
whip(72.5);
vague(74.95);
counter(V(75.3), V(76.3), CFG.objectif, CFG.objectif / 40, eOut); impactV(76.3, .8); crashV(76.3, .3);
for (let j = 0; j < 9; j++) bellV(76.3 + j * .06, PENTA[12 - j], .05, (rnd() - .5) * 1.4);
zoomT(77.6);
for (let j = 0; j < 13; j++) bellV(77.7 + j * .09, PENTA[j], .04, (j / 12 - .5) * 1.2);
for (let j = 0; j < 24; j++) popV(78 + j * .23, .04);                  // le bouquet se remplit
bellV(82.8, 86, .07); bellV(83.58, 90, .08);
whip(84.1);
for (let k = 0; k < 21; k++) key(V(85.18 + k * 1.56 / 21));
popV(86.6, .45); impactV(86.7, .35); bellV(86.8, 86, .1);              // bouton Participer
for (const T of [87, 87.9, 88.4]) bellV(T, 93, .05);
};
