// URL de l'API (sans slash final). Pas de secret ici : ce fichier est public.
// En production (Docker), l'API est publiée sur le port 5000 de la machine.
export const environment = {
  production: true,
  apiUrl: 'http://localhost:5000',
};
