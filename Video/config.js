// Configuration d'un film : annee.json (commun), complété par <film>/film.json quand FILM=<film> (ex. FILM=statut).
const path = require('path');
const DIR = process.env.FILM ? path.join(__dirname, process.env.FILM) : __dirname;
const CFG = { ...require('./annee.json'), ...(process.env.FILM ? require(path.join(DIR, 'film.json')) : {}) };
module.exports = { DIR, CFG };
