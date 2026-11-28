# Académie Finance — Version 1.1.0 (prototype Android)

## Phase 2 — Approfondissement professionnel
- Bâle III : calcul pédagogique CET1, Tier 1, fonds propres totaux et levier à partir des montants saisis.
- Liquidité : estimateurs LCR et NSFR simplifiés, sans pondérations réglementaires intégrées.
- ALM : approximation de sensibilité NII par gap de repricing et EVE par durations et choc parallèle.
- IFRS 9 : estimateur ECL mono-scénario PD × LGD × EAD × facteur d’actualisation, avec sélection du stade/horizon.
- Valorisation : calcul CAPM et WACC à partir du taux sans risque, bêta, prime de risque, coût de dette, impôt et poids de financement.
- Portefeuille : rendement et volatilité annualisés d’un portefeuille à deux actifs avec corrélation.
- Cas professionnel : note de diagnostic intégrée d’une banque, enregistrée localement.
- Tous les outils précisent leurs limites et ne remplacent pas les calculs réglementaires, comptables ou les données réelles.

## Modules experts v1.0
- Référentiel pédagogique Bâle III, IFRS 9, ALM, gestion des risques de taux et de liquidité.
- Calculateur obligataire : prix théorique, duration de Macaulay, duration modifiée et convexité à partir des flux fixes.
- Modèle DCF simplifié à deux phases avec contrôle WACC > croissance perpétuelle, valeur d’entreprise, valeur des capitaux propres et valeur indicative par action.
- Calculateur de ratio de Sharpe à partir de rendements annualisés et de volatilité annualisée.
- Navigation dédiée « Expert » depuis le menu.

## Fiabilisation des examens v0.9
- Mélange des questions et des propositions à chaque tentative, en conservant la correspondance de la bonne réponse.
- Correction sur l’ordre réellement affiché; réponses vides comptées fausses; score et réponses données affichés.
- Historique local des 20 dernières tentatives pour l’examen de synthèse et l’examen final.


Parcours expert combinant finance bancaire et marchés boursiers. Application pédagogique francophone, utilisable hors connexion pour les contenus locaux.

## Corrections techniques v0.8
- Ajout de la fonction de réinitialisation de toutes les données locales `af_` avec confirmation et arrêt du chronomètre en cours.
- Chronomètre de l’examen final basé sur une échéance absolue : le temps restant est recalculé après une mise en arrière-plan, au lieu de compter simplement les intervalles JavaScript.
- Ajout d’un pont Android `PrintManager` pour lancer l’impression native de l’attestation au format A4 depuis l’application ; le navigateur conserve un repli `window.print()`.
- Alignement de `versionCode` sur 7 et `versionName` sur 0.8.0.

## Nouveautés v0.7
- Parcours professionnel : trois études de cas approfondies (banque, société cotée, portefeuille multi-risques) avec grilles d’autoévaluation et sauvegarde locale des analyses.
- Examen final de 8 questions chronométré sur 15 minutes, corrections expliquées et historique des résultats.
- Attestation pédagogique imprimable/enregistrable en PDF après obtention d’au moins 80 % et enregistrement des trois études de cas. L’attestation n’est ni un diplôme ni une certification réglementaire.

## Nouveautés v0.6
- Académie professionnelle : examen de synthèse de 10 questions avec correction expliquée, score et sauvegarde locale.
- Trois études de cas fictives : diagnostic bancaire, obligation souveraine et société cotée.
- Grille de correction pour développer une méthode d’analyse et une argumentation structurée.

## Nouveautés v0.5
- Centre d’analyse bancaire : ROA, ROE, marge nette d’intérêt (proxy), créances non performantes, coût du risque (proxy), liquidité (proxy) et ratio de fonds propres (proxy).
- Centre d’analyse d’entreprise : PER, P/BV, rendement du dividende, marge nette et flux de trésorerie disponible simplifié.
- Guide méthodologique pour analyser les états financiers, comparer plusieurs exercices et interpréter les ratios avec prudence.
- Navigation dédiée depuis l’accueil et le menu.

## Fonctionnalités conservées
- 18 leçons avec quiz et progression locale.
- Simulateurs d’intérêts composés, obligations, rendement réel, crédit, actions et change.
- Portefeuille virtuel, journal exportable CSV, dimensionnement de risque et rééquilibrage.

## Contrôles réalisés v0.8
- Vérification syntaxique du JavaScript embarqué avec Node.js.
- Vérification de l’intégrité de l’archive ZIP.
- La compilation Gradle et le test d’impression sur appareil restent à effectuer dans Android Studio / sur un appareil Android : ils ne sont pas certifiés par les contrôles de source.

## Compilation Android
Ouvrir ce dossier dans Android Studio, synchroniser Gradle, puis utiliser Build > Build APK(s). Le projet utilise un WebView et des ressources locales. La version source n’est pas un APK compilé.

## Limites et sécurité
Toutes les opérations sont fictives. Aucune connexion à un courtier, aucune donnée de marché en direct et aucun ordre réel. Les ratios bancaires « proxy » ne remplacent pas les définitions réglementaires ou comptables officielles. Les multiples boursiers ne constituent pas une recommandation d’achat ou de vente. Vérifier les états audités, les notes annexes, les textes du superviseur et les données de marché à jour. Tester l’APK sur un appareil avant diffusion.

