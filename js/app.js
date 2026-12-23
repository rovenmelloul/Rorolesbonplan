/**
 * VillaNova — Main Application (Page Accueil)
 * 
 * Responsabilités :
 * - Récupération des événements via API OpenAgenda
 * - Rendu DOM sécurisé (createElement, pas d'innerHTML)
 * - Filtrage par catégorie et recherche textuelle
 * - Navigation mobile (hamburger)
 * - Accessibilité clavier complète
 * 
 * Éco-conception : pas de librairies externes, vanilla JS uniquement
 */

'use strict';

// ============================================
// Configuration
// ============================================
const CONFIG = {
  // On utilise l'API Open Data publique pour avoir des données réelles illimitées
  API_BASE: 'https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/evenements-publics-cibul',
  EVENTS_PER_PAGE: 12,
  DEBOUNCE_MS: 300,
};

// ============================================
// State
// ============================================
const state = {
  events: [],
  filteredEvents: [],
  currentFilter: 'all',
  searchQuery: '',
  isLoading: true,
  hasError: false,
};

// ============================================
// DOM References
// ============================================
const DOM = {
  eventsGrid: document.getElementById('events-grid'),
  eventsLoader: document.getElementById('events-loader'),
  eventsError: document.getElementById('events-error'),
  eventsEmpty: document.getElementById('events-empty'),
  retryBtn: document.getElementById('retry-btn'),
  searchInput: document.getElementById('search-input'),
  searchForm: document.getElementById('search-form'),
  filterBtns: document.querySelectorAll('.filters__pill'),
  navToggle: document.getElementById('nav-toggle'),
  navMenu: document.getElementById('nav-menu'),
};

// ============================================
// Utility Functions
// ============================================

/**
 * Debounce - éco-conception : limite les appels inutiles
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Formatte une date ISO en français lisible
 */
function formatDate(dateStr) {
  if (!dateStr) return 'Date à confirmer';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return 'Date à confirmer';
  }
}

/**
 * Détermine la catégorie CSS d'un événement
 */
function getCategoryClass(keywords) {
  if (!keywords || !Array.isArray(keywords)) return 'default';
  const joined = keywords.join(' ').toLowerCase();
  if (joined.includes('musique') || joined.includes('concert') || joined.includes('music')) return 'musique';
  if (joined.includes('théâtre') || joined.includes('theatre') || joined.includes('spectacle')) return 'theatre';
  if (joined.includes('exposition') || joined.includes('expo') || joined.includes('art')) return 'expos';
  if (joined.includes('festival')) return 'festivals';
  if (joined.includes('sport') || joined.includes('course') || joined.includes('marathon')) return 'sport';
  return 'default';
}

/**
 * Récupère le label de catégorie
 */
function getCategoryLabel(keywords) {
  const cls = getCategoryClass(keywords);
  const labels = {
    musique: 'Musique',
    theatre: 'Théâtre',
    expos: 'Expo',
    festivals: 'Festival',
    sport: 'Sport',
    default: 'Événement',
  };
  return labels[cls] || 'Événement';
}

/**
 * Extrait un texte localisé (fr prioritaire) depuis un objet OpenAgenda
 */
function getLocalizedText(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj.fr || obj.en || obj.de || Object.values(obj)[0] || '';
}

/**
 * Nettoie le HTML des descriptions API (sécurité XSS)
 */
function stripHtml(html) {
  if (!html) return '';
  if (!html.includes('<')) return html;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  } catch {
    return html.replace(/<[^>]*>/g, '');
  }
}

/**
 * Extrait l'URL de l'image depuis un événement OpenAgenda
 */
function getEventImage(event) {
  if (event.image) {
    // OpenAgenda retourne un objet image avec différentes tailles
    if (event.image.base) return event.image.base + event.image.filename;
    if (event.image.url) return event.image.url;
    if (typeof event.image === 'string') return event.image;
  }
  return null;
}

// ============================================
// API — Fetch Events
// ============================================

/**
 * Récupère les événements depuis OpenAgenda
 * Utilise fetch + async/await
 * Gestion complète des erreurs (CORS, 404, timeout)
 */
