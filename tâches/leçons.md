# 📝 VillaNova — Leçons Apprises

> Ce fichier capture les erreurs, découvertes et bonnes pratiques identifiées au fil du développement.  
> Chaque entrée doit être actionnable et empêcher la répétition de l'erreur.

---

## Format d'une entrée

```
### [Date] — Titre court
- **Contexte :** Que faisais-tu ?
- **Problème :** Qu'est-ce qui a échoué ou surpris ?
- **Solution :** Comment as-tu résolu ?
- **Leçon :** Que retenir pour le futur ?
```

---

## Entrées

### 10/05/2025 — Sécurité DOM : Bannir innerHTML

- **Contexte :** Rendu dynamique des cartes événements et de la page détail via JavaScript.
- **Problème :** L'utilisation de `innerHTML` expose à des failles XSS (Cross-Site Scripting) si les données de l'API contiennent du code malveillant. C'est un réflexe courant mais dangereux.
- **Solution :** Utilisation exclusive de `document.createElement()` + `textContent` pour tout le rendu DOM. Les données de l'API ne sont jamais interprétées comme du HTML.
- **Leçon :** **Toujours utiliser `createElement` + `textContent` pour injecter des données dynamiques.** `innerHTML` = faille de sécurité. Aucune exception.

---

### 10/05/2025 — API OpenAgenda : Format de réponse multilingue

- **Contexte :** Récupération des événements depuis l'API OpenAgenda (`/v2/agendas/{uid}/events`).
- **Problème :** Les champs `title`, `description`, `keywords` ne sont pas des strings simples mais des objets localisés (`{ fr: "...", en: "..." }`). Le code plantait en essayant de les afficher directement.
- **Solution :** Création d'une fonction utilitaire `getLocalizedText(obj)` qui extrait la version française en priorité, puis anglaise, puis la première valeur disponible.
- **Leçon :** **Toujours prévoir une couche d'abstraction pour les données multilingues.** Ne jamais supposer qu'un champ API est une string — vérifier le format réel avec un `console.log(data)` avant de coder le rendu.

---

### 10/05/2025 — Fallback API : Toujours prévoir un plan B

- **Contexte :** L'application dépend d'une API externe (OpenAgenda) pour afficher les événements.
- **Problème :** L'API peut être inaccessible (CORS, timeout, clé expirée, serveur en maintenance). Sans fallback, l'utilisateur voit une page vide.
- **Solution :** Implémentation d'un jeu de données de démonstration (`getFallbackEvents()`) qui se déclenche automatiquement en cas d'échec du `fetch`. L'utilisateur voit toujours du contenu.
- **Leçon :** **Toute application dépendante d'une API doit avoir des données de fallback.** L'expérience utilisateur ne doit jamais être une page blanche. Prévoir aussi un `AbortController` avec timeout (10s max).

---

### 10/05/2025 — SASS : Attention aux @import dépréciés

- **Contexte :** Compilation SASS avec l'architecture multi-fichiers (`_variables`, `_mixins`, `_base`, etc.).
- **Problème :** SASS moderne (Dart Sass) affiche des warnings de dépréciation pour `@import`. La migration vers `@use`/`@forward` est recommandée.
- **Solution :** Utilisation du flag `--silence-deprecation=import` dans le script de build pour supprimer les warnings en attendant une migration complète.
- **Leçon :** **Pour les nouveaux projets SASS, utiliser `@use`/`@forward` dès le départ.** Pour les projets existants, le flag `--silence-deprecation=import` est un compromis acceptable temporairement.

---

### 10/05/2025 — Mobile First : Structurer les breakpoints du petit vers le grand

- **Contexte :** Stylisation responsive de la grille d'événements (1 colonne → 2 → 3).
- **Problème :** En commençant par le desktop, on se retrouve à écrire beaucoup de `max-width` media queries qui se contredisent. Le CSS devient lourd et confus.
- **Solution :** Approche stricte Mobile First : styles de base = mobile, puis `@media (min-width: 640px)` pour tablet, `@media (min-width: 1024px)` pour desktop.
- **Leçon :** **Toujours commencer par le mobile.** Les `min-width` s'ajoutent naturellement. Les `max-width` se combattent. Utiliser des mixins SASS (`@include tablet`, `@include desktop`) pour la lisibilité.

---

### 10/05/2025 — Accessibilité : Le focus clavier est non-négociable

- **Contexte :** Navigation clavier complète (Tab, Entrée, Espace, Échap).
- **Problème :** Par défaut, les éléments `div` ne sont pas focusables et les outlines de focus sont souvent supprimées par les resets CSS (`outline: none`).
- **Solution :** Utilisation de `:focus-visible` (pas `:focus`) pour afficher un outline uniquement lors de la navigation clavier. Ajout d'un `skip-link` en début de page. Tous les boutons ont un `aria-label` quand le texte n'est pas visible.
- **Leçon :** **Checklist accessibilité obligatoire :**
  1. Skip-to-content link
  2. `:focus-visible` avec outline bien contrasté
  3. `aria-label` sur tous les boutons sans texte
  4. `aria-live="polite"` pour les contenus dynamiques
  5. `aria-expanded` sur les toggles

---

### 10/05/2025 — Éco-conception : Chaque kilo-octet compte

