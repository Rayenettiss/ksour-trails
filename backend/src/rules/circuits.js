// Règle métier des circuits : fonction pure, sans accès à la base.

// Un circuit contient au moins 2 ksour, sans doublon.
// ksour : liste ordonnée d'identifiants entiers. Renvoie la liste des erreurs (vide si valide).
function erreursEtapes(ksour) {
  if (!Array.isArray(ksour) || !ksour.every(Number.isInteger)) {
    return ['ksour doit être une liste ordonnée d\'identifiants de ksour'];
  }
  if (ksour.length < 2) {
    return ['un circuit doit contenir au moins 2 ksour'];
  }
  if (new Set(ksour).size !== ksour.length) {
    return ['un ksar ne peut apparaître qu\'une seule fois dans un circuit'];
  }
  return [];
}

module.exports = { erreursEtapes };