async function fetchEvents() {
  setState({ isLoading: true, hasError: false });

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    // API Publique Ile-de-France OpenAgenda
    // Construire la clause WHERE : événements avec image et dates actuelles/futures
    const today = new Date().toISOString().slice(0, 10); // format YYYY-MM-DD
    let whereParts = ['image is not null', `firstdate_begin>='${today}'`];

    // Filtre par catégorie côté API
    const filter = state.currentFilter;
    if (filter && filter !== 'all') {
      const categorySearchTerms = {
        musique: 'musique concert music',
        theatre: 'théâtre theatre spectacle',
        expos: 'exposition expo art',
        festivals: 'festival',
        sport: 'sport course marathon',
      };
      const terms = categorySearchTerms[filter];
      if (terms) {
        whereParts.push(`search(keywords_fr, "${terms}")`);
      }
    }

    // Ajout de la recherche textuelle si présente
    const query = state.searchQuery.trim();
    if (query) {
      // Recherche dans le titre
      whereParts.push(`search(title_fr, "${query.replace(/"/g, '')}")`); 
    }

    const whereClause = encodeURIComponent(whereParts.join(' and '));
    const url = `${CONFIG.API_BASE}/records?limit=${CONFIG.EVENTS_PER_PAGE}&sort=firstdate_begin&where=${whereClause}`;

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error('Erreur réseau');

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      // Mapping du format public vers notre format interne
      state.events = data.results.map(evt => ({
        uid: evt.uid,
        title: { fr: evt.title_fr },
        description: { fr: evt.description_fr },
        longDescription: { fr: evt.longdescription_fr },
        keywords: { fr: evt.keywords_fr || [] },
        location: { name: evt.location_name, city: evt.location_city },
        firstTiming: { begin: evt.firstdate_begin },
        image: evt.image ? { url: evt.image } : null,
        conditions: { fr: evt.conditions_fr }
      }));
      state.filteredEvents = state.events;
      setState({ isLoading: false });
      renderEvents();
    } else {
      throw new Error('Format de réponse API inattendu ou vide');
    }

  } catch (error) {
    console.error('[VillaNova] Erreur API:', error.message);

    // Fallback avec des données de démonstration si l'API échoue
    if (state.events.length === 0) {
      state.events = getFallbackEvents();
      state.filteredEvents = state.events;
      setState({ isLoading: false });
      renderEvents();
      return;
    }

    setState({ isLoading: false, hasError: true });
    showError();
  }
}

/**
 * Données de fallback en cas d'échec API
 * Permet de démontrer l'interface même hors-ligne
 */
