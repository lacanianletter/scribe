/* ==========================================================
   Επεξεργαστής κειμένου για το admin.html (χωρίς εξωτερικές βιβλιοθήκες)
   Στοίχιση, μέγεθος, γραμματοσειρά, χρώμα, έντονα, πλάγια, λίστες,
   σύνδεσμοι και εικόνες. Το αποτέλεσμα είναι καθαρό HTML για το content.js.
   ========================================================== */
window.RTE = (() => {
  'use strict';

  /* ---------- Ρυθμίσεις ---------- */
  const FONTS = [
    ['Literata, Georgia, serif', 'Literata (κείμενο ιστότοπου)'],
    ['Commissioner, system-ui, sans-serif', 'Commissioner (μενού ιστότοπου)'],
    ['Georgia, serif', 'Georgia'],
    ['"Times New Roman", serif', 'Times New Roman'],
    ['Arial, sans-serif', 'Arial'],
    ['Verdana, sans-serif', 'Verdana'],
    ['"Courier New", monospace', 'Courier New']
  ];
  // execCommand('fontSize') δίνει λέξεις-κλειδιά· τις μετατρέπουμε σε em, ώστε να ακολουθούν το μέγεθος του κειμένου
  const SIZES = [['1', 'Πολύ μικρό'], ['2', 'Μικρό'], ['3', 'Κανονικό'], ['4', 'Μεγάλο'], ['5', 'Πολύ μεγάλο'], ['6', 'Τεράστιο']];
  const SIZE_EM = { 'x-small': '.75em', small: '.875em', medium: '1em', large: '1.25em', 'x-large': '1.5em', 'xx-large': '2em', 'xxx-large': '2.5em', '-webkit-xxx-large': '2.5em' };
  const BLOCKS = [['p', 'Παράγραφος'], ['h2', 'Επικεφαλίδα'], ['h3', 'Υποκεφαλίδα'], ['blockquote', 'Παράθεμα']];
  const IMG_MAX = 1400;          // μέγιστο πλάτος εικόνας σε pixel μετά τη σμίκρυνση
  const IMG_KEEP_BYTES = 250000; // μικρές εικόνες μένουν όπως είναι

  /* ---------- Καθαρισμός HTML ----------
     Κρατά μόνο ό,τι χρειάζεται ένα κείμενο blog. Με clean: true (επικόλληση από Word ή ιστοσελίδα)
     αφαιρεί γραμματοσειρές, μεγέθη και χρώματα, ώστε το κείμενο να ταιριάζει με τον ιστότοπο. */
  const TAGS = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'H2', 'H3', 'BLOCKQUOTE', 'UL', 'OL', 'LI', 'A', 'IMG', 'SPAN']);
  const RENAME = { DIV: 'P', H1: 'H2', H4: 'H3', H5: 'H3', H6: 'H3', FONT: 'SPAN', STRIKE: 'S', DEL: 'S', INS: 'U' };
  const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT', 'TEMPLATE', 'META', 'LINK', 'TITLE', 'HEAD', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON', 'SELECT', 'TEXTAREA', 'VIDEO', 'AUDIO', 'CANVAS']);
  const BLOCK_TAGS = new Set(['P', 'H2', 'H3', 'BLOCKQUOTE', 'LI', 'UL', 'OL']);
  const STYLE_INLINE = ['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-decoration-line', 'text-decoration'];
  const STYLE_BLOCK = ['text-align'];
  const STYLE_IMG = ['width', 'display', 'margin-left', 'margin-right', 'float'];
  const safeUrl = (u, img) => {
    const v = String(u || '').trim();
    if (/^(https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i.test(v) || /^[\w./-]+$/.test(v)) return v;
    if (img && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(v)) return v;
    return '';
  };

  function cleanStyle(el, allowed, clean) {
    const out = [];
    allowed.forEach(prop => {
      let v = el.style.getPropertyValue(prop);
      if (!v) return;
      if (clean && ['color', 'font-family', 'font-size'].includes(prop)) return;
      if (prop === 'font-size') v = SIZE_EM[v] || (/^[\d.]+(em|%)$/.test(v) ? v : '');
      if (prop === 'font-weight' && !/^(bold|[6-9]00)$/.test(v)) return;
      if (prop === 'font-style' && v !== 'italic') return;
      if (prop === 'text-align' && !/^(left|center|right|justify)$/.test(v)) return;
      if (prop === 'text-align' && v === 'left') return;
      if (prop === 'float' && !/^(left|right)$/.test(v)) return;
      if (v) out.push(`${prop}: ${v}`);
    });
    return out.join('; ');
  }

  function walk(node, out, clean) {
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1) return;
      let tag = n.tagName.toUpperCase();
      if (DROP.has(tag) || tag.includes(':')) return; // π.χ. <o:p> από το Word
      tag = RENAME[tag] || tag;
      if (!TAGS.has(tag)) { walk(n, out, clean); return; } // ξετύλιγμα: κρατάμε μόνο το περιεχόμενο
      const el = document.createElement(tag);

      // Μετατροπή παλιών <font face color size>
      if (n.tagName.toUpperCase() === 'FONT') {
        if (n.getAttribute('face')) el.style.fontFamily = n.getAttribute('face');
        if (n.getAttribute('color')) el.style.color = n.getAttribute('color');
        const sz = { 1: 'x-small', 2: 'small', 3: 'medium', 4: 'large', 5: 'x-large', 6: 'xx-large', 7: 'xxx-large' }[n.getAttribute('size')];
        if (sz) el.style.fontSize = sz;
        const st = cleanStyle(el, STYLE_INLINE, clean);
        el.removeAttribute('style');
        if (st) el.setAttribute('style', st);
      } else {
        const allowed = tag === 'IMG' ? STYLE_IMG : BLOCK_TAGS.has(tag) ? STYLE_BLOCK : STYLE_INLINE;
        const st = n.getAttribute('style') ? cleanStyle(n, allowed, clean) : '';
        // στοίχιση από το παλιό align="center"
        const align = n.getAttribute('align');
        const st2 = BLOCK_TAGS.has(tag) && align && /^(center|right|justify)$/i.test(align) && !/text-align/.test(st) ? `text-align: ${align.toLowerCase()}` : '';
        const full = [st, st2].filter(Boolean).join('; ');
        if (full) el.setAttribute('style', full);
      }

      if (tag === 'A') {
        const href = safeUrl(n.getAttribute('href'));
        if (!href) { walk(n, out, clean); return; }
        el.setAttribute('href', href);
        if (/^https?:/i.test(href)) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
      }
      if (tag === 'IMG') {
        const src = safeUrl(n.getAttribute('src'), true);
        if (!src) return;
        el.setAttribute('src', src);
        el.setAttribute('alt', n.getAttribute('alt') || '');
      }
      if (tag === 'SPAN' && !el.getAttribute('style')) { walk(n, out, clean); return; }
      walk(n, el, clean);
      out.appendChild(el);
    });
  }

  function sanitize(html, { clean = false } = {}) {
    const doc = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html');
    const out = document.createElement('div');
    walk(doc.body, out, clean);
    // Κείμενο ή στοιχεία εκτός παραγράφου μπαίνουν σε <p>
    const fixed = document.createElement('div');
    let p = null;
    [...out.childNodes].forEach(n => {
      const block = n.nodeType === 1 && (BLOCK_TAGS.has(n.tagName) && n.tagName !== 'LI');
      if (block) { p = null; fixed.appendChild(n); return; }
      if (n.nodeType === 3 && !n.nodeValue.trim() && !p) return;
      if (!p) { p = document.createElement('p'); fixed.appendChild(p); }
      p.appendChild(n);
    });
    // Άδειες παράγραφοι στο τέλος
    while (fixed.lastChild && fixed.lastChild.nodeType === 1 && !fixed.lastChild.textContent.trim() && !fixed.lastChild.querySelector('img')) fixed.lastChild.remove();
    // Κενές γραμμές (άδειες παράγραφοι) κρατούν το ύψος τους και στον ιστότοπο
    fixed.querySelectorAll('p').forEach(par => {
      if (!par.textContent.replace(/\u00a0/g, '').trim() && !par.querySelector('img')) par.innerHTML = '&nbsp;';
    });
    // ένα <br> στο τέλος παραγράφου δεν χρειάζεται
    fixed.querySelectorAll('p > br:last-child').forEach(br => { if (br.parentNode.textContent.trim()) br.remove(); });
    return fixed.innerHTML;
  }

  const textOf = html => {
    const d = document.createElement('div');
    d.innerHTML = String(html || '').replace(/<\/(p|h2|h3|li|blockquote)>/gi, '$& ').replace(/<br\s*\/?>/gi, ' ');
    return d.textContent.replace(/\s+/g, ' ').trim();
  };
  const escText = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const textToHTML = s => s.replace(/\r/g, '').split(/\n\s*\n/).map(par => par.trim()).filter(Boolean)
    .map(par => `<p>${escText(par).replace(/\n/g, '<br>')}</p>`).join('');

  /* ---------- Εικόνες: σμίκρυνση πριν την ενσωμάτωση ---------- */
  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read'));
      reader.onload = () => {
        const src = reader.result;
        const img = new Image();
        img.onerror = () => reject(new Error('image'));
        img.onload = () => {
          // Μικρές εικόνες (σε μέγεθος αρχείου και σε διαστάσεις) μένουν όπως είναι
          if (file.size <= IMG_KEEP_BYTES && img.naturalWidth <= IMG_MAX && file.type !== 'image/bmp') return resolve(src);
          const scale = Math.min(1, IMG_MAX / img.naturalWidth);
          const c = document.createElement('canvas');
          c.width = Math.round(img.naturalWidth * scale);
          c.height = Math.round(img.naturalHeight * scale);
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Γραμμή εργαλείων ---------- */
  const icon = {
    bold: '<b>B</b>', italic: '<i>I</i>', underline: '<u>U</u>',
    left: '<svg viewBox="0 0 16 16"><path d="M2 3h12M2 6.5h8M2 10h12M2 13.5h8"/></svg>',
    center: '<svg viewBox="0 0 16 16"><path d="M2 3h12M4 6.5h8M2 10h12M4 13.5h8"/></svg>',
    right: '<svg viewBox="0 0 16 16"><path d="M2 3h12M6 6.5h8M2 10h12M6 13.5h8"/></svg>',
    justify: '<svg viewBox="0 0 16 16"><path d="M2 3h12M2 6.5h12M2 10h12M2 13.5h12"/></svg>',
    ul: '<svg viewBox="0 0 16 16"><circle cx="3" cy="4" r="1"/><circle cx="3" cy="8" r="1"/><circle cx="3" cy="12" r="1"/><path d="M6 4h8M6 8h8M6 12h8"/></svg>',
    ol: '<svg viewBox="0 0 16 16"><path d="M6 4h8M6 8h8M6 12h8"/><text x="1" y="5.5" font-size="5">1</text><text x="1" y="9.5" font-size="5">2</text><text x="1" y="13.5" font-size="5">3</text></svg>',
    link: '<svg viewBox="0 0 16 16"><path d="M7 9a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.8.8M9 7a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l.8-.8"/></svg>',
    image: '<svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="1"/><circle cx="6" cy="6.5" r="1.2"/><path d="M2.5 12l3.5-3.5 2.5 2.5 2-2 3 3"/></svg>',
    clear: '<svg viewBox="0 0 16 16"><path d="M4 3h9M8.5 3l-3 10M3 13h5M11 9l4 4M15 9l-4 4"/></svg>',
    undo: '<svg viewBox="0 0 16 16"><path d="M5 4L2 7l3 3M2 7h8a4 4 0 0 1 0 8H7"/></svg>',
    redo: '<svg viewBox="0 0 16 16"><path d="M11 4l3 3-3 3M14 7H6a4 4 0 0 0 0 8h3"/></svg>'
  };
  const btn = (cmd, title, html) => `<button type="button" class="rte-btn" data-cmd="${cmd}" title="${title}" aria-label="${title}">${html}</button>`;
  const select = (name, title, first, opts) => `
    <select class="rte-select" data-select="${name}" title="${title}" aria-label="${title}">
      <option value="">${first}</option>${opts.map(([v, l]) => `<option value='${v}'>${l}</option>`).join('')}
    </select>`;

  const TOOLBAR = `
    <div class="rte-toolbar" role="toolbar" aria-label="Μορφοποίηση κειμένου">
      <div class="rte-group">${btn('undo', 'Αναίρεση', icon.undo)}${btn('redo', 'Επανάληψη', icon.redo)}</div>
      <div class="rte-group">${select('block', 'Είδος παραγράφου', 'Στυλ', BLOCKS)}</div>
      <div class="rte-group">${select('font', 'Γραμματοσειρά', 'Γραμματοσειρά…', FONTS)}${select('size', 'Μέγεθος γραμμάτων', 'Μέγεθος…', SIZES)}</div>
      <div class="rte-group">
        ${btn('bold', 'Έντονα (Ctrl+B)', icon.bold)}${btn('italic', 'Πλάγια (Ctrl+I)', icon.italic)}${btn('underline', 'Υπογράμμιση (Ctrl+U)', icon.underline)}
        <label class="rte-color" title="Χρώμα γραμμάτων"><span class="rte-color-a">A</span><span class="rte-color-bar"></span>
          <input type="color" data-color value="#1F2A30" aria-label="Χρώμα γραμμάτων"></label>
      </div>
      <div class="rte-group">
        ${btn('justifyLeft', 'Στοίχιση αριστερά', icon.left)}${btn('justifyCenter', 'Στοίχιση στο κέντρο', icon.center)}
        ${btn('justifyRight', 'Στοίχιση δεξιά', icon.right)}${btn('justifyFull', 'Πλήρης στοίχιση', icon.justify)}
      </div>
      <div class="rte-group">${btn('insertUnorderedList', 'Λίστα με κουκκίδες', icon.ul)}${btn('insertOrderedList', 'Αριθμημένη λίστα', icon.ol)}</div>
      <div class="rte-group">${btn('link', 'Σύνδεσμος', icon.link)}${btn('image', 'Εισαγωγή εικόνας', icon.image)}${btn('removeFormat', 'Καθαρισμός μορφοποίησης', icon.clear)}</div>
    </div>
    <div class="rte-panel" data-panel="image" hidden>
      <strong>Εισαγωγή εικόνας</strong>
      <div class="rte-panel-row">
        <button type="button" class="btn btn-quiet btn-sm" data-img="file">Από τον υπολογιστή…</button>
        <span class="rte-or">ή</span>
        <input type="text" class="form-control form-control-sm" data-img-url placeholder="Διεύθυνση εικόνας, π.χ. assets/img/blog/eikona.jpg ή https://…">
        <button type="button" class="btn btn-ink btn-sm" data-img="url">Εισαγωγή</button>
        <button type="button" class="btn btn-link btn-sm" data-img="close">Κλείσιμο</button>
      </div>
      <p class="rte-note">Οι εικόνες από τον υπολογιστή σμικρύνονται και αποθηκεύονται μέσα στο κείμενο. Για πολλές ή μεγάλες εικόνες, προτιμήστε να τις ανεβάσετε στον φάκελο <code>assets/img/</code> και να γράψετε εδώ τη διαδρομή.</p>
      <input type="file" accept="image/*" data-img-file hidden>
    </div>
    <div class="rte-panel rte-imgtools" data-panel="imgtools" hidden>
      <strong>Επιλεγμένη εικόνα</strong>
      <div class="rte-panel-row">
        <span>Πλάτος:</span>
        ${['25%', '50%', '75%', '100%'].map(w => `<button type="button" class="btn btn-quiet btn-sm" data-imgw="${w}">${w}</button>`).join('')}
        <span class="ms-2">Θέση:</span>
        <button type="button" class="btn btn-quiet btn-sm" data-imgpos="left">Αριστερά</button>
        <button type="button" class="btn btn-quiet btn-sm" data-imgpos="center">Κέντρο</button>
        <button type="button" class="btn btn-quiet btn-sm" data-imgpos="right">Δεξιά</button>
        <input type="text" class="form-control form-control-sm" data-img-alt placeholder="Περιγραφή εικόνας (για αναγνώστες οθόνης)">
        <button type="button" class="btn btn-link btn-sm admin-delete" data-imgdel>Αφαίρεση εικόνας</button>
      </div>
    </div>`;

  // Μικρή γραμμή εργαλείων για σύντομα πεδία (π.χ. παραπομπή)
  const TOOLBAR_MINI = `
    <div class="rte-toolbar" role="toolbar" aria-label="Μορφοποίηση κειμένου">
      <div class="rte-group">${btn('bold', 'Έντονα (Cmd+B)', icon.bold)}${btn('italic', 'Πλάγια (Cmd+I)', icon.italic)}</div>
      <div class="rte-group">${btn('link', 'Σύνδεσμος', icon.link)}${btn('removeFormat', 'Καθαρισμός μορφοποίησης', icon.clear)}</div>
    </div>`;

  /* ---------- Δημιουργία επεξεργαστή ---------- */
  function create(root, { html = '', lang = 'el', onChange = () => {}, mini = false } = {}) {
    root.classList.add('rte');
    root.classList.toggle('rte-mini', mini);
    root.innerHTML = `${mini ? TOOLBAR_MINI : TOOLBAR}<div class="rte-area${mini ? '' : ' post-body'}" contenteditable="true" spellcheck="true" lang="${lang}" role="textbox" aria-multiline="true" aria-label="Κείμενο"></div>`;
    const area = root.querySelector('.rte-area');
    const $r = s => root.querySelector(s);
    area.innerHTML = sanitize(html) || '<p><br></p>';
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}

    let saved = null;
    let selectedImg = null;
    const save = () => {
      const sel = window.getSelection();
      if (sel.rangeCount && area.contains(sel.getRangeAt(0).commonAncestorContainer)) saved = sel.getRangeAt(0).cloneRange();
    };
    const restore = () => {
      area.focus({ preventScroll: true });
      if (saved) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(saved); }
    };
    const changed = () => onChange();
    const exec = (cmd, val = null, css = false) => {
      restore();
      document.execCommand('styleWithCSS', false, css);
      document.execCommand(cmd, false, val);
      if (cmd === 'fontSize') fixSizes();
      save(); changed(); updateState();
    };
    // Το μέγεθος γραμμάτων γίνεται αμέσως σχετικό (em), όπως θα αποθηκευτεί και θα φανεί στον ιστότοπο
    function fixSizes() {
      area.querySelectorAll('[style*="font-size"]').forEach(el => {
        const em = SIZE_EM[el.style.fontSize];
        if (em) el.style.fontSize = em;
      });
      area.querySelectorAll('font[size]').forEach(f => {
        const sz = { 1: 'x-small', 2: 'small', 3: 'medium', 4: 'large', 5: 'x-large', 6: 'xx-large', 7: 'xxx-large' }[f.getAttribute('size')];
        const span = document.createElement('span');
        span.style.fontSize = SIZE_EM[sz] || '1em';
        while (f.firstChild) span.appendChild(f.firstChild);
        f.replaceWith(span);
      });
    }

    function updateState() {
      ['bold', 'italic', 'underline', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull', 'insertUnorderedList', 'insertOrderedList'].forEach(c => {
        const b = root.querySelector(`[data-cmd="${c}"]`);
        if (!b) return;
        let on = false;
        try { on = document.queryCommandState(c); } catch (e) {}
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
      });
      showCurrentFormat();
    }

    /* Τα πεδία Στυλ / Γραμματοσειρά / Μέγεθος / Χρώμα δείχνουν τη μορφή στο σημείο του κέρσορα */
    const firstFamily = f => String(f || '').split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase();
    const toHex = rgb => {
      const m = String(rgb).match(/\d+/g);
      return m ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : '#1e2a2f';
    };
    function showCurrentFormat() {
      if (mini) return;
      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      let el = sel.anchorNode;
      if (!el || !area.contains(el)) return;
      if (el.nodeType !== 1) el = el.parentElement;
      const block = el.closest('h2, h3, blockquote, li, p') || area;
      const tag = block === area ? 'p' : block.tagName.toLowerCase();
      const css = getComputedStyle(el);

      const blockSel = root.querySelector('[data-select="block"]');
      blockSel.value = ['p', 'h2', 'h3', 'blockquote'].includes(tag) ? tag : (tag === 'li' ? 'p' : '');

      const fontSel = root.querySelector('[data-select="font"]');
      const fam = firstFamily(css.fontFamily);
      const match = FONTS.find(([v]) => firstFamily(v) === fam);
      fontSel.value = match ? match[0] : '';

      // μέγεθος σε σχέση με το κανονικό μέγεθος της παραγράφου
      const base = parseFloat(getComputedStyle(block === area ? area : block).fontSize) || 16;
      const ratio = parseFloat(css.fontSize) / base;
      const steps = [['1', .75], ['2', .875], ['3', 1], ['4', 1.25], ['5', 1.5], ['6', 2]];
      const best = steps.reduce((a, b) => Math.abs(b[1] - ratio) < Math.abs(a[1] - ratio) ? b : a);
      root.querySelector('[data-select="size"]').value = Math.abs(best[1] - ratio) < .1 ? best[0] : '';

      const hex = toHex(css.color);
      color.value = hex;
      root.querySelector('.rte-color-bar').style.background = hex;
    }

    ['keyup', 'mouseup', 'input', 'focus'].forEach(ev => area.addEventListener(ev, () => { save(); updateState(); }));
    // ενημέρωση και όταν ο κέρσορας μετακινείται με άλλους τρόπους (π.χ. βελάκια, κλικ)
    document.addEventListener('selectionchange', () => {
      const s = window.getSelection();
      if (s.rangeCount && area.contains(s.anchorNode)) { save(); updateState(); }
    });
    area.addEventListener('input', changed);
    // Tab: εσοχή. Σε λίστα δημιουργεί υπολίστα (Shift+Tab την αναιρεί).
    // Σε απλό κείμενο προσθέτει εσοχή δύο «em» (Shift+Tab την αφαιρεί).
    const TAB = '\u2003\u2003';
    area.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      save();
      const sel = window.getSelection();
      const node = sel.anchorNode;
      const el = node && (node.nodeType === 1 ? node : node.parentElement);
      const li = el && el.closest('li');
      if (li && area.contains(li)) return exec(e.shiftKey ? 'outdent' : 'indent');
      if (!e.shiftKey) return exec('insertText', TAB);
      const r = sel.rangeCount && sel.getRangeAt(0);
      if (r && r.collapsed && r.startContainer.nodeType === 3) {
        const txt = r.startContainer.nodeValue.slice(0, r.startOffset);
        // αφαιρεί την εσοχή αμέσως πριν από τον κέρσορα ή στην αρχή της γραμμής
        const at = txt.endsWith(TAB) ? r.startOffset - TAB.length : (r.startContainer.nodeValue.startsWith(TAB) ? 0 : -1);
        if (at >= 0) {
          const rr = document.createRange();
          rr.setStart(r.startContainer, at); rr.setEnd(r.startContainer, at + TAB.length);
          sel.removeAllRanges(); sel.addRange(rr); save();
          exec('delete');
        }
      }
    });

    area.addEventListener('keydown', e => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'k') { e.preventDefault(); addLink(); }
    });

    // Τα κουμπιά δεν παίρνουν την εστίαση, ώστε να μένει η επιλογή κειμένου
    root.querySelector('.rte-toolbar').addEventListener('mousedown', e => {
      if (e.target.closest('.rte-btn')) e.preventDefault();
    });

    function addLink() {
      restore();
      const sel = window.getSelection();
      const current = sel.anchorNode && sel.anchorNode.parentElement?.closest('a');
      const url = prompt('Διεύθυνση συνδέσμου (αφήστε κενό για αφαίρεση):', current ? current.getAttribute('href') : 'https://');
      if (url === null) return;
      if (!url.trim() || url.trim() === 'https://') return exec('unlink');
      if (!safeUrl(url)) return alert('Η διεύθυνση δεν είναι έγκυρη.');
      if (sel.isCollapsed && !current) return exec('insertHTML', `<a href="${url.trim().replace(/"/g, '&quot;')}">${escText(url.trim())}</a>`);
      exec('createLink', url.trim());
    }

    root.querySelector('.rte-toolbar').addEventListener('click', e => {
      const b = e.target.closest('[data-cmd]');
      if (!b) return;
      const cmd = b.dataset.cmd;
      if (cmd === 'link') return addLink();
      if (cmd === 'image') { const p = $r('[data-panel="image"]'); p.hidden = !p.hidden; return; }
      if (cmd === 'removeFormat') { exec('removeFormat'); exec('formatBlock', '<p>'); return; }
      exec(cmd);
    });

    root.querySelectorAll('[data-select]').forEach(sel => {
      sel.addEventListener('mousedown', save);
      sel.addEventListener('change', () => {
        const v = sel.value;
        if (!v) return;
        if (sel.dataset.select === 'block') exec('formatBlock', `<${v}>`);
        if (sel.dataset.select === 'font') exec('fontName', v, true);
        if (sel.dataset.select === 'size') exec('fontSize', v, true);
      });
    });

    let color = null;
    let addFiles = async () => {};
    if (!mini) {
    color = $r('[data-color]');
    color.addEventListener('mousedown', save);
    color.addEventListener('input', () => { $r('.rte-color-bar').style.background = color.value; });
    color.addEventListener('change', () => { $r('.rte-color-bar').style.background = color.value; exec('foreColor', color.value, true); });

    /* Εικόνες */
    const insertImage = src => {
      const alt = '';
      exec('insertHTML', `<p><img src="${src.replace(/"/g, '&quot;')}" alt="${alt}" style="width: 100%"></p><p><br></p>`);
      $r('[data-panel="image"]').hidden = true;
    };
    const fileInput = $r('[data-img-file]');
    addFiles = async function (files) {
      for (const f of files) {
        if (!f.type.startsWith('image/')) continue;
        try { insertImage(await fileToDataURL(f)); } catch (err) { alert('Η εικόνα δεν μπόρεσε να διαβαστεί.'); }
      }
    }
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-img]');
      if (a) {
        if (a.dataset.img === 'file') { save(); fileInput.click(); }
        if (a.dataset.img === 'close') $r('[data-panel="image"]').hidden = true;
        if (a.dataset.img === 'url') {
          const u = $r('[data-img-url]').value.trim();
          if (!safeUrl(u, true)) return alert('Γράψτε μια έγκυρη διεύθυνση εικόνας.');
          insertImage(u); $r('[data-img-url]').value = '';
        }
      }
    });
    fileInput.addEventListener('change', () => { addFiles([...fileInput.files]); fileInput.value = ''; });

    // Επιλογή εικόνας για αλλαγή μεγέθους, θέσης ή περιγραφής
    const tools = $r('[data-panel="imgtools"]');
    function selectImg(img) {
      if (selectedImg) selectedImg.classList.remove('rte-img-selected');
      selectedImg = img;
      tools.hidden = !img;
      if (img) { img.classList.add('rte-img-selected'); $r('[data-img-alt]').value = img.getAttribute('alt') || ''; }
    }
    area.addEventListener('click', e => selectImg(e.target.tagName === 'IMG' ? e.target : null));
    tools.addEventListener('click', e => {
      if (!selectedImg) return;
      const w = e.target.closest('[data-imgw]');
      const pos = e.target.closest('[data-imgpos]');
      if (w) selectedImg.style.width = w.dataset.imgw;
      if (pos) {
        const p = pos.dataset.imgpos;
        selectedImg.style.float = '';
        selectedImg.style.display = 'block';
        selectedImg.style.marginLeft = p === 'left' ? '0' : 'auto';
        selectedImg.style.marginRight = p === 'right' ? '0' : 'auto';
      }
      if (e.target.closest('[data-imgdel]')) { selectedImg.remove(); selectImg(null); }
      changed();
    });
    $r('[data-img-alt]').addEventListener('input', e => { if (selectedImg) { selectedImg.setAttribute('alt', e.target.value); changed(); } });

    }

    /* Επικόλληση και μεταφορά αρχείων */
    area.addEventListener('paste', e => {
      const cd = e.clipboardData;
      if (!cd) return;
      const files = [...cd.files].filter(f => f.type.startsWith('image/'));
      e.preventDefault();
      save();
      if (files.length) return addFiles(files);
      const html = cd.getData('text/html');
      const out = html ? sanitize(html, { clean: true }) : textToHTML(cd.getData('text/plain'));
      if (out) exec('insertHTML', out);
    });
    area.addEventListener('drop', e => {
      const files = [...(e.dataTransfer?.files || [])].filter(f => f.type.startsWith('image/'));
      if (!files.length) return;
      e.preventDefault();
      if (document.caretRangeFromPoint) { saved = document.caretRangeFromPoint(e.clientX, e.clientY); }
      addFiles(files);
    });

    updateState();

    return {
      area,
      getHTML() {
        const c = area.cloneNode(true);
        c.querySelectorAll('.rte-img-selected').forEach(x => x.classList.remove('rte-img-selected'));
        c.querySelectorAll('[class]').forEach(x => x.removeAttribute('class'));
        const out = sanitize(c.innerHTML);
        return textOf(out) || /<img/i.test(out) ? out : '';
      },
      setLang(l) { area.setAttribute('lang', l); },
      focus() { area.focus(); }
    };
  }

  return { create, sanitize, textOf };
})();
