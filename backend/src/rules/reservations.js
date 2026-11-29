// Règles métier des réservations : fonctions pures, sans accès à la base.

const HEURE_MS = 60 * 60 * 1000;

// Seules ces réservations occupent des places (annulée et refusée les libèrent).
const STATUTS_ACTIFS = ['en_attente', 'confirmee'];

function estActive(statut) {
  return STATUTS_ACTIFS.includes(statut);
}

// Il reste assez de places si la demande ne dépasse pas les places restantes.
// La dernière place est donc réservable (restantes = 1, demandées = 1).
function capaciteSuffisante(restantes, demandees) {
  return demandees <= restantes;
}

// Message d'erreur précis quand la capacité est dépassée.
function messageCapacite(restantes) {
  if (restantes <= 0) return 'Ce départ est complet';
  return `Il ne reste que ${restantes} place${restantes > 1 ? 's' : ''}`;
}

// Annulation possible jusqu'à 24h avant le départ : exactement 24h est encore accepté.
// maintenant = heure du serveur, jamais celle du client.
function annulationPossible(dateDepart, maintenant = new Date()) {
  return new Date(dateDepart).getTime() - new Date(maintenant).getTime() >= 24 * HEURE_MS;
}

// Statut d'un départ après un changement de réservations :
// un départ annulé n'est jamais modifié ; sinon complet si toutes les places sont prises, ouvert sinon.
function statutDepart(statutActuel, placesMax, personnesActives) {
  if (statutActuel === 'annule') return 'annule';
  return personnesActives >= placesMax ? 'complet' : 'ouvert';
}

module.exports = {
  STATUTS_ACTIFS,
  estActive,
  capaciteSuffisante,
  messageCapacite,
  annulationPossible,
  statutDepart,
};