## Fiabilisation des examens v0.9
- Questions et propositions mélangées à chaque tentative, avec conservation du lien entre chaque proposition et la bonne réponse.
- Correction calculée sur le questionnaire réellement présenté, y compris lorsque des réponses restent vides (elles comptent comme fausses).
- Historique local des examens de synthèse limité aux 20 dernières tentatives.
- Examen final chronométré : mélange des questions et des propositions, correction basée sur l'ordre effectivement affiché, et historique conservé.
- Les résultats affichent le nombre de réponses données et le dénominateur réel.

## Contrôles v0.9
- Contrôle syntaxique JavaScript et tests automatisés de mélange/correction à effectuer après extraction du script.
- Compilation Android et essais manuels sur appareil non réalisés dans cet environnement.

## Contrôles version 1.0
- Les calculateurs sont des modèles pédagogiques, non des outils de décision ou des moteurs de valorisation certifiés.
- Vérification de syntaxe JavaScript et intégrité ZIP effectuées avant livraison.
- Compilation Gradle, compatibilité Android réelle, impression et essais utilisateurs restent à effectuer dans Android Studio et sur appareils physiques.

## Correctifs d'audit — version 1.0.1
- Correction du DCF : le champ « Flux de trésorerie disponible année 1 » est désormais actualisé comme le flux de l'année 1, sans croissance appliquée avant cette première année. La croissance est ensuite appliquée aux années suivantes et à la valeur terminale.
- Validation renforcée des paramètres DCF (valeurs finies, durée entière de 1 à 20 ans, croissance supérieure à -100 %, WACC supérieur à la croissance terminale).
- Échappement HTML du nom et du type des positions dans le portefeuille virtuel, avec validation des entrées numériques.
- Ajout de la permission Android INTERNET et ouverture des liens HTTP/HTTPS dans le navigateur externe.
- Version Android : versionCode 10, versionName 1.0.1.

## Vérifications correctifs 1.0.1
- Syntaxe JavaScript embarquée contrôlée avec Node.js.
- Tests indépendants de la formule DCF et de l'échappement HTML.
- Intégrité de l'archive ZIP contrôlée.
- La compilation Gradle, l'APK, les liens sur appareil et l'impression PDF restent à vérifier dans Android Studio et sur un appareil Android réel.

## Version 1.1.0 — Phase 2
- Version Android : versionCode 11, versionName 1.1.0.
- Ajout des calculateurs pédagogiques Bâle III / liquidité, ALM, IFRS 9 ECL, CAPM/WACC et portefeuille multi-actifs.
- Ajout d’un cas pratique intégré de diagnostic bancaire et sauvegarde locale.
- Les modules ne sont pas des moteurs de conformité ou de reporting prudentiel. Les hypothèses et limites sont affichées dans l’interface.

## Contrôles phase 2
- À exécuter : syntaxe JavaScript, tests de calcul indépendants, intégrité ZIP.
- Compilation Gradle, APK et essais sur appareil restent à effectuer dans Android Studio.


## Version 1.2.0 — Phase 3 : formation professionnelle appliquée
- Version Android : versionCode 12, versionName 1.2.0.
- Ajout de cinq ateliers : diagnostic bancaire sur trois exercices, risque de crédit, ALM, valorisation DCF et portefeuille multi-actifs.
- Ajout de jeux de données fictifs, de calculs indicatifs, de zones de notes enregistrables localement et d’une grille d’auto-évaluation.
- Les notes de phase 3 sont stockées localement avec le préfixe `af_p3_`. Elles peuvent être rassemblées dans une zone de texte à copier.
- Les calculs de crédit, ALM, DCF et portefeuille sont des simplifications pédagogiques ; ils ne constituent ni un avis de crédit, ni une ECL IFRS 9, ni un modèle ALM complet, ni une recommandation d’investissement.

## Contrôles phase 3
- Vérifier la syntaxe JavaScript, l’unicité des identifiants HTML, les fonctions appelées par les boutons et l’intégrité de l’archive ZIP.
- Les jeux de données et corrigés sont fictifs et doivent être remplacés par des données validées dans tout contexte professionnel réel.
- Compilation Gradle, génération APK, impression et essais sur appareil Android réel non réalisés ici ; ils restent à effectuer dans Android Studio.


## Version 1.3.0 — Phase 4 : simulation d’un environnement professionnel
- Version Android : versionCode 13, versionName 1.3.0.
- Ajout d’un espace « Simulation » accessible depuis la navigation.
- Quatre missions : comité de direction bancaire (liquidité/qualité du crédit), comité de crédit (capacité de remboursement et concentration), cellule ALM/trésorerie (gap de repricing et stress), comité d’investissement (liquidité, duration et adéquation au profil).
- Chaque mission présente un dossier fictif, un choix de décision, une justification écrite, des repères de correction et une sauvegarde locale.
- Synthèse des choix, rapport de notes à copier et réinitialisation des données propres à la Phase 4. Le score porte uniquement sur le choix proposé ; la rédaction nécessite une autoévaluation humaine.
- Les cas sont des simulations pédagogiques, non des procédures de banque, décisions de crédit, recommandations d’investissement ou certifications.

## Contrôles Phase 4
- Les contrôles de syntaxe JavaScript, d’identifiants HTML, des fonctions appelées et d’intégrité ZIP doivent être effectués sur cette version avant livraison.
- Compilation Gradle, APK installable et essais sur appareil Android réel non réalisés dans cet environnement.
