/* ==========================================================
   Διαχείριση περιεχομένου
   Διαβάζει το content.js, επιτρέπει επεξεργασία με φόρμες,
   κρατά πρόχειρο στον browser και εξάγει νέο content.js.
   ========================================================== */
(() => {
  'use strict';

  const I18N = window.SITE_I18N;
  const DRAFT_KEY = 'siteAdminDraft';
  const PREVIEW_FLAG = 'siteAdminPreview';
  const PREVIEW_DATA = 'siteAdminPreviewData';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del: k => { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Σχήματα φορμών ----------
     bi: σύντομο κείμενο σε δύο γλώσσες · bi-text: μεγαλύτερο κείμενο · bi-paras: παράγραφοι
     fallback: αν μείνει κενή η μία γλώσσα, στον ιστότοπο εμφανίζεται η άλλη */
  const fromI18n = prefix => Object.keys(I18N).filter(k => k.startsWith(prefix)).map(k => [k.slice(prefix.length), I18N[k].el]);

  const SCHEMAS = {
    posts: {
      collection: 'POSTS', singular: 'κείμενο', newTitle: 'Νέο κείμενο blog', editTitle: 'Επεξεργασία κειμένου',
      fields: [
        { key: 'title', label: 'Τίτλος', type: 'text', required: true },
        { key: 'language', label: 'Γλώσσα κειμένου', type: 'select', options: [['el', 'Ελληνικά'], ['en', 'English']], cols: 'col-6 col-lg-3' },
        { key: 'date', label: 'Ημερομηνία', type: 'date', required: true, cols: 'col-6 col-lg-3' },
        { key: 'category', label: 'Κατηγορία', type: 'select', options: fromI18n('cat.'), cols: 'col-6 col-lg-3' },
        { key: 'read', label: 'Λεπτά ανάγνωσης', hint: 'Κενό = αυτόματα.', type: 'number', cols: 'col-6 col-lg-3' },
        { key: 'excerpt', label: 'Σύντομη περίληψη', hint: 'Προαιρετικό. Εμφανίζεται στη λίστα κειμένων. Αν μείνει κενό, χρησιμοποιούνται οι πρώτες γραμμές του κειμένου.', type: 'textarea', rows: 2 },
        { key: 'body', label: 'Κείμενο', type: 'rich', required: true },
        { key: 'citation', label: 'Παραπομπή (citation)', hint: 'Προαιρετικό. Εμφανίζεται στο τέλος του κειμένου με την ένδειξη «Πηγή», π.χ. για απόσπασμα από βιβλίο. Για πλάγια, επιλέξτε τον τίτλο και πατήστε I (ή Cmd+I).', type: 'rich', mini: true }
      ]
    },
    pubs: {
      collection: 'PUBLICATIONS', singular: 'δημοσίευση', newTitle: 'Νέα δημοσίευση', editTitle: 'Επεξεργασία δημοσίευσης',
      fields: [
        { key: 'title', label: 'Τίτλος', type: 'text', required: true },
        { key: 'language', label: 'Γλώσσα', type: 'select', options: [['el', 'Ελληνικά'], ['en', 'English']], cols: 'col-6 col-lg-3' },
        { key: 'year', label: 'Έτος', type: 'number', required: true, cols: 'col-6 col-lg-3' },
        { key: 'type', label: 'Είδος', type: 'select', options: fromI18n('type.'), cols: 'col-12 col-lg-6' },
        { key: 'source', label: 'Πηγή', hint: 'Περιοδικό, τόμος και σελίδες, ή συνέδριο και πόλη.', type: 'text', half: true },
        { key: 'link', label: 'Εξωτερικός σύνδεσμος', hint: 'Προαιρετικό, π.χ. η σελίδα του περιοδικού ή ένα PDF.', type: 'url', half: true },
        { key: 'abstract', label: 'Περίληψη', hint: 'Προαιρετικό. Εμφανίζεται στη λίστα και πάνω από το κείμενο.', type: 'textarea', rows: 3 },
        { key: 'body', label: 'Κείμενο', hint: 'Προαιρετικό. Το κείμενο του άρθρου ή ένα απόσπασμα.', type: 'rich' },
        { key: 'requestFile', label: 'Κουμπί «Επικοινωνία με τον συγγραφέα» κάτω από το κείμενο', hint: 'Ο αναγνώστης ζητά το αρχείο του κειμένου συμπληρώνοντας ονοματεπώνυμο, ιδιότητα (προαιρετικό) και email. Το αίτημα έρχεται στο email σας όπως τα μηνύματα της φόρμας επικοινωνίας.', type: 'checkbox' }
      ]
    },
    books: {
      collection: 'BOOKS', singular: 'βιβλίο', newTitle: 'Νέο βιβλίο', editTitle: 'Επεξεργασία βιβλίου',
      fields: [
        { key: 'title', label: 'Τίτλος', type: 'text', required: true, half: true },
        { key: 'subtitle', label: 'Υπότιτλος', hint: 'Προαιρετικό.', type: 'text', half: true },
        { key: 'titleStyled', label: 'Τίτλος με μορφοποίηση (προαιρετικό)', hint: 'Για επικεφαλίδες, π.χ. The Image of <em>a</em> Voice. Αν μείνει κενό, χρησιμοποιείται ο τίτλος.', type: 'text' },
        { key: 'author', label: 'Συγγραφέας', type: 'text', required: true, half: true },
        { key: 'credit', label: 'Συνεργασία', hint: 'Προαιρετικό, π.χ. «Εικονογράφηση: …».', type: 'text', half: true },
        { key: 'language', label: 'Γλώσσα βιβλίου', type: 'select', options: [['el', 'Ελληνικά'], ['en', 'English']], cols: 'col-6 col-lg-3' },
        { key: 'year', label: 'Έτος', type: 'number', cols: 'col-6 col-lg-3' },
        { key: 'pages', label: 'Σελίδες', type: 'number', cols: 'col-6 col-lg-3' },
        { key: 'isbn', label: 'ISBN', type: 'text', cols: 'col-6 col-lg-3' },
        { key: 'otherEdition', label: 'Έκδοση σε άλλη γλώσσα', hint: 'Η σύνδεση γίνεται και προς τις δύο κατευθύνσεις.', type: 'select',
          options: () => [['', '(καμία)'], ...data.BOOKS.map(b => [b.id, label(b.title)])], half: true },
        { key: 'publisher', label: 'Εκδότης', type: 'text', cols: 'col-6 col-lg-3' },
        { key: 'color', label: 'Χρώμα εξωφύλλου', hint: 'Μόνο αν δεν φορτώσει η εικόνα.', type: 'color', cols: 'col-6 col-lg-3' },
        { key: 'image', label: 'Εικόνα εξωφύλλου', hint: 'Διεύθυνση εικόνας ή διαδρομή, π.χ. assets/img/book.jpg', type: 'image' },
        { key: 'link', label: 'Σύνδεσμος Lulu Bookstore', type: 'url', required: true },
        { key: 'ebookLink', label: 'Σύνδεσμος ebook', hint: 'Προαιρετικό. Αν υπάρχει, εμφανίζεται κουμπί «Ebook».', type: 'url', half: true },
        { key: 'directLink', label: 'Σύνδεσμος Lulu Direct', hint: 'Προαιρετικό. Όταν υπάρχει, γίνεται το κύριο κουμπί αγοράς.', type: 'url', half: true },
        { key: 'short', label: 'Σύντομη περιγραφή', hint: 'Μία ή δύο προτάσεις για τη λίστα βιβλίων και την αρχική.', type: 'textarea', rows: 2, required: true },
        { key: 'description', label: 'Περιγραφή', hint: 'Εμφανίζεται στο Quick view και δίπλα στο εξώφυλλο στη σελίδα Content.', type: 'rich' },
        { key: 'pageText', label: 'Κείμενο σελίδας Content', hint: 'Προαιρετικό. Εμφανίζεται στη σελίδα Content, κάτω από τα κουμπιά αγοράς.', type: 'rich' },
        { key: 'toc', label: 'Πίνακας περιεχομένων', hint: 'Προαιρετικό. Κάθε ενότητα ξεκινά με τον τίτλο της σε δική του γραμμή. Από κάτω, ένα κεφάλαιο ανά γραμμή, π.χ. «1. Introduction». Για υποενότητες βάλτε εσοχή με Tab ή δύο κενά. Αφήστε μια κενή γραμμή ανάμεσα στις ενότητες.', type: 'toc', rows: 14 }
      ]
    },
    site: {
      fields: [
        { key: 'name', label: 'Όνομα', type: 'bi', required: true, fallback: true },
        { key: 'initials', label: 'Αρχικά', hint: 'Εμφανίζονται στη θέση της φωτογραφίας.', type: 'bi', fallback: true },
        { key: 'role', label: 'Ιδιότητα', type: 'bi', required: true, fallback: true },
        { key: 'email', label: 'Email', type: 'email', half: true },
        { key: 'phone', label: 'Τηλέφωνο', type: 'text', half: true },
        { key: 'formEndpoint', label: 'Διεύθυνση αποστολής φόρμας', hint: 'Από υπηρεσία όπως το Formspree, π.χ. https://formspree.io/f/abcdwxyz. Αν μείνει κενό, η φόρμα ανοίγει το πρόγραμμα email του επισκέπτη.', type: 'url' },
        { key: 'blogUrl', label: 'Προσωπικό blog', type: 'url' }
      ]
    }
  };

  /* ---------- Κανονικοποίηση και καθαρισμός ---------- */
  const BI_TYPES = ['bi', 'bi-text'];
  const bi = v => (v == null || v === '') ? { en: '', el: '' }
    : typeof v === 'string' ? { en: v, el: v } : { en: v.en ?? '', el: v.el ?? '' };
  const paras = v => Array.isArray(v) ? { en: [...v], el: [...v] } : { en: [...(v?.en || [])], el: [...(v?.el || [])] };

  function normalizeItem(item, schema) {
    const out = { ...item };
    schema.fields.forEach(f => {
      if (BI_TYPES.includes(f.type)) out[f.key] = bi(item[f.key]);
      else if (f.type === 'bi-paras') out[f.key] = paras(item[f.key]);
      else if (f.type === 'checkbox') out[f.key] = item[f.key] !== false;
      else out[f.key] = item[f.key] ?? '';
    });
    return out;
  }

  // Πεδία που αφαιρέθηκαν οριστικά: σβήνονται και από παλιά πρόχειρα ή αρχεία
  const REMOVED_SITE_KEYS = ['address', 'mapLat', 'mapLon'];

  // Παλιά δίγλωσσα κείμενα blog: κρατιέται μία γλώσσα, το κείμενο γίνεται HTML
  const escHTML = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function migratePost(p) {
    const out = { ...p };
    const isBi = v => v && typeof v === 'object' && !Array.isArray(v);
    const lang = p.language || (isBi(p.title) ? (p.title.el ? 'el' : 'en') : 'el');
    out.language = lang;
    ['title', 'excerpt'].forEach(k => { if (isBi(p[k])) out[k] = p[k][lang] || p[k].el || p[k].en || ''; });
    const body = isBi(p.body) ? (p.body[lang]?.length ? p.body[lang] : (p.body.el || p.body.en || [])) : p.body;
    out.body = Array.isArray(body) ? body.map(par => `<p>${escHTML(par)}</p>`).join('') : (body || '');
    out.status = p.status === 'draft' ? 'draft' : 'published';
    out.citation = citationToHTML(p.citation);
    return out;
  }
  // Παλιά παραπομπή σε απλό κείμενο: *κείμενο* → πλάγια
  function citationToHTML(c) {
    const v = String(c || '').trim();
    if (!v || /<[a-z][\s\S]*>/i.test(v)) return v;
    return v.split(/\n+/).map(line => `<p>${escHTML(line).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</p>`).join('');
  }

  const STATUS_KINDS = ['posts', 'pubs', 'books']; // κάτι που έχει πρόχειρο / δημοσίευση
  const statusBadge = item => item.status === 'draft'
    ? '<span class="status-badge is-draft">Πρόχειρο</span>'
    : '<span class="status-badge is-live">Δημοσιευμένο</span>';
  const isBiVal = v => v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'el' in v);
  const pickLang = (v, l) => isBiVal(v) ? (v[l] || v.el || v.en || '') : v;
  const parasHTML = v => Array.isArray(v) ? v.map(par => `<p>${par}</p>`).join('') : (v || '');

  function migratePub(p) {
    const lang = p.language || (isBiVal(p.title) ? (p.title.el ? 'el' : 'en') : 'el');
    const out = { ...p, language: lang };
    ['title', 'source', 'abstract'].forEach(k => { out[k] = pickLang(p[k], lang) || ''; });
    out.body = parasHTML(pickLang(p.body, lang));
    out.link = p.link || '';
    out.status = p.status === 'draft' ? 'draft' : 'published';
    return out;
  }

  function migrateBook(b) {
    const lang = b.language || 'el';
    const out = { ...b, language: lang };
    ['title', 'subtitle', 'author', 'credit', 'short', 'publisher'].forEach(k => { out[k] = pickLang(b[k], lang) || ''; });
    out.description = parasHTML(pickLang(b.description, lang));
    const pg = b.page || {};
    if (!b.pageText && (pg.about || pg.note)) {
      out.pageText = parasHTML(pg.about || []) + ((pg.note || []).length ? '<p>&nbsp;</p>' + parasHTML(pg.note) : '');
    }
    out.pageText = out.pageText || '';
    out.toc = (b.toc && b.toc.length) ? b.toc : (pg.toc || []);
    delete out.page;
    out.status = b.status === 'draft' ? 'draft' : 'published';
    return out;
  }

  /* Πίνακας περιεχομένων ↔ κείμενο με εσοχές */
  const NUM_RE = /^((?:\d+\.)+\d*\.?|[IVXLC]+\.|[ivxlc]+\.|[A-Za-zΑ-Ωα-ω]\.)\s+(.*)$/;
  function tocToText(toc) {
    const lines = (items, depth) => (items || []).flatMap(([num, title, sub]) =>
      [`${'\t'.repeat(depth)}${num ? num + ' ' : ''}${title}`, ...lines(sub, depth + 1)]);
    return (toc || []).map(u => [u.title, ...lines(u.items, 0)].join('\n')).join('\n\n');
  }
  function textToToc(text) {
    return String(text || '').replace(/\r/g, '').split(/\n\s*\n/).map(block => {
      const rows = block.split('\n').filter(l => l.trim());
      if (!rows.length) return null;
      const unit = { title: rows.shift().trim() };
      const root = [];
      const stack = [{ depth: -1, list: root }];
      rows.forEach(line => {
        const ws = line.match(/^[\t ]*/)[0];
        const depth = (ws.match(/\t/g) || []).length + Math.floor(ws.replace(/\t/g, '').length / 2);
        const body = line.trim().replace(/\t+/g, ' ');
        const m = body.match(NUM_RE);
        const entry = m ? [m[1], m[2].trim()] : ['', body];
        while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
        const parent = stack[stack.length - 1];
        parent.list.push(entry);
        const children = [];
        stack.push({ depth, list: children, entry });
        entry.__children = children;
      });
      const strip = list => list.map(e => { const c = e.__children; delete e.__children; return c && c.length ? [e[0], e[1], strip(c)] : [e[0], e[1]]; });
      if (root.length) unit.items = strip(root);
      return unit;
    }).filter(Boolean);
  }

  function normalize(content) {
    const site = { ...(content.SITE || {}) };
    REMOVED_SITE_KEYS.forEach(k => delete site[k]);
    return {
      SITE: normalizeItem(site, SCHEMAS.site),
      POSTS: (content.POSTS || []).map(p => normalizeItem(migratePost(p), SCHEMAS.posts)),
      PUBLICATIONS: (content.PUBLICATIONS || []).map(p => normalizeItem(migratePub(p), SCHEMAS.pubs)),
      BOOKS: (content.BOOKS || []).map(b => normalizeItem(migrateBook(b), SCHEMAS.books))
    };
  }

  const autoExcerpt = text => {
    const words = text.split(/\s+/).filter(Boolean);
    return words.length > 35 ? words.slice(0, 35).join(' ') + '…' : words.join(' ');
  };
  const wordCount = arr => arr.join(' ').split(/\s+/).filter(Boolean).length;

  function cleanItem(item, schema) {
    const out = { ...item };
    schema.fields.forEach(f => {
      const v = item[f.key];
      if (BI_TYPES.includes(f.type)) {
        const o = { en: (v.en || '').trim(), el: (v.el || '').trim() };
        if (f.fallback) { if (!o.en) o.en = o.el; if (!o.el) o.el = o.en; }
        out[f.key] = o;
      } else if (f.type === 'bi-paras') {
        const o = { en: v.en.filter(Boolean), el: v.el.filter(Boolean) };
        if (f.fallback) { if (!o.en.length) o.en = o.el; if (!o.el.length) o.el = o.en; }
        out[f.key] = o;
      } else if (f.type === 'rich') {
        out[f.key] = window.RTE.sanitize(v || '');
      } else if (f.type === 'toc') {
        out[f.key] = Array.isArray(v) ? v : textToToc(v);
      } else if (f.type === 'color') {
        out[f.key] = String(v || '').trim().toUpperCase();
      } else if (f.type === 'checkbox') {
        out[f.key] = v !== false;
      } else if (f.type === 'number' || f.type === 'coord') {
        out[f.key] = v === '' || v == null ? null : Number(v);
      } else {
        out[f.key] = typeof v === 'string' ? v.trim() : v;
      }
    });
    return out;
  }

  function clean(d) {
    return {
      SITE: cleanItem(d.SITE, SCHEMAS.site),
      POSTS: d.POSTS.map(p => {
        const c = cleanItem(p, SCHEMAS.posts);
        const text = window.RTE.textOf(c.body);
        if (!c.read) c.read = Math.max(1, Math.round(wordCount([text]) / 200));
        if (!c.excerpt) c.excerpt = autoExcerpt(text);
        c.status = c.status === 'draft' ? 'draft' : 'published';
        return c;
      }),
      PUBLICATIONS: d.PUBLICATIONS.map(p => ({ ...cleanItem(p, SCHEMAS.pubs), status: p.status === 'draft' ? 'draft' : 'published' })),
      BOOKS: d.BOOKS.map(b => ({ ...cleanItem(b, SCHEMAS.books), status: b.status === 'draft' ? 'draft' : 'published' }))
    };
  }

  /* ---------- Κατάσταση ---------- */
  let PUBLISHED = normalize(clone(window.SITE_CONTENT));
  let publishedJSON = JSON.stringify(clean(PUBLISHED));
  let data;
  let startedFromDraft = false;
  try {
    const raw = store.get(DRAFT_KEY);
    data = raw ? normalize(JSON.parse(raw)) : clone(PUBLISHED);
    startedFromDraft = !!raw;
  } catch (e) { data = clone(PUBLISHED); }

  const isDirty = () => JSON.stringify(clean(data)) !== publishedJSON;

  function persist() {
    let ok = true;
    if (isDirty()) {
      ok = store.set(DRAFT_KEY, JSON.stringify(data));
    } else {
      store.del(DRAFT_KEY);
    }
    store.set(PREVIEW_DATA, JSON.stringify(clean(data)));
    updateStatus();
    return ok;
  }

  function updateStatus() {
    const el = $('#status');
    el.className = 'mb-0 ' + (isDirty() ? 'status-dirty' : 'status-clean');
    el.textContent = isDirty()
      ? 'Υπάρχουν αλλαγές που δεν έχουν δημοσιευτεί ακόμα. Πατήστε «Δημοσίευση στον ιστότοπο».'
      : 'Ο ιστότοπος είναι ενημερωμένος με όλες τις αλλαγές.';
    $('[data-count="posts"]').textContent = data.POSTS.length;
    $('[data-count="pubs"]').textContent = data.PUBLICATIONS.length;
    $('[data-count="books"]').textContent = data.BOOKS.length;
  }

  function toast(msg) {
    $('#toast-body').textContent = msg;
    bootstrap.Toast.getOrCreateInstance($('#toast'), { delay: 3500 }).show();
  }

  /* ---------- Βοηθητικά ταυτότητας ---------- */
  const GR = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
  const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[α-ως]/g, c => GR[c] || '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';

  function uniqueId(base, list, selfId) {
    let id = base, n = 2;
    while (list.some(x => x.id === id && x.id !== selfId)) id = `${base}-${n++}`;
    return id;
  }

  const label = v => (typeof v === 'string' ? v : (v?.el || v?.en || '')).trim() || '(χωρίς τίτλο)';
  const fmtDate = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('el-GR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

  /* ---------- Λίστες ---------- */
  function row(kind, item, meta, extra = '') {
    return `
      <li class="admin-row">
        <div class="admin-row-main">
          <p class="admin-row-title">${esc(label(item.title))}</p>
          <p class="admin-row-meta">${meta}</p>
        </div>
        <div class="admin-row-actions">
          ${extra}
          <button type="button" class="btn btn-quiet btn-sm" data-edit="${kind}" data-id="${esc(item.id)}">Επεξεργασία</button>
          <button type="button" class="btn btn-link btn-sm admin-delete" data-delete="${kind}" data-id="${esc(item.id)}">Διαγραφή</button>
        </div>
      </li>`;
  }

  const empty = text => `<li class="admin-empty">${text}</li>`;
  const optLabel = (schemaKey, fieldKey, value) => {
    const f = SCHEMAS[schemaKey].fields.find(x => x.key === fieldKey);
    const opts = typeof f.options === 'function' ? f.options() : f.options;
    return (opts.find(o => o[0] === value) || [, value])[1];
  };

  function renderLists() {
    const posts = [...data.POSTS].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('#list-posts').innerHTML = posts.length
      ? posts.map(p => row('posts', p, `${statusBadge(p)} ${fmtDate(p.date)} · ${esc(optLabel('posts', 'category', p.category))} · ${esc(optLabel('posts', 'language', p.language))}`)).join('')
      : empty('Δεν υπάρχουν κείμενα. Πατήστε «Νέο κείμενο» για να προσθέσετε το πρώτο.');

    const pubs = [...data.PUBLICATIONS].sort((a, b) => (b.year || 0) - (a.year || 0));
    $('#list-pubs').innerHTML = pubs.length
      ? pubs.map(p => row('pubs', p, `${statusBadge(p)} ${esc(p.year)} · ${esc(optLabel('pubs', 'type', p.type))} · ${esc(optLabel('pubs', 'language', p.language))}`)).join('')
      : empty('Δεν υπάρχουν δημοσιεύσεις. Πατήστε «Νέα δημοσίευση» για να προσθέσετε την πρώτη.');

    $('#list-books').innerHTML = data.BOOKS.length
      ? data.BOOKS.map((b, i) => {
          const move = `
            <button type="button" class="btn btn-quiet btn-sm" data-move="-1" data-id="${esc(b.id)}" ${i === 0 ? 'disabled' : ''} aria-label="Μετακίνηση πιο πάνω">↑</button>
            <button type="button" class="btn btn-quiet btn-sm" data-move="1" data-id="${esc(b.id)}" ${i === data.BOOKS.length - 1 ? 'disabled' : ''} aria-label="Μετακίνηση πιο κάτω">↓</button>`;
          const firstLive = data.BOOKS.find(x => x.status !== 'draft');
          const meta = statusBadge(b) + ' ' + [optLabel('books', 'language', b.language), b.year, firstLive === b ? 'Προβάλλεται στην αρχική' : '', b.directLink ? 'Lulu Direct' : ''].filter(Boolean).map(esc).join(' · ');
          const thumb = b.image ? `<img class="admin-thumb" src="${esc(b.image)}" alt="">` : `<span class="admin-thumb" style="background:${esc(b.color || '#2F5D62')}"></span>`;
          return row('books', b, meta, move).replace('<div class="admin-row-main">', `${thumb}<div class="admin-row-main">`);
        }).join('')
      : empty('Δεν υπάρχουν βιβλία. Πατήστε «Νέο βιβλίο» για να προσθέσετε το πρώτο.');

    updateStatus();
  }

  /* ---------- Φόρμες ---------- */
  function fieldHTML(f, value, prefix) {
    const id = `${prefix}-${f.key}`;
    const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    const hint = f.hint ? `<p class="form-hint" id="${id}-hint">${f.hint}</p>` : '';
    const described = f.hint ? ` aria-describedby="${id}-hint"` : '';
    const col = f.cols || (f.half ? 'col-md-6' : 'col-12');

    if (BI_TYPES.includes(f.type) || f.type === 'bi-paras') {
      const isArea = f.type !== 'bi';
      const rows = f.rows || 3;
      const val = lang => f.type === 'bi-paras' ? value[lang].join('\n\n') : value[lang];
      const input = lang => isArea
        ? `<textarea class="form-control" id="${id}-${lang}" name="${f.key}.${lang}" rows="${rows}" lang="${lang}"${described}>${esc(val(lang))}</textarea>`
        : `<input class="form-control" id="${id}-${lang}" name="${f.key}.${lang}" value="${esc(val(lang))}" lang="${lang}"${described}>`;
      return `
        <fieldset class="${col} admin-field" data-field="${f.key}">
          <legend>${f.label}${req}</legend>
          ${hint}
          <div class="row g-3">
            <div class="col-lg-6"><label class="lang-label" for="${id}-en">English</label>${input('en')}</div>
            <div class="col-lg-6"><label class="lang-label" for="${id}-el">Ελληνικά</label>${input('el')}</div>
          </div>
        </fieldset>`;
    }

    if (f.type === 'rich') {
      return `
        <div class="col-12 admin-field" data-field="${f.key}">
          <label class="form-label" id="${id}-label">${f.label}${req}</label>
          ${hint}
          <div id="${id}" data-rich="${f.key}"${f.mini ? ' data-mini="1"' : ''} aria-labelledby="${id}-label"></div>
        </div>`;
    }

    if (f.type === 'checkbox') {
      return `
        <div class="col-12 admin-field" data-field="${f.key}">
          <div class="form-check">
            <input class="form-check-input" type="checkbox" id="${id}" name="${f.key}"${value !== false ? ' checked' : ''}${described}>
            <label class="form-check-label" for="${id}">${f.label}</label>
          </div>
          ${hint}
        </div>`;
    }

    let control;
    if (f.type === 'toc') {
      control = `<textarea class="form-control toc-input" id="${id}" name="${f.key}" rows="${f.rows || 10}" spellcheck="false"${described}>${esc(tocToText(value))}</textarea>`;
    } else if (f.type === 'textarea') {
      control = `<textarea class="form-control" id="${id}" name="${f.key}" rows="${f.rows || 3}"${described}>${esc(value)}</textarea>`;
    } else if (f.type === 'select') {
      const opts = typeof f.options === 'function' ? f.options() : f.options;
      control = `<select class="form-select" id="${id}" name="${f.key}"${described}>${opts.map(([v, l]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    } else if (f.type === 'color') {
      control = `<input type="color" class="form-control form-control-color" id="${id}" name="${f.key}" value="${esc(value || '#2F5D62')}"${described}>`;
    } else if (f.type === 'image') {
      control = `
        <div class="d-flex gap-3 align-items-start">
          <input type="text" class="form-control" id="${id}" name="${f.key}" value="${esc(value)}"${described}>
          <img class="admin-thumb admin-thumb-lg" id="${id}-preview" src="${esc(value)}" alt="" ${value ? '' : 'hidden'}>
        </div>`;
    } else if (f.type === 'coord') {
      control = `<input type="text" inputmode="decimal" class="form-control" id="${id}" name="${f.key}" value="${esc(value ?? '')}"${described}>`;
    } else {
      const type = { number: 'number', date: 'date', url: 'url', email: 'email' }[f.type] || 'text';
      control = `<input type="${type}" class="form-control" id="${id}" name="${f.key}" value="${esc(value ?? '')}"${type === 'number' ? ' min="0"' : ''}${described}>`;
    }
    return `
      <div class="${col} admin-field" data-field="${f.key}">
        <label class="form-label" for="${id}">${f.label}${req}</label>
        ${control}
        ${hint}
      </div>`;
  }

  const editors = {}; // επεξεργαστές κειμένου της τρέχουσας φόρμας, ανά πεδίο
  function buildForm(container, schema, item, prefix, onChange = () => {}) {
    container.innerHTML = `<div class="row g-4">${schema.fields.map(f => fieldHTML(f, item[f.key], prefix)).join('')}</div>`;
    $$('[data-rich]', container).forEach(el => {
      editors[el.dataset.rich] = window.RTE.create(el, { html: item[el.dataset.rich], lang: item.language || 'el', onChange, mini: !!el.dataset.mini });
    });
    $$('.toc-input', container).forEach(ta => ta.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || e.shiftKey) return;
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b, value } = ta;
      ta.value = value.slice(0, a) + '\t' + value.slice(b);
      ta.selectionStart = ta.selectionEnd = a + 1;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    const langSel = $('[name="language"]', container);
    if (langSel) langSel.addEventListener('change', () => Object.values(editors).forEach(ed => ed.setLang(langSel.value)));
    const img = $(`#${prefix}-image`, container);
    if (img) {
      const prev = $(`#${prefix}-image-preview`, container);
      img.addEventListener('input', () => { prev.src = img.value; prev.hidden = !img.value; });
      prev.addEventListener('error', () => { prev.hidden = true; });
    }
  }

  function readForm(container, schema) {
    const out = {};
    schema.fields.forEach(f => {
      if (BI_TYPES.includes(f.type)) {
        out[f.key] = { en: container.querySelector(`[name="${f.key}.en"]`).value, el: container.querySelector(`[name="${f.key}.el"]`).value };
      } else if (f.type === 'bi-paras') {
        const split = s => s.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
        out[f.key] = { en: split(container.querySelector(`[name="${f.key}.en"]`).value), el: split(container.querySelector(`[name="${f.key}.el"]`).value) };
      } else if (f.type === 'rich') {
        out[f.key] = editors[f.key] ? editors[f.key].getHTML() : '';
      } else if (f.type === 'toc') {
        out[f.key] = textToToc(container.querySelector(`[name="${f.key}"]`).value);
      } else if (f.type === 'checkbox') {
        out[f.key] = container.querySelector(`[name="${f.key}"]`).checked;
      } else if (f.type === 'coord') {
        out[f.key] = container.querySelector(`[name="${f.key}"]`).value.trim().replace(',', '.');
      } else {
        out[f.key] = container.querySelector(`[name="${f.key}"]`).value;
      }
    });
    return out;
  }

  function validate(container, schema, values, { draft = false } = {}) {
    $$('.is-invalid', container).forEach(el => el.classList.remove('is-invalid'));
    const errors = [];
    schema.fields.forEach(f => {
      const v = values[f.key];
      let bad = false;
      if (f.required && !(draft && f.key !== 'title')) {
        if (BI_TYPES.includes(f.type)) bad = !v.en.trim() && !v.el.trim();
        else if (f.type === 'bi-paras') bad = !v.en.length && !v.el.length;
        else bad = !String(v ?? '').trim();
      }
      if (!bad && f.type === 'coord' && String(v).trim() && !isFinite(Number(String(v).replace(',', '.')))) bad = true;
      if (!bad && f.type === 'url' && v && !/^(https?:\/\/|\/|\.\/|[\w-]+\.html)/i.test(v)) bad = true;
      if (bad) {
        errors.push(f.label);
        $$(`[data-field="${f.key}"] .form-control, [data-field="${f.key}"] .form-select, [data-field="${f.key}"] .rte`, container).forEach(el => el.classList.add('is-invalid'));
      }
    });
    return errors;
  }

  /* ---------- Επεξεργασία ---------- */
  const modalEl = $('#editModal');
  const modal = () => bootstrap.Modal.getOrCreateInstance(modalEl);
  let editing = null; // { kind, id }

  function blankItem(kind) {
    const schema = SCHEMAS[kind];
    const item = normalizeItem({}, schema);
    if (kind === 'posts') {
      item.date = new Date().toISOString().slice(0, 10);
      item.category = schema.fields.find(f => f.key === 'category').options[0]?.[0] || '';
      item.language = 'el';
      item.status = 'draft';
    }
    if (kind === 'pubs') { item.year = new Date().getFullYear(); item.type = schema.fields.find(f => f.key === 'type').options[0]?.[0] || ''; item.language = 'el'; }
    if (kind === 'books') { item.language = 'el'; item.color = '#2F5D62'; item.toc = []; }
    if (STATUS_KINDS.includes(kind)) item.status = 'draft';
    return item;
  }

  // Κρατά τη σύνδεση εκδόσεων αμφίδρομη: αν το Α δείχνει στο Β, και το Β δείχνει στο Α
  function linkEditions(bookId) {
    const b = data.BOOKS.find(x => x.id === bookId);
    if (!b) return;
    data.BOOKS.forEach(x => { if (x.id !== b.otherEdition && x.otherEdition === b.id) x.otherEdition = ''; });
    if (b.otherEdition === b.id) b.otherEdition = '';
    const o = data.BOOKS.find(x => x.id === b.otherEdition);
    if (o) {
      data.BOOKS.forEach(x => { if (x.id !== b.id && x.otherEdition === o.id) x.otherEdition = ''; });
      o.otherEdition = b.id;
    }
  }

  let formDirty = false;
  let closingAfterSave = false;

  function setFooter(kind, item) {
    const isPost = STATUS_KINDS.includes(kind);
    const save = $('#btn-save'), draft = $('#btn-draft'), pub = $('#btn-publish'), st = $('#edit-status');
    save.hidden = isPost; save.disabled = isPost;
    draft.hidden = !isPost; pub.hidden = !isPost;
    st.innerHTML = '';
    if (!isPost) return;
    const live = item.status === 'published' && editing.id;
    draft.textContent = live ? 'Μετατροπή σε πρόχειρο' : 'Αποθήκευση ως πρόχειρο';
    pub.textContent = 'Δημοσίευση';
    st.innerHTML = editing.id
      ? `Κατάσταση: ${live ? '<span class="status-badge is-live">Δημοσιευμένο</span>' : '<span class="status-badge is-draft">Πρόχειρο</span>'}`
      : `<span class="status-badge is-draft">${{ posts: 'Νέο κείμενο', pubs: 'Νέα δημοσίευση', books: 'Νέο βιβλίο' }[kind]}</span>`;
  }

  function openEditor(kind, id) {
    const schema = SCHEMAS[kind];
    const list = data[schema.collection];
    const item = id ? clone(list.find(x => x.id === id)) : blankItem(kind);
    editing = { kind, id };
    $('#editTitle').textContent = id ? schema.editTitle : schema.newTitle;
    $('#edit-errors').classList.add('d-none');
    Object.keys(editors).forEach(k => delete editors[k]);
    buildForm($('#edit-fields'), schema, item, 'f', () => { formDirty = true; });
    // Κείμενα, δημοσιεύσεις και βιβλία: η επεξεργασία πιάνει όλη τη σελίδα
    const full = STATUS_KINDS.includes(kind);
    const dialog = modalEl.querySelector('.modal-dialog');
    dialog.classList.toggle('modal-fullscreen', full);
    dialog.classList.toggle('modal-xl', !full);
    modalEl.classList.toggle('is-page', full);
    setFooter(kind, item);
    formDirty = false;
    closingAfterSave = false;
    modal().show();
    // Το κουμπί «πίσω» του browser επιστρέφει στη λίστα
    if (location.hash !== '#edit') history.pushState({ adminEdit: true }, '', '#edit');
  }

  let closingFromBack = false;
  window.addEventListener('popstate', () => {
    if (!modalEl.classList.contains('show')) return;
    closingFromBack = true;
    modal().hide();
  });
  modalEl.addEventListener('hidden.bs.modal', () => {
    if (!closingFromBack && location.hash === '#edit') history.back();
    closingFromBack = false;
    setTimeout(() => window.scrollTo(0, listScrollY), 0);
  });
  let listScrollY = 0;
  modalEl.addEventListener('show.bs.modal', () => { listScrollY = window.scrollY; });

  $('#edit-form').addEventListener('input', () => { formDirty = true; });
  $('#edit-form').addEventListener('change', () => { formDirty = true; });

  // Ακύρωση: αν υπάρχουν αλλαγές, ζητείται επιβεβαίωση
  modalEl.addEventListener('hide.bs.modal', e => {
    if (closingAfterSave || !formDirty) return;
    if (!confirm('Να κλείσει χωρίς αποθήκευση; Οι αλλαγές σε αυτή τη σελίδα θα χαθούν.')) {
      e.preventDefault();
      // Αν πατήθηκε το «πίσω» του browser, μένουμε στη σελίδα επεξεργασίας
      if (closingFromBack) { history.pushState({ adminEdit: true }, '', '#edit'); closingFromBack = false; }
    }
  });

  $('#edit-form').addEventListener('submit', e => {
    e.preventDefault();
    const action = e.submitter?.dataset.action || 'save';
    const { kind, id } = editing;
    const hasStatus = STATUS_KINDS.includes(kind);
    if (hasStatus && action === 'save') return; // επιλέγεται ρητά πρόχειρο ή δημοσίευση
    const schema = SCHEMAS[kind];
    const list = data[schema.collection];
    const container = $('#edit-fields');
    const values = readForm(container, schema);
    if (hasStatus) values.status = action === 'publish' ? 'published' : 'draft';
    const errors = validate(container, schema, values, { draft: hasStatus && action === 'draft' });
    const box = $('#edit-errors');
    if (errors.length) {
      box.textContent = `Συμπληρώστε σωστά: ${errors.join(', ')}.`;
      box.classList.remove('d-none');
      box.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (id) {
      const idx = list.findIndex(x => x.id === id);
      list[idx] = { ...list[idx], ...values };
    } else {
      const titleText = typeof values.title === 'string' ? values.title : (values.title.en || values.title.el);
      const base = (kind === 'pubs' ? 'pub-' : '') + slugify(titleText);
      const item = { id: uniqueId(base, list), ...values };
      if (kind === 'books') list.push(item); else list.unshift(item);
    }
    if (kind === 'books') linkEditions(id || list[list.length - 1].id);
    if (!persist()) {
      alert('Η αποθήκευση στον browser απέτυχε, πιθανότατα επειδή οι εικόνες είναι πολλές ή μεγάλες. Αφαιρέστε κάποια εικόνα ή χρησιμοποιήστε διεύθυνση εικόνας αντί για αρχείο από τον υπολογιστή.');
    }
    renderLists();
    closingAfterSave = true;
    modal().hide();
    if (hasStatus) {
      toast(values.status === 'draft'
        ? 'Αποθηκεύτηκε ως πρόχειρο. Δεν εμφανίζεται στον ιστότοπο.'
        : 'Σημειώθηκε για δημοσίευση. Θα εμφανιστεί στον ιστότοπο μόλις πατήσετε «Δημοσίευση στον ιστότοπο».');
    } else {
      toast(id ? 'Οι αλλαγές αποθηκεύτηκαν στο πρόχειρο.' : `Το νέο ${schema.singular} προστέθηκε στο πρόχειρο.`);
    }
  });

  document.addEventListener('click', e => {
    const btnNew = e.target.closest('[data-new]');
    if (btnNew) return openEditor(btnNew.dataset.new);

    const btnEdit = e.target.closest('[data-edit]');
    if (btnEdit) return openEditor(btnEdit.dataset.edit, btnEdit.dataset.id);

    const btnDel = e.target.closest('[data-delete]');
    if (btnDel) {
      const schema = SCHEMAS[btnDel.dataset.delete];
      const list = data[schema.collection];
      const item = list.find(x => x.id === btnDel.dataset.id);
      if (!confirm(`Διαγραφή: «${label(item.title)}»;\nΗ διαγραφή ισχύει στον ιστότοπο όταν ανεβάσετε το νέο content.js.`)) return;
      list.splice(list.indexOf(item), 1);
      if (schema.collection === 'BOOKS') data.BOOKS.forEach(x => { if (x.otherEdition === item.id) x.otherEdition = ''; });
      persist(); renderLists();
      toast('Διαγράφηκε από το πρόχειρο.');
      return;
    }

    const btnMove = e.target.closest('[data-move]');
    if (btnMove) {
      const i = data.BOOKS.findIndex(b => b.id === btnMove.dataset.id);
      const j = i + Number(btnMove.dataset.move);
      if (j < 0 || j >= data.BOOKS.length) return;
      [data.BOOKS[i], data.BOOKS[j]] = [data.BOOKS[j], data.BOOKS[i]];
      persist(); renderLists();
    }
  });

  /* ---------- Στοιχεία ιστότοπου ---------- */
  function renderSiteForm() {
    const form = $('#site-form');
    buildForm(form, SCHEMAS.site, data.SITE, 's');
    form.insertAdjacentHTML('beforeend', `
      <div class="alert alert-danger d-none mt-3" id="site-errors" role="alert"></div>
      <div class="mt-4"><button type="submit" class="btn btn-ink">Αποθήκευση στοιχείων</button></div>`);
  }

  $('#site-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = readForm(form, SCHEMAS.site);
    const errors = validate(form, SCHEMAS.site, values);
    const box = $('#site-errors');
    if (errors.length) {
      box.textContent = `Συμπληρώστε σωστά: ${errors.join(', ')}.`;
      box.classList.remove('d-none');
      return;
    }
    box.classList.add('d-none');
    data.SITE = { ...data.SITE, ...values };
    persist();
    toast('Τα στοιχεία αποθηκεύτηκαν στο πρόχειρο.');
  });

  /* ---------- Εξαγωγή, φόρτωση, απόρριψη, προεπισκόπηση ---------- */
  function contentFileText() {
    const stamp = new Date().toLocaleString('el-GR');
    return `/* ==========================================================
   CONTENT / ΠΕΡΙΕΧΟΜΕΝΟ
   Δημιουργήθηκε από τη σελίδα διαχείρισης (admin.html) στις ${stamp}.
   Κάθε κείμενο ανά γλώσσα έχει τη μορφή { en: '...', el: '...' }.
   ========================================================== */
window.SITE_CONTENT = ${JSON.stringify(clean(data), null, 2)};
`;
  }

  function exportFile() {
    const text = contentFileText();
    const blob = new Blob([text], { type: 'text/javascript;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'content.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Το content.js κατέβηκε. Αντικαταστήστε με αυτό το assets/js/content.js και ανεβάστε το.');
  }

  $('#btn-export').addEventListener('click', exportFile);

  $('#btn-discard').addEventListener('click', () => {
    if (!isDirty()) return toast('Δεν υπάρχουν αλλαγές για απόρριψη.');
    if (!confirm('Απόρριψη όλων των αλλαγών και επιστροφή στο δημοσιευμένο content.js;')) return;
    data = clone(PUBLISHED);
    persist(); renderLists(); renderSiteForm();
    toast('Οι αλλαγές απορρίφθηκαν.');
  });

  $('#file-import').addEventListener('change', e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const sandbox = {};
        new Function('window', reader.result)(sandbox);
        const c = sandbox.SITE_CONTENT;
        if (!c || !Array.isArray(c.POSTS) || !Array.isArray(c.BOOKS)) throw new Error('bad');
        if (!confirm('Να αντικατασταθεί το τρέχον πρόχειρο με το περιεχόμενο αυτού του αρχείου;')) return;
        data = normalize(c);
        persist(); renderLists(); renderSiteForm();
        toast('Το αρχείο φορτώθηκε.');
      } catch (err) {
        alert('Το αρχείο δεν είναι έγκυρο content.js. Επιλέξτε το αρχείο assets/js/content.js του ιστότοπου ή ένα που κατεβάσατε από εδώ.');
      }
    };
    reader.readAsText(file, 'utf-8');
  });

  $('#btn-preview').addEventListener('click', () => {
    store.set(PREVIEW_DATA, JSON.stringify(clean(data)));
    if (!store.set(PREVIEW_FLAG, '1')) return alert('Ο browser δεν επιτρέπει την αποθήκευση για προεπισκόπηση.');
    window.open('index.html', '_blank');
  });

  /* ---------- Δημοσίευση απευθείας στον ιστότοπο (GitHub → Cloudflare Pages) ----------
     Το admin γράφει το content.js (και τις εικόνες που ανεβάσατε) στο repository του GitHub.
     Το Cloudflare Pages δημοσιεύει αυτόματα κάθε αλλαγή σε περίπου ένα λεπτό.
     Το κλειδί πρόσβασης (fine-grained token) αποθηκεύεται μόνο σε αυτόν τον browser. */
  const GH = { owner: 'lacanianletter', repo: 'scribe', branch: 'main', site: 'https://letter.com.cy' };
  const TOKEN_KEY = 'siteAdminGithubToken';
  const API = `https://api.github.com/repos/${GH.owner}/${GH.repo}`;
  const ghToken = () => store.get(TOKEN_KEY) || '';
  const TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('Admin ' + GH.repo)
    + '&description=' + encodeURIComponent('Δημοσίευση από το admin του ιστότοπου') + `&target_name=${GH.owner}&expires_in=365&contents=write`;

  async function gh(path, opts = {}, token = ghToken()) {
    const res = await fetch(API + path, {
      ...opts,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(opts.body ? { 'Content-Type': 'application/json' } : {})
      }
    });
    let body = null;
    try { body = await res.json(); } catch (e) {}
    return { status: res.status, ok: res.ok, body };
  }
  const ghError = r => r.status === 401 ? 'Το κλειδί πρόσβασης δεν είναι έγκυρο ή έχει λήξει. Φτιάξτε νέο και αποθηκεύστε το ξανά.'
    : r.status === 403 ? 'Το κλειδί δεν έχει δικαίωμα εγγραφής. Στο GitHub, το κλειδί πρέπει να έχει Contents: Read and write για το repository ' + GH.repo + '.'
    : r.status === 404 ? 'Δεν βρέθηκε το repository ' + GH.owner + '/' + GH.repo + ' ή το κλειδί δεν έχει πρόσβαση σε αυτό.'
    : r.status === 409 ? 'Το αρχείο άλλαξε στο GitHub την ίδια στιγμή. Δοκιμάστε ξανά.'
    : `Το GitHub απάντησε με σφάλμα (${r.status}). ${r.body?.message || ''}`;

  // UTF-8 → base64 (για το content.js)
  const toBase64 = text => {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  }

  // Τρέχον περιεχόμενο απευθείας από το GitHub (πιο πρόσφατο από τον ιστότοπο τα πρώτα λεπτά μετά από δημοσίευση)
  let remoteSha = null;
  async function loadRemoteContent() {
    const meta = await gh(`/contents/assets/js/content.js?ref=${GH.branch}`);
    if (!meta.ok) throw meta;
    const res = await fetch(`${API}/contents/assets/js/content.js?ref=${GH.branch}`, {
      headers: { Accept: 'application/vnd.github.raw+json', Authorization: `Bearer ${ghToken()}`, 'X-GitHub-Api-Version': '2022-11-28' }
    });
    if (!res.ok) throw { status: res.status };
    const sandbox = {};
    new Function('window', await res.text())(sandbox);
    if (!sandbox.SITE_CONTENT || !Array.isArray(sandbox.SITE_CONTENT.POSTS)) throw { status: 0 };
    return { sha: meta.body.sha, content: sandbox.SITE_CONTENT };
  }

  async function syncFromGitHub() {
    if (!ghToken()) return;
    try {
      const { sha, content } = await loadRemoteContent();
      remoteSha = sha;
      const remote = normalize(content);
      const remoteJSON = JSON.stringify(clean(remote));
      if (remoteJSON === publishedJSON) return;
      PUBLISHED = remote;
      publishedJSON = remoteJSON;
      if (!startedFromDraft || !store.get(DRAFT_KEY)) data = clone(PUBLISHED);
      persist(); renderLists(); renderSiteForm();
      toast('Φορτώθηκε η πιο πρόσφατη μορφή του περιεχομένου από το GitHub.');
    } catch (e) { /* αν αποτύχει, συνεχίζουμε με το περιεχόμενο του ιστότοπου */ }
  }

  async function putFile(path, base64, message, expectedSha) {
    const cur = await gh(`/contents/${path}?ref=${GH.branch}`);
    if (!cur.ok && cur.status !== 404) throw cur;
    if (expectedSha && cur.ok && cur.body.sha !== expectedSha &&
        !confirm('Το περιεχόμενο του ιστότοπου άλλαξε από άλλη συσκευή ή browser μετά το άνοιγμα αυτής της σελίδας.\nΑν συνεχίσετε, εκείνες οι αλλαγές θα αντικατασταθούν από τις δικές σας.\n\nΝα συνεχιστεί η δημοσίευση;')) {
      throw { cancelled: true };
    }
    const r = await gh(`/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify({ message, content: base64, branch: GH.branch, ...(cur.ok ? { sha: cur.body.sha } : {}) })
    });
    if (!r.ok) throw r;
    return r;
  }

  // Εικόνες που ανέβηκαν από τον υπολογιστή (data:image/...) γίνονται κανονικά αρχεία στο assets/img/uploads/
  const RICH_FIELDS = { POSTS: ['body'], PUBLICATIONS: ['body'], BOOKS: ['description', 'pageText'] };
  async function uploadEmbeddedImages(setMsg) {
    const re = /src="data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=]+)"/g;
    const found = new Map();
    Object.entries(RICH_FIELDS).forEach(([col, keys]) => data[col].forEach(item => keys.forEach(k => {
      for (const m of String(item[k] || '').matchAll(re)) found.set(m[0], { ext: m[1] === 'jpeg' ? 'jpg' : m[1], b64: m[2] });
    })));
    if (!found.size) return 0;
    let n = 0;
    const replaced = new Map();
    for (const [whole, img] of found) {
      n++;
      setMsg(`Ανέβασμα εικόνας ${n} από ${found.size}…`);
      const path = `assets/img/uploads/${await sha256(img.b64)}.${img.ext}`;
      const exists = await gh(`/contents/${path}?ref=${GH.branch}`);
      if (!exists.ok) {
        if (exists.status !== 404) throw exists;
        const r = await gh(`/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: `Εικόνα από το admin: ${path}`, content: img.b64, branch: GH.branch }) });
        if (!r.ok) throw r;
      }
      replaced.set(whole, `src="${path}"`);
    }
    Object.entries(RICH_FIELDS).forEach(([col, keys]) => data[col].forEach(item => keys.forEach(k => {
      if (!item[k]) return;
      replaced.forEach((to, from) => { item[k] = item[k].split(from).join(to); });
    })));
    return found.size;
  }

  const ghModalEl = $('#ghModal');
  const ghModal = () => bootstrap.Modal.getOrCreateInstance(ghModalEl);
  let publishAfterConnect = false;

  function renderGhStatus() {
    const has = !!ghToken();
    $('#gh-connected').hidden = !has;
    $('#gh-form').hidden = has;
    $('#btn-gh-settings').textContent = has ? 'Σύνδεση GitHub ✓' : 'Σύνδεση GitHub';
  }

  $('#gh-token-link').href = TOKEN_URL;
  $('#gh-repo-name').textContent = `${GH.owner}/${GH.repo}`;
  $('#btn-gh-settings').addEventListener('click', () => { publishAfterConnect = false; $('#gh-error').hidden = true; renderGhStatus(); ghModal().show(); });

  $('#gh-form').addEventListener('submit', async e => {
    e.preventDefault();
    const token = $('#gh-token').value.trim();
    const err = $('#gh-error');
    err.hidden = true;
    if (!token) { err.textContent = 'Επικολλήστε το κλειδί πρόσβασης.'; err.hidden = false; return; }
    const btn = $('#gh-save');
    btn.disabled = true; btn.textContent = 'Έλεγχος…';
    try {
      const r = await gh('', {}, token);
      if (!r.ok) throw r;
      if (r.body?.permissions && !r.body.permissions.push) throw { status: 403 };
      store.set(TOKEN_KEY, token);
      $('#gh-token').value = '';
      renderGhStatus();
      toast('Η σύνδεση με το GitHub αποθηκεύτηκε σε αυτόν τον browser.');
      await syncFromGitHub();
      if (publishAfterConnect) { ghModal().hide(); publishAfterConnect = false; publishToSite(); }
    } catch (r) {
      err.textContent = r && r.status ? ghError(r) : 'Δεν ήταν δυνατή η σύνδεση με το GitHub. Ελέγξτε τη σύνδεσή σας στο internet.';
      err.hidden = false;
    } finally {
      btn.disabled = false; btn.textContent = 'Αποθήκευση κλειδιού';
    }
  });

  $('#gh-forget').addEventListener('click', () => {
    if (!confirm('Να αφαιρεθεί το κλειδί πρόσβασης από αυτόν τον browser; Για να δημοσιεύσετε ξανά θα χρειαστεί να το επικολλήσετε.')) return;
    store.del(TOKEN_KEY);
    renderGhStatus();
    toast('Το κλειδί αφαιρέθηκε από αυτόν τον browser.');
  });

  let publishing = false;
  async function publishToSite() {
    if (publishing) return;
    if (!ghToken()) { publishAfterConnect = true; $('#gh-error').hidden = true; renderGhStatus(); ghModal().show(); return; }
    if (!isDirty()) return toast('Δεν υπάρχουν αλλαγές για δημοσίευση. Ο ιστότοπος είναι ήδη ενημερωμένος.');
    if (!confirm('Να δημοσιευτούν οι αλλαγές στον ιστότοπο ' + GH.site.replace('https://', '') + ';\nΤα πρόχειρα δεν θα εμφανιστούν. Ο ιστότοπος ενημερώνεται σε περίπου ένα λεπτό.')) return;
    publishing = true;
    const btn = $('#btn-publish-site');
    const label = btn.textContent;
    btn.disabled = true;
    const setMsg = m => { btn.textContent = m; };
    try {
      setMsg('Δημοσίευση…');
      const imgs = await uploadEmbeddedImages(setMsg);
      setMsg('Αποθήκευση περιεχομένου…');
      const r = await putFile('assets/js/content.js', toBase64(contentFileText()), `Ενημέρωση περιεχομένου από το admin (${new Date().toLocaleString('el-GR')})`, remoteSha);
      remoteSha = r.body?.content?.sha || null;
      // Το δημοσιευμένο γίνεται η νέα βάση σύγκρισης
      PUBLISHED = clone(data);
      publishedJSON = JSON.stringify(clean(PUBLISHED));
      persist(); renderLists();
      $('#publish-done-link').href = GH.site;
      $('#publish-done-imgs').textContent = imgs ? ` ${imgs === 1 ? 'Μία εικόνα αποθηκεύτηκε' : imgs + ' εικόνες αποθηκεύτηκαν'} ως αρχείο στον ιστότοπο.` : '';
      $('#publish-done').hidden = false;
    } catch (r) {
      persist(); renderLists(); // οι εικόνες που πρόλαβαν να ανέβουν κρατούν τη νέα τους διαδρομή
      if (r && r.cancelled) return;
      alert(r && r.status ? ghError(r) : 'Η δημοσίευση απέτυχε. Ελέγξτε τη σύνδεσή σας στο internet και δοκιμάστε ξανά. Οι αλλαγές σας παραμένουν αποθηκευμένες εδώ.');
    } finally {
      publishing = false;
      btn.disabled = false;
      btn.textContent = label;
    }
  }
  $('#btn-publish-site').addEventListener('click', publishToSite);
  $('#publish-done-close').addEventListener('click', () => { $('#publish-done').hidden = true; });
  renderGhStatus();
  syncFromGitHub();

  if (location.hash === '#edit') history.replaceState(null, '', location.pathname + location.search);

  /* ---------- Εκκίνηση ---------- */
  renderLists();
  renderSiteForm();
  store.set(PREVIEW_DATA, JSON.stringify(clean(data)));
  if (startedFromDraft && isDirty()) toast('Συνεχίζετε από το πρόχειρο που είχατε αφήσει.');
})();
