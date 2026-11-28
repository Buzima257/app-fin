# Académie Finance — v1.4.0

Application Android de formation en finance bancaire et boursière (WebView + HTML/CSS/JS embarqués, 100 % hors connexion).
Nouveautés v1.4.0 : onglet **Circuits** (32 circuits d'investissement, recettes de mélange, 6 outils de calcul, test anti-arnaque, quiz), 12 nouvelles leçons (30 au total), sauvegarde/restauration des données, corrections de bugs (voir `CHANGELOG.md`).

> Outil de formation : aucune transaction réelle, aucun conseil personnalisé, aucun rendement garanti.

## Obtenir l'APK avec GitHub (sans Android Studio)

1. Crée un dépôt GitHub (privé de préférence).
2. Envoie-y **le contenu** de ce ZIP (pas le dossier parent) : `app/`, `.github/`, `build.gradle`, `settings.gradle`, `gradle.properties`, etc. doivent être **à la racine** du dépôt. Le dossier `.github/workflows/app.yml` est indispensable.
3. Ouvre l'onglet **Actions** : la compilation démarre automatiquement (8 à 12 minutes la première fois). Au besoin : *Construire l'APK Android → Run workflow*.
4. Quand la coche verte apparaît, deux façons de récupérer l'APK :
   - **Releases** (colonne de droite du dépôt) → *Dernière version* → télécharge `AcademieFinance-v1.4.0.apk` (le plus simple depuis un téléphone) ;
   - ou ouvre l'exécution dans **Actions** → section *Artifacts* → `AcademieFinance-APK`.
5. Sur le téléphone : ouvre l'APK et autorise l'installation depuis cette source. La mise à jour par-dessus une installation précédente conserve les données (même signature).

Si la compilation échoue : ouvre l'étape rouge dans Actions et copie les dernières lignes d'erreur.

## Signature (optionnel)

Par défaut l'APK est signé avec la clé de développement `app/academie-dev.jks` (mot de passe dans `app/build.gradle`). Elle est publique si le dépôt est public : suffisant pour un usage personnel, **pas** pour publier sur le Play Store. Pour utiliser ta clé : crée un keystore, puis ajoute dans *Settings → Secrets and variables → Actions* : `KEYSTORE_BASE64` (fichier encodé en base64), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. Attention : changer de clé oblige à désinstaller l'ancienne version (exporte d'abord ta sauvegarde : *Sources → Sauvegarde de mes données*).

## Structure

```
.github/workflows/app.yml     Compilation APK sur GitHub Actions (Java 17, Gradle 8.9, AGP 8.6.1)
app/src/main/java/...         MainActivity : WebView, impression, partage, bouton Retour
app/src/main/assets/          index.html (cours, calculateurs, examens, simulations)
                              circuits-data.js (leçons 19-30, catalogue, recettes, quiz, glossaire)
                              circuits.js + circuits.css (onglet Circuits, sauvegarde)
```

## Limites connues

- Le build n'a pas été exécuté dans l'environnement de rédaction : la première compilation et l'essai sur téléphone réel restent à faire (cahier des charges, section 11).
- Les taux et rendements fournis dans les outils sont des **hypothèses d'exemple** à remplacer par les taux réels relevés auprès de ta banque / du Trésor.
- Les contenus et modèles n'ont pas fait l'objet d'une validation professionnelle indépendante.