function getFallbackEvents() {
  // Images locales pour les événements de démonstration
  const LOCAL_IMAGES = {
    1: 'assets/images/events/festival-musique.jpg',
    2: 'assets/images/events/expo-van-gogh.jpg',
    3: 'assets/images/events/marathon-bordeaux.jpg',
    4: 'assets/images/events/theatre-moliere.jpg',
    5: 'assets/images/events/jazz-marciac.jpg',
    6: 'assets/images/events/biennale-art.jpg',
  };

  return [
    {
      uid: 1,
      title: { fr: 'Les Nuits de Fourvière' },
      description: { fr: 'Festival de musique et de spectacle vivant dans le cadre exceptionnel du Théâtre Antique de Fourvière. Concerts, danse, théâtre et cirque pour une programmation éclectique et ambitieuse.' },
      longDescription: { fr: 'Les Nuits de Fourvière sont un festival de musique, de théâtre, de danse et de cirque qui se déroule chaque été dans le Théâtre Antique de Lyon. Depuis plus de 70 ans, cet événement incontournable propose une programmation riche et variée.' },
      keywords: { fr: ['musique', 'concert', 'festival'] },
      location: { name: 'Théâtre Antique, Lyon', city: 'Lyon' },
      firstTiming: { begin: '2026-06-15T21:00:00+02:00' },
      lastTiming: { end: '2026-07-30T23:00:00+02:00' },
      image: { url: LOCAL_IMAGES[1] },
      registration: [],
      attendanceMode: 1,
      status: 1,
      conditions: { fr: 'Gratuit' },
    },
    {
      uid: 2,
      title: { fr: 'Exposition Immersive Van Gogh' },
      description: { fr: 'Plongez dans l\'univers de Van Gogh grâce à une expérience immersive à 360° mêlant projections géantes, musique et réalité augmentée.' },
      longDescription: { fr: 'Cette exposition immersive vous transporte au cœur des plus célèbres tableaux de Vincent Van Gogh. Les projections numériques monumentales donnent vie aux Tournesols, à la Nuit Étoilée et aux autoportraits du maître.' },
      keywords: { fr: ['exposition', 'art', 'immersif'] },
      location: { name: 'Atelier des Lumières', city: 'Paris' },
      firstTiming: { begin: '2026-05-01T10:00:00+02:00' },
      lastTiming: { end: '2026-09-15T19:00:00+02:00' },
      image: { url: LOCAL_IMAGES[2] },
      registration: [],
      attendanceMode: 1,
      status: 1,
      conditions: { fr: '16€ - 20€' },
    },
    {
      uid: 3,
      title: { fr: 'Marathon de Bordeaux' },
      description: { fr: 'Le marathon qui traverse les plus beaux vignobles du monde. Parcours de 42 km au cœur du patrimoine bordelais avec ravitaillements gastronomiques.' },
      longDescription: { fr: 'Le Marathon de Bordeaux Métropole est un événement sportif majeur qui allie performance et plaisir. Le parcours traverse les plus beaux quartiers de Bordeaux et ses vignobles classés.' },
      keywords: { fr: ['sport', 'marathon', 'course'] },
      location: { name: 'Place de la Bourse', city: 'Bordeaux' },
      firstTiming: { begin: '2026-10-12T08:00:00+02:00' },
      lastTiming: { end: '2026-10-12T16:00:00+02:00' },
      image: { url: LOCAL_IMAGES[3] },
      registration: [],
      attendanceMode: 1,
      status: 1,
      conditions: { fr: '55€' },
    },
    {
      uid: 4,
      title: { fr: 'Le Malade Imaginaire — Comédie-Française' },
      description: { fr: 'La célèbre pièce de Molière dans une mise en scène contemporaine et audacieuse. Un classique revisité avec énergie et humour.' },
      longDescription: { fr: 'Argan, bourgeois hypocondriaque, vit entouré de médecins charlatans et veut marier sa fille Angélique à un médecin. Cette nouvelle mise en scène met en lumière la satire sociale de Molière avec une scénographie moderne et des performances remarquables.' },
      keywords: { fr: ['théâtre', 'spectacle', 'classique'] },
      location: { name: 'Salle Richelieu', city: 'Paris' },
      firstTiming: { begin: '2026-09-20T20:30:00+02:00' },
      lastTiming: { end: '2026-12-15T22:30:00+01:00' },
      image: { url: LOCAL_IMAGES[4] },
      registration: [],
      attendanceMode: 1,
      status: 1,
      conditions: { fr: '12€ - 45€' },
    },
    {
      uid: 5,
      title: { fr: 'Festival de Jazz de Marciac' },
      description: { fr: 'Le plus grand festival de jazz européen dans le village de Marciac. Trois semaines de concerts avec les plus grands noms du jazz mondial.' },
      longDescription: { fr: 'Depuis 1978, le Festival Jazz in Marciac est devenu l\'un des plus importants festivals de jazz au monde. Chaque été, ce village du Gers accueille des artistes internationaux sous son chapiteau mythique.' },
      keywords: { fr: ['musique', 'jazz', 'festival'] },
      location: { name: 'Chapiteau de Marciac', city: 'Marciac' },
      firstTiming: { begin: '2026-07-25T19:00:00+02:00' },
      lastTiming: { end: '2026-08-15T23:30:00+02:00' },
      image: { url: LOCAL_IMAGES[5] },
      registration: [],
      attendanceMode: 1,
      status: 1,
      conditions: { fr: '25€ - 80€' },
    },
    {
      uid: 6,
      title: { fr: 'Biennale d\'Art Contemporain' },
      description: { fr: 'La Biennale transforme Lyon en musée à ciel ouvert. Installations, performances et expositions d\'artistes du monde entier.' },
      longDescription: { fr: 'La Biennale d\'Art Contemporain de Lyon est l\'un des événements artistiques majeurs en France. Tous les deux ans, elle présente les œuvres d\'artistes internationaux dans des lieux emblématiques de la ville.' },
      keywords: { fr: ['exposition', 'art contemporain', 'biennale'] },
      location: { name: 'macLYON', city: 'Lyon' },
      firstTiming: { begin: '2026-09-20T10:00:00+02:00' },
      lastTiming: { end: '2026-12-31T18:00:00+01:00' },
      image: { url: LOCAL_IMAGES[6] },
      registration: [],
      attendanceMode: 1,
      status: 1,
      conditions: { fr: 'Gratuit' },
    },
  ];
}

