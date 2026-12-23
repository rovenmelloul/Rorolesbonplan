# 🎓 Guide de Révision & Soutenance
## Bloc RNCP37273BC02 — Développer des interfaces Frontend pour un site ou une application web / web mobile

Ce document rassemble toutes les réponses clés sur le CSS, JavaScript, l'accessibilité et la sécurité à connaître par cœur pour ton examen de mercredi.

---

## 🎨 Partie 1 : CSS, SASS & Rendu Responsive

### 1. Pourquoi SASS au lieu de CSS classique ?
* **Structure modulaire (Architecture 7-1) :** Diviser les styles par responsabilité (`_variables.scss`, `_mixins.scss`, `_base.scss`, `_nav.scss`, etc.) facilite la maintenance.
* **Fonctionnalités avancées :** Variables, mixins (ex. pour le responsive ou les effets glassmorphism) et fonctions pour automatiser les tâches répétitives.
* **Éco-conception :** Le code est compilé et minifié en production, ce qui réduit drastiquement le poids du fichier final (seulement **18 Ko** pour VillaNova).

### 2. Qu'est-ce que l'approche "Mobile-First" ?
* **Concept :** On écrit d'abord le CSS pour les petits écrans (styles de base), puis on ajoute des règles pour les tablettes et ordinateurs via des `@media (min-width: ...)` progressifs.
* **Avantages :** 
  * C'est plus performant pour les mobiles (qui n'ont pas à écraser des styles desktop complexes).
  * Le mobile impose une structure simple (mono-colonne). Il est plus facile d'ajouter de la complexité sur desktop que de tenter d'en enlever sur mobile.

### 3. Pourquoi utiliser la méthodologie BEM ?
* BEM signifie **Block - Element - Modifier** (ex: `.event-card`, `.event-card__title`, `.event-card__category--musique`).
* **Objectifs :** Éviter les collisions de styles, rendre le code explicite pour d'autres développeurs, et maintenir une spécificité basse des sélecteurs (les navigateurs affichent la page plus vite).

---

## ⚡ Partie 2 : JavaScript & Intégration d'API

### 1. Pourquoi du Vanilla JavaScript (JS pur) ?
* **Éco-conception et performance :** Évite de charger des frameworks lourds (React, Vue, Angular) ou des librairies obsolètes (jQuery). VillaNova se charge instantanément (~0.5s) car il n'exécute que du JS natif léger.

### 2. Comment fonctionne l'asynchronisme dans VillaNova ?
* Utilisation des mots-clés **`async`** et **`await`** combinés à **`fetch`**.
* **Sécurisation :** Les appels sont encapsulés dans un bloc `try/catch` pour gérer les pannes réseau. Un `AbortController` annule la requête si elle dépasse 10 secondes (timeout).

### 3. Quel est l'intérêt du "Debounce" ?
* Le debounce retarde l'exécution de la recherche de 300ms après la dernière frappe de touche.
* **Avantage :** Évite de lancer 10 requêtes API inutiles si l'utilisateur tape rapidement un mot de 10 lettres. Réduit la charge serveur et préserve le CPU des mobiles.

### 4. Quelle est la stratégie de fallback (Plan B) ?
* En cas de panne de l'API (erreur réseau, clé expirée, panne serveur), un bloc `catch` intercepte l'erreur et charge automatiquement un tableau d'événements locaux de démonstration (`getFallbackEvents()`) avec des images de secours. La page ne s'affiche jamais vide.

---

## 🔒 Partie 3 : Sécurité Frontend

### 1. Comment vous protégez-vous des failles XSS ?
* **La règle absolue :** **Bannir `innerHTML`** lors de l'injection de données externes (ex. descriptions de l'API).
* **La solution :** Utilisation systématique de `document.createElement()` et de la propriété **`.textContent`**. Cette dernière traite toutes les chaînes de caractères comme du texte brut, désactivant ainsi toute tentative d'injection de scripts malveillants.

### 2. Comment nettoyez-vous le HTML contenu dans les descriptions de l'API ?
* Nous utilisons l'utilitaire natif **`DOMParser`** pour transformer la chaîne en arbre DOM en mémoire, puis nous en extrayons le texte pur via `doc.body.textContent` avant de l'insérer de manière sécurisée dans des balises `<p>` via `.textContent`.

---

## ♿ Partie 4 : Accessibilité (A11y - WCAG)

### 1. Comment s'assurer que le site est accessible ?
* **Contrasts :** Les palettes de couleurs respectent les ratios WCAG AA (minimum 4.5:1).
* **Navigation Clavier :** Entièrement fonctionnelle via `Tab` et `Entrée`/`Espace`. 
* **Focus Visible :** Stylisé proprement avec la pseudo-classe `:focus-visible`.
* **Lien d'évitement (Skip-link) :** Permet aux utilisateurs de sauter le menu principal pour aller directement au contenu.
* **Attributs ARIA :** 
  * `aria-live="polite"` pour annoncer dynamiquement le chargement et le nombre de résultats.
  * `aria-expanded` pour indiquer l'état du menu hamburger (ouvert/fermé).

---

## 🌍 Partie 5 : Éco-conception & Performance

### 1. Quels sont les chiffres clés de VillaNova ?
* **Poids de la page :** ~700 Ko (Objectif < 1 Mo validé).
* **Nombre de requêtes initiales :** ~11 requêtes (Objectif < 40 validé).
* **Temps de chargement (Lighthouse) :** ~0.5 seconde.
* **Optimisation des images :** Attributs `loading="lazy"` et `decoding="async"`.

---

## 💡 Conseils pour la Soutenance Orale
1. **Reste calme et sûr de toi :** Le projet coche toutes les cases d'un développement moderne et professionnel.
2. **Démontre en direct :** Montre au jury ton terminal avec le SASS compiler, ouvre l'inspecteur d'éléments pour prouver la propreté du DOM, et navigue au clavier (sans souris) pour prouver l'accessibilité. C'est ce qui fait la différence entre un développeur amateur et un professionnel.
