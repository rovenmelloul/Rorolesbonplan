# 🌟 VillaNova — Plateforme Culturelle Éco-conçue

**VillaNova** est une application web moderne de référencement d'événements culturels. Inspirée par l'esthétique éditoriale du magazine "Le Bonbon", elle a été développée avec une rigueur professionnelle autour de trois piliers fondamentaux : **l'éco-conception**, **l'accessibilité (WCAG)**, et **la performance Vanilla JS**.

---

## 🎯 Objectifs et Réalisations

### 🍃 Éco-conception & Performance
L'empreinte carbone et les performances web ont été placées au cœur du projet avec des contraintes techniques très strictes :
- **Poids total de la page < 1 Mo** : Validation réussie (~700 Ko) grâce à la conversion WebP/JPG (redimensionnement à 600px max) et la minification SASS.
- **Requêtes HTTP limitées (< 40)** : Validation réussie (~11 requêtes initiales). Regroupement des styles, absence totale de librairies externes.
- **Images optimisées** : Attributs `loading="lazy"` et `decoding="async"` utilisés systématiquement.
- **CSS Pur** : Les orbes d'arrière-plan et les squelettes de chargement (loaders) sont réalisés en pur CSS sans alourdir le DOM ou charger des images décoratives superflues.

### ♿ Accessibilité (A11y)
L'application est conçue pour être inclusive et conforme aux normes WCAG AA/AAA :
- Navigation 100% fonctionnelle au clavier (Tab, Entrée, Espace).
- Focus explicite via le mixin `:focus-visible`.
- Ajout d'un lien d'évitement (`skip-link`) pour accéder directement au contenu principal.
- Implémentation robuste d'**ARIA** : `aria-live="polite"` pour la recherche dynamique, `role="status"`, `aria-label` et `aria-pressed`.

### ⚡ Architecture Technique (Vanilla & SASS)
- **Zéro dépendance Frontend** : L'ensemble de l'UI et de la logique métier est codé en Vanilla JavaScript (ES6+) et Vanilla HTML5/CSS3.
- **SASS Modulaire** : Architecture "7-1" simplifiée (`_variables`, `_base`, `_mixins`, composants...).
- **Mobile-First** : Grilles fluides (Flexbox/CSS Grid) s'adaptant du smartphone à l'écran 4K.
- **Sécurité** : Bannissement de la propriété `innerHTML` au profit de `document.createElement()` pour éviter toute faille XSS lors de l'injection des données de l'API.

### 📡 Intégration API Publique
L'application consomme en temps réel l'API Open Data de la région Île-de-France (issue d'OpenAgenda).
- **Filtrage par catégorie côté serveur** : Les onglets (Musique, Théâtre, Expos, Festivals, Sport) envoient des requêtes `search(keywords_fr, ...)` directement à l'API pour récupérer les événements pertinents depuis l'ensemble du dataset.
- **Filtrage temporel** : Seuls les événements à venir (`firstdate_begin >= date du jour`) sont récupérés, garantissant un contenu toujours actuel.
- Recherche textuelle avec *debounce* (300ms) pour limiter les appels réseau.
- Gestion élégante des erreurs (`try/catch`) et des `AbortController` (timeout 10s).
- **Sanitisation HTML** : Les descriptions de l'API (contenant du HTML brut) sont nettoyées via `DOMParser` pour extraction sécurisée du texte, sans recourir à `innerHTML`.
- Mise en place de données de repli (*fallback*) en cas d'indisponibilité de l'API pour garantir que le site ne "casse" jamais.

---

## 🛠 Prérequis et Installation

Puisque l'application est "Vanilla", l'installation est minimale. Vous avez seulement besoin de Node.js pour compiler le SASS lors du développement.

1. **Cloner ou télécharger** le projet.
2. **Ouvrir le terminal** à la racine du projet.
3. **Installer les dépendances** de développement (Sass) :
   ```bash
   npm install
   ```

---

## 💻 Commandes Disponibles

- **Compiler le SASS en CSS minifié (Production) :**
  ```bash
  npm run sass:build
  ```
- **Lancer le compilateur SASS en mode écoute (Développement) :**
  ```bash
  npm run sass:watch
  ```

Pour visualiser le site, vous pouvez utiliser l'extension VS Code **Live Server** ou lancer un serveur local Python :
```bash
python3 -m http.server 8000
```
Puis ouvrez `http://localhost:8000` dans votre navigateur.

---

## 📁 Architecture du Projet

```text
Rorolesbonplan/
├── index.html            # Page d'accueil (Grille d'événements)
├── event.html            # Page de détail d'un événement
├── package.json          # Configuration des scripts NPM
├── README.md             # Documentation (ce fichier)
├── assets/
│   ├── css/
│   │   └── main.css      # CSS compilé et minifié
│   ├── images/           # Assets optimisés (JPG < 100Ko)
│   └── scss/             # Architecture SASS (Variables, Mixins, Composants)
├── js/
│   ├── app.js            # Logique page d'accueil (API, filtres serveur, recherche, rendu)
│   └── event.js          # Logique page détail, routage (?id=...) et sanitisation HTML
└── tâches/               # Documentation pédagogique
    ├── a-faire.md        # Plan de projet et checklist de validation
    ├── leçons.md         # Journal des bonnes pratiques apprises
    └── design-system.md  # Charte graphique (Style "Le Bonbon")
```

---

## 🏆 Évaluation & Outils de Validation

Ce projet a été scrupuleusement testé avec les outils suivants :
- **Google Lighthouse** : Scores de ~100% en Performance, Accessibilité, Best Practices et SEO.
- **W3C CSS Validator** : Code SASS compilé valide sans erreurs.
- **Inspecteur Réseau** : Validation du poids inférieur à 1 Mo et du respect de la limite de requêtes.
- **Test multi-navigateurs** : Validé sur Chrome, Firefox et Safari.

---

*Développé avec rigueur, passion et un fort engagement pour un web plus rapide, inclusif et respectueux de l'environnement.*
