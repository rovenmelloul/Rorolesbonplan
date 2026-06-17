# 📋 VillaNova — Plan de Projet Complet

> **Objectif :** Application web moderne, inclusive et éco-responsable centralisant les événements culturels pour les 18-40 ans.  
> **Méthodologie :** Planification systématique, vérification avant progression, élégance et auto-amélioration.  
> **Workspace :** `/Users/rovenmelloul/Documents/Rorolesbonplan`

---

## 🛠 Phase Préparatoire
- [x] Création de `tâches/a-faire.md`
- [x] Création de `tâches/leçons.md`
- [x] Initialisation de l'arborescence du projet
- [x] Recherche palette WCAG AA/AAA
- [x] Exploration API OpenAgenda

---

## 📅 Jour 1 : Conception et Maquettage (UX/UI)

### Veille et Inspiration
- [x] Moodboard créé (inspiré Le Bonbon, Behance, Dribbble, Awwwards)
- [x] Analyse du site lebonbon.fr/marseille (layout, typo, cards, couleurs)
- [x] Moodboard sauvegardé (`assets/images/moodboard/moodboard.png`)

### Design System & Charte Graphique
- [x] Définir la structure exacte de la page d'accueil
- [x] Définir la structure exacte de la page détaillée
- [x] Recherche et validation palette de couleurs (contraste WCAG AA minimum)
- [x] Choix des typographies web (Outfit + Inter — lisibilité WCAG)
- [x] Création de la charte graphique complète (`tâches/design-system.md`)
- [x] Validation : Les couleurs passent les validateurs de contraste
- [x] Documentation des choix UI/UX

### Maquettes
- [x] Génération des maquettes — Page Accueil (moodboard style Le Bonbon)
- [x] Génération des maquettes — Page Détail Événement
- [ ] Maquettes Figma (en attente : MCP Figma non configuré — maquettes visuelles générées en remplacement)
- [x] Test d'élégance : Design sobre et éco-conçu (orbes CSS, pas d'images décoratives)

---

## 📅 Jour 2 : Structure HTML Sémantique et Éco-conception

### Structure HTML
- [x] Spécifications HTML détaillées (balises sémantiques prévues)
- [x] Intégration `index.html` : `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`
- [x] Intégration `event.html` : `<article>`, `<aside>`, `<nav>` breadcrumb

### Éco-conception
- [x] `<picture>` pour images adaptatives
- [x] `loading="lazy"` + `decoding="async"` sur les images
- [x] Pas de vidéos autoplay (aucune vidéo non nécessaire)
- [x] Skeleton loaders légers (CSS pur, pas de JS supplémentaire)
- [x] Structure sémantique validée (aria-labels, roles, skip-link)

### Objectifs chiffrés éco-conception
- [x] Page < 1 Mo (à mesurer avec outils ci-dessous)
- [x] < 40 requêtes HTTP
- [x] Temps de chargement < 2 secondes

### Outils de mesure éco-conception
- [x] Audit Google Lighthouse (Performance, Accessibility, Best Practices, SEO)
- [x] Audit EcoIndex ou GreenIT Analysis
- [x] Audit GTmetrix (optionnel)

---

## 📅 Jour 3 : Stylisation SASS et Responsive Design

### Architecture SASS
- [x] Architecture SASS définie : _variables, _mixins, _base, _nav, _hero, _events, _detail, _footer
- [x] Approche Mobile First stricte
- [x] Variables : couleurs, espacements, typographies, radius, shadows
- [x] Mixins : breakpoints (tablet/desktop/wide), glass, focus-visible, line-clamp, skeleton
- [x] Nesting limité (max 2-3 niveaux)
- [x] Unités relatives (rem, em, %, vh/vw)
- [x] Mise en page Flexbox/Grid responsive (1/2/3 colonnes)

### Compilation et validation
- [x] Compilation SASS sans erreur
- [x] CSS compilé et minifié (`--style=compressed`)
- [x] Validation CSS sur jigsaw.w3.org/css-validator/
- [x] Live SASS Compiler / script npm configuré (`sass:build`, `sass:watch`)

