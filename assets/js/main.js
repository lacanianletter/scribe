/* ==========================================================
   Λογική του ιστότοπου (δίγλωσσος: αγγλικά / ελληνικά)
   Το περιεχόμενο βρίσκεται στο content.js και τα κείμενα διεπαφής στο i18n.js.
   ========================================================== */
(() => {
  'use strict';

  /* Προεπισκόπηση από τη σελίδα διαχείρισης: αν είναι ενεργή, χρησιμοποιείται το πρόχειρο
     που είναι αποθηκευμένο σε αυτόν τον browser αντί για το content.js. */
  function loadContent() {
    try {
      if (localStorage.getItem('siteAdminPreview') === '1') {
        const draft = JSON.parse(localStorage.getItem('siteAdminPreviewData'));
        if (draft && Array.isArray(draft.POSTS)) return { content: draft, preview: true };
      }
    } catch (e) {}
    return { content: window.SITE_CONTENT, preview: false };
  }
  const { content: CONTENT, preview: IS_PREVIEW } = loadContent();
  const { SITE, POSTS } = CONTENT;
  // Πρόχειρα (status: 'draft') δεν εμφανίζονται, εκτός από την προεπισκόπηση της διαχείρισης
  const visible = x => IS_PREVIEW || x.status !== 'draft';
  const PUBLICATIONS = (CONTENT.PUBLICATIONS || []).filter(visible);
  const BOOKS = (CONTENT.BOOKS || []).filter(visible);
  const UI = window.SITE_I18N;

  /* ---------- Γλώσσα ----------
     Σειρά προτεραιότητας: ?lang=el στη διεύθυνση, αποθηκευμένη επιλογή του επισκέπτη, αγγλικά. */
  const LANGS = ['en', 'el'];
  const DEFAULT_LANG = 'en';

  function detectLang() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(fromUrl)) {
      try { localStorage.setItem('lang', fromUrl); } catch (e) {}
      return fromUrl;
    }
    try {
      const saved = localStorage.getItem('lang');
      if (LANGS.includes(saved)) return saved;
    } catch (e) {}
    return DEFAULT_LANG;
  }
  const LANG = detectLang();
  const LOCALE = LANG === 'el' ? 'el-GR' : 'en-GB';
  const OTHER = LANG === 'en' ? 'el' : 'en';

  // t(): επιστρέφει την τιμή στη σωστή γλώσσα για { en, el } ή την ίδια την τιμή
  const t = v => (v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'el' in v))
    ? (v[LANG] ?? v[DEFAULT_LANG]) : v;
  const ui = key => (UI[key] ? t(UI[key]) : key);
  // tb(): τα στοιχεία ενός βιβλίου (τίτλος, περιγραφή κ.λπ.) εμφανίζονται πάντα στη γλώσσα του βιβλίου,
  // όπως είναι στον εκδότη, ανεξάρτητα από τη γλώσσα του ιστότοπου
  // bt(): ο τίτλος βιβλίου όπως εμφανίζεται σε επικεφαλίδες (με την προαιρετική μορφοποίηση titleStyled)
  const bt = b => b.titleStyled || tb(b, b.title);
  const filled = x => x != null && x !== '' && !(Array.isArray(x) && !x.length);
  const tb = (b, v) => (v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'el' in v))
    ? [v[b.language], v[LANG], v[DEFAULT_LANG]].find(filled) ?? '' : v;

  // Σύνδεσμος για την ίδια σελίδα σε άλλη γλώσσα (κρατά π.χ. το ?id= του κειμένου)
  function langHref(to) {
    const url = new URL(location.href);
    url.searchParams.set('lang', to);
    return url.pathname.split('/').pop() + url.search + url.hash;
  }

  function switchLang(to) {
    try { localStorage.setItem('lang', to); } catch (e) {}
    const url = new URL(location.href);
    url.searchParams.set('lang', to);
    location.href = url.toString();
  }

  /* ---------- Βοηθητικά ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const fmtDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  /* Κείμενα blog: κάθε κείμενο είναι σε μία γλώσσα (p.language). Τα πρόχειρα (status: 'draft')
     δεν εμφανίζονται, εκτός από την προεπισκόπηση της διαχείρισης, όπου σημειώνονται ως πρόχειρα. */
  const isDraft = p => p.status === 'draft';
  const sortedPosts = () => POSTS.filter(p => IS_PREVIEW || !isDraft(p)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const pv = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.el || v.en || '') : (v || ''); // παλιά δίγλωσσα κείμενα
  const postText = p => {
    const b = p.body;
    if (Array.isArray(b)) return b.join(' ');
    const html = typeof b === 'object' && b ? (b.el || b.en || []).join?.(' ') ?? '' : (b || '');
    const d = document.createElement('div'); d.innerHTML = html.replace(/<\/(p|h2|h3|li|blockquote)>/gi, '$& '); return d.textContent;
  };
  const postHTML = p => {
    const b = p.body;
    if (typeof b === 'string') return b;
    const arr = Array.isArray(b) ? b : (b?.el || b?.en || []);
    return arr.map(par => `<p>${par}</p>`).join('');
  };
  // Παραπομπή: απλό κείμενο· *κείμενο* γίνεται πλάγια, οι αλλαγές γραμμής κρατιούνται
  const fmtCitation = c => String(c).trim()
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
  const postUrl = p => `post.html?id=${encodeURIComponent(p.id)}`;
  const draftTag = p => isDraft(p) ? ` <span class="draft-tag">Πρόχειρο</span>` : '';

  /* Σημαίες για την αλλαγή γλώσσας: country-flag-icons (3x2)
     https://github.com/catamphetamine/country-flag-icons
     Για τοπικά αρχεία, αποθηκεύστε τα GR.svg και GB.svg στο assets/img/flags/ και αλλάξτε το FLAG_BASE. */
  const FLAG_BASE = 'https://cdn.jsdelivr.net/npm/country-flag-icons/3x2/';
  const FLAG_CODE = { el: 'GR', en: 'GB' };
  const flag = lang => `<img class="flag" src="${FLAG_BASE}${FLAG_CODE[lang]}.svg" alt="" width="27" height="18">`;

  const NAV = [
    { key: 'home',  href: 'index.html' },
    { key: 'blog',  href: 'blog.html' },
    { key: 'pubs',  href: 'papers.html' },
    { key: 'books', href: 'books.html' },
    { key: 'about', href: 'index.html#about' }
  ];

  /* ---------- Στατικά κείμενα σελίδων ----------
     data-i18n="κλειδί"             → αλλάζει το περιεχόμενο
     data-i18n-attr="attr:κλειδί;…" → αλλάζει ιδιότητες (placeholder, aria-label, content) */
  function applyStatic() {
    document.documentElement.lang = LANG;
    $$('[data-i18n]').forEach(el => { if (UI[el.dataset.i18n]) el.innerHTML = ui(el.dataset.i18n); });
    $$('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, key] = pair.split(':').map(s => s.trim());
        if (UI[key]) el.setAttribute(attr, ui(key));
      });
    });
  }

  function fillSiteData() {
    $$('[data-site]').forEach(el => {
      const key = el.dataset.site;
      if (!(key in SITE)) return;
      el.textContent = t(SITE[key]);
      if (key === 'email') el.href = `mailto:${SITE.email}`;
      if (key === 'phone') el.href = `tel:${SITE.phone.replace(/\s/g, '')}`;
    });
  }

  /* ---------- Κεφαλίδα και υποσέλιδο ---------- */
  function renderHeader() {
    const el = $('#site-header');
    if (!el) return;
    const page = document.body.dataset.page;
    const links = NAV.map(n => {
      const active = n.key === page;
      return `<li class="nav-item"><a class="nav-link${active ? ' active' : ''}" href="${n.href}"${active ? ' aria-current="page"' : ''}>${ui('nav.' + n.key)}</a></li>`;
    }).join('');

    el.innerHTML = `
      <nav class="navbar navbar-expand-lg site-nav" aria-label="${ui('nav.label')}">
        <div class="container">
          <a class="navbar-brand brand-logo" href="index.html">
            <img src="assets/img/logo.png" alt="" width="91" height="50">
            <span class="brand-name">Scribe of the Letter</span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"
                  aria-controls="mainNav" aria-expanded="false" aria-label="${ui('nav.menu')}">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav ms-auto">${links}</ul>
            <div class="nav-actions">
              <a class="lang-switch" href="${langHref(OTHER)}" data-lang="${OTHER}" lang="${OTHER}" hreflang="${OTHER}"
                 title="${UI['langname.' + OTHER][OTHER]}" aria-label="${UI['langname.' + OTHER][OTHER]}">${flag(OTHER)}</a>
              <a class="btn btn-ink btn-sm" href="index.html#contact">${ui('nav.contact')}</a>
            </div>
          </div>
        </div>
      </nav>`;

    $('.lang-switch', el).addEventListener('click', e => {
      e.preventDefault();
      switchLang(e.currentTarget.dataset.lang);
    });
  }

  function renderFooter() {
    const el = $('#site-footer');
    if (!el) return;
    el.className = 'site-footer';
    const links = NAV.map(n => `<li><a href="${n.href}">${ui('nav.' + n.key)}</a></li>`).join('');
    el.innerHTML = `
      <div class="container">
        <nav aria-label="${ui('footer.sections')}">
          <ul class="footer-links list-unstyled">
            ${links}
            <li><a href="index.html#contact">${ui('nav.contact')}</a></li>
          </ul>
        </nav>
        <div class="footer-bottom">
          <p>${ui('footer.crisis')}</p>
          <p>© ${new Date().getFullYear()} ${t(SITE.name)}</p>
        </div>
      </div>`;
  }

  /* Η φόρμα επικοινωνίας μπαίνει μέσα στην ενότητα «Επικοινωνία» της αρχικής */
  function renderContactForm() {
    const slot = $('#contact-form-slot');
    if (!slot) return;
    slot.innerHTML = `
      <form class="contact-form" id="contact-form" novalidate>
        <input type="hidden" name="_subject" value="${ui('form.subject')}">
        <input type="hidden" name="language" value="${LANG}">
        <div class="visually-hidden" aria-hidden="true">
          <label for="cf-gotcha">Leave empty</label>
          <input type="text" id="cf-gotcha" name="_gotcha" tabindex="-1" autocomplete="off">
        </div>
        <div class="row g-3">
          <div class="col-sm-6">
            <label class="form-label" for="cf-name">${ui('form.name')}</label>
            <input class="form-control" id="cf-name" name="name" autocomplete="name" required>
          </div>
          <div class="col-sm-6">
            <label class="form-label" for="cf-email">${ui('form.email')}</label>
            <input class="form-control" id="cf-email" name="email" type="email" autocomplete="email" required>
          </div>
          <div class="col-12">
            <label class="form-label" for="cf-message">${ui('form.message')}</label>
            <textarea class="form-control" id="cf-message" name="message" rows="5" required></textarea>
          </div>
          <div class="col-12 d-flex flex-wrap align-items-center gap-3">
            <button type="submit" class="btn btn-ink">${ui('form.send')}</button>
            <p class="form-status mb-0" role="status" aria-live="polite"></p>
          </div>
        </div>
      </form>`;
  }

  /* ---------- Φόρμα επικοινωνίας ----------
     Με formEndpoint (π.χ. Formspree) στέλνει το μήνυμα απευθείας.
     Χωρίς formEndpoint ανοίγει το πρόγραμμα email του επισκέπτη με έτοιμο μήνυμα. */
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;
    const status = $('.form-status', form);
    const btn = $('button[type="submit"]', form);
    const setStatus = (html, kind = '') => { status.innerHTML = html; status.className = `form-status mb-0 ${kind}`; };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(form);
      if (fd.get('_gotcha')) return; // πιθανό spam
      const name = (fd.get('name') || '').trim();
      const email = (fd.get('email') || '').trim();
      const message = (fd.get('message') || '').trim();

      const checks = { name: !!name, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), message: !!message };
      let firstBad = null;
      Object.entries(checks).forEach(([key, ok]) => {
        const field = form.elements[key];
        field.classList.toggle('is-invalid', !ok);
        field.setAttribute('aria-invalid', String(!ok));
        if (!ok && !firstBad) firstBad = field;
      });
      if (firstBad) { setStatus(ui('form.invalid'), 'is-error'); firstBad.focus(); return; }

      if (!SITE.formEndpoint) {
        const subject = encodeURIComponent(`${ui('form.subject')}: ${name}`);
        const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
        location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
        setStatus(ui('form.mailto'));
        return;
      }

      btn.disabled = true;
      btn.textContent = ui('form.sending');
      try {
        const res = await fetch(SITE.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        setStatus(ui('form.success'), 'is-success');
      } catch (err) {
        setStatus(ui('form.error'), 'is-error');
      } finally {
        btn.disabled = false;
        btn.textContent = ui('form.send');
      }
    });
  }

  /* ---------- Blog ---------- */
  // Αν το κείμενο ξεκινά με εικόνα (αγνοώντας κενές γραμμές), αυτή γίνεται μικρογραφία στη λίστα
  function leadImage(p) {
    if (typeof p.body !== 'string' || !/<img/i.test(p.body)) return null;
    const d = document.createElement('div');
    d.innerHTML = p.body;
    for (const el of d.children) {
      const text = el.textContent.replace(/\u00a0/g, '').trim();
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (img) return text ? null : { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
      if (text) return null;
    }
    return null;
  }

  function postRow(p) {
    const lang = p.language || 'el';
    const img = leadImage(p);
    return `
      <li class="post-row">
        <div class="post-side">
          <time datetime="${p.date}" lang="${LANG}">${fmtDate(p.date)}</time>
          ${img ? `<a class="post-thumb" href="${postUrl(p)}" tabindex="-1" aria-hidden="true"><img src="${img.src}" alt="" loading="lazy"></a>` : ''}
        </div>
        <div lang="${lang}">
          <p class="post-cat" lang="${LANG}">${ui('cat.' + p.category)}${draftTag(p)}</p>
          <h3><a href="${postUrl(p)}">${pv(p.title)}</a></h3>
          <p>${pv(p.excerpt)}</p>
          <span class="post-meta" lang="${LANG}">${p.read} ${ui('blog.read')}</span>
        </div>
      </li>`;
  }

  function initHome() {
    const list = $('#latest-posts');
    if (list) list.innerHTML = sortedPosts().slice(0, 3).map(postRow).join('');
  }

  function initBlog() {
    const list = $('#post-list');
    if (!list) return;

    // Παλιοί σύνδεσμοι της μορφής blog.html#id οδηγούν στη σελίδα του κειμένου
    if (location.hash) {
      const old = POSTS.find(p => p.id === decodeURIComponent(location.hash.slice(1)));
      if (old) { location.replace(postUrl(old)); return; }
    }

    const filtersEl = $('#post-filters');
    const search = $('#post-search');
    const state = { cat: 'all', q: '' };
    const cats = ['all', ...new Set(sortedPosts().map(p => p.category))];

    filtersEl.innerHTML = cats.map(c =>
      `<button type="button" class="filter-btn" data-cat="${c}" aria-pressed="${c === 'all'}">${c === 'all' ? ui('blog.all') : ui('cat.' + c)}</button>`
    ).join('');

    function render() {
      const q = norm(state.q.trim());
      const items = sortedPosts().filter(p =>
        (state.cat === 'all' || p.category === state.cat) &&
        (!q || norm(pv(p.title) + ' ' + pv(p.excerpt) + ' ' + postText(p)).includes(q))
      );
      list.innerHTML = items.length
        ? items.map(postRow).join('')
        : `<li class="empty-state">${ui('blog.empty')} <button type="button" class="pub-toggle" id="reset-filters">${ui('blog.reset')}</button>.</li>`;
      $('#post-count').textContent = `${items.length} ${items.length === 1 ? ui('blog.one') : ui('blog.many')}`;
    }

    filtersEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.dataset.cat;
      $$('[data-cat]', filtersEl).forEach(b => b.setAttribute('aria-pressed', b === btn));
      render();
    });

    search.addEventListener('input', () => { state.q = search.value; render(); });

    list.addEventListener('click', e => {
      if (e.target.id !== 'reset-filters') return;
      state.cat = 'all'; state.q = ''; search.value = '';
      $$('[data-cat]', filtersEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === 'all'));
      render();
    });

    render();
  }

  /* ---------- Σελίδα κειμένου: post.html?id=… ---------- */
  function initPostPage() {
    const el = $('#post-page');
    if (!el) return;
    const posts = sortedPosts();                 // από το νεότερο στο παλαιότερο
    const id = new URLSearchParams(location.search).get('id');
    const i = posts.findIndex(p => p.id === id);
    const back = `<a class="post-back" href="blog.html">← ${ui('post.back')}</a>`;
    if (i === -1) {
      el.innerHTML = `<section class="page-head"><div class="container">${back}<h1>${ui('post.notFound')}</h1></div></section>`;
      return;
    }
    const p = posts[i];
    const newer = posts[i - 1];
    const older = posts[i + 1];
    const lang = p.language || 'el';
    const navLink = (q, dir) => q ? `
        <a class="post-nav-link post-nav-${dir}" href="${postUrl(q)}">
          <span class="post-nav-label">${dir === 'prev' ? '← ' + ui('post.prev') : ui('post.next') + ' →'}</span>
          <span class="post-nav-title" lang="${q.language || 'el'}">${pv(q.title)}</span>
        </a>` : '<span></span>';
    el.innerHTML = `
      <article>
        <header class="page-head post-head">
          <div class="container">
            <p class="mb-4">${back}</p>
            <p class="post-cat">${ui('cat.' + p.category)}${draftTag(p)}</p>
            <h1 lang="${lang}">${pv(p.title)}</h1>
            <p class="post-meta"><time datetime="${p.date}" lang="${LANG}">${fmtDate(p.date)}</time> · ${p.read} ${ui('blog.read')}</p>
          </div>
        </header>
        <div class="container pt-5 pb-5">
          <div class="post-body prose" lang="${lang}">${postHTML(p)}</div>
          ${String(p.citation || '').trim() ? `
          <aside class="post-citation" lang="${lang}">
            <p class="post-citation-label" lang="${LANG}">${ui('post.citation')}</p>
            <div class="post-citation-text">${/<[a-z][\s\S]*>/i.test(p.citation) ? p.citation : `<p>${fmtCitation(p.citation)}</p>`}</div>
          </aside>` : ''}
        </div>
      </article>
      <nav class="container pb-5" aria-label="${ui('post.navLabel')}">
        <div class="post-nav">
          ${navLink(older, 'prev')}
          <a class="btn btn-quiet post-nav-all" href="blog.html">${ui('post.back')}</a>
          ${navLink(newer, 'next')}
        </div>
      </nav>`;
  }

  /* ---------- Δημοσιεύσεις ---------- */
  // Σειρά: από το πιο πρόσφατο έτος· μέσα στο ίδιο έτος με τη σειρά του content.js
  const sortedPubs = () => PUBLICATIONS.map((p, i) => [p, i]).sort((x, y) => (y[0].year || 0) - (x[0].year || 0) || x[1] - y[1]).map(x => x[0]);
  const pubUrl = p => `paper.html?id=${encodeURIComponent(p.id)}`;
  const pubText = p => {
    const d = document.createElement('div'); d.innerHTML = String(p.body || '').replace(/<\/(p|h2|h3|li|blockquote)>/gi, '$& ');
    return d.textContent;
  };

  function initPublications() {
    const wrap = $('#pub-groups');
    if (!wrap) return;
    const filtersEl = $('#pub-filters');
    const types = ['all', ...new Set(sortedPubs().map(p => p.type))];
    let current = 'all';

    filtersEl.innerHTML = types.map(tp =>
      `<button type="button" class="filter-btn" data-type="${tp}" aria-pressed="${tp === 'all'}">${tp === 'all' ? ui('pubs.all') : ui('type.' + tp)}</button>`
    ).join('');

    function render() {
      const items = sortedPubs().filter(p => current === 'all' || p.type === current);
      const years = [...new Set(items.map(p => p.year))];
      wrap.innerHTML = items.length ? years.map(y => `
        <section class="pub-group row" aria-labelledby="y${y}">
          <div class="col-md-2"><h2 class="pub-year" id="y${y}">${y}</h2></div>
          <ul class="pub-list col-md-10">
            ${items.filter(p => p.year === y).map(p => `
              <li class="pub" lang="${p.language || 'el'}">
                <p class="pub-type" lang="${LANG}">${ui('type.' + p.type)}${draftTag(p)}</p>
                <h3><a href="${pubUrl(p)}">${pv(p.title)}</a></h3>
                ${p.source ? `<p class="pub-source">${pv(p.source)}</p>` : ''}
                ${p.abstract ? `<p class="pub-abstract pub-abstract-short">${pv(p.abstract)}</p>` : ''}
                <a class="pub-more" href="${pubUrl(p)}" lang="${LANG}">${ui('pubs.read')} →</a>
              </li>`).join('')}
          </ul>
        </section>`).join('') : `<p class="empty-state">${ui('pubs.empty')}</p>`;
    }

    filtersEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-type]');
      if (!btn) return;
      current = btn.dataset.type;
      $$('[data-type]', filtersEl).forEach(b => b.setAttribute('aria-pressed', b === btn));
      render();
    });

    render();
  }

  /* ---------- Σελίδα δημοσίευσης: paper.html?id=… ---------- */
  function initPubPage() {
    const el = $('#pub-page');
    if (!el) return;
    const pubs = sortedPubs();
    const id = new URLSearchParams(location.search).get('id');
    const i = pubs.findIndex(p => p.id === id);
    const back = `<a class="post-back" href="papers.html">← ${ui('pubs.back')}</a>`;
    if (i === -1) {
      el.innerHTML = `<section class="page-head"><div class="container">${back}<h1>${ui('pubs.notFound')}</h1></div></section>`;
      return;
    }
    const p = pubs[i];
    const prev = pubs[i + 1]; // παλαιότερη
    const next = pubs[i - 1]; // νεότερη
    const lang = p.language || 'el';
    const navLink = (q, dir) => q ? `
        <a class="post-nav-link post-nav-${dir}" href="${pubUrl(q)}">
          <span class="post-nav-label">${dir === 'prev' ? '← ' + ui('post.prev') : ui('post.next') + ' →'}</span>
          <span class="post-nav-title" lang="${q.language || 'el'}">${pv(q.title)}</span>
        </a>` : '<span></span>';
    const body = String(p.body || '').trim();
    el.innerHTML = `
      <article>
        <header class="page-head post-head">
          <div class="container">
            <p class="mb-4">${back}</p>
            <p class="post-cat">${ui('type.' + p.type)}${draftTag(p)}</p>
            <h1 lang="${lang}">${pv(p.title)}</h1>
            <p class="post-meta" lang="${lang}">${[pv(p.source), p.year].filter(Boolean).join(' · ')}</p>
            ${p.link ? `<p class="mt-3"><a class="btn btn-quiet" href="${p.link}" target="_blank" rel="noopener">${ui('pubs.source')} ↗</a></p>` : ''}
          </div>
        </header>
        <div class="container pt-5 pb-5">
          ${p.abstract ? `<div class="pub-abstract-full" lang="${lang}"><p class="pub-abstract-label" lang="${LANG}">${ui('pubs.abstract')}</p><p>${pv(p.abstract)}</p></div>` : ''}
          ${body ? `<div class="post-body prose" lang="${lang}">${body}</div>` : ''}
          ${p.requestFile !== false ? `
          <aside class="request-box" aria-labelledby="req-box-title">
            <h2 class="request-title" id="req-box-title">${ui('req.title')}</h2>
            <p>${ui('req.intro')}</p>
            <button type="button" class="btn btn-ink" data-bs-toggle="modal" data-bs-target="#requestModal">${ui('req.button')}</button>
          </aside>` : ''}
        </div>
      </article>
      <nav class="container pb-5" aria-label="${ui('pubs.navLabel')}">
        <div class="post-nav">
          ${navLink(prev, 'prev')}
          <a class="btn btn-quiet post-nav-all" href="papers.html">${ui('pubs.back')}</a>
          ${navLink(next, 'next')}
        </div>
      </nav>`;
    if (p.requestFile !== false) initRequestForm(p);
  }

  /* ---------- Αίτημα για το πλήρες κείμενο μιας δημοσίευσης ----------
     Στέλνεται όπως η φόρμα επικοινωνίας: μέσω SITE.formEndpoint (π.χ. Formspree)
     ή, αν δεν έχει οριστεί, με το πρόγραμμα email του επισκέπτη. */
  function initRequestForm(p) {
    const title = pv(p.title);
    const roles = ['req.roleStudent', 'req.roleClinician', 'req.roleResearcher', 'req.roleAnalyst'].map(ui);
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal fade" id="requestModal" tabindex="-1" aria-labelledby="requestModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header border-0 align-items-start">
              <div>
                <p class="post-cat mb-2">${ui('req.title')}</p>
                <h2 class="modal-title fs-4" id="requestModalTitle" lang="${p.language || 'el'}">${title}</h2>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${ui('close')}"></button>
            </div>
            <div class="modal-body">
              <form class="contact-form request-form" id="request-form" novalidate>
                <input type="hidden" name="_subject" value="${UI['req.subject'].el}: ${title.replace(/"/g, '&quot;')}">
                <input type="hidden" name="paper" value="${title.replace(/"/g, '&quot;')}">
                <input type="hidden" name="paper_url" value="${location.href.replace(/"/g, '&quot;')}">
                <input type="hidden" name="language" value="${LANG}">
                <div class="visually-hidden" aria-hidden="true">
                  <label for="rq-gotcha">Leave empty</label>
                  <input type="text" id="rq-gotcha" name="_gotcha" tabindex="-1" autocomplete="off">
                </div>
                <div class="mb-3">
                  <label class="form-label" for="rq-name">${ui('req.name')}</label>
                  <input class="form-control" id="rq-name" name="name" autocomplete="name" required>
                </div>
                <div class="mb-3">
                  <label class="form-label" for="rq-role">${ui('req.role')}</label>
                  <input class="form-control" id="rq-role" name="role" list="rq-roles" placeholder="${ui('req.rolePh')}" autocomplete="organization-title">
                  <datalist id="rq-roles">${roles.map(r => `<option value="${r}">`).join('')}</datalist>
                </div>
                <div class="mb-3">
                  <label class="form-label" for="rq-email">${ui('req.email')}</label>
                  <input class="form-control" id="rq-email" name="email" type="email" autocomplete="email" required>
                </div>
                <p class="form-hint mb-3">${ui('req.privacy')}</p>
                <div class="d-flex flex-wrap align-items-center gap-3">
                  <button type="submit" class="btn btn-ink">${ui('req.send')}</button>
                  <p class="form-status mb-0" role="status" aria-live="polite"></p>
                </div>
              </form>
              <div class="request-done" hidden>
                <p class="mb-4">${ui('req.success')}</p>
                <button type="button" class="btn btn-quiet" data-bs-dismiss="modal">${ui('close')}</button>
              </div>
            </div>
          </div>
        </div>
      </div>`);

    const modalEl = $('#requestModal');
    const form = $('#request-form');
    const status = $('.form-status', form);
    const btn = $('button[type="submit"]', form);
    const done = $('.request-done', modalEl);
    const setStatus = (html, kind = '') => { status.innerHTML = html; status.className = `form-status mb-0 ${kind}`; };

    modalEl.addEventListener('shown.bs.modal', () => $('#rq-name').focus());
    modalEl.addEventListener('hidden.bs.modal', () => {
      if (!done.hidden) { form.reset(); form.hidden = false; done.hidden = true; setStatus(''); }
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(form);
      if (fd.get('_gotcha')) return;
      const name = (fd.get('name') || '').trim();
      const role = (fd.get('role') || '').trim();
      const email = (fd.get('email') || '').trim();
      const checks = { name: !!name, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) };
      let firstBad = null;
      Object.entries(checks).forEach(([key, ok]) => {
        const field = form.elements[key];
        field.classList.toggle('is-invalid', !ok);
        field.setAttribute('aria-invalid', String(!ok));
        if (!ok && !firstBad) firstBad = field;
      });
      if (firstBad) { setStatus(ui('req.invalid'), 'is-error'); firstBad.focus(); return; }

      const showDone = () => { form.hidden = true; done.hidden = false; };
      if (!SITE.formEndpoint) {
        const subject = encodeURIComponent(`${UI['req.subject'].el}: ${title}`);
        const lines = [ui('req.mailIntro'), title, location.href, '', `${ui('req.name')}: ${name}`];
        if (role) lines.push(`${ui('req.roleShort')}: ${role}`);
        lines.push(`${ui('req.email')}: ${email}`);
        location.href = `mailto:${SITE.email}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`;
        setStatus(ui('form.mailto'));
        return;
      }
      btn.disabled = true;
      btn.textContent = ui('form.sending');
      try {
        const res = await fetch(SITE.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        showDone();
      } catch (err) {
        setStatus(ui('req.error'), 'is-error');
      } finally {
        btn.disabled = false;
        btn.textContent = ui('req.send');
      }
    });
  }


  /* ---------- Βιβλία ---------- */
  const drawnCover = b => `
    <div class="book-cover" style="--c:${b.color}" aria-hidden="true">
      <div><div class="t">${bt(b)}</div>${tb(b, b.subtitle) ? `<div class="s">${tb(b, b.subtitle)}</div>` : ''}</div>
      <div class="a">${tb(b, b.author)}</div>
    </div>`;

  const coverInner = b => b.image
    ? `<img class="book-img" src="${b.image}" alt="${ui('books.cover')}: ${tb(b, b.title)}" loading="lazy" data-book-id="${b.id}">`
    : drawnCover(b);
  // Το εξώφυλλο οδηγεί στη σελίδα του βιβλίου (εκτός από την ίδια τη σελίδα του βιβλίου)
  const cover = b => document.body.dataset.book !== undefined
    ? coverInner(b)
    : `<a class="cover-link" href="${bookUrl(b)}" aria-label="${ui('books.content')}: ${tb(b, b.title)}">${coverInner(b)}</a>`;

  // Αν μια εικόνα εξωφύλλου δεν φορτώσει, εμφανίζεται το σχεδιασμένο εξώφυλλο
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.matches('.book-img')) return;
    const b = BOOKS.find(x => x.id === img.dataset.bookId);
    if (b) img.outerHTML = drawnCover(b);
  }, true);

  const bookLang = b => ui('langname.' + b.language);
  const bookLine = b => [bookLang(b), b.year].filter(Boolean).join(', ');

  // Κουμπιά αγοράς: Lulu Direct (αν υπάρχει) ως κύριο, Lulu Bookstore ως δεύτερο
  const buyButtons = (b, withDetails = false) => {
    const details = withDetails
      ? `<button type="button" class="btn btn-quiet" data-book="${b.id}">${ui('books.details')}</button>
         <a class="btn btn-quiet" href="${bookUrl(b)}">${ui('books.content')}</a>` : '';
    const ebook = b.ebookLink
      ? `<a class="btn btn-quiet" href="${b.ebookLink}" target="_blank" rel="noopener">${ui('books.ebook')}</a>` : '';
    if (b.directLink) {
      return `${details}
        <a class="btn btn-ink" href="${b.directLink}" target="_blank" rel="noopener">${ui('books.buyDirect')}</a>
        <a class="btn btn-quiet" href="${b.link}" target="_blank" rel="noopener">${ui('books.bookstore')}</a>${ebook}`;
    }
    return `${details}
      <a class="btn btn-ink" href="${b.link}" target="_blank" rel="noopener">${ui('books.buyLulu')}</a>${ebook}`;
  };

  // Στα ελληνικά βιβλία εμφανίζεται δήλωση γλώσσας όταν ο ιστότοπος είναι στα αγγλικά (και αντίστροφα)
  const langNote = b => b.language !== LANG ? ` <span class="book-lang">(${bookLang(b)})</span>` : '';

  // Σύνδεσμος προς την έκδοση σε άλλη γλώσσα (π.χ. «Διαθέσιμο και στα αγγλικά»)
  const otherOf = b => b.otherEdition ? BOOKS.find(x => x.id === b.otherEdition) : null;
  const langInText = code => LANG === 'el' ? ui('langname.' + code).toLowerCase() : ui('langname.' + code);
  const editionLink = (b, cls = 'edition-link') => {
    const o = otherOf(b);
    if (!o) return '';
    const label = `${ui('book.otherEdition').replace('{lang}', langInText(o.language))}: ${bt(o)}`;
    return document.body.dataset.book !== undefined
      ? `<a class="${cls}" href="${bookUrl(o)}">${label}</a>`
      : `<button type="button" class="${cls}" data-book="${o.id}">${label}</button>`;
  };

  // Σελίδα κάθε βιβλίου: book.html?id=… (ένα πρότυπο για όλα τα βιβλία)
  const bookUrl = b => `book.html?id=${encodeURIComponent(b.id)}`;

  // Κοινό περιεχόμενο για το «Quick view» και τη σελίδα του βιβλίου
  function bookDetails(b) {
    return [
      ['book.author', tb(b, b.author)],
      ['book.credit', tb(b, b.credit)],
      ['book.publisher', t(b.publisher)],
      ['book.language', bookLang(b)],
      ['book.year', b.year],
      ['book.pages', b.pages],
      ['book.isbn', b.isbn],
      ['book.otherEditionLabel', otherOf(b) ? editionLink(b, 'edition-link edition-link-inline') : ''],
      ['book.avail', ui(b.directLink ? 'book.availDirect' : 'book.availLulu') + (b.ebookLink ? ui('book.availEbook') : '')]
    ].filter(([, v]) => v).map(([k, v]) => `<dt>${ui(k)}</dt><dd>${v}</dd>`).join('');
  }
  // Πίνακας περιεχομένων (σελίδα βιβλίου)
  const tocList = items => `<ol class="toc-list">${items.map(([num, title, sub]) => `
      <li>${num ? `<span class="toc-num">${num}</span>` : ''}<span class="toc-title">${title}</span>${sub ? tocList(sub) : ''}</li>`).join('')}</ol>`;
  // Περιγραφή βιβλίου: HTML (νέα μορφή) ή λίστα παραγράφων (παλιά μορφή)
  function bookDesc(b) {
    const d = tb(b, b.description);
    return Array.isArray(d) ? d.map(par => `<p>${par}</p>`).join('') : (d || '');
  }

  function bookExtra(b) {
    const pg = b.page || {};
    const pageText = String(b.pageText || '').trim();
    const tocData = (b.toc && b.toc.length) ? b.toc : (pg.toc || []);
    if (!pageText && !tocData.length && !(pg.about || []).length && !(pg.note || []).length) return '';
    const paras = list => (list || []).map(par => `<p>${par}</p>`).join('');
    const about = pageText
      ? `<div class="book-about post-body">${pageText}</div>`
      : (pg.about || []).length || (pg.note || []).length
        ? `<div class="book-about">${paras(pg.about)}${(pg.note || []).length ? `<div class="book-note">${paras(pg.note)}</div>` : ''}</div>` : '';
    const toc = tocData.length ? `
      <section class="book-toc" aria-labelledby="toc-title">
        <h2 class="section-title" id="toc-title">${UI['book.toc'][b.language] || ui('book.toc')}</h2>
        ${tocData.map(u => `
          <div class="toc-unit">
            <h3>${u.title}</h3>
            ${u.items ? tocList(u.items) : ''}
          </div>`).join('')}
      </section>` : '';
    const buy = `<div class="d-flex flex-wrap gap-2 book-buy-end">${buyButtons(b)}</div>`;
    return `<div class="book-extra">${about}${toc}${buy}</div>`;
  }

  function bookBody(b, extra = '') {
    return `
        <div class="row g-4">
          <div class="col-md-5">${cover(b)}</div>
          <div class="col-md-7 prose">
            ${bookDesc(b)}
            <dl class="book-details">${bookDetails(b)}</dl>
            <div class="d-flex flex-wrap gap-2">${buyButtons(b)}</div>
          </div>
        </div>${extra}`;
  }

  function initFeaturedBook() {
    const el = $('#featured-book');
    if (!el || !BOOKS.length) return;
    // Αν το πρώτο βιβλίο έχει έκδοση στη γλώσσα του επισκέπτη, προβάλλεται αυτή
    const first = BOOKS[0];
    const alt = otherOf(first);
    const b = (first.language !== LANG && alt && alt.language === LANG) ? alt : first;
    el.innerHTML = `
      <h2 class="section-title mb-4" id="book-title">${ui('books.featured')}</h2>
      <div class="row g-5 align-items-center">
        <div class="col-md-4"><div class="book-cover-sm mx-auto">${cover(b)}</div></div>
        <div class="col-md-8">
          <h3 class="featured-book-title">${bt(b)}${langNote(b)}</h3>
          ${tb(b, b.subtitle) ? `<p class="book-sub">${tb(b, b.subtitle)}</p>` : ''}
          <div class="prose"><p>${tb(b, b.short)}</p></div>
          ${otherOf(b) ? `<p><a class="edition-link" href="${bookUrl(otherOf(b))}">${ui('book.otherEdition').replace('{lang}', langInText(otherOf(b).language))}: ${bt(otherOf(b))}</a></p>` : ''}
          <div class="d-flex flex-wrap gap-3 mt-2">
            <a class="btn btn-quiet" href="${bookUrl(b)}">${ui('books.content')}</a>
            ${buyButtons(b)}
            <a class="btn btn-quiet" href="books.html">${ui('books.all')}</a>
          </div>
        </div>
      </div>`;
  }

  function initBooks() {
    const grid = $('#book-grid');
    if (!grid) return;
    grid.innerHTML = BOOKS.map(b => `
      <article class="col-sm-6 col-lg-4 book">
        ${cover(b)}
        <h2>${bt(b)}${draftTag(b)}</h2>
        ${tb(b, b.subtitle) ? `<p class="book-sub">${tb(b, b.subtitle)}</p>` : ''}
        <p>${tb(b, b.short)}</p>
        <p class="book-pub">${bookLine(b)}</p>
        ${editionLink(b)}
        <div class="d-flex flex-wrap gap-2">${buyButtons(b, true)}</div>
      </article>`).join('');

    const modalEl = $('#bookModal');
    modalEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-book]');
      if (btn) showBook(btn.dataset.book);
    });
    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-book]');
      if (btn) showBook(btn.dataset.book);
    });

    function showBook(id) {
      const b = BOOKS.find(x => x.id === id);
      if (!b) return;
      $('#bookModalTitle').innerHTML = bt(b);
      $('#bookModalSub').textContent = tb(b, b.subtitle) || '';
      $('#bookModalBody').innerHTML = bookBody(b);
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    // Άνοιγμα βιβλίου από σύνδεσμο, π.χ. books.html#therapy-or-truth
    if (location.hash) showBook(decodeURIComponent(location.hash.slice(1)));
  }

  function initBookPage() {
    const el = $('#book-page');
    if (!el) return;
    const id = new URLSearchParams(location.search).get('id');
    const b = BOOKS.find(x => x.id === id);
    if (!b) {
      el.innerHTML = `<section class="page-head"><div class="container">
        <p><a href="books.html">← ${ui('books.all')}</a></p>
        <h1>${ui('book.notFound')}</h1></div></section>`;
      return;
    }
    el.innerHTML = `
      <section class="page-head">
        <div class="container">
          <p class="book-back"><a href="books.html">← ${ui('books.all')}</a></p>
          <h1 lang="${b.language}">${bt(b)}${draftTag(b)}</h1>
          ${tb(b, b.subtitle) ? `<p class="book-sub" lang="${b.language}">${tb(b, b.subtitle)}</p>` : ''}
        </div>
      </section>
      <section class="container py-5 book-page" lang="${b.language}">${bookBody(b, bookExtra(b))}</section>`;
  }

  function renderPreviewBanner() {
    if (!IS_PREVIEW) return;
    const bar = document.createElement('div');
    bar.className = 'preview-banner';
    bar.setAttribute('role', 'status');
    bar.innerHTML = `<span>Προεπισκόπηση πρόχειρου από τη διαχείριση. Οι επισκέπτες βλέπουν ακόμα το δημοσιευμένο περιεχόμενο.</span>
      <button type="button" class="btn btn-sm btn-quiet">Τέλος προεπισκόπησης</button>`;
    bar.querySelector('button').addEventListener('click', () => {
      try { localStorage.removeItem('siteAdminPreview'); } catch (e) {}
      location.reload();
    });
    document.body.appendChild(bar);
  }

  /* ---------- Εκκίνηση ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    renderContactForm();
    applyStatic();
    fillSiteData();
    initHome();
    initFeaturedBook();
    initBlog();
    initPostPage();
    initPublications();
    initPubPage();
    initBooks();
    initBookPage();
    initContactForm();
    renderPreviewBanner();
  });
})();
