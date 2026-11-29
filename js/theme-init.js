/* Dijalankan di <head> sebelum halaman tampil: pasang kelas "js" dan tema tersimpan.
   Dipisah dari HTML agar Content-Security-Policy bisa melarang semua skrip inline. */
(function (d) {
  d.classList.add('js');
  try {
    var t = localStorage.getItem('tema');
    if (t === 'light' || t === 'dark') d.dataset.theme = t;
  } catch (e) { /* penyimpanan diblokir, pakai tema sistem */ }
  setTimeout(function () { if (!window.__revealReady) d.classList.remove('js'); }, 3000);
})(document.documentElement);
