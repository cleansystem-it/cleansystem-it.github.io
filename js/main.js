(() => {
  'use strict';
  const WHATSAPP = '393343021685';
  const EMAIL = 'battagliagiusy74@yahoo.it';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- la richiesta ---------- */
  const modulo = $('#modulo'), esito = $('#esito'), invia = $('#invia'), whatsapp = $('#whatsapp');
  const campi = modulo.elements;
  const cosa = campi['Cosa pulire'];

  // le tendine si allargano quanto la scelta fatta
  const righello = document.createElement('canvas').getContext('2d');
  function misura(sel) {
    const stile = getComputedStyle(sel);
    righello.font = `700 ${stile.fontSize} ${stile.fontFamily}`;
    sel.style.width = `${righello.measureText(sel.options[sel.selectedIndex].text).width + 68}px`;
  }
  const misuraTutte = () => $$('.frase select').forEach(misura);

  function messaggio() {
    const righe = [
      cosa.value && `Cosa pulire: ${cosa.value}`,
      campi.Paese.value && `Paese: ${campi.Paese.value}`,
      [campi.Nome.value.trim(), campi.Telefono.value.trim()].filter(Boolean).join(', '),
    ];
    return ['Ciao Giusy, vorrei un preventivo.', ...righe.filter(Boolean)].join('\n');
  }
  function aggiorna() {
    misuraTutte();
    whatsapp.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(messaggio())}`;
  }
  modulo.addEventListener('input', e => { e.target.classList.remove('manca'); aggiorna(); });
  modulo.addEventListener('invalid', e => e.target.classList.add('manca'), true);
  addEventListener('resize', misuraTutte);
  document.fonts.ready.then(misuraTutte);
  aggiorna();

  // servizi e paesi compilano la frase
  function compila(campo, valore) {
    esito.hidden = true; modulo.hidden = false;
    campo.value = valore;
    campo.classList.remove('manca');
    aggiorna();
  }
  $$('[data-cosa]').forEach(a => a.addEventListener('click', () => compila(cosa, a.dataset.cosa)));
  $$('[data-paese]').forEach(a => a.addEventListener('click', () => compila(campi.Paese, a.dataset.paese)));

  function mostra(titolo, testo, links = []) {
    const h = document.createElement('h2'), p = document.createElement('p');
    h.textContent = titolo;
    p.textContent = testo;
    esito.replaceChildren(h, p);
    links.forEach(([nome, href]) => {
      const a = document.createElement('a');
      a.className = 'tasto'; a.href = href; a.textContent = nome; a.target = '_blank'; a.rel = 'noopener';
      esito.append(a);
    });
    const torna = document.createElement('button');
    torna.type = 'button'; torna.className = 'torna'; torna.textContent = 'Torna al modulo';
    torna.addEventListener('click', () => { esito.hidden = true; modulo.hidden = false; });
    esito.append(torna);
    modulo.hidden = true;
    esito.hidden = false;
    esito.focus({ preventScroll: true });
  }

  modulo.addEventListener('submit', async e => {
    e.preventDefault();
    if (campi._honey.value) return;
    const dati = Object.fromEntries(new FormData(modulo));
    dati._subject = `Richiesta dal sito: ${dati['Cosa pulire']} a ${dati.Paese} (${dati.Nome})`;
    invia.disabled = true;
    invia.textContent = 'Invio in corso…';
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(dati),
        signal: AbortSignal.timeout(15000),
      });
      const risposta = await r.json();
      if (!r.ok || String(risposta.success) !== 'true') throw new Error(risposta.message);
      mostra('Arrivata!', `Grazie ${dati.Nome.trim()}. Ti richiamo al ${dati.Telefono.trim()} entro 24 ore.`);
      modulo.reset();
      aggiorna();
    } catch {
      mostra('Non è partita', 'Mandala in un altro modo, è già scritta. Oppure chiamami al 334 302 1685.', [
        ['Manda su WhatsApp', `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(messaggio())}`],
        ['Manda con la tua email', `mailto:${EMAIL}?subject=${encodeURIComponent(dati._subject)}&body=${encodeURIComponent(messaggio())}`],
      ]);
    } finally {
      invia.disabled = false;
      invia.textContent = 'Fatti richiamare';
    }
  });

  /* ---------- animazioni allo scorrimento ---------- */
  const citazione = $('#citazione');
  const parole = citazione.textContent.split(' ').map((testo, i, tutte) => {
    const s = document.createElement('span');
    s.textContent = testo;
    if (i >= tutte.length - 2) s.className = 'forte';
    return s;
  });
  citazione.replaceChildren(...parole.flatMap(s => [s, ' ']));

  function conta(el) {
    const fine = +el.dataset.conta, inizio = performance.now();
    (function passo(ora) {
      const q = Math.min(1, Math.max(0, (ora - inizio) / 1200));
      el.textContent = Math.round(fine * (1 - (1 - q) ** 3));
      if (q < 1) requestAnimationFrame(passo);
    })(inizio);
  }

  const vista = new IntersectionObserver(voci => voci.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add('dentro');
    if (!fermo) $$('[data-conta]', target).forEach(conta);
    vista.unobserve(target);
  }), { threshold: .2 });
  $$('.chiavi h2, .chiavi ul, .servizi article > *, .altre figure, .percorso li, .paesi li, .finale > *').forEach((el, i) => {
    el.classList.add('sorge');
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    vista.observe(el);
  });

  const passi = $('#passi'), barra = $('#barra'), richiesta = $('#richiesta');
  function scorri() {
    const h = innerHeight;
    const c = citazione.getBoundingClientRect();
    const letto = fermo ? 1 : (h * .85 - c.top) / (c.height + h * .25);
    parole.forEach((s, i) => s.classList.toggle('acceso', i / parole.length < letto));

    const p = passi.getBoundingClientRect();
    passi.style.setProperty('--fatto', Math.min(1, Math.max(0, (h * .7 - p.top) / p.height)));
    $$('li', passi).forEach(li => li.classList.toggle('preso', li.getBoundingClientRect().top < h * .7));

    // la barra sul telefono compare quando il modulo è fuori vista
    const m = richiesta.getBoundingClientRect();
    barra.classList.toggle('visibile', m.bottom < 0 || m.top > h);
  }
  addEventListener('scroll', scorri, { passive: true });
  addEventListener('resize', scorri);
  scorri();

  /* ---------- avviso cookie (solo informativo: non ci sono cookie da accettare) ---------- */
  let letto = false;
  try { letto = localStorage.getItem('cs_avviso') === '1'; } catch {}
  if (!letto) {
    const avviso = document.createElement('aside');
    avviso.className = 'avviso';
    avviso.setAttribute('aria-label', 'Avviso cookie');
    avviso.innerHTML = '<p>Niente cookie di profilazione né statistiche: solo il necessario per far funzionare il sito. <a href="cookie.html">Cookie policy</a></p><button type="button">Ho capito</button>';
    $('button', avviso).addEventListener('click', () => {
      try { localStorage.setItem('cs_avviso', '1'); } catch {}
      avviso.remove();
    });
    document.body.append(avviso);
  }
})();
