/* PT Wintotech Global Indonesia, prototipe. Tanpa dependensi. */
(function () {
  'use strict';

  var WA_NUMBER = '6285319005632';
  // Isi dengan URL serverless function saat backend siap (PRD F-03). Kosong = mode prototipe.
  var FORM_ENDPOINT = '';
  // Hanya kirim ke endpoint HTTPS atau path di domain sendiri, jangan ke http:// biasa.
  if (FORM_ENDPOINT && !/^(https:\/\/|\/)/.test(FORM_ENDPOINT)) FORM_ENDPOINT = '';
  var MAX_FILES = 5;
  var MAX_SIZE = 10 * 1024 * 1024;
  var ALLOWED_EXT = ['pdf', 'dwg', 'dxf', 'step', 'stp', 'jpg', 'jpeg', 'png'];

  function track(name) {
    // Pengganti event analytics (PRD F-13). Diganti Plausible/Umami saat rilis.
    if (window.console) console.info('[event]', name);
  }

  /* ---------- Animasi: reveal saat scroll, garis ukur, bayangan header ----------
     CSS menyembunyikan [data-reveal] hanya jika <html> punya kelas "js".
     Jika skrip ini gagal dimuat, skrip di <head> mencabut kelas itu setelah 3 detik. */
  (function () {
    // Kartu galeri portofolio ikut muncul bertahap
    document.querySelectorAll('.gallery > li').forEach(function (li) { li.setAttribute('data-reveal', ''); });
    var targets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal], .dim'));
    window.__revealReady = true;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Angka berhitung naik dari 0 saat kartunya terlihat. Angka akhir sudah ada di HTML,
       jadi tanpa JS atau dengan gerak dikurangi, angka asli langsung tampil. */
    function countUp(el) {
      var end = Number(el.getAttribute('data-count'));
      if (!end || reduce) return;
      var start = null, dur = 1200;
      el.textContent = '0';
      function frame(t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(frame); else el.textContent = String(end);
      }
      requestAnimationFrame(frame);
      // Pengaman: jika frame animasi ditahan browser (tab di latar belakang), angka asli tetap muncul
      setTimeout(function () { el.textContent = String(end); }, dur + 150);
    }
    function onReveal(el) {
      el.classList.add('in');
      el.querySelectorAll('[data-count]').forEach(countUp);
    }

    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('in'); });
    } else {
      // Elemen bersaudara muncul berurutan (maks 5 langkah) agar urutan terbaca, mis. langkah alur 1 sampai 6
      targets.forEach(function (el) {
        if (!el.hasAttribute('data-reveal') || !el.parentElement) return;
        var sib = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-reveal'); });
        var i = sib.indexOf(el);
        if (i > 0) el.style.transitionDelay = (Math.min(i, 5) * 80) + 'ms';
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { onReveal(en.target); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      targets.forEach(function (el) { io.observe(el); });
    }
    /* Bilah progres baca (dekoratif) dan tombol kembali ke atas */
    var bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var toTop = document.createElement('button');
    toTop.type = 'button';
    toTop.className = 'to-top';
    toTop.setAttribute('aria-label', 'Kembali ke atas halaman');
    toTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var skip = document.querySelector('.skip');
      var brand = document.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true }); else if (skip) skip.focus({ preventScroll: true });
    });
    document.body.appendChild(toTop);

    var header = document.querySelector('.site-header');
    var heroBg = document.querySelector('.hero-bg');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('scrolled', y > 48);
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      toTop.classList.toggle('show', y > window.innerHeight);
      // Parallax hero: foto bergerak lebih lambat dari isi, memberi kedalaman tanpa gerak sendiri
      if (heroBg && !reduce && y < window.innerHeight * 1.2) heroBg.style.transform = 'translateY(' + (y * 0.3).toFixed(1) + 'px)';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  /* ---------- Tema ---------- */
  var root = document.documentElement;
  var themeBtn = document.querySelector('.theme-toggle');
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncThemeBtn() {
    if (!themeBtn) return;
    var dark = currentTheme() === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('tema', next); } catch (e) { /* penyimpanan tidak tersedia, tema tetap berlaku untuk sesi ini */ }
      syncThemeBtn();
    });
    syncThemeBtn();
  }

  /* ---------- Menu HP ---------- */
  var menuBtn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  function closeMenu(returnFocus) {
    if (!nav || !nav.classList.contains('open')) return;
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Buka menu');
    if (returnFocus) menuBtn.focus();
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu(true);
      // Kunci fokus di menu + tombol menu selama menu terbuka (PRD F-02)
      if (e.key === 'Tab' && nav.classList.contains('open')) {
        var els = [menuBtn].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
        var i = els.indexOf(document.activeElement);
        if (i === -1) return;
        var next = e.shiftKey ? (i - 1 + els.length) % els.length : (i + 1) % els.length;
        e.preventDefault();
        els[next].focus();
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) closeMenu(false); });
  }

  /* ---------- Tracking link ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (el) track(el.getAttribute('data-track'));
  });

  /* ---------- WhatsApp melayang: muncul setelah hero, sembunyi saat form kontak terlihat ---------- */
  var waFloat = document.querySelector('.wa-float');
  if (waFloat) {
    var hero = document.querySelector('.hero');
    var kontak = document.getElementById('kontak');
    var heroVisible = !!hero, kontakVisible = false;
    var sync = function () { waFloat.classList.toggle('show', !heroVisible && !kontakVisible); };
    if ('IntersectionObserver' in window) {
      var ob = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.target === hero) heroVisible = en.isIntersecting;
          if (en.target === kontak) kontakVisible = en.isIntersecting;
        });
        sync();
      });
      if (hero) ob.observe(hero);
      if (kontak) ob.observe(kontak);
    }
    sync();
  }

  /* ---------- Deretan pelanggan: tombol jeda (gerak lebih dari 5 detik wajib bisa dihentikan) ---------- */
  var marquee = document.getElementById('marquee');
  // Tanpa tombol: gerakan berhenti saat disorot mouse (CSS) dan bisa dijeda/dijalankan dengan tap di HP
  if (marquee) {
    marquee.addEventListener('click', function () { marquee.classList.toggle('paused'); });
  }

  /* ---------- Tahun ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Dialog foto (tabel mesin dan lightbox galeri) ---------- */
  var dlg = document.getElementById('photo-dialog');
  var dlgImg = document.getElementById('photo-img');
  var dlgTitle = document.getElementById('photo-title');
  var lastTrigger = null;
  var gallerySet = null;
  var galleryIndex = 0;

  function showPhoto(btn) {
    dlgImg.src = btn.getAttribute('data-photo');
    dlgImg.alt = btn.getAttribute('data-alt') || '';
    dlgImg.width = Number(btn.getAttribute('data-w')) || 900;
    dlgImg.height = Number(btn.getAttribute('data-h')) || 600;
    dlgTitle.textContent = btn.getAttribute('data-title') || 'Foto';
    var counter = document.getElementById('photo-count');
    if (counter && gallerySet) counter.textContent = (galleryIndex + 1) + ' dari ' + gallerySet.length;
  }
  function openPhoto(btn, set) {
    if (!dlg) return;
    lastTrigger = btn;
    gallerySet = set || null;
    galleryIndex = set ? set.indexOf(btn) : 0;
    dlg.classList.toggle('has-nav', !!set);
    showPhoto(btn);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function step(dir) {
    if (!gallerySet || !gallerySet.length) return;
    galleryIndex = (galleryIndex + dir + gallerySet.length) % gallerySet.length;
    lastTrigger = gallerySet[galleryIndex];
    showPhoto(lastTrigger);
  }
  if (dlg) {
    dlg.addEventListener('close', function () { if (lastTrigger) lastTrigger.focus(); });
    dlg.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
      if (e.target.closest('[data-prev]')) step(-1);
      if (e.target.closest('[data-next]')) step(1);
    });
    dlg.addEventListener('keydown', function (e) {
      if (!gallerySet) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
  }
  document.querySelectorAll('.btn-photo').forEach(function (b) {
    b.addEventListener('click', function () { openPhoto(b, null); });
  });

  /* ---------- Galeri + filter (portofolio) ---------- */
  var gallery = document.getElementById('gallery');
  if (gallery) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll('li'));
    var empty = document.getElementById('gallery-empty');
    var countEl = document.getElementById('gallery-count');
    var filterBtns = document.querySelectorAll('.filters button');
    function visibleButtons() {
      return items.filter(function (li) { return !li.hidden; }).map(function (li) { return li.querySelector('button'); });
    }
    function applyFilter(proc) {
      var n = 0;
      items.forEach(function (li) {
        var show = proc === 'semua' || (li.getAttribute('data-proc') || '').split(' ').indexOf(proc) !== -1;
        li.hidden = !show;
        if (show) n++;
      });
      empty.hidden = n !== 0;
      if (countEl) countEl.textContent = n + ' foto';
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === proc)); });
    }
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
    });
    items.forEach(function (li) {
      var b = li.querySelector('button');
      b.addEventListener('click', function () { openPhoto(b, visibleButtons()); });
    });
    var resetBtn = document.getElementById('gallery-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () { applyFilter('semua'); });
    applyFilter('semua');
  }

  /* ---------- Peta: dimuat saat mendekati layar ---------- */
  var map = document.getElementById('map');
  if (map) {
    var loadMap = function () {
      var status = map.querySelector('.map-status');
      status.textContent = 'Memuat peta...';
      var frame = document.createElement('iframe');
      frame.title = 'Peta lokasi bengkel PT Wintotech Global Indonesia';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.width = 600; frame.height = 450;
      var done = false;
      frame.addEventListener('load', function () { done = true; status.hidden = true; });
      var timer = setTimeout(function () {
        if (!done) {
          frame.remove();
          status.innerHTML = 'Peta tidak bisa dimuat. Alamat: Pasirgombong, Cikarang Utara, Bekasi 17530. Gunakan link "Buka lokasi di Google Maps" di bawah.';
        }
      }, 12000);
      frame.addEventListener('load', function () { clearTimeout(timer); });
      frame.src = map.getAttribute('data-src');
      map.appendChild(frame);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { io.disconnect(); loadMap(); }
      }, { rootMargin: '300px' });
      io.observe(map);
    } else { loadMap(); }
  }

  /* ---------- Form RFQ ---------- */
  var form = document.getElementById('rfq');
  if (!form) return;
  var files = [];
  var fileInput = document.getElementById('f-file');
  var fileList = document.getElementById('file-list');
  var dropzone = document.getElementById('dropzone');
  var statusBox = document.getElementById('rfq-status');
  var submitBtn = document.getElementById('rfq-submit');
  var params = new URLSearchParams(location.search);
  var simulate = params.get('simulasi'); // 'gagal' atau 'lambat' untuk menguji state

  function setError(id, msg) {
    var input = document.getElementById('f-' + id);
    var out = document.getElementById('e-' + id);
    if (out) out.textContent = msg || '';
    if (input && input.type !== 'file') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  function humanSize(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function ext(name) { var i = name.lastIndexOf('.'); return i === -1 ? '' : name.slice(i + 1).toLowerCase(); }

  function renderFiles() {
    fileList.innerHTML = '';
    files.forEach(function (f, i) {
      var li = document.createElement('li');
      var span = document.createElement('span');
      span.textContent = f.name + ' (' + humanSize(f.size) + ')';
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = 'Hapus';
      rm.setAttribute('aria-label', 'Hapus file ' + f.name);
      rm.addEventListener('click', function () {
        files.splice(i, 1); renderFiles(); setError('file', '');
        (fileList.querySelector('button') || fileInput).focus();
      });
      li.appendChild(span); li.appendChild(rm); fileList.appendChild(li);
    });
  }
  function addFiles(list) {
    var problems = [];
    Array.prototype.forEach.call(list, function (f) {
      if (ALLOWED_EXT.indexOf(ext(f.name)) === -1) { problems.push(f.name + ': format tidak didukung'); return; }
      if (f.size > MAX_SIZE) { problems.push(f.name + ' berukuran ' + humanSize(f.size) + ', batasnya 10 MB. Kirim lewat email ke ptwintotechglobalindonesia@gmail.com'); return; }
      if (files.length >= MAX_FILES) { problems.push(f.name + ': maksimal ' + MAX_FILES + ' file'); return; }
      files.push(f);
    });
    renderFiles();
    setError('file', problems.join('. '));
  }
  fileInput.addEventListener('change', function () { addFiles(fileInput.files); fileInput.value = ''; });
  ['dragenter', 'dragover'].forEach(function (t) { dropzone.addEventListener(t, function (e) { e.preventDefault(); dropzone.classList.add('drag'); }); });
  ['dragleave', 'drop'].forEach(function (t) { dropzone.addEventListener(t, function (e) { e.preventDefault(); dropzone.classList.remove('drag'); }); });
  dropzone.addEventListener('drop', function (e) { if (e.dataTransfer) addFiles(e.dataTransfer.files); });

  function validate() {
    var v = function (id) { return document.getElementById('f-' + id).value.trim(); };
    var ok = true;
    ok = setError('nama', v('nama').length < 2 ? 'Isi nama Anda, minimal 2 huruf.' : '') && ok;
    var wa = v('wa').replace(/[\s.-]/g, '');
    ok = setError('wa', !wa ? 'Isi nomor WhatsApp agar kami bisa membalas.' : (!/^(\+62|62|0)8\d{7,12}$/.test(wa) ? 'Format nomor belum sesuai. Contoh: 0812 3456 7890' : '')) && ok;
    var em = v('email');
    ok = setError('email', em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'Format email belum sesuai. Contoh: nama@perusahaan.co.id' : '') && ok;
    ok = setError('desk', v('desk').length < 10 ? 'Jelaskan part yang perlu dikerjakan, minimal 10 karakter.' : '') && ok;
    var q = v('qty');
    ok = setError('qty', q && !(Number(q) >= 1 && Number.isInteger(Number(q))) ? 'Jumlah harus angka bulat, minimal 1.' : '') && ok;
    var tg = v('tgl');
    var today = new Date(); today.setHours(0, 0, 0, 0);
    ok = setError('tgl', tg && new Date(tg + 'T00:00:00') < today ? 'Tanggal sudah lewat. Pilih tanggal hari ini atau setelahnya.' : '') && ok;
    return ok;
  }
  // Hapus pesan error saat field diperbaiki
  form.addEventListener('input', function (e) {
    var id = (e.target.id || '').replace('f-', '');
    if (e.target.getAttribute('aria-invalid') === 'true') setError(id, '');
  });

  function summaryText() {
    var g = function (id) { return document.getElementById('f-' + id).value.trim(); };
    var lines = ['Halo Pak Windarto, saya ingin minta penawaran.', '', 'Nama: ' + g('nama')];
    if (g('perusahaan')) lines.push('Perusahaan: ' + g('perusahaan'));
    lines.push('WhatsApp: ' + g('wa'));
    if (g('email')) lines.push('Email: ' + g('email'));
    lines.push('Part: ' + g('desk'));
    if (g('material')) lines.push('Material: ' + g('material'));
    if (g('qty')) lines.push('Jumlah: ' + g('qty'));
    if (g('tgl')) lines.push('Butuh selesai: ' + g('tgl'));
    if (files.length) lines.push('Gambar kerja (' + files.length + ' file) saya kirim di chat ini setelah pesan ini.');
    return lines.join('\n');
  }

  function showStatus(kind, html) {
    statusBox.className = 'form-status ' + kind;
    statusBox.innerHTML = html;
    statusBox.hidden = false;
    statusBox.focus();
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function setSending(on) {
    submitBtn.disabled = on;
    submitBtn.textContent = on ? 'Mengirim...' : 'Kirim permintaan penawaran';
    form.setAttribute('aria-busy', String(on));
  }

  function success() {
    var nama = document.getElementById('f-nama').value.trim();
    var wa = document.getElementById('f-wa').value.trim();
    var waHref = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(summaryText());
    if (FORM_ENDPOINT) {
      showStatus('ok', '<h3>Terima kasih, ' + esc(nama) + '.</h3><p>Permintaan Anda sudah kami terima. Kami balas lewat WhatsApp ke ' + esc(wa) + ' pada jam kerja.</p><button type="button" class="btn btn-secondary" data-reset>Kirim permintaan lain</button>');
    } else {
      showStatus('ok', '<h3>Satu langkah lagi, ' + esc(nama) + '.</h3><p>Permintaan Anda belum terkirim. Tekan tombol di bawah untuk mengirim ringkasan ini ke WhatsApp Pak Windarto' + (files.length ? ', lalu lampirkan ' + files.length + ' file gambar kerja di chat.' : '.') + '</p><a class="btn btn-primary" target="_blank" rel="noopener noreferrer" href="' + waHref + '">Kirim ringkasan lewat WhatsApp</a><button type="button" class="btn btn-secondary" data-reset>Isi ulang form</button>');
    }
    track('rfq_submit');
  }
  function failure() {
    var waHref = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(summaryText());
    showStatus('err', '<h3>Pesan belum terkirim.</h3><p>Koneksi atau server bermasalah. Isi form Anda masih tersimpan di halaman ini. Coba kirim lagi, atau kirim langsung lewat WhatsApp.</p><button type="submit" class="btn btn-primary">Coba kirim lagi</button><a class="btn btn-secondary" target="_blank" rel="noopener noreferrer" href="' + waHref + '">Kirim lewat WhatsApp</a>');
  }
  statusBox.addEventListener('click', function (e) {
    if (e.target.closest('[data-reset]')) {
      form.reset(); files = []; renderFiles(); statusBox.hidden = true;
      form.querySelectorAll('.error-msg').forEach(function (el) { el.textContent = ''; });
      form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });
      document.getElementById('f-nama').focus();
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.hidden = true;
    if (document.getElementById('f-web').value) return; // honeypot
    if (!validate()) {
      var bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }
    setSending(true);
    if (FORM_ENDPOINT) {
      var fd = new FormData(form);
      fd.delete('file');
      files.forEach(function (f) { fd.append('file', f); });
      fetch(FORM_ENDPOINT, { method: 'POST', body: fd, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); success(); })
        .catch(failure)
        .finally(function () { setSending(false); });
      return;
    }
    // Mode prototipe: tidak ada server. ?simulasi=lambat / ?simulasi=gagal untuk menguji state.
    var delay = simulate === 'lambat' ? 1500 : 0;
    setTimeout(function () {
      setSending(false);
      if (simulate === 'gagal') failure(); else success();
    }, delay);
  });
})();