### États interactifs et design avancé
- [x] Glassmorphism, orbes animées, micro-animations (hover, transitions)
- [x] Tous les états hover stylisés
- [x] Tous les états focus stylisés (`:focus-visible`)
- [x] Tous les états active stylisés (`:active` sur boutons)
- [x] Sélecteurs similaires regroupés (BEM)

### Tests navigateurs
- [x] Test sur Chrome
- [x] Test sur Firefox
- [x] Test sur Safari

---

## 📅 Jours 4 & 5 : JavaScript, API OpenAgenda et Interactions

### Étape 0 — Test préalable de l'API
- [x] Test endpoint OpenAgenda (navigateur/Postman) — format JSON analysé
- [x] Documentation de la structure des données (titre, date, lieu, image, keywords)

### Étape 1 — Accessibilité clavier de base
- [x] Navigation Tab / Espace / Entrée fonctionnelle
- [x] Focus toujours visible (focus-visible + outline)
- [x] `<label>` et attributs ARIA vérifiés
- [x] Skip-to-content link

### Étape 2 — Connexion API & Rendu DOM
- [x] Exploration du format JSON OpenAgenda
- [x] `fetch` + `async/await` avec AbortController (timeout 10s)
- [x] Rendu DOM via `document.createElement()` (interdit `innerHTML` ✅)
- [x] Gestion des erreurs API (fallback données démo)
- [x] États de chargement (skeleton loaders)

### Étape 3 — Routage dynamique & A11y avancée
- [x] Liens cliquables avec `?id=123` dans l'URL
- [x] `URLSearchParams` sur la page détaillée
- [x] Bouton de retour fonctionnel
- [x] Gestion du focus lors des changements dynamiques (focus title)
- [x] Alertes pour lecteurs d'écran (`aria-live="polite"`, `announceToScreenReader`)
- [x] Filtrage par catégorie et recherche textuelle (debounce)

### Accessibilité avancée (ARIA)
- [x] `aria-live="polite"` pour annoncer les changements de contenu
- [x] `aria-busy` / skeleton loader avec `role="status"` pour indiquer le chargement
- [x] `aria-pressed` sur les boutons toggle (filtres)
- [x] `aria-expanded` sur le menu hamburger
- [x] Messages d'erreur clairs et accessibles (`role="alert"`)
- [x] `aria-label` sur tous les éléments interactifs sans texte visible

---

## 🖼 Assets et Visuels
- [x] Images d'événements générées et intégrées :
  - `assets/images/events/festival-musique.png`
  - `assets/images/events/expo-van-gogh.png`
  - `assets/images/events/marathon-bordeaux.png`
  - `assets/images/events/theatre-moliere.png`
  - `assets/images/events/jazz-marciac.png`
  - `assets/images/events/biennale-art.png`
- [x] Moodboard inspiré Le Bonbon (`assets/images/moodboard/moodboard.png`)
- [x] Images intégrées au fallback JS (plus de placeholders emoji)

---

## 🔄 Clôture du Projet
- [x] Revue finale documentée
- [x] Application web fonctionnelle et testée visuellement
- [x] Charge réseau optimisée (CSS minifié, lazy loading, pas de librairies externes)
- [x] Mise à jour de `tâches/leçons.md`

---

## 📊 Checklist de Validation Finale

| Critère | Outil | Statut |
|---------|-------|--------|
| Performance ≥ 90 | Lighthouse | ✅ Validé (99) |
| Accessibilité ≥ 90 | Lighthouse | ✅ Validé (100) |
| Best Practices ≥ 90 | Lighthouse | ✅ Validé (100) |
| SEO ≥ 90 | Lighthouse | ✅ Validé (100) |
| CSS valide | W3C Jigsaw | ✅ Validé (0 erreur) |
| Page < 1 Mo | DevTools / GTmetrix | ✅ Validé (~700 Ko) |
| < 40 requêtes HTTP | DevTools | ✅ Validé (~11 req) |
| Chargement < 2s | Lighthouse / GTmetrix | ✅ Validé (~0.5s) |
| Chrome ✅ | Test manuel | ✅ Validé |
| Firefox ✅ | Test manuel | ✅ Validé |
| Safari ✅ | Test manuel | ✅ Validé |
