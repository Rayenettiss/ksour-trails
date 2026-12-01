const HEURE_MS = 60 * 60 * 1000;

// Même règle que l'API : annulation possible jusqu'à 24h avant le départ (exactement 24h est accepté).
// Fonction pure : la page lui passe l'heure courante. L'API revérifie avec l'heure du serveur.
export function annulationPossible(dateDepart: string, maintenant: Date): boolean {
  return new Date(dateDepart).getTime() - maintenant.getTime() >= 24 * HEURE_MS;
}
