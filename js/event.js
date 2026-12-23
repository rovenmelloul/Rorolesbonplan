/**
 * VillaNova — Event Detail Page
 * 
 * Responsabilités :
 * - Récupération de l'ID via URLSearchParams
 * - Fetch de l'événement spécifique via API OpenAgenda
 * - Rendu DOM sécurisé (createElement)
 * - Gestion du focus et accessibilité avancée
 * - Bouton de partage (copie URL)
 */

'use strict';

// ============================================
// Configuration (identique à app.js)
// ============================================
const CONFIG = {
  API_BASE: 'https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/evenements-publics-cibul',
};

// ============================================
// DOM References
// ============================================
const DOM = {
  loader: document.getElementById('detail-loader'),
  detail: document.getElementById('event-detail'),
  error: document.getElementById('event-error'),
  // Detail elements
  breadcrumbTitle: document.getElementById('breadcrumb-title'),
  eventImage: document.getElementById('event-image'),
  eventTitle: document.getElementById('event-title'),
  eventTags: document.getElementById('event-tags'),
  eventDescription: document.getElementById('event-description'),
  infoDateValue: document.getElementById('info-date-value'),
  infoLocationValue: document.getElementById('info-location-value'),
  infoPriceValue: document.getElementById('info-price-value'),
  registerBtn: document.getElementById('event-register-btn'),
  shareCopyBtn: document.getElementById('share-copy'),
};

// ============================================
// Utility Functions
// ============================================

function getLocalizedText(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj.fr || obj.en || obj.de || Object.values(obj)[0] || '';
}

/**
 * Nettoie le HTML des descriptions API (sécurité XSS)
 * Utilise un DOMParser pour extraire le texte pur sans exécuter de scripts
 */
function stripHtml(html) {
  if (!html) return '';
  if (!html.includes('<')) return html; // Pas de HTML, retour rapide
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  } catch {
    // Fallback : suppression basique des balises
    return html.replace(/<[^>]*>/g, '');
  }
}

function formatDate(dateStr) {
  if (!dateStr) return 'Date à confirmer';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return 'Date à confirmer';
  }
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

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

function getCategoryLabel(keywords) {
  const cls = getCategoryClass(keywords);
  const labels = {
    musique: 'Musique', theatre: 'Théâtre', expos: 'Expo',
    festivals: 'Festival', sport: 'Sport', default: 'Événement',
  };
  return labels[cls] || 'Événement';
}

function getEventImage(event) {
  if (event.image) {
    if (event.image.base) return event.image.base + event.image.filename;
    if (event.image.url) return event.image.url;
    if (typeof event.image === 'string') return event.image;
  }
  return null;
}

// ============================================
// Fallback Data (matching app.js)
// ============================================

