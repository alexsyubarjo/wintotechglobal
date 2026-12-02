/* Dijalankan di <head> sebelum halaman tampil: pasang kelas "js" dan tema tersimpan.
   Dipisah dari HTML agar Content-Security-Policy bisa melarang semua skrip inline. */
(function (d) {
  d.classList.add('js');
  try {
    var t = localStorage.getItem('tema');
    if (t === 'light' || t === 'dark') d.dataset.theme = t;
  } catch (e) { /* penyimpanan diblokir, pakai tema sistem */ }
  // Font Google dimuat sebagai media="print" agar tidak menahan render, lalu diaktifkan di sini.
  function fontOn() {
    var f = document.getElementById('gfont');
    if (!f) return;
    if (f.sheet) { f.media = 'all'; } else { f.addEventListener('load', function () { f.media = 'all'; }); }
  }
  if (document.getElementById('gfont')) fontOn(); else document.addEventListener('DOMContentLoaded', fontOn);
  setTimeout(function () { if (!window.__revealReady) d.classList.remove('js'); }, 3000);
})(document.documentElement);
