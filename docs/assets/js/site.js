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

  // Due versioni del sito: "Mare" (onde, riflessi di luce, profondità) e "Classica".
  // La scelta resta da una pagina all'altra; il link ?stile=mare o ?stile=classica la imposta.
  const versioni = document.querySelectorAll('.versioni button');
  let indicatore = null;
  const profondita = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    doc.style.setProperty('--p', (Math.round(p * 20) / 20).toFixed(2));
    if (indicatore) {
      indicatore.style.setProperty('--segno', p.toFixed(3));
      const metri = Math.round(p * 80) * 10;
      indicatore.querySelector('.profondita-valore').textContent = metri ? '−' + metri + ' m' : '0 m';
    }
  };
  const aggiornaVersione = () => {
    const mare = doc.classList.contains('mare');
    versioni.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.stile === 'mare') === mare)));
    if (mare && body.classList.contains('home') && !indicatore) {
      indicatore = document.createElement('div');
      indicatore.className = 'profondita';
      indicatore.setAttribute('aria-hidden', 'true');
      indicatore.innerHTML = '<span class="profondita-scala"></span><span class="profondita-valore">0 m</span>';
      body.append(indicatore);
    } else if (!mare && indicatore) { indicatore.remove(); indicatore = null; }
    profondita();
  };
  versioni.forEach((b) => b.addEventListener('click', () => {
    const scelta = b.dataset.stile;
    try { localStorage.setItem('pl-stile', scelta); } catch {}
    const cambia = () => { doc.classList.toggle('mare', scelta === 'mare'); aggiornaVersione(); };
    if (document.startViewTransition && !calmo) document.startViewTransition(cambia); else cambia();
  }));
  aggiornaVersione();
  let inAttesa = false;
  addEventListener('scroll', () => {
    if (inAttesa) return;
    inAttesa = true;
    requestAnimationFrame(() => { inAttesa = false; profondita(); });
  }, { passive: true });
  addEventListener('resize', profondita, { passive: true });

  // Pesci che nuotano nelle sezioni scure e nel menu del telefono (si vedono solo nella versione Mare)
  const pesci = [
    { y: '16%', s: 1, d: 38, r: -6, o: .32 },
    { y: '24%', s: .6, d: 29, r: -18, o: .24 },
    { y: '28%', s: .7, d: 29, r: -16.5, o: .26 },
    { y: '31%', s: .55, d: 29, r: -15.8, o: .22 },
    { y: '63%', s: 1.35, d: 56, r: -31, o: .18, indietro: true },
    { y: '82%', s: .8, d: 44, r: -9, o: .26 },
  ];
  document.querySelectorAll('.sezione.notte, .menu').forEach((zona) => {
    if (zona.querySelector(':scope > .banco')) return;
    const banco = document.createElement('div');
    banco.className = 'banco';
    banco.setAttribute('aria-hidden', 'true');
    pesci.forEach((f) => {
      const p = document.createElement('i');
      p.className = 'pesce' + (f.indietro ? ' indietro' : '');
      p.style.cssText = `--y:${f.y};--s:${f.s};--d:${f.d}s;--r:${f.r}s;--o:${f.o}`;
      banco.append(p);
    });
    zona.prepend(banco);
  });

  // Riflessi di luce: si muovono solo quando la sezione è sullo schermo
  if ('IntersectionObserver' in window) {
    const luci = new IntersectionObserver((voci) => voci.forEach((v) => v.target.classList.toggle('in-vista', v.isIntersecting)));
    document.querySelectorAll('.sezione.notte, .sezione.sabbia').forEach((s) => luci.observe(s));
  }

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