function getFallbackEvent(id) {
  const LOCAL_IMAGES = {
    1: 'assets/images/events/festival-musique.jpg',
    2: 'assets/images/events/expo-van-gogh.jpg',
    3: 'assets/images/events/marathon-bordeaux.jpg',
    4: 'assets/images/events/theatre-moliere.jpg',
    5: 'assets/images/events/jazz-marciac.jpg',
    6: 'assets/images/events/biennale-art.jpg',
  };

  const events = [
    {
      uid: 1,
      title: { fr: 'Les Nuits de Fourvière' },
      description: { fr: 'Festival de musique et de spectacle vivant dans le cadre exceptionnel du Théâtre Antique de Fourvière.' },
      longDescription: { fr: 'Les Nuits de Fourvière sont un festival de musique, de théâtre, de danse et de cirque qui se déroule chaque été dans le Théâtre Antique de Lyon. Depuis plus de 70 ans, cet événement incontournable propose une programmation riche et variée mêlant artistes internationaux et découvertes. Le cadre unique du théâtre gallo-romain, classé au patrimoine mondial de l\'UNESCO, offre une expérience inoubliable sous les étoiles.\n\nChaque édition accueille plus de 130 000 spectateurs venus découvrir une programmation éclectique : concerts de rock, pop, jazz, musiques du monde, mais aussi des spectacles de danse contemporaine, de théâtre et de cirque.' },
      keywords: { fr: ['musique', 'concert', 'festival'] },
      location: { name: 'Théâtre Antique', city: 'Lyon', address: 'Rue de l\'Antiquaille, 69005 Lyon' },
      firstTiming: { begin: '2026-06-15T21:00:00+02:00' },
      lastTiming: { end: '2026-07-30T23:00:00+02:00' },
      image: { url: LOCAL_IMAGES[1] }, registration: [], attendanceMode: 1, status: 1,
      conditions: { fr: 'Gratuit' },
    },
    {
      uid: 2,
      title: { fr: 'Exposition Immersive Van Gogh' },
      description: { fr: 'Plongez dans l\'univers de Van Gogh grâce à une expérience immersive à 360°.' },
      longDescription: { fr: 'Cette exposition immersive vous transporte au cœur des plus célèbres tableaux de Vincent Van Gogh. Les projections numériques monumentales donnent vie aux Tournesols, à la Nuit Étoilée et aux autoportraits du maître.\n\nGrâce à des technologies de pointe, les visiteurs sont plongés dans un univers sensoriel unique où les couleurs vibrent, les formes dansent et la musique enveloppe l\'espace. Une expérience artistique et émotionnelle incomparable qui permet de redécouvrir l\'œuvre du génie néerlandais.' },
      keywords: { fr: ['exposition', 'art', 'immersif'] },
      location: { name: 'Atelier des Lumières', city: 'Paris', address: '38 Rue Saint-Maur, 75011 Paris' },
      firstTiming: { begin: '2026-05-01T10:00:00+02:00' },
      lastTiming: { end: '2026-09-15T19:00:00+02:00' },
      image: { url: LOCAL_IMAGES[2] }, registration: [], attendanceMode: 1, status: 1,
      conditions: { fr: '16€ - 20€' },
    },
    {
      uid: 3,
      title: { fr: 'Marathon de Bordeaux' },
      description: { fr: 'Le marathon qui traverse les plus beaux vignobles du monde.' },
      longDescription: { fr: 'Le Marathon de Bordeaux Métropole est un événement sportif majeur qui allie performance et plaisir. Le parcours traverse les plus beaux quartiers de Bordeaux et ses vignobles classés, offrant aux coureurs un cadre exceptionnel.\n\nLes ravitaillements gastronomiques proposent des spécialités locales et les animations musicales accompagnent les participants tout au long du parcours. Une expérience unique qui célèbre l\'art de vivre bordelais.' },
      keywords: { fr: ['sport', 'marathon', 'course'] },
      location: { name: 'Place de la Bourse', city: 'Bordeaux', address: 'Place de la Bourse, 33000 Bordeaux' },
      firstTiming: { begin: '2026-10-12T08:00:00+02:00' },
      lastTiming: { end: '2026-10-12T16:00:00+02:00' },
      image: { url: LOCAL_IMAGES[3] }, registration: [], attendanceMode: 1, status: 1,
      conditions: { fr: '55€' },
    },
    {
      uid: 4,
      title: { fr: 'Le Malade Imaginaire — Comédie-Française' },
      description: { fr: 'La célèbre pièce de Molière dans une mise en scène contemporaine.' },
      longDescription: { fr: 'Argan, bourgeois hypocondriaque, vit entouré de médecins charlatans et veut marier sa fille Angélique à un médecin. Cette nouvelle mise en scène met en lumière la satire sociale de Molière avec une scénographie moderne.\n\nLes comédiens de la Comédie-Française livrent des performances remarquables dans ce classique intemporel qui résonne encore aujourd\'hui par sa critique acerbe de la médecine et ses personnages hauts en couleur.' },
      keywords: { fr: ['théâtre', 'spectacle', 'classique'] },
      location: { name: 'Salle Richelieu', city: 'Paris', address: '1 Place Colette, 75001 Paris' },
      firstTiming: { begin: '2026-09-20T20:30:00+02:00' },
      lastTiming: { end: '2026-12-15T22:30:00+01:00' },
      image: { url: LOCAL_IMAGES[4] }, registration: [], attendanceMode: 1, status: 1,
      conditions: { fr: '12€ - 45€' },
    },
    {
      uid: 5,
      title: { fr: 'Festival de Jazz de Marciac' },
      description: { fr: 'Le plus grand festival de jazz européen dans le village de Marciac.' },
      longDescription: { fr: 'Depuis 1978, le Festival Jazz in Marciac est devenu l\'un des plus importants festivals de jazz au monde. Chaque été, ce village du Gers accueille des artistes internationaux sous son chapiteau mythique.\n\nPendant trois semaines, Marciac vibre au rythme du jazz avec des concerts gratuits sur la place du village, des masterclasses et des rencontres avec les artistes. Une atmosphère unique qui allie musique d\'exception et convivialité gersoise.' },
      keywords: { fr: ['musique', 'jazz', 'festival'] },
      location: { name: 'Chapiteau de Marciac', city: 'Marciac', address: 'Chemin de Ronde, 32230 Marciac' },
      firstTiming: { begin: '2026-07-25T19:00:00+02:00' },
      lastTiming: { end: '2026-08-15T23:30:00+02:00' },
      image: { url: LOCAL_IMAGES[5] }, registration: [], attendanceMode: 1, status: 1,
      conditions: { fr: '25€ - 80€' },
    },
    {
      uid: 6,
      title: { fr: 'Biennale d\'Art Contemporain' },
      description: { fr: 'La Biennale transforme Lyon en musée à ciel ouvert.' },
      longDescription: { fr: 'La Biennale d\'Art Contemporain de Lyon est l\'un des événements artistiques majeurs en France. Tous les deux ans, elle présente les œuvres d\'artistes internationaux dans des lieux emblématiques de la ville.\n\nInstallations monumentales, performances, vidéos et sculptures investissent les espaces publics et les institutions culturelles lyonnaises. Un parcours artistique qui interroge notre rapport au monde contemporain.' },
      keywords: { fr: ['exposition', 'art contemporain', 'biennale'] },
      location: { name: 'macLYON', city: 'Lyon', address: '81 Quai Charles de Gaulle, 69006 Lyon' },
      firstTiming: { begin: '2026-09-20T10:00:00+02:00' },
      lastTiming: { end: '2026-12-31T18:00:00+01:00' },
      image: { url: LOCAL_IMAGES[6] }, registration: [], attendanceMode: 1, status: 1,
      conditions: { fr: 'Gratuit' },
    },
  ];

  // Try matching by UID string first, then by numeric index
  const found = events.find(e => String(e.uid) === String(id));
  if (found) return found;

  // If id is a number, try as 1-based index
  const numId = parseInt(id, 10);
  if (!isNaN(numId) && numId >= 1 && numId <= events.length) {
    return events[numId - 1];
  }

  // Last resort: return first event as demo
  return events[0] || null;
}