// ============================================
// State Management
// ============================================

function setState(updates) {
  Object.assign(state, updates);
  updateUI();
}

function updateUI() {
  // Loader
  if (DOM.eventsLoader) {
    DOM.eventsLoader.hidden = !state.isLoading;
  }

  // Error
  if (DOM.eventsError) {
    DOM.eventsError.hidden = !state.hasError;
  }

  // Grid visibility
  if (DOM.eventsGrid) {
    DOM.eventsGrid.hidden = state.isLoading || state.hasError;
  }
}

function showError() {
  if (DOM.eventsGrid) DOM.eventsGrid.hidden = true;
  if (DOM.eventsError) DOM.eventsError.hidden = false;
  if (DOM.eventsEmpty) DOM.eventsEmpty.hidden = true;
}

// ============================================
// Rendering — createElement only (sécurité XSS)
// ============================================

/**
 * Crée et injecte toutes les cartes événements dans la grille
 * INTERDIT : innerHTML (faille XSS)
 */
function renderEvents() {
  if (!DOM.eventsGrid) return;

  // Vider la grille
  while (DOM.eventsGrid.firstChild) {
    DOM.eventsGrid.removeChild(DOM.eventsGrid.firstChild);
  }

  const eventsToRender = state.filteredEvents;

  // Empty state
  if (eventsToRender.length === 0) {
    if (DOM.eventsEmpty) DOM.eventsEmpty.hidden = false;
    return;
  }

  if (DOM.eventsEmpty) DOM.eventsEmpty.hidden = true;

  eventsToRender.forEach((event) => {
    const card = createEventCard(event);
    DOM.eventsGrid.appendChild(card);
  });
}

/**
 * Crée un élément carte événement via DOM API
 * Sécurité : textContent uniquement, pas d'innerHTML
 */
function createEventCard(event) {
  const title = getLocalizedText(event.title) || 'Événement culturel';
  const keywords = event.keywords ? (event.keywords.fr || event.keywords.en || Object.values(event.keywords)[0] || []) : [];
  const categoryClass = getCategoryClass(keywords);
  const categoryLabel = getCategoryLabel(keywords);
  const dateStr = event.firstTiming ? formatDate(event.firstTiming.begin) : formatDate(null);
  const locationName = event.location ? (event.location.name || event.location.city || '') : '';
  const imageUrl = getEventImage(event);
  const eventId = event.uid;

  // Card container
  const card = document.createElement('div');
  card.className = 'event-card';
  card.setAttribute('role', 'article');
  card.setAttribute('aria-label', title);
  card.setAttribute('tabindex', '0'); // Rend le conteneur de carte focusable au clavier pour l'accessibilité

  // Image wrapper
  const imageWrap = document.createElement('div');
  imageWrap.className = 'event-card__image-wrap';

  if (imageUrl) {
    const img = document.createElement('img');
    img.className = 'event-card__image';
    img.src = imageUrl;
    img.alt = title;
    img.loading = 'lazy';
    img.decoding = 'async';
    imageWrap.appendChild(img);
  } else {
    const placeholder = document.createElement('div');
    placeholder.className = 'event-card__image-placeholder';
    const placeholderIcon = document.createElement('span');
    placeholderIcon.textContent = '🏛';
    placeholderIcon.style.fontSize = '2rem';
    placeholderIcon.setAttribute('aria-hidden', 'true');
    placeholder.appendChild(placeholderIcon);
    imageWrap.appendChild(placeholder);
  }

  // Category badge
  const badge = document.createElement('span');
  badge.className = `event-card__category event-card__category--${categoryClass}`;
  badge.textContent = categoryLabel;
  imageWrap.appendChild(badge);

  card.appendChild(imageWrap);

  // Card body
  const body = document.createElement('div');
  body.className = 'event-card__body';

  // Title with link
  const titleEl = document.createElement('h3');
  titleEl.className = 'event-card__title';

  const link = document.createElement('a');
  link.className = 'event-card__link';
  link.href = `event.html?id=${eventId}`;
  link.textContent = title;
  titleEl.appendChild(link);
  body.appendChild(titleEl);

  // Date
  const dateEl = document.createElement('p');
  dateEl.className = 'event-card__date';
  const dateIcon = document.createElement('span');
  dateIcon.textContent = '📅';
  dateIcon.setAttribute('aria-hidden', 'true');
  dateEl.appendChild(dateIcon);
  const dateText = document.createElement('span');
  dateText.textContent = dateStr;
  dateEl.appendChild(dateText);
  body.appendChild(dateEl);

  // Location
  if (locationName) {
    const locEl = document.createElement('p');
    locEl.className = 'event-card__location';
    const locIcon = document.createElement('span');
    locIcon.textContent = '📍';
    locIcon.setAttribute('aria-hidden', 'true');
    locEl.appendChild(locIcon);
    const locText = document.createElement('span');
    locText.textContent = locationName;
    locEl.appendChild(locText);
    body.appendChild(locEl);
  }

  card.appendChild(body);

  return card;
}

