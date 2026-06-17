# 🎨 VillaNova — Charte Graphique & Design System

---

## 1. Palette de Couleurs

### Couleurs principales
| Rôle | Nom | Hex | Usage | Contraste sur #0B0D1A |
|------|-----|-----|-------|----------------------|
| **Background principal** | Midnight | `#0B0D1A` | Corps de page, fond global | — |
| **Background surface** | Deep Navy | `#12152B` | Cartes, panneaux, modales | — |
| **Background élevé** | Slate | `#1A1D35` | Hover cartes, inputs focus | — |
| **Texte principal** | Snow | `#F0F0F0` | Titres, texte corps | **15.4:1** ✅ AAA |
| **Texte secondaire** | Mist | `#A0A3B5` | Dates, lieux, descriptions | **7.2:1** ✅ AAA |
| **Texte tertiaire** | Fog | `#6B6F84` | Placeholders, métadonnées | **4.1:1** ✅ AA (large) |

### Couleurs d'accent
| Rôle | Nom | Hex | Usage | Contraste sur #0B0D1A |
|------|-----|-----|-------|----------------------|
| **Accent primaire** | Coral | `#FF6B6B` | CTA, dates, liens actifs | **5.8:1** ✅ AA |
| **Accent chaud** | Amber | `#FFB347` | Tags prix, highlights | **8.9:1** ✅ AAA |
| **Accent froid** | Teal | `#2DD4BF` | Tags gratuit, succès, badges | **8.5:1** ✅ AAA |
| **Accent doux** | Lavender | `#A78BFA` | Catégories, hover effects | **5.2:1** ✅ AA |

### Couleurs fonctionnelles
| Rôle | Hex | Usage |
|------|-----|-------|
| **Succès** | `#22C55E` | Validations, confirmations |
| **Erreur** | `#EF4444` | Erreurs, alertes critiques |
| **Focus ring** | `#60A5FA` | Outline focus clavier (a11y) |

### Gradients
- **Hero gradient :** `linear-gradient(135deg, #FF6B6B 0%, #FFB347 50%, #A78BFA 100%)`
- **Orbe 1 :** `radial-gradient(circle, rgba(255,107,107,0.15), transparent 70%)`
- **Orbe 2 :** `radial-gradient(circle, rgba(45,212,191,0.12), transparent 70%)`
- **Card border :** `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))`

---

## 2. Typographies

| Rôle | Police | Poids | Taille | Line-height |
|------|--------|-------|--------|-------------|
| **H1 (Hero)** | Outfit | 700 (Bold) | 3rem (48px) | 1.1 |
| **H2 (Section)** | Outfit | 600 (SemiBold) | 2rem (32px) | 1.2 |
| **H3 (Card title)** | Outfit | 600 | 1.25rem (20px) | 1.3 |
| **Body** | Inter | 400 (Regular) | 1rem (16px) | 1.6 |
| **Body small** | Inter | 400 | 0.875rem (14px) | 1.5 |
| **Caption** | Inter | 500 (Medium) | 0.75rem (12px) | 1.4 |
| **Button** | Inter | 600 | 1rem (16px) | 1 |
| **Nav link** | Inter | 500 | 0.9375rem (15px) | 1 |

> **Import Google Fonts :** `Outfit:wght@400;600;700` + `Inter:wght@400;500;600`

---

## 3. Espacement (basé sur 0.5rem = 8px)

| Token | Valeur | Usage |
|-------|--------|-------|
| `--space-xs` | 0.25rem (4px) | Gaps internes minuscules |
| `--space-sm` | 0.5rem (8px) | Padding badges, gaps petits |
| `--space-md` | 1rem (16px) | Padding cartes, marges texte |
| `--space-lg` | 1.5rem (24px) | Sections, separations |
| `--space-xl` | 2rem (32px) | Blocs majeurs |
| `--space-2xl` | 3rem (48px) | Hero padding |
| `--space-3xl` | 4rem (64px) | Sections principales |

---

## 4. Bordures et Ombres

| Token | Valeur |
|-------|--------|
| `--radius-sm` | 8px |
| `--radius-md` | 12px |
| `--radius-lg` | 16px |
| `--radius-xl` | 24px |
| `--radius-full` | 9999px |
| `--shadow-card` | `0 4px 24px rgba(0,0,0,0.3)` |
| `--shadow-elevated` | `0 8px 32px rgba(0,0,0,0.4)` |
| `--glass-border` | `1px solid rgba(255,255,255,0.08)` |
| `--glass-bg` | `rgba(18,21,43,0.7)` |

---

## 5. Breakpoints (Mobile First)

| Nom | Valeur | Cible |
|-----|--------|-------|
| **Mobile (base)** | < 640px | Smartphones |
| **Tablet** | ≥ 640px | Tablettes portrait |
| **Desktop** | ≥ 1024px | Laptops, desktops |
| **Wide** | ≥ 1280px | Écrans larges |

---

## 6. Composants UI

### Boutons
- **Primaire :** Fond Coral (#FF6B6B), texte blanc, radius-full, hover → lighten 10%
- **Secondaire :** Fond transparent, bordure glass, texte Snow, hover → bg Slate
- **Ghost :** Pas de fond/bordure, texte Mist, hover → texte Snow

### Cartes événements
- Fond : `--glass-bg` avec `backdrop-filter: blur(12px)`
- Bordure : `--glass-border`
- Radius : `--radius-lg`
- Image : ratio 16:9, `object-fit: cover`, `loading="lazy"`
- Hover : `translateY(-4px)` + ombre élevée

### Navigation
- Fond : `rgba(11,13,26,0.85)` avec `backdrop-filter: blur(16px)`
- Position : sticky top
- Z-index : 100

### Badges/Pills
- Padding : `--space-xs` vertical, `--space-sm` horizontal
- Radius : `--radius-full`
- Font : Caption (12px, medium)
- Couleur fond : transparente avec bordure d'accent

---

## 7. Accessibilité (WCAG AA/AAA)

- ✅ Tous les textes principaux ≥ 4.5:1 (AA)
- ✅ Textes large (H1, H2) ≥ 3:1 (AA large)  
- ✅ Focus ring visible : `outline: 3px solid #60A5FA; outline-offset: 2px`
- ✅ Skip-to-content link
- ✅ Navigation clavier complète
- ✅ `aria-label` sur tous les éléments interactifs sans texte visible
- ✅ `aria-live="polite"` pour les changements dynamiques
