# Analyse de la v1.3.0 et feuille de route

## Constat
La v1.3.0 est une bonne base de **formation bancaire professionnelle** (Bâle III, LCR/NSFR, ALM, IFRS 9, DCF, simulations de comités). Elle répond peu à l'objectif initial : *savoir où et comment gagner de l'argent avec les banques et la bourse, et comment mélanger ces circuits.*

## Bugs corrigés en v1.4.0
| Problème | Effet | Correction |
|---|---|---|
| Leçons 13 à 18 rangées par erreur dans le tableau du glossaire | 6 leçons avancées jamais affichées (compteur « 0/18 » faux) | Déplacées dans `lessons` (30 leçons au total) |
| Fonction `renderGlossary` absente | Onglet Glossaire vide ; erreur JavaScript au démarrage qui stoppait l'initialisation | Fonction ajoutée |
| Export CSV par `Blob` + `download` | Aucun fichier sur Android WebView | Pont natif de partage (`AndroidShare`) ; neutralisation des formules de tableur |
| Barre de navigation de 13 onglets | Boutons écrasés, illisibles | Barre défilable, onglet actif centré |
| Android 15 (targetSdk 35) : affichage bord à bord | Contenu sous la barre d'état et la barre de gestes | Marges système et clavier gérées |
| Bouton Retour | Quittait l'application depuis n'importe quel écran | Retour à l'accueil, puis sortie |
| Rotation / clavier | Rechargement de la page, perte de l'examen en cours | `configChanges` + `adjustResize` |
| Pas d'icône, pas de Gradle wrapper, APK non signé | APK non installable ou icône par défaut | Icône, signature stable, workflow GitHub |
| Permission `INTERNET` inutile | Surface d'attaque inutile pour une app hors ligne | Retirée |
| Aucune sauvegarde (exigée par le cahier des charges §9) | Données perdues au changement de téléphone | Export/restauration JSON |

## Ce qui a été ajouté pour ton objectif
- 32 circuits classés par source de gain, risque, liquidité, niveau, avec « comment démarrer » et « erreur à éviter ».
- 8 recettes de mélange et un constructeur d'allocation (réserve de liquidité, horizon, scénario de crise).
- Outils : échelle d'échéances, vrai rendement d'un bon du Trésor, point mort de change/carry, comparateur net et réel, simulateur DCA (2 000 scénarios), gain/perte d'options, test anti-arnaque.

## Ce qui reste à faire (priorités)
1. **Compiler et tester sur téléphone** (recette §11 du cahier des charges).
2. **Adapter les chiffres au contexte local** : taux réels de dépôt, rendement des bons du Trésor, fiscalité, frais, produits réellement accessibles (liste de vérification à remplir par toi).
3. **Valider les contenus** par un professionnel (banque, auditeur, enseignant).
4. **Phase 5 (cahier §13)** : mise à jour des données de marché depuis une source autorisée (nécessitera de rajouter la permission réseau).
5. **Suivi de portefeuille avec cours réels** (saisie manuelle d'abord, API ensuite).
6. Découper `index.html` (150 Ko) en modules (un fichier par phase) pour faciliter la maintenance.