// ============================================
// Fetch Event Detail
// ============================================

async function fetchEventDetail(eventId) {
  showLoader();

  // Nettoyage défensif : un UID OpenAgenda est strictement alphanumérique avec éventuellement des tirets
  const safeEventId = String(eventId).replace(/[^a-zA-Z0-9-]/g, '');

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    // L'API utilise uid comme chaîne — on encodeURIComponent pour sécuriser
    const whereClause = encodeURIComponent(`uid="${safeEventId}"`);
    const url = `${CONFIG.API_BASE}/records?where=${whereClause}&limit=1`;

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error('Erreur réseau');

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const evt = data.results[0];
      const event = {
        uid: evt.uid,
        title: { fr: evt.title_fr },
        description: { fr: evt.description_fr },
        longDescription: { fr: evt.longdescription_fr },
        keywords: { fr: evt.keywords_fr || [] },
        location: { 
          name: evt.location_name, 
          city: evt.location_city,
          address: evt.location_address
        },
        firstTiming: { begin: evt.firstdate_begin },
        image: evt.image ? { url: evt.image } : null,
        conditions: { fr: evt.conditions_fr }
      };
      renderEventDetail(event);
    } else {
      // L'API n'a pas trouvé l'événement, essayer le fallback
      console.warn('[VillaNova] Événement non trouvé via API, utilisation du fallback');
      const fallback = getFallbackEvent(eventId);
      if (fallback) {
        renderEventDetail(fallback);
      } else {
        throw new Error('Event not found');
      }
    }

  } catch (error) {
    console.error('[VillaNova] Erreur API détail:', error.message);

    // Fallback
    const fallback = getFallbackEvent(eventId);
    if (fallback) {
      renderEventDetail(fallback);
    } else {
      showError();
    }
  }
}

// ============================================
// UI States
// ============================================

function showLoader() {
  if (DOM.loader) DOM.loader.hidden = false;
  if (DOM.detail) DOM.detail.hidden = true;
  if (DOM.error) DOM.error.hidden = true;
}

function showDetail() {
  if (DOM.loader) DOM.loader.hidden = true;
  if (DOM.detail) DOM.detail.hidden = false;
  if (DOM.error) DOM.error.hidden = true;
}

function showError() {
  if (DOM.loader) DOM.loader.hidden = true;
  if (DOM.detail) DOM.detail.hidden = true;
  if (DOM.error) DOM.error.hidden = false;
}

// ============================================
// Render Event Detail (createElement only)
// ============================================

function renderEventDetail(event) {
  const title = getLocalizedText(event.title);
  const description = stripHtml(getLocalizedText(event.longDescription || event.description));
  const keywords = event.keywords ? (event.keywords.fr || event.keywords.en || Object.values(event.keywords)[0] || []) : [];
  const imageUrl = getEventImage(event);
  const locationName = event.location ? [event.location.name, event.location.city].filter(Boolean).join(', ') : '—';
  const conditions = getLocalizedText(event.conditions) || 'Non précisé';

  // Date formatting
  let dateDisplay = 'Date à confirmer';
  if (event.firstTiming && event.firstTiming.begin) {
    dateDisplay = formatDate(event.firstTiming.begin);
    const time = formatTime(event.firstTiming.begin);
    if (time) dateDisplay += ` — ${time}`;
  }

  // Update page title
  document.title = `${title} — VillaNova`;

  // Breadcrumb
  if (DOM.breadcrumbTitle) {
    DOM.breadcrumbTitle.textContent = title;
  }

  // Image
  if (DOM.eventImage) {
    if (imageUrl) {
      DOM.eventImage.src = imageUrl;
      DOM.eventImage.alt = title;
    } else {
      // Create placeholder
      const heroEl = document.getElementById('event-hero');
      if (heroEl) {
        heroEl.style.background = 'linear-gradient(135deg, #12152B, #1A1D35, #0B0D1A)';
        heroEl.style.display = 'flex';
        heroEl.style.alignItems = 'center';
        heroEl.style.justifyContent = 'center';
        const placeholder = document.createElement('span');
        placeholder.textContent = '🏛';
        placeholder.style.fontSize = '4rem';
        placeholder.setAttribute('aria-hidden', 'true');
        DOM.eventImage.replaceWith(placeholder);
      }
    }
  }

  // Title
  if (DOM.eventTitle) {
    DOM.eventTitle.textContent = title;
  }

  // Tags
  if (DOM.eventTags) {
    while (DOM.eventTags.firstChild) {
      DOM.eventTags.removeChild(DOM.eventTags.firstChild);
    }

    const categoryLabel = getCategoryLabel(keywords);
    const categoryClass = getCategoryClass(keywords);

    const categoryPill = document.createElement('span');
    categoryPill.className = `tag-pill tag-pill--${categoryClass === 'musique' || categoryClass === 'sport' ? 'coral' : categoryClass === 'expos' ? 'teal' : categoryClass === 'theatre' ? 'lavender' : 'amber'}`;
    categoryPill.textContent = categoryLabel;
    DOM.eventTags.appendChild(categoryPill);

    // Free badge
    const condLower = conditions.toLowerCase();
    if (condLower.includes('gratuit') || condLower === '0' || condLower === '0€') {
      const freePill = document.createElement('span');
      freePill.className = 'tag-pill tag-pill--teal';
      freePill.textContent = 'Gratuit';
      DOM.eventTags.appendChild(freePill);
    }
  }

  // Description — createElement per paragraph (no innerHTML!)
  if (DOM.eventDescription) {
    while (DOM.eventDescription.firstChild) {
      DOM.eventDescription.removeChild(DOM.eventDescription.firstChild);
    }

    const paragraphs = description.split('\n').filter(p => p.trim());
    if (paragraphs.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'Aucune description disponible pour cet événement.';
      p.style.fontStyle = 'italic';
      p.style.color = 'var(--text-sec)';
      DOM.eventDescription.appendChild(p);
    } else {
      paragraphs.forEach(text => {
        const p = document.createElement('p');
        p.textContent = text;
        DOM.eventDescription.appendChild(p);
      });
    }
  }

  // Info card values
  if (DOM.infoDateValue) DOM.infoDateValue.textContent = dateDisplay;
  if (DOM.infoLocationValue) DOM.infoLocationValue.textContent = locationName;
  if (DOM.infoPriceValue) DOM.infoPriceValue.textContent = conditions;

  // Register button
  if (DOM.registerBtn) {
    if (event.registration && event.registration.length > 0) {
      DOM.registerBtn.href = event.registration[0].value || '#';
    } else {
      DOM.registerBtn.href = '#';
      DOM.registerBtn.textContent = 'En savoir plus';
    }
  }

  showDetail();

  // A11y: Move focus to title for screen readers
  if (DOM.eventTitle) {
    DOM.eventTitle.setAttribute('tabindex', '-1');
    DOM.eventTitle.focus();
  }

  // Announce to screen readers
  announceToScreenReader(`Événement chargé : ${title}`);
}

// ============================================
// Accessibility
// ============================================

/**
 * Annonce un message aux lecteurs d'écran via aria-live
 */
function announceToScreenReader(message) {
  let announcer = document.getElementById('sr-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'sr-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    document.body.appendChild(announcer);
  }
  announcer.textContent = '';
  // Small delay to ensure screen reader picks up the change
  setTimeout(() => {
    announcer.textContent = message;
  }, 100);
}

// ============================================
// Share functionality
// ============================================

function fallbackCopyText(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed'; // Évite le scroll
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    if (DOM.shareCopyBtn) {
      const originalLabel = DOM.shareCopyBtn.getAttribute('aria-label') || 'Copier le lien';
      DOM.shareCopyBtn.setAttribute('aria-label', 'Lien copié !');
      announceToScreenReader('Lien copié dans le presse-papier');
      setTimeout(() => {
        DOM.shareCopyBtn.setAttribute('aria-label', originalLabel);
      }, 2000);
    }
  } catch (err) {
    announceToScreenReader('Impossible de copier le lien');
  }
  document.body.removeChild(textArea);
}

function initShare() {
  if (DOM.shareCopyBtn) {
    DOM.shareCopyBtn.addEventListener('click', async () => {
      if (!navigator.clipboard) {
        fallbackCopyText(window.location.href);
        return;
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        // Visual feedback
        const originalLabel = DOM.shareCopyBtn.getAttribute('aria-label') || 'Copier le lien';
        DOM.shareCopyBtn.setAttribute('aria-label', 'Lien copié !');
        announceToScreenReader('Lien copié dans le presse-papier');

        setTimeout(() => {
          DOM.shareCopyBtn.setAttribute('aria-label', originalLabel);
        }, 2000);
      } catch {
        // Fallback for older browsers
        fallbackCopyText(window.location.href);
      }
    });
  }
}

// ============================================
// Init
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Get event ID from URL
  const params = new URLSearchParams(window.location.search);
  const eventId = params.get('id');

  if (!eventId) {
    showError();
    return;
  }

  initShare();
  fetchEventDetail(eventId);
});