// ============================================
// Filtering
// ============================================

function filterEvents() {
  const query = state.searchQuery.toLowerCase().trim();
  const filter = state.currentFilter;

  state.filteredEvents = state.events.filter((event) => {
    // Category filter
    if (filter !== 'all') {
      const keywords = event.keywords ? (event.keywords.fr || event.keywords.en || Object.values(event.keywords)[0] || []) : [];
      const category = getCategoryClass(keywords);
      if (category !== filter) return false;
    }

    // Search filter
    if (query) {
      const title = getLocalizedText(event.title).toLowerCase();
      const desc = stripHtml(getLocalizedText(event.description)).toLowerCase();
      const location = event.location ? (event.location.name || '').toLowerCase() : '';
      if (!title.includes(query) && !desc.includes(query) && !location.includes(query)) {
        return false;
      }
    }

    return true;
  });

  renderEvents();
}

// ============================================
// Event Listeners
// ============================================

function initEventListeners() {
  // --- Search ---
  if (DOM.searchInput) {
    const debouncedSearch = debounce((e) => {
      state.searchQuery = e.target.value;
      fetchEvents();
    }, CONFIG.DEBOUNCE_MS);

    DOM.searchInput.addEventListener('input', debouncedSearch);
  }

  // Prevent form submission
  if (DOM.searchForm) {
    DOM.searchForm.addEventListener('submit', (e) => e.preventDefault());
  }

  // --- Category Filters ---
  DOM.filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Update aria-pressed
      DOM.filterBtns.forEach((b) => {
        b.classList.remove('filters__pill--active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('filters__pill--active');
      btn.setAttribute('aria-pressed', 'true');

      state.currentFilter = btn.dataset.filter;
      fetchEvents();
    });
  });

  // --- Retry button ---
  if (DOM.retryBtn) {
    DOM.retryBtn.addEventListener('click', () => {
      fetchEvents();
    });
  }

  // --- Mobile nav toggle ---
  if (DOM.navToggle && DOM.navMenu) {
    DOM.navToggle.addEventListener('click', () => {
      const isOpen = DOM.navToggle.getAttribute('aria-expanded') === 'true';
      DOM.navToggle.setAttribute('aria-expanded', String(!isOpen));
      DOM.navMenu.classList.toggle('is-open');

      // Trap focus in menu when open
      if (!isOpen) {
        const firstLink = DOM.navMenu.querySelector('.nav__link');
        if (firstLink) firstLink.focus();
      }
    });

    // Close menu on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && DOM.navMenu.classList.contains('is-open')) {
        DOM.navToggle.setAttribute('aria-expanded', 'false');
        DOM.navMenu.classList.remove('is-open');
        DOM.navToggle.focus();
      }
    });

    // Close menu on link click
    DOM.navMenu.querySelectorAll('.nav__link').forEach((link) => {
      link.addEventListener('click', () => {
        DOM.navToggle.setAttribute('aria-expanded', 'false');
        DOM.navMenu.classList.remove('is-open');
      });
    });
  }
}

// ============================================
// Keyboard Accessibility
// ============================================

function initKeyboardA11y() {
  // Ensure all event cards are keyboard navigable
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.event-card');
      if (card) {
        e.preventDefault();
        const link = card.querySelector('.event-card__link');
        if (link) link.click();
      }
    }
  });
}

// ============================================
// Init
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initEventListeners();
  initKeyboardA11y();
  fetchEvents();
});
