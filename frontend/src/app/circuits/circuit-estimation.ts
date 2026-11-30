import { Ksar } from '../ksour/ksar.model';

// L'API ne fournit ni durée, ni distance, ni prix pour un ksar : ces valeurs sont une ESTIMATION
// calculée ici à partir des coordonnées. Constantes simples pour pouvoir les expliquer.
export const FACTEUR_ROUTE = 1.3; // la route est plus longue que la ligne droite
export const VITESSE_KMH = 40; // vitesse moyenne sur piste et route du Sud
export const VISITE_MIN = 45; // temps de visite par ksar
export const TARIF_KM = 0.5; // TND par km
export const TARIF_KSAR = 10; // TND par ksar visité (entrée, accueil)

const RAYON_TERRE_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

// Distance à vol d'oiseau entre deux points (formule de haversine), en km.
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * RAYON_TERRE_KM * Math.asin(Math.sqrt(a));
}

// Distance du parcours dans l'ordre choisi. Un ksar sans coordonnées ajoute 0 km (limite documentée).
export function distanceKm(ksour: readonly Ksar[]): number {
  let total = 0;
  for (let i = 1; i < ksour.length; i++) {
    const a = ksour[i - 1];
    const b = ksour[i];
    if (a.latitude != null && a.longitude != null && b.latitude != null && b.longitude != null) {
      total += haversineKm(a.latitude, a.longitude, b.latitude, b.longitude);
    }
  }
  return Math.round(total * FACTEUR_ROUTE * 10) / 10;
}

export function dureeMinutes(ksour: readonly Ksar[]): number {
  if (ksour.length === 0) return 0;
  return Math.round((distanceKm(ksour) / VITESSE_KMH) * 60 + ksour.length * VISITE_MIN);
}

export function prixParPersonne(ksour: readonly Ksar[]): number {
  if (ksour.length === 0) return 0;
  return Math.round((distanceKm(ksour) * TARIF_KM + ksour.length * TARIF_KSAR) * 100) / 100;
}
