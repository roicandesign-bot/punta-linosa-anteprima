// Punta Linosa – comportamenti della pagina. Nessuna libreria, nessuna richiesta esterna prima di un clic.
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const body = document.body;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu su telefono
  const hamburger = document.querySelector('.hamburger');
  hamburger?.addEventListener('click', () => {
    const aperto = body.classList.toggle('menu-aperto');
    hamburger.setAttribute('aria-expanded', String(aperto));
  });
  document.querySelectorAll('.apri-sotto').forEach((b) => b.addEventListener('click', () => {
    const li = b.closest('li');
    const aperto = li.classList.toggle('aperto');
    b.setAttribute('aria-expanded', String(aperto));
  }));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && body.classList.contains('menu-aperto')) {
      body.classList.remove('menu-aperto');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  });

  // Testata che si fa solida scorrendo
  const testata = document.querySelector('.testata');
  const segna = () => testata?.classList.toggle('scorsa', scrollY > 40);
  segna();
  addEventListener('scroll', segna, { passive: true });

  // Comparsa allo scorrimento
  const blocchi = document.querySelectorAll('.rivela');
  if (!calmo && 'IntersectionObserver' in window) {
    const oss = new IntersectionObserver((voci) => voci.forEach((v) => {
      if (v.isIntersecting) { v.target.classList.add('visto'); oss.unobserve(v.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    blocchi.forEach((b) => oss.observe(b));
  } else {
    blocchi.forEach((b) => b.classList.add('visto'));
  }

  // Video di apertura: fermo se l'utente preferisce meno movimento, pulsante pausa
  const video = document.querySelector('.apertura video');
  if (video) {
    const pausa = document.querySelector('.pausa-video');
    const aggiorna = () => {
      pausa.textContent = video.paused ? '▶' : '❚❚';
      pausa.setAttribute('aria-label', video.paused ? 'Riproduci il video' : 'Metti in pausa il video');
    };
    if (calmo) video.removeAttribute('autoplay'), video.pause();
    else video.play().catch(() => {});
    pausa?.addEventListener('click', () => { video.paused ? video.play() : video.pause(); aggiorna(); });
    video.addEventListener('play', aggiorna);
    video.addEventListener('pause', aggiorna);
    aggiorna();
  }

  // Video YouTube e mappe: si caricano solo al clic
  document.querySelectorAll('.incorpora[data-src]').forEach((box) => {
    box.querySelector('button').addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = box.dataset.src;
      f.title = box.dataset.titolo || 'Contenuto esterno';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.loading = 'lazy';
      box.replaceChildren(f);
    });
  });

  // Moduli dell'anteprima: non inviano niente
  document.querySelectorAll('form.modulo').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const avviso = form.querySelector('.avviso');
    if (avviso) { avviso.hidden = false; avviso.focus(); }
  }));
})();
