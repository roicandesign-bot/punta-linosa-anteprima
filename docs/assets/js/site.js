// Punta Linosa – comportamenti della pagina. Nessuna libreria, nessuna richiesta esterna prima di un clic.
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const body = document.body;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu su telefono: blocca la pagina sotto e tiene il tasto Tab dentro il menu
  const hamburger = document.querySelector('.hamburger');
  const testata = document.querySelector('.testata');
  const chiudiMenu = () => {
    body.classList.remove('menu-aperto');
    hamburger?.setAttribute('aria-expanded', 'false');
  };
  hamburger?.addEventListener('click', () => {
    const aperto = body.classList.toggle('menu-aperto');
    hamburger.setAttribute('aria-expanded', String(aperto));
  });
  document.querySelectorAll('.apri-sotto').forEach((b) => b.addEventListener('click', () => {
    const li = b.closest('li');
    const aperto = li.classList.toggle('aperto');
    b.setAttribute('aria-expanded', String(aperto));
  }));
  const focalizzabili = () => [...testata.querySelectorAll('a[href], button')]
    .filter((el) => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden');
  addEventListener('keydown', (e) => {
    if (body.classList.contains('menu-aperto')) {
      if (e.key === 'Escape') { chiudiMenu(); hamburger.focus(); return; }
      if (e.key === 'Tab') {
        const lista = focalizzabili();
        const primo = lista[0], ultimo = lista[lista.length - 1];
        if (!testata.contains(document.activeElement)) { e.preventDefault(); primo.focus(); }
        else if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
      }
      return;
    }
    // Tendine del computer: Esc le chiude e riporta sulla voce
    if (e.key === 'Escape') {
      const voce = document.activeElement?.closest('.con-sotto');
      if (voce) { voce.classList.add('chiusa'); voce.querySelector(':scope > a').focus(); }
    }
  });
  document.querySelectorAll('.con-sotto').forEach((voce) => {
    const riapri = () => voce.classList.remove('chiusa');
    voce.addEventListener('mouseleave', riapri);
    voce.addEventListener('focusout', (e) => { if (!voce.contains(e.relatedTarget)) riapri(); });
  });

  // Testata che si fa solida scorrendo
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

  // Video di apertura: parte solo se l'utente non chiede meno movimento o risparmio dati.
  // Il pulsante a sinistra lo ferma o lo avvia.
  const video = document.querySelector('.apertura video');
  if (video) {
    const pausa = document.querySelector('.pausa-video');
    const rete = navigator.connection;
    const risparmio = rete && (rete.saveData || /(^|-)2g|3g/.test(rete.effectiveType || ''));
    const aggiorna = () => {
      pausa.classList.toggle('ferma', video.paused);
      pausa.setAttribute('aria-label', video.paused ? 'Riproduci il video' : 'Metti in pausa il video');
    };
    if (!calmo && !risparmio) video.play().catch(() => aggiorna());
    pausa?.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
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
      f.focus();
    });
  });

  // Piè di pagina: il marchio prende vita quando arriva in vista; fuori vista le animazioni si fermano
  const piede = document.querySelector('.piede');
  if (piede && 'IntersectionObserver' in window) {
    new IntersectionObserver(([v]) => {
      piede.classList.toggle('in-vista', v.isIntersecting);
      if (v.isIntersecting) piede.classList.add('vivo');
    }, { rootMargin: '0px 0px -12% 0px' }).observe(piede);
  } else piede?.classList.add('vivo', 'in-vista');

  // Moduli dell'anteprima: non inviano niente
  document.querySelectorAll('form.modulo').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const avviso = form.querySelector('.avviso');
    if (avviso) { avviso.hidden = false; avviso.focus(); }
  }));
})();
