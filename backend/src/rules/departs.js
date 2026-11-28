// Règles métier des départs : fonctions pures, sans accès à la base.

const MINUTE_MS = 60 * 1000;

// Fin d'un départ = début + durée du circuit.
function finDepart(debut, dureeMinutes) {
  return new Date(new Date(debut).getTime() + dureeMinutes * MINUTE_MS);
}

// Deux départs se chevauchent si chacun commence avant la fin de l'autre.
// Un départ qui commence exactement à la fin d'un autre ne chevauche pas.
// a et b : { debut, dureeMinutes }
function departsSeChevauchent(a, b) {
  const debutA = new Date(a.debut).getTime();
  const debutB = new Date(b.debut).getTime();
  const finA = finDepart(a.debut, a.dureeMinutes).getTime();
  const finB = finDepart(b.debut, b.dureeMinutes).getTime();
  return debutA < finB && debutB < finA;
}

// Renvoie le premier départ existant qui chevauche le nouveau, ou undefined.
function trouverChevauchement(nouveau, existants) {
  return existants.find((e) => departsSeChevauchent(nouveau, e));
}

// Une date de départ doit être strictement dans le futur (maintenant = heure du serveur).
function estDatePassee(dateHeure, maintenant = new Date()) {
  return new Date(dateHeure).getTime() <= new Date(maintenant).getTime();
}

// Avertissement non bloquant : départ entre 12h et 16h en juin, juillet ou août.
// Heure locale tunisienne (Africa/Tunis, UTC+1 toute l'année).
function avertissementChaleur(dateHeure) {
  const d = new Date(dateHeure);
  const parts = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Tunis',
    month: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(d);
  const mois = Number(parts.find((p) => p.type === 'month').value);
  const heure = Number(parts.find((p) => p.type === 'hour').value);
  if ([6, 7, 8].includes(mois) && heure >= 12 && heure < 16) {
    return 'Départ entre 12h et 16h en été : forte chaleur, prévoir eau et protection.';
  }
  return null;
}

// Places restantes = places max moins les personnes déjà réservées.
function placesRestantes(placesMax, personnesReservees = 0) {
  return Math.max(0, placesMax - personnesReservees);
}

module.exports = {
  finDepart,
  departsSeChevauchent,
  trouverChevauchement,
  estDatePassee,
  avertissementChaleur,
  placesRestantes,
};
