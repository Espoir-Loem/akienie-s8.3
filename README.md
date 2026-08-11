# Tableau de tâches (Kanban) — Akieni Academy (Semaine 8)

Un gestionnaire de tâches façon **Trello** : un plateau de 3 colonnes
(À faire / En cours / Terminées) avec des cartes déplaçables à la souris.
Interface **dark**, dans le style **shadcn/ui** (palette zinc).

## À quoi sert le projet

- **Ajouter** une tâche (titre + priorité) depuis le formulaire de la colonne « À faire »
- **Glisser-déposer** les cartes entre les colonnes (façon Trello)
- **Supprimer** une tâche par son identifiant
- Suivre la **progression** : total, terminées, taux de complétion avec barre de progression
- Code couleur des **priorités** : haute (rouge), moyenne (orange), basse (vert)

## Capture d'écran

![Tableau de bord](capture.png)

## Utilisation

1. Ouvrez `index.html` dans un navigateur.
2. Saisissez un titre, choisissez une priorité dans le formulaire de la colonne **À faire**, puis cliquez sur **+ Ajouter**.
3. Attrapez une carte avec la souris et déposez-la dans une autre colonne pour changer son état.
4. Cliquez sur **Supprimer** sur une carte pour la retirer.

## Exemples

Ajouter une tâche depuis la console :

```js
taches.push({ id: 4, titre: "Préparer l'évaluation", priorite: "haute", statut: "a-faire" });
rendu();
```

Déplacer une carte dans une colonne :

```js
deplacerCarte(4, "terminee");
rendu();
```

Statistiques :

```js
tachesTerminees(); // nombre de tâches dans la colonne "Terminées"
tauxCompletion();  // taux en %
```

## Structure

| Fichier     | Rôle                                           |
|-------------|---------------------------------------------------|
| `index.html`| Plateau de réception (`#sortie`) : tout est généré par JS |
| `style.css` | Style façon Trello : colonnes, cartes, étiquettes        |
| `taches.js` | Logique : données, stats, affichage, drag-and-drop        |

## Compétences travaillées

- Objets et tableaux combinés
- `map`, `filter`, `reduce` pour les statistiques
- Fonctions de manipulation de données
- Identifiants uniques et suppression par identifiant
- Drag-and-drop en HTML5 (handlers `ondragstart` / `ondrop` inline)

## Déploiement

Le projet est déployé sur **GitHub Pages** (branche `gh-pages` ou racine du dépôt).