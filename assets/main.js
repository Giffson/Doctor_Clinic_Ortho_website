/* ===== Mobile menu (full-screen, single panel — see styles.css) ===== */
document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const navlinks = document.querySelector('.navlinks');

  if (menuToggle && navlinks) {
    function closeMenu(){
      document.documentElement.classList.remove('nav-open');
      document.body.classList.remove('nav-open');
      menuToggle.setAttribute('aria-label', 'Open menu');
    }
    function openMenu(){
      document.documentElement.classList.add('nav-open');
      document.body.classList.add('nav-open');
      menuToggle.setAttribute('aria-label', 'Close menu');
    }

    menuToggle.addEventListener('click', () => {
      document.body.classList.contains('nav-open') ? closeMenu() : openMenu();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    // Close automatically when a nav link is tapped
    navlinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

    // iOS Safari ignores plain overflow:hidden for touch-scrolling, so the
    // background page can still be dragged even with the menu "locked" —
    // this stops that, while still letting the menu's own link list scroll
    // normally if it's ever taller than the screen.
    document.addEventListener('touchmove', (e) => {
      if (!document.body.classList.contains('nav-open')) return;
      if (navlinks.contains(e.target)) return;
      e.preventDefault();
    }, { passive: false });
  }

  /* ===== FAQ accordion ===== */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ===== WhatsApp FAB + header/footer numbers from config ===== */
  if (typeof SITE_CONFIG !== 'undefined') {
    const fab = document.getElementById('fabWhatsapp');
    if (fab) {
      fab.href = `https://wa.me/${SITE_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi, I need help with pain. Please tell me how to book an appointment at " + SITE_CONFIG.CLINIC_NAME + ".")}`;
    }
    document.querySelectorAll('[data-tel]').forEach(el => { el.href = `tel:+${SITE_CONFIG.WHATSAPP_NUMBER}`; });
    document.querySelectorAll('[data-tel-text]').forEach(el => { el.textContent = SITE_CONFIG.PHONE_DISPLAY; });
    document.querySelectorAll('[data-email]').forEach(el => { el.href = `mailto:${SITE_CONFIG.EMAIL}`; });
    document.querySelectorAll('[data-email-text]').forEach(el => { el.textContent = SITE_CONFIG.EMAIL; });
    document.querySelectorAll('[data-review-link]').forEach(el => { el.href = SITE_CONFIG.GOOGLE_REVIEW_URL; });
  }

  // Each init runs independently — a failure in one (e.g. an animation
  // API missing in an older browser/webview) must never silently block
  // another, especially content-critical ones like initAbout().
  [initBlogFilters, initReveal, initLanguageToggle, initAbout, initParallax].forEach(fn => {
    try { fn(); } catch (err) { console.error(`${fn.name} failed:`, err); }
  });
});

/* ===== Light parallax on scroll (hero decorative elements only) ===== */
function initParallax(){
  const els = document.querySelectorAll('[data-parallax]');
  if (!els.length) return;
  const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || window.innerWidth < 720) return; // skip on mobile / reduced-motion for performance & comfort

  let ticking = false;
  function update(){
    const y = window.scrollY;
    els.forEach(el => {
      const factor = parseFloat(el.dataset.parallax) || 0.1;
      el.style.transform = `translateY(${y * factor}px)`;
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
}

/* ===== Scroll-reveal animation ===== */
function initReveal(){
  const targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if (!targets.length) return;
  const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(t => t.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  targets.forEach(t => { if (!t.classList.contains('in')) io.observe(t); });
}

/* ===== Blog / research article filter (articles are static pages; this just
   shows/hides the pre-rendered cards — no JS content generation, so links
   are crawlable by search engines from page load). ===== */
function initBlogFilters(){
  const filters = document.querySelectorAll('.blog-filter');
  if (!filters.length) return;
  const cards = document.querySelectorAll('.blog-card[data-category]');
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      cards.forEach(card => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !show);
      });
    });
  });
}

/* ===== EN / தமிழ் language toggle =====
   Covers navigation, page heroes, section headings, buttons, forms and
   footer across every page. Full-length article bodies and sample patient
   reviews stay in English — extend this dictionary if you need those
   translated too; the mechanism (data-i18n attributes) already supports it. */
const I18N = {
  en: {
    nav_home: "Home", nav_about: "About", nav_services: "Services", nav_reviews: "Reviews",
    nav_blog: "Health & Research", nav_contact: "Contact", nav_call: "Call", nav_book: "Book",

    hero_title_1: "Pain in your knee, back or joints?", hero_title_accent: "We can help.",
    hero_sub: "Doc.Sugo's Ortho Care treats bone, joint, back and sports pain. Friendly team. Easy booking. Care that's simple to understand.",
    cta_whatsapp: "WhatsApp Us Now", cta_call: "Call Now",
    trust_years: "Years Open", trust_patients: "Patients Helped", trust_rating: "Google Rating", trust_sameday: "Same Day",
    badge_experience: "12+ Years Experience", badge_free: "Free WhatsApp Booking",

    tag_treat: "🦴 What We Treat", head_treat: "Tap on your pain", sub_treat: "Simple care for the most common bone and joint problems.",
    tag_steps: "✅ Easy Steps", head_steps: "How your visit works", sub_steps: "Four simple steps. No confusing process.",
    tag_why: "💚 Why Families Trust Us", head_why: "Care made simple for everyone",
    tag_reviews: "⭐ Happy Patients", head_reviews: "What people say about us",
    tag_blog: "📖 Health & Research", head_blog: "Simple health tips and clinical research, explained", sub_blog: "Tap any card to read more.",
    tag_ready: "📅 Ready When You Are", head_ready: "Book your visit in under a minute", sub_ready: "WhatsApp us, call us, or fill our simple form — 100% free, no app to download.",
    btn_see_services: "See All Services", btn_see_articles: "See All Articles", btn_all_reviews: "Read All Reviews",
    btn_book_appt: "Book Appointment", btn_call_clinic: "Call Clinic",

    tag_doctor: "👨‍⚕️ Meet Your Doctor", btn_doctor_profile: "Read Full Profile & Awards",

    tag_about: "👨‍⚕️ About Us", head_about: "Meet Dr. Sudarsana Gopalan N & Our Care Team", sub_about: "Get to know the people looking after your bones, joints and recovery.",
    tag_awards: "🏆 Awards & Recognition", head_awards: "Achievements our patients trust",
    tag_press: "📰 In the Press", head_press: "Featured articles & publications", sub_press: "Research contributions and media mentions.",
    tag_promise: "🤝 Our Promise", head_promise: "What guides our care",
    btn_book_visit: "Book a Visit", btn_call_the_clinic: "Call the Clinic",

    tag_services: "🦴 Our Services", head_services: "Every service, explained simply", sub_services: "Tap \"Book This Service\" on any card to go straight to booking.",
    tag_faq: "❓ Common Questions", head_faq: "Questions people ask us", btn_book_service: "Book This Service",
    tag_not_sure: "📅 Not sure which service?", head_not_sure: "Just tell us what hurts — we'll guide you",

    head_blog_page: "Patient education & clinical research, in plain language",
    sub_blog_page: "Short health tips for everyday questions, and deeper research-based articles for readers who want more detail.",
    filter_all: "All Articles", filter_tips: "Health Tips", filter_research: "🔬 Research",
    tag_worried: "Still worried about your pain?", head_worried: "Talk to our team directly",

    tag_reviews_page: "⭐ Patient Reviews", head_reviews_page: "What our patients say", sub_reviews_page: "Real feedback, shared with permission.",
    btn_read_google: "Read on Google", btn_write_review: "Write a Review",
    tag_feel_better: "📅 Ready to feel better?", head_feel_better: "Book your visit today",

    tag_book: "📅 Book an Appointment", head_book: "Tell us what hurts. We'll take it from there.",
    sub_book: "Call, WhatsApp or fill the form below — pick a day and time that works for you.",
    card_call: "Call Us", card_email: "Email Us", card_visit: "Visit Us",
    tag_advanced: "📝 Advanced Booking", head_advanced: "Pick a day, a time, and you're done",
    sub_advanced: "We reply within 24 hours to confirm. Choose WhatsApp for the fastest reply.",
    badge_free_book: "100% Free to Book", badge_no_app: "No App Download", badge_receipt: "Instant Confirmation Receipt",
    label_name: "Your Name", label_phone: "Phone Number", label_email_opt: "Email (optional — for a receipt)",
    label_hurts: "What Hurts?", label_day: "Choose a Day", label_time: "Choose a Time", label_more: "Tell Us More (optional)",
    btn_send_wa: "Send via WhatsApp", btn_send_email: "Send via Email",
    tag_find: "📍 Find Us", head_find: "Our clinic location",

    footer_tagline: "Simple, caring treatment for bone, joint and back pain in Chennai — backed by an experienced clinical team.",
    footer_quick_links: "Quick Links", footer_contact: "Contact Us", footer_staff: "Staff login",

    err_title: "This page took a wrong turn.", err_sub: "The page you're looking for doesn't exist or may have moved. Let's get you back on track.",
    btn_back_home: "Back to Home",

    chat_title: "Quick Help Assistant", chat_sub: "Usually replies instantly",
    chat_placeholder: "Type a question…"
  },
  ta: {
    nav_home: "முகப்பு", nav_about: "எங்களை பற்றி", nav_services: "சேவைகள்", nav_reviews: "விமர்சனங்கள்",
    nav_blog: "ஆரோக்கியம் & ஆராய்ச்சி", nav_contact: "தொடர்பு", nav_call: "அழை", nav_book: "பதிவு",

    hero_title_1: "முழங்கால், முதுகு அல்லது மூட்டு வலியா?", hero_title_accent: "நாங்கள் உதவுவோம்.",
    hero_sub: "டாக். சுகோ ஆர்த்தோ கேர் எலும்பு, மூட்டு, முதுகு மற்றும் விளையாட்டு காயங்களுக்கு சிகிச்சை அளிக்கிறது. எளிதான முன்பதிவு.",
    cta_whatsapp: "வாட்ஸ்அப் மூலம் பதிவு", cta_call: "இப்போது அழைக்கவும்",
    trust_years: "ஆண்டுகள்", trust_patients: "நோயாளிகள்", trust_rating: "கூகிள் மதிப்பீடு", trust_sameday: "அதே நாள்",
    badge_experience: "12+ ஆண்டுகள் அனுபவம்", badge_free: "இலவச வாட்ஸ்அப் பதிவு",

    tag_treat: "🦴 நாங்கள் சிகிச்சை அளிப்பவை", head_treat: "உங்கள் வலியைத் தேர்ந்தெடுக்கவும்", sub_treat: "எலும்பு மற்றும் மூட்டு பிரச்சனைகளுக்கு எளிய சிகிச்சை.",
    tag_steps: "✅ எளிய படிகள்", head_steps: "உங்கள் வருகை எப்படி நடைபெறும்", sub_steps: "நான்கு எளிய படிகள். குழப்பம் இல்லை.",
    tag_why: "💚 குடும்பங்கள் நம்புவது ஏன்", head_why: "அனைவருக்கும் எளிதான சிகிச்சை",
    tag_reviews: "⭐ மகிழ்ச்சியான நோயாளிகள்", head_reviews: "மக்கள் என்ன சொல்கிறார்கள்",
    tag_blog: "📖 ஆரோக்கியம் & ஆராய்ச்சி", head_blog: "எளிய ஆரோக்கிய குறிப்புகள் மற்றும் மருத்துவ ஆராய்ச்சி", sub_blog: "மேலும் படிக்க அட்டையை தட்டவும்.",
    tag_ready: "📅 நாங்கள் தயார்", head_ready: "ஒரு நிமிடத்தில் உங்கள் வருகையை பதிவு செய்யுங்கள்", sub_ready: "வாட்ஸ்அப், அழைப்பு அல்லது படிவம் — 100% இலவசம், ஆப் தேவையில்லை.",
    btn_see_services: "அனைத்து சேவைகளும்", btn_see_articles: "அனைத்து கட்டுரைகளும்", btn_all_reviews: "அனைத்து விமர்சனங்களும்",
    btn_book_appt: "பதிவு செய்யுங்கள்", btn_call_clinic: "கிளினிக்கை அழைக்கவும்",

    tag_doctor: "👨‍⚕️ உங்கள் மருத்துவரை சந்திக்கவும்", btn_doctor_profile: "முழு சுயவிவரம் & விருதுகள்",

    tag_about: "👨‍⚕️ எங்களை பற்றி", head_about: "டாக். சுகோ மற்றும் எங்கள் குழுவை சந்திக்கவும்", sub_about: "உங்கள் எலும்பு, மூட்டு பராமரிப்பு குழுவை அறிந்து கொள்ளுங்கள்.",
    tag_awards: "🏆 விருதுகள் & அங்கீகாரம்", head_awards: "நோயாளிகள் நம்பும் சாதனைகள்",
    tag_press: "📰 ஊடகங்களில்", head_press: "கட்டுரைகள் & வெளியீடுகள்", sub_press: "ஆராய்ச்சி பங்களிப்புகள் மற்றும் ஊடக குறிப்புகள்.",
    tag_promise: "🤝 எங்கள் உறுதிமொழி", head_promise: "எங்கள் பராமரிப்பின் அடிப்படைகள்",
    btn_book_visit: "வருகையை பதிவு செய்யுங்கள்", btn_call_the_clinic: "கிளினிக்கை அழைக்கவும்",

    tag_services: "🦴 எங்கள் சேவைகள்", head_services: "ஒவ்வொரு சேவையும் எளிமையாக", sub_services: "பதிவு செய்ய அட்டையை தட்டவும்.",
    tag_faq: "❓ பொதுவான கேள்விகள்", head_faq: "மக்கள் கேட்கும் கேள்விகள்", btn_book_service: "இந்த சேவையை பதிவு செய்யுங்கள்",
    tag_not_sure: "📅 எது வேண்டும் என தெரியவில்லையா?", head_not_sure: "என்ன வலிக்கிறது என சொல்லுங்கள்",

    head_blog_page: "எளிய மொழியில் நோயாளி கல்வி & மருத்துவ ஆராய்ச்சி",
    sub_blog_page: "அன்றாட கேள்விகளுக்கான குறிப்புகள் மற்றும் விரிவான ஆராய்ச்சி கட்டுரைகள்.",
    filter_all: "அனைத்து கட்டுரைகள்", filter_tips: "ஆரோக்கிய குறிப்புகள்", filter_research: "🔬 ஆராய்ச்சி",
    tag_worried: "இன்னும் கவலையா?", head_worried: "எங்கள் குழுவுடன் நேரடியாக பேசுங்கள்",

    tag_reviews_page: "⭐ நோயாளி விமர்சனங்கள்", head_reviews_page: "எங்கள் நோயாளிகள் என்ன சொல்கிறார்கள்", sub_reviews_page: "அனுமதியுடன் பகிரப்பட்ட உண்மையான கருத்துக்கள்.",
    btn_read_google: "கூகுளில் படிக்க", btn_write_review: "விமர்சனம் எழுதவும்",
    tag_feel_better: "📅 இப்போது நலமாக உணர தயாரா?", head_feel_better: "இன்றே பதிவு செய்யுங்கள்",

    tag_book: "📅 பதிவு செய்யுங்கள்", head_book: "என்ன வலிக்கிறது என சொல்லுங்கள்.",
    sub_book: "அழைக்கவும், வாட்ஸ்அப் செய்யவும் அல்லது கீழே உள்ள படிவத்தை நிரப்பவும்.",
    card_call: "அழைக்கவும்", card_email: "மின்னஞ்சல்", card_visit: "வருகை தரவும்",
    tag_advanced: "📝 மேம்பட்ட பதிவு", head_advanced: "ஒரு நாள், நேரத்தை தேர்ந்தெடுக்கவும்",
    sub_advanced: "24 மணி நேரத்திற்குள் பதிலளிப்போம். வேகமான பதிலுக்கு வாட்ஸ்அப் தேர்ந்தெடுக்கவும்.",
    badge_free_book: "100% இலவச பதிவு", badge_no_app: "ஆப் தேவையில்லை", badge_receipt: "உடனடி உறுதிப்படுத்தல்",
    label_name: "உங்கள் பெயர்", label_phone: "தொலைபேசி எண்", label_email_opt: "மின்னஞ்சல் (விருப்பம்)",
    label_hurts: "என்ன வலிக்கிறது?", label_day: "நாளைத் தேர்ந்தெடுக்கவும்", label_time: "நேரத்தைத் தேர்ந்தெடுக்கவும்", label_more: "மேலும் விவரங்கள் (விருப்பம்)",
    btn_send_wa: "வாட்ஸ்அப் மூலம் அனுப்பவும்", btn_send_email: "மின்னஞ்சல் மூலம் அனுப்பவும்",
    tag_find: "📍 எங்களை கண்டறியவும்", head_find: "எங்கள் கிளினிக் இருப்பிடம்",

    footer_tagline: "சென்னையில் எலும்பு, மூட்டு மற்றும் முதுகு வலிக்கான எளிய, அன்பான சிகிச்சை.",
    footer_quick_links: "விரைவு இணைப்புகள்", footer_contact: "தொடர்பு கொள்ள", footer_staff: "பணியாளர் உள்நுழைவு",

    err_title: "இந்த பக்கம் தவறான திசையில் சென்றது.", err_sub: "நீங்கள் தேடும் பக்கம் இல்லை அல்லது நகர்த்தப்பட்டிருக்கலாம்.",
    btn_back_home: "முகப்புக்கு திரும்பு",

    chat_title: "விரைவு உதவி உதவியாளர்", chat_sub: "உடனடியாக பதிலளிக்கும்",
    chat_placeholder: "ஒரு கேள்வியை தட்டச்சு செய்யவும்…"
  }
};

function initLanguageToggle(){
  if (typeof SITE_CONFIG === 'undefined' || !SITE_CONFIG.ENABLE_LANGUAGE_TOGGLE) return;
  const toggles = document.querySelectorAll('.lang-toggle');
  if (!toggles.length) return;

  function getSavedLang(){
    try { return localStorage.getItem('docsugo_lang'); } catch (err) { return null; }
  }
  function saveLang(lang){
    try { localStorage.setItem('docsugo_lang', lang); } catch (err) { /* private-browsing etc — ignore */ }
  }

  const saved = getSavedLang() || SITE_CONFIG.DEFAULT_LANGUAGE || 'en';
  applyLang(saved);

  toggles.forEach(toggle => {
    toggle.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        saveLang(lang);
        applyLang(lang);
      });
    });
  });
}
function applyLang(lang){
  const dict = I18N[lang] || I18N.en;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll('.lang-toggle').forEach(toggle => {
    toggle.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  });
  document.documentElement.setAttribute('lang', lang === 'ta' ? 'ta' : 'en');
}

/* ===== About page: doctor, awards, press — all driven by SITE_CONFIG ===== */
function initAbout(){
  const root = document.getElementById('doctorInfo');
  if (!root || typeof SITE_CONFIG === 'undefined') return;
  const d = SITE_CONFIG.DOCTOR;

  document.getElementById('doctorName').textContent = d.name;
  document.getElementById('doctorCred').textContent = d.credentials;
  document.getElementById('doctorExp').textContent = d.experience + ' experience';

  const bioWrap = document.getElementById('doctorBio');
  if (bioWrap && d.bioParagraphs && d.bioParagraphs.length) {
    bioWrap.innerHTML = '';
    d.bioParagraphs.forEach((text, i) => {
      const p = document.createElement('p');
      p.className = 'doctor-bio-para' + (i === 0 ? '' : ' extra-para');
      p.textContent = text;
      bioWrap.appendChild(p);
    });
    if (d.bioParagraphs.length > 1) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'bio-toggle';
      toggle.textContent = 'Read full profile';
      toggle.addEventListener('click', () => {
        const isOpen = bioWrap.classList.toggle('bio-expanded');
        toggle.textContent = isOpen ? 'Show less' : 'Read full profile';
      });
      bioWrap.appendChild(toggle);
    }
  }

  const specWrap = document.getElementById('doctorSpecialties');
  if (specWrap) {
    d.specialties.forEach(s => {
      const pill = document.createElement('span');
      pill.className = 'spec-pill';
      pill.textContent = s;
      specWrap.appendChild(pill);
    });
  }

  const awardsGrid = document.getElementById('awardsGrid');
  if (awardsGrid) {
    SITE_CONFIG.AWARDS.forEach(a => {
      const card = document.createElement('div');
      card.className = 'award-card reveal in';
      card.innerHTML = `
        <svg viewBox="0 0 24 24" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/><path d="m9 14-2 7 5-3 5 3-2-7"/></svg>
        <h4>${a.title}</h4>
        <p>${a.org}</p>`;
      awardsGrid.appendChild(card);
    });
  }

  const pressList = document.getElementById('pressList');
  if (pressList) {
    SITE_CONFIG.PRESS.forEach(p => {
      const item = document.createElement('a');
      item.className = 'press-item';
      item.href = p.url;
      item.target = '_blank';
      item.rel = 'noopener';
      item.innerHTML = `
        <div><div class="press-outlet">${p.outlet}</div><div class="press-title">${p.title}</div></div>
        <svg class="press-arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg>`;
      pressList.appendChild(item);
    });
  }
}
