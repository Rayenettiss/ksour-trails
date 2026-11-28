---
name: angular-reactive-forms
description: Écrire des formulaires réactifs Angular avec validateurs standard et personnalisés (capacité, mots de passe identiques, chevauchement de départs, dates passées). À utiliser pour connexion, inscription, réservation et gestion.
---

# Formulaires réactifs

## Base
`FormBuilder` (`inject(FormBuilder)`), `ReactiveFormsModule` importé dans le composant standalone, `fb.nonNullable.group({...})`.

## Validateurs
- Standard : `Validators.required`, `email`, `minLength(8)`, `min(1)`.
- **Personnalisés** (fonctions pures dans `shared/validators/`), au moins un obligatoire pour le cours :
  - `motsDePasseIdentiques` (validateur de groupe) : compare `motDePasse` et `confirmation`, renvoie `{ differents: true }`.
  - `capaciteMax(placesRestantes)` : fabrique de validateur, renvoie `{ capacite: { restantes } }` si `nbPersonnes` dépasse.
  - `dateFuture` : refuse une date passée.
  - `pasDeChevauchement(departsDuGuide, dureeMin)` : refuse un horaire qui chevauche un départ existant.

## Modèle de validateur
```ts
export function capaciteMax(restantes: () => number): ValidatorFn {
  return (control) => control.value > restantes() ? { capacite: { restantes: restantes() } } : null;
}
```

## Affichage des erreurs
`@if (form.controls.nbPersonnes.errors?.['capacite'] && form.controls.nbPersonnes.touched)` puis un message en français précis. Bouton d'envoi désactivé tant que `form.invalid`. Ne jamais se reposer uniquement sur le formulaire : l'API revalide et renvoie 400 ou 409, que le formulaire affiche aussi.

## Soumission
`form.getRawValue()` envoyé au service, état `envoi` en signal pour éviter le double clic, gestion de l'erreur serveur (affichage du `message`).

## Définition de terminé
Au moins un validateur personnalisé testé, tous les messages d'erreur affichés, le serveur et le formulaire d'accord sur les règles.
