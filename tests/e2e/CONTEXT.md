# Contexte Playwright — erp-pas

Ce fichier sert de mémoire de continuité pour la suite E2E : ce qui est couvert, les conventions suivies, et les pièges déjà rencontrés. À lire avant d'ajouter ou de modifier des tests.

## Lancer les tests

```bash
npm run test:e2e        # seed db.json + lance toute la suite (chromium, headless)
npm run test:e2e:ui     # mode UI interactif de Playwright
npm run test:e2e:report # rouvre le dernier rapport HTML
```

`playwright.config.ts` réutilise le serveur de dev s'il tourne déjà (`reuseExistingServer: true`) et sinon lance `npm run dev:all`. **`test:e2e` réexécute toujours `npm run seed` avant les tests** — indispensable, car les tests mutent la base (créations/suppressions) et doivent repartir d'un état déterministe à chaque run.

## État de couverture (20 tests, tous passants)

| Fichier | Couvre |
|---|---|
| `01-dashboard.spec.ts` | KPI affichés, navigation "Voir tout →" vers Missions |
| `02-regions.spec.ts` | Liste + détail région, **Vue globale dédiée** (carte Leaflet), création/suppression avec motif |
| `03-campagnes.spec.ts` | Création, détail (carte Intrants de la campagne visible), suppression |
| `04-agents.spec.ts` | Colonne Téléphone retirée, CRUD complet, page équipe d'un superviseur |
| `05-materiel.spec.ts` | 3 cartes de stock, colonne Stock au format X/Y, colonne N° Série retirée, CRUD |
| `06-missions.spec.ts` | Colonnes Début/Fin retirées, CRUD + assignation d'agent depuis le détail |
| `07-affectations.spec.ts` | **Cascade Région→Superviseur→Agent→Campagne** (ordre + désactivation progressive), détail avec gestion matériel, suppression |
| `08-intrants.spec.ts` | Colonne Code variété retirée, CRUD |
| `09-topbar.spec.ts` | Recherche filtrant le tableau, dropdown notifications, déconnexion/reconnexion |

## Non couvert (à ajouter si besoin)

- Gestion du matériel de l'équipe depuis `AgentDetailView` (distribution superviseur → agent)
- Rémunération des missions (`frais` par agent, KPI "Rémunération missions")
- Liaison Campagne↔Intrants : changement de statut de livraison, retrait d'un intrant
- `RegionsMapView` : clic sur un marqueur Leaflet pour ouvrir le détail (actuellement seul l'affichage de la carte est vérifié)

## Conventions à respecter

- **Sélecteurs** : privilégier `data-testid` (`nav-<id>` sur la Sidebar, `table-row` sur `TableView`) plutôt que le texte quand une ambiguïté est possible. Les libellés de bouton "Fermer" (Modal ×) vs "Fermer" (SuccessPanel) et "Nom"/"Prénom" nécessitent `{ exact: true }` — substring matching par défaut de `getByLabel`/`getByRole(name:)`.
- **Pagination** : `TableView` plafonne l'affichage à `PAGE_SIZE` (8). Ne jamais comparer un nombre de `table-row` avant/après une action si le total dépasse 8 — utiliser le compteur `"X résultats"` du header à la place (voir `07-affectations.spec.ts`).
- **Colonnes retirées** : certaines entités (N° Série, Téléphone, Code variété, Début/Fin) ne sont plus affichées dans le tableau — ne pas chercher leur texte comme identifiant de ligne après filtrage ; utiliser une recherche sur un champ encore affiché, ou compter les `table-row` après un `search` suffisamment restrictif.
- **Suppression** : `ConfirmDialog` exige un motif non vide (`confirmDeleteWithReason` dans `helpers.ts`) ; le bouton "Supprimer" du dialogue reste désactivé tant que le champ est vide — toujours vérifier `deleteDialogButton(page)` `toBeDisabled()` avant de remplir le motif, pour ne pas laisser passer une régression silencieuse.
- **`data-testid` posés côté app** : `Sidebar.tsx` (`nav-*`), `TableView.tsx` (`table-row`). Si un composant partagé change de structure, ces attributs doivent survivre — ne pas les supprimer sans mettre à jour les tests en conséquence.

## Bug réel trouvé grâce à cette suite

La première exécution complète a révélé un bug applicatif (pas un problème de test) : `json-server` v1 assigne toujours un id de type nanoid string sur un POST, quel que soit le format des ids existants. Le code normalisait `id` en `Number(...)`, produisant `NaN` pour toute entité créée via l'UI, et donc des appels `PATCH`/`DELETE /xxx/NaN` qui échouaient silencieusement (pas d'erreur visible, juste un no-op). Détecté via le network trace Playwright (`DELETE http://localhost:4001/campagnes/NaN`), pas par TypeScript. Voir la mémoire projet `project_jsonserver_ids_are_strings` pour le détail — tous les ids sont maintenant typés `string` de bout en bout.

**Leçon pour la suite** : quand un test échoue de façon qui semble "flaky" (compte de lignes incohérent, élément qui ne disparaît pas), inspecter le network trace (`npx playwright show-trace <trace.zip>` ou extraction manuelle du zip → `0-trace.network`) avant de supposer que c'est le test qui est mal écrit.