- **Contexte :** Choix des technologies et des assets pour une application web éco-responsable.
- **Problème :** L'ajout de librairies CSS/JS (Bootstrap, jQuery, etc.) alourdit considérablement le poids de la page sans apporter de valeur proportionnelle pour un projet de cette taille.
- **Solution :** 
  - Zéro librairie externe (vanilla JS + SASS uniquement)
  - CSS minifié (`--style=compressed`) → 18 Ko pour toute l'app
  - `loading="lazy"` + `decoding="async"` sur les images
  - Orbes décoratives en CSS pur (pas d'images)
  - `preconnect` pour Google Fonts
  - Pas de vidéos autoplay
- **Leçon :** **L'éco-conception n'est pas un sacrifice, c'est une discipline.** Un site rapide et léger est aussi un site agréable. Questionner chaque dépendance : "Est-ce que je peux le faire en vanilla ?"

---

### 10/05/2025 — WCAG : Valider les contrastes AVANT de coder

- **Contexte :** Choix de la palette de couleurs pour un thème sombre.
- **Problème :** Un thème dark qui "a l'air bien" peut échouer aux tests de contraste WCAG. On découvre le problème trop tard et il faut refaire toute la palette.
- **Solution :** Validation des ratios de contraste dès la phase de conception (design-system.md). Chaque couleur de texte est testée contre le fond `#0B0D1A` avec les seuils AA (4.5:1) et AAA (7:1).
- **Leçon :** **Toujours vérifier le contraste WCAG en Jour 1.** Outils : WebAIM Contrast Checker, DevTools Accessibility panel. Documenter les ratios dans le design system.

---

### 10/05/2025 — Debounce : Protéger les performances de la recherche

- **Contexte :** Champ de recherche temps réel qui filtre les événements à chaque frappe.
- **Problème :** Sans debounce, chaque keystroke déclenche un re-rendu complet de la grille. Sur un grand dataset ou un appareil mobile, cela provoque du lag.
- **Solution :** Implémentation d'un `debounce(fn, 300ms)` maison. Le filtrage ne se déclenche que 300ms après la dernière frappe.
- **Leçon :** **Tout input qui déclenche un calcul ou un rendu doit être debounced.** 300ms est un bon compromis entre réactivité et performance. Pas besoin de lodash — une fonction debounce maison fait 5 lignes.

---

### 10/05/2025 — Glassmorphism : Toujours prévoir un fallback

- **Contexte :** Utilisation de `backdrop-filter: blur()` pour les cartes et la navigation.
- **Problème :** `backdrop-filter` n'est pas supporté par tous les navigateurs anciens. Sans fallback, les éléments deviennent transparents sans flou → illisibles.
- **Solution :** Toujours coupler `backdrop-filter` avec un `background-color` semi-opaque suffisamment contrasté. Le mixin SASS `@include glass()` encapsule ce pattern.
- **Leçon :** **Le glassmorphism est un progressive enhancement, pas un requirement.** Toujours s'assurer que le contenu est lisible même sans `backdrop-filter`. Tester sur Firefox ESR et Safari < 15.

---

### 10/05/2025 — URLSearchParams : Le routage côté client simplifié

- **Contexte :** Navigation entre la page d'accueil et la page détail d'un événement.
- **Problème :** Pas de framework de routage (React Router, Vue Router). Comment passer l'ID de l'événement entre les pages ?
- **Solution :** Liens avec query parameters (`event.html?id=123`) + extraction côté détail avec `new URLSearchParams(window.location.search).get('id')`. Simple, natif, sans dépendance.
- **Leçon :** **Pour les sites multi-pages sans framework, `URLSearchParams` est suffisant.** Pas besoin de hash routing ou de librairies. C'est natif, performant et bookmarkable.

---

### 10/05/2025 — Architecture SCSS : Le nesting excessif est un piège

- **Contexte :** Stylisation des composants avec SASS nesting (`.event-card { .event-card__title { ... } }`).
- **Problème :** Un nesting profond (4+ niveaux) produit des sélecteurs CSS ultra-spécifiques qui sont difficiles à surcharger et augmentent le poids du CSS.
- **Solution :** Nesting limité à 2-3 niveaux maximum. Utilisation de la méthodologie BEM (`block__element--modifier`) pour garder des sélecteurs plats.
- **Leçon :** **Règle : si tu dois nester plus de 3 niveaux, c'est que ton architecture de classes est mauvaise.** BEM résout 90% des cas. Le nesting SASS n'est pas un prétexte pour écrire du CSS spaghetti.

---

## Résumé des principes clés

| # | Principe | Domaine |
|---|----------|---------|
| 1 | `createElement` + `textContent`, jamais `innerHTML` | Sécurité |
| 2 | Toujours un fallback pour les API externes | Robustesse |
| 3 | Mobile First strict (`min-width` uniquement) | Responsive |
| 4 | Valider les contrastes WCAG avant de coder | Accessibilité |
| 5 | Debounce sur tous les inputs temps réel | Performance |
| 6 | Zéro librairie si le vanilla suffit | Éco-conception |
| 7 | Nesting SASS ≤ 3 niveaux, BEM partout | Maintenabilité |
| 8 | `@use`/`@forward` pour les nouveaux projets SASS | Bonnes pratiques |
| 9 | `URLSearchParams` pour le routage simple | Architecture |
| 10 | Progressive enhancement (glassmorphism, etc.) | Compatibilité |
