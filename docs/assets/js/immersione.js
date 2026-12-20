// Punta Linosa – "Immersione": discesa da 0 a 800 metri.
// Il mare e' disegnato dalla scheda video (WebGL); pesci, meduse e gamberi su una tela 2D;
// suoni generati dal browser (nessun file audio), solo se il visitatore li accende.
(() => {
  'use strict';
  const doc = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = 800;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const morbido = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const virgola = (n, d = 1) => n.toFixed(d).replace('.', ',');

  const out = {};
  for (const k of ['profondita', 'pressione', 'temperatura', 'luce', 'carniere']) out[k] = $(`[data-strumento=${k}]`);
  const messaggio = $('.messaggio');
  const tappe = $$('.tappa[data-m]');
  const tesori = $$('.tesoro');
  const tastoSonar = $('[data-azione=sonar]');
  const tastoAudio = $('[data-azione=audio]');
  const esito = $('[data-esito]');
  let trovate = 0;
  doc.dataset.totale = String(tesori.length);
  doc.dataset.trovate = '0';
  tesori.forEach((t) => {
    const x = parseFloat(t.style.getPropertyValue('--x'));
    if (x > 60) t.classList.add('a-destra'); else if (x < 40) t.classList.add('a-sinistra');
  });

  let tempoMessaggio;
  const dire = (testo) => {
    messaggio.textContent = testo;
    clearTimeout(tempoMessaggio);
    tempoMessaggio = setTimeout(() => { messaggio.textContent = ''; }, 4200);
  };

  // ---- Profondita': ogni tappa ha i suoi metri, tra una tappa e l'altra si interpola ----
  let vw = innerWidth, vh = innerHeight, maxScroll = 1, ancore = [];
  const misura = () => {
    vw = innerWidth; vh = innerHeight;
    maxScroll = Math.max(1, doc.scrollHeight - vh);
    const y0 = scrollY;
    ancore = tappe.map((el) => {
      const r = el.getBoundingClientRect();
      return { y: lim(r.top + y0 + r.height / 2 - vh / 2, 0, maxScroll), m: +el.dataset.m };
    });
    ancore[0].y = 0;
    ancore[ancore.length - 1].y = maxScroll;
    doc.dataset.fari = JSON.stringify(tesori.map((t) => {
      const r = t.getBoundingClientRect();
      return Math.round(lim(r.top + y0 - vh / 2, 0, maxScroll));
    }));
  };
  const metri = (y) => {
    for (let i = 1; i < ancore.length; i++) {
      const a = ancore[i - 1], b = ancore[i];
      if (y <= b.y) return a.m + (b.m - a.m) * lim((y - a.y) / Math.max(1, b.y - a.y));
    }
    return MAX;
  };

  // Valori di bordo. Pressione: 1 bar in superficie + 1 bar ogni 10 m.
  // Luce: indicativa, sotto i 200 m il sole non arriva. Acqua: il Mediterraneo profondo resta sui 13-14 °C.
  let ultimiMetri = -1;
  const strumenti = (m) => {
    const mr = Math.round(m);
    if (mr === ultimiMetri) return;
    ultimiMetri = mr;
    out.profondita.textContent = mr ? `−${mr} m` : '0 m';
    out.pressione.textContent = `${virgola(1 + m / 10)} bar`;
    out.temperatura.textContent = `${virgola(20 - 6.4 * morbido(10, 160, m))} °C`;
    const luce = 100 * Math.exp(-m / 45);
    out.luce.textContent = luce >= 10 ? `${Math.round(luce)}%` : luce >= 0.1 ? `${virgola(luce)}%` : 'buio';
    doc.style.setProperty('--p', (m / MAX).toFixed(3));
  };

  // ---- Audio: tutto sintetizzato, parte solo col tasto ----
  const audio = (() => {
    let ctx = null, master, filtro, ondeGain, droneGain, eco, acceso = false, prossimaBolla = 0;
    const tono = (f1, f2, durata, vol, tipo = 'sine', conEco = false, ritardo = 0) => {
      const t = ctx.currentTime + ritardo;
      const o = ctx.createOscillator();
      o.type = tipo;
      o.frequency.setValueAtTime(f1, t);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + durata * 0.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
      o.connect(g).connect(master);
      if (conEco) g.connect(eco);
      o.start(t);
      o.stop(t + durata + 0.05);
    };
    const avvia = () => {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      window.__audio = ctx;
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      // rumore "marrone": il fruscio dell'acqua
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), dati = buf.getChannelData(0);
      let ultimo = 0;
      for (let i = 0; i < len; i++) { ultimo = (ultimo + 0.02 * (Math.random() * 2 - 1)) / 1.02; dati[i] = ultimo * 3.5; }
      const fruscio = ctx.createBufferSource();
      fruscio.buffer = buf; fruscio.loop = true;
      filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 1200; filtro.Q.value = 0.7;
      const gAmb = ctx.createGain(); gAmb.gain.value = 0.5;
      fruscio.connect(filtro).connect(gAmb).connect(master);
      fruscio.start();
      const respiro = ctx.createOscillator(); respiro.frequency.value = 0.09;
      const gRespiro = ctx.createGain(); gRespiro.gain.value = 0.16;
      respiro.connect(gRespiro).connect(gAmb.gain); respiro.start();
      // onde in superficie: spariscono scendendo
      const onde = ctx.createBufferSource(); onde.buffer = buf; onde.loop = true; onde.playbackRate.value = 1.7;
      const banda = ctx.createBiquadFilter(); banda.type = 'bandpass'; banda.frequency.value = 650; banda.Q.value = 0.6;
      const risacca = ctx.createGain(); risacca.gain.value = 0.5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.16;
      const gLfo = ctx.createGain(); gLfo.gain.value = 0.5;
      lfo.connect(gLfo).connect(risacca.gain); lfo.start();
      ondeGain = ctx.createGain(); ondeGain.gain.value = 0;
      onde.connect(banda).connect(risacca).connect(ondeGain).connect(master);
      onde.start();
      // il profondo: un bordone basso che cresce scendendo
      const basso = ctx.createBiquadFilter(); basso.type = 'lowpass'; basso.frequency.value = 240;
      droneGain = ctx.createGain(); droneGain.gain.value = 0;
      [[55, 'sine', 0.3, -6], [82.4, 'sine', 0.26, 5], [110.2, 'triangle', 0.08, 0]].forEach(([f, tipo, v, det]) => {
        const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = det;
        const g = ctx.createGain(); g.gain.value = v;
        o.connect(g).connect(basso); o.start();
      });
      basso.connect(droneGain).connect(master);
      // eco del sonar
      eco = ctx.createDelay(1.5); eco.delayTime.value = 0.34;
      const ritorno = ctx.createGain(); ritorno.gain.value = 0.38;
      const scuro = ctx.createBiquadFilter(); scuro.type = 'lowpass'; scuro.frequency.value = 2200;
      eco.connect(scuro); scuro.connect(ritorno).connect(eco); scuro.connect(master);
    };
    return {
      get acceso() { return acceso; },
      accendi() {
        if (!ctx) avvia();
        const pronto = ctx.resume();
        acceso = true;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.4);
        return pronto;
      },
      spegni() {
        if (!ctx) return;
        acceso = false;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        setTimeout(() => { if (!acceso) ctx.suspend(); }, 250);
      },
      aggiorna(m, velocita) {
        if (!acceso) return;
        const t = ctx.currentTime, p = m / MAX;
        filtro.frequency.setTargetAtTime(1500 * Math.exp(-m / 170) + 110, t, 0.3);
        ondeGain.gain.setTargetAtTime(Math.max(0, 1 - m / 45) * 0.5, t, 0.3);
        droneGain.gain.setTargetAtTime(Math.min(1, m / 380) * 0.5, t, 0.6);
        const ora = performance.now();
        if (ora > prossimaBolla) {
          const n = Math.random() < 0.35 ? 3 : 1;
          for (let i = 0; i < n; i++) tono(rnd(280, 520), rnd(900, 1700), rnd(0.05, 0.09), 0.05 * (1 - p * 0.6), 'sine', false, i * rnd(0.04, 0.12));
          prossimaBolla = ora + rnd(800, 2800) * (1 + p) / (1 + Math.min(3, velocita * 0.05));
        }
      },
      ping() { if (!acceso) return; tono(1250, 1170, 1.4, 0.2, 'sine', true); tono(2500, 2340, 0.5, 0.035, 'sine', true); },
      trovato() { if (!acceso) return; tono(1568, 1568, 0.35, 0.11, 'triangle', true); tono(2093, 2093, 0.55, 0.09, 'triangle', true, 0.11); },
      bolle(n = 14) { if (!acceso) return; for (let i = 0; i < n; i++) tono(rnd(250, 500), rnd(1000, 1900), rnd(0.05, 0.1), 0.06, 'sine', false, i * rnd(0.03, 0.09)); },
    };
  })();

  tastoAudio.addEventListener('click', async () => {
    if (audio.acceso) { audio.spegni(); tastoAudio.setAttribute('aria-pressed', 'false'); return; }
    tastoAudio.setAttribute('aria-pressed', 'true');
    try { dire('Audio acceso. Meglio con le cuffie.'); await audio.accendi(); }
    catch { audio.spegni(); tastoAudio.setAttribute('aria-pressed', 'false'); dire('Questo browser non riproduce l\'audio.'); }
  });

  // ---- Il mare (WebGL) ----
  const tela = $('.acqua');
  let gl = null, prog = null, U = {}, scala = 0;
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes, uPtr;
uniform float uTime, uDepth, uScroll, uTorch, uAmb;
uniform vec3 uPing;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p = p*2.03 + 17.1; a *= 0.5; } return v; }
float neve(vec2 uv, float dens, float vel, float dim){
  vec2 sp = vec2(uv.x*uRes.x/uRes.y, uv.y + uScroll*vel/uRes.y)*dens;
  vec2 c = floor(sp), f = fract(sp) - 0.5;
  float h = hash(c);
  vec2 o = vec2(hash(c+7.1)-0.5, hash(c+3.3)-0.5)*0.7 + vec2(sin(uTime*0.4+h*6.28)*0.1, cos(uTime*0.3+h*4.0)*0.06);
  return step(0.78, h)*smoothstep(dim, 0.0, length(f-o));
}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes;
  float asp = uRes.x/uRes.y;
  vec2 p = vec2(uv.x*asp, uv.y);
  float d = uDepth;
  vec3 col = mix(vec3(0.22,0.66,0.80), vec3(0.03,0.27,0.45), smoothstep(0.0,0.22,d));
  col = mix(col, vec3(0.006,0.05,0.10), smoothstep(0.18,0.55,d));
  col = mix(col, vec3(0.0,0.012,0.03), smoothstep(0.55,1.0,d));
  col *= 0.7 + 0.6*uv.y*(1.0-d*0.8);
  float raggi = 1.0 - smoothstep(0.0, 0.3, d);
  if (raggi > 0.0) {
    vec2 dir = p - vec2(asp*(0.5+0.18*sin(uTime*0.04)), 1.5);
    float ang = atan(dir.x, -dir.y);
    float r = fbm(vec2(ang*9.0, uTime*0.10))*fbm(vec2(ang*17.0+5.0, uTime*0.06+3.0));
    r = pow(r*2.2, 2.2);
    col += vec3(0.6,0.9,1.0)*r*smoothstep(-0.1,0.9,uv.y)*raggi*0.32;
    float ca = pow(abs(sin(fbm(p*3.5+uTime*0.12)*11.0)), 10.0);
    col += vec3(0.5,0.85,0.95)*ca*smoothstep(0.35,1.0,uv.y)*(1.0-smoothstep(0.0,0.12,d))*0.16;
  }
  vec2 q = (gl_FragCoord.xy - uPtr)/uRes.y;
  float rr = dot(q, q);
  float tl = uTorch*(exp(-rr*9.0)*0.85 + exp(-rr*70.0)*0.35);
  float vis = clamp(uAmb + tl, 0.0, 1.2);
  col = col*(0.25 + 0.75*clamp(uAmb*1.4, 0.0, 1.0)) + vec3(0.10,0.30,0.40)*tl;
  float n = neve(uv, 26.0, 0.55, 0.055) + neve(uv+0.37, 11.0, 1.1, 0.045)*1.4;
  col += vec3(0.75,0.88,0.95)*n*(0.06 + 0.45*vis);
  float fondo = smoothstep(0.88, 1.0, d);
  if (fondo > 0.0) {
    float by = 0.16 + 0.07*fbm(vec2(p.x*1.6, 2.0)) + 0.02*fbm(vec2(p.x*9.0, 5.0)) - (1.0-fondo)*0.5;
    float terra = smoothstep(by+0.008, by-0.008, uv.y);
    vec3 sabbia = vec3(0.42,0.34,0.27)*(0.55 + 0.45*fbm(p*vec2(18.0,40.0)));
    col = mix(col, sabbia*(0.03 + tl*1.6), terra*fondo);
  }
  float pelo = 1.0 - smoothstep(0.0, 0.05, d);
  if (pelo > 0.0) {
    float sy = 0.86 + 0.012*sin(p.x*5.0+uTime*0.7) + 0.02*(fbm(vec2(p.x*2.5, uTime*0.15))-0.5) + d*3.0;
    float sopra = smoothstep(sy-0.006, sy+0.006, uv.y)*pelo;
    float rif = fbm(vec2(p.x*9.0+uTime*0.25, uv.y*30.0-uTime*0.4));
    col = mix(col, mix(vec3(0.62,0.88,0.96), vec3(0.95,1.0,1.0), smoothstep(0.45,0.8,rif)), sopra*0.92);
  }
  if (uPing.z >= 0.0) {
    float pr = length((gl_FragCoord.xy - uPing.xy)/uRes.y);
    float anello = exp(-pow((pr - uPing.z*0.9)*30.0, 2.0))*(1.0 - smoothstep(0.5, 1.5, uPing.z));
    col += vec3(0.45,0.9,1.0)*anello*(0.55 + n*2.0);
  }
  col *= 1.0 - 0.55*pow(length(uv-0.5)*1.25, 2.6);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5)/180.0;
  gl_FragColor = vec4(col, 1.0);
}`;
  try {
    gl = tela.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      const crea = (tipo, src) => {
        const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      prog = gl.createProgram();
      gl.attachShader(prog, crea(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}'));
      gl.attachShader(prog, crea(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const n of ['uRes', 'uPtr', 'uTime', 'uDepth', 'uScroll', 'uTorch', 'uAmb', 'uPing']) U[n] = gl.getUniformLocation(prog, n);
    }
  } catch { gl = null; }
  doc.dataset.motore = gl ? 'webgl' : 'riserva';
  if (!gl) tela.style.opacity = '1';

  // ---- La vita marina (tela 2D) ----
  const vita = $('.vita');
  const ctx = vita.getContext('2d');
  let dpr = 1;
  const ridimensiona = () => {
    misura();
    scala = Math.min(scala || 1, vw < 700 ? 0.5 : 0.66);
    if (gl) { tela.width = Math.round(vw * scala); tela.height = Math.round(vh * scala); gl.viewport(0, 0, tela.width, tela.height); }
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    vita.width = Math.round(vw * dpr); vita.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const ptr = { x: innerWidth / 2, y: innerHeight * 0.45, mosso: false };
  const tor = { x: ptr.x, y: ptr.y };
  addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.mosso = true; }, { passive: true });
  addEventListener('pointerdown', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.mosso = true; }, { passive: true });

  const telefono = innerWidth < 700;
  const banco = Array.from({ length: telefono ? 34 : 60 }, () => ({ x: rnd(0, innerWidth), y: rnd(innerHeight * 0.25, innerHeight * 0.75), vx: rnd(0.6, 1.4), vy: rnd(-0.3, 0.3), s: rnd(13, 20), f: rnd(0, 6.28) }));
  const tonni = Array.from({ length: 3 }, (_, i) => ({ x: rnd(-200, innerWidth), y: rnd(innerHeight * 0.3, innerHeight * 0.7), v: rnd(0.9, 1.5) * (i % 2 ? -1 : 1), s: rnd(110, 170), f: rnd(0, 6.28) }));
  const lanterne = Array.from({ length: telefono ? 18 : 30 }, () => ({ x: rnd(0, innerWidth), y: rnd(0, innerHeight), vx: rnd(-0.3, 0.3), vy: rnd(-0.15, 0.15), s: rnd(10, 16), f: rnd(0, 6.28) }));
  const meduse = Array.from({ length: telefono ? 3 : 5 }, () => ({ x: rnd(0, innerWidth), y: rnd(0, innerHeight), s: rnd(26, 46), f: rnd(0, 6.28) }));
  const gamberi = Array.from({ length: telefono ? 5 : 8 }, () => ({ x: rnd(0, innerWidth), y: rnd(innerHeight * 0.74, innerHeight * 0.9), v: rnd(-0.25, 0.25), salto: 0, s: rnd(22, 32), f: rnd(0, 6.28) }));

  // aloni luminosi gia' pronti (piu' veloci da disegnare)
  const alone = (colore) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, colore); r.addColorStop(0.25, colore.replace(/[\d.]+\)$/, '0.45)')); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return c;
  };
  const aloneCiano = alone('rgba(140,240,255,1)');
  const aloneViola = alone('rgba(190,150,255,1)');

  const fascia = (m, da, a, sfuma = 40) => lim(Math.min((m - da) / sfuma + 1, (a - m) / sfuma + 1));
  let amb = 1, torcia = 0;
  const luceIn = (x, y) => { const d = Math.hypot(x - tor.x, y - tor.y) / vh; return lim(amb + torcia * Math.exp(-d * d * 9)); };

  const pesce = (x, y, ang, len, t, f) => {
    const coda = Math.sin(t * 11 + f) * len * 0.07;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.1, -len * 0.21, -len * 0.3, -len * 0.04 + coda * 0.4);
    ctx.lineTo(-len * 0.52, -len * 0.17 + coda);
    ctx.lineTo(-len * 0.44, coda * 0.8);
    ctx.lineTo(-len * 0.52, len * 0.17 + coda);
    ctx.lineTo(-len * 0.3, len * 0.04 + coda * 0.4);
    ctx.quadraticCurveTo(len * 0.1, len * 0.21, len * 0.5, 0);
    ctx.fill(); ctx.restore();
  };

  const avvolgi = (o, margine = 80) => {
    if (o.y < -margine) { o.y += vh + margine * 2; o.x = rnd(0, vw); }
    else if (o.y > vh + margine) { o.y -= vh + margine * 2; o.x = rnd(0, vw); }
  };

  const disegnaVita = (dt, dy, m, t) => {
    ctx.clearRect(0, 0, vw, vh);
    const sposta = dy * 0.45;
    // banco di pesci argentati: boids (stare vicini, allinearsi, non toccarsi), scappano dalla torcia
    const vB = fascia(m, 0, 230, 50);
    if (vB > 0) {
      for (const a of banco) {
        let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, n = 0;
        for (const b of banco) {
          if (a === b) continue;
          const dx = b.x - a.x, dy2 = b.y - a.y, d2 = dx * dx + dy2 * dy2;
          if (d2 < 8100) { n++; cx += b.x; cy += b.y; ax += b.vx; ay += b.vy; if (d2 < 484) { sx -= dx; sy -= dy2; } }
        }
        if (n) { a.vx += ((cx / n - a.x) * 0.0009 + (ax / n - a.vx) * 0.05 + sx * 0.004) * dt; a.vy += ((cy / n - a.y) * 0.0009 + (ay / n - a.vy) * 0.05 + sy * 0.004) * dt; }
        const px = a.x - tor.x, py = a.y - tor.y, pd = Math.hypot(px, py) || 1;
        if (pd < 160 && ptr.mosso) { a.vx += (px / pd) * 0.3 * dt; a.vy += (py / pd) * 0.3 * dt; }
        a.vx += 0.012 * dt;
        if (a.y < vh * 0.15) a.vy += 0.05 * dt;
        if (a.y > vh * 0.85) a.vy -= 0.05 * dt;
        const v = Math.hypot(a.vx, a.vy) || 1;
        if (v > 2.8) { a.vx *= 2.8 / v; a.vy *= 2.8 / v; } else if (v < 0.8) { a.vx *= 0.8 / v; a.vy *= 0.8 / v; }
        a.x += a.vx * dt; a.y += a.vy * dt - sposta;
        if (a.x < -40) a.x = vw + 40; else if (a.x > vw + 40) a.x = -40;
        avvolgi(a);
        const l = luceIn(a.x, a.y);
        ctx.fillStyle = amb > 0.45 ? `rgba(5,38,60,${0.75 * vB})` : `rgba(205,232,244,${0.85 * vB * l})`;
        pesce(a.x, a.y, Math.atan2(a.vy, a.vx), a.s, t, a.f);
      }
    }
    // tonni: grandi sagome che passano lente
    const vT = fascia(m, 10, 150, 40);
    if (vT > 0) {
      for (const o of tonni) {
        o.x += o.v * dt; o.y -= sposta * 0.7;
        if (o.v > 0 && o.x > vw + 220) { o.x = -220; o.y = rnd(vh * 0.25, vh * 0.7); }
        if (o.v < 0 && o.x < -220) { o.x = vw + 220; o.y = rnd(vh * 0.25, vh * 0.7); }
        avvolgi(o, 120);
        ctx.fillStyle = `rgba(3,30,50,${0.6 * vT})`;
        pesce(o.x, o.y + Math.sin(t * 0.8 + o.f) * 8, o.v > 0 ? 0 : Math.PI, o.s, t * 0.4, o.f);
      }
    }
    ctx.globalCompositeOperation = 'lighter';
    // pesci lanterna: puntini luminosi, curiosi della torcia
    const vL = fascia(m, 300, 900, 60);
    if (vL > 0) {
      for (const o of lanterne) {
        const dx = tor.x - o.x, dy2 = tor.y - o.y, d = Math.hypot(dx, dy2) || 1;
        if (d < 240 && torcia > 0.5) { o.vx += (dx / d) * 0.02 * dt; o.vy += (dy2 / d) * 0.02 * dt; }
        o.vx = lim(o.vx * 0.99, -0.8, 0.8); o.vy = lim(o.vy * 0.99, -0.6, 0.6);
        o.x += o.vx * dt; o.y += o.vy * dt - sposta * 0.9;
        if (o.x < -20) o.x = vw + 20; else if (o.x > vw + 20) o.x = -20;
        avvolgi(o, 40);
        const lampeggio = 0.55 + 0.45 * Math.sin(t * 2.2 + o.f);
        ctx.globalAlpha = vL * lampeggio;
        ctx.drawImage(aloneCiano, o.x - o.s, o.y - o.s, o.s * 2, o.s * 2);
        ctx.globalAlpha = vL * 0.25 * luceIn(o.x, o.y);
        ctx.fillStyle = '#9fd8e8';
        pesce(o.x - (o.vx >= 0 ? 6 : -6), o.y, o.vx >= 0 ? 0 : Math.PI, o.s * 1.3, t, o.f);
      }
    }
    // meduse: pulsano e salgono piano
    const vM = fascia(m, 330, 720, 60);
    if (vM > 0) {
      for (const o of meduse) {
        const battito = Math.sin(t * 1.8 + o.f);
        o.y -= (0.25 + Math.max(0, battito) * 0.35) * dt + sposta * 0.8;
        o.x += Math.sin(t * 0.3 + o.f) * 0.15 * dt;
        avvolgi(o, 120);
        const w = o.s * (1 + battito * 0.1), h = o.s * (0.8 - battito * 0.08);
        ctx.globalAlpha = vM * 0.55;
        ctx.drawImage(aloneViola, o.x - w * 1.6, o.y - h * 1.4, w * 3.2, w * 3.2);
        ctx.globalAlpha = vM * 0.5;
        ctx.strokeStyle = 'rgba(200,170,255,0.9)'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(o.x - w, o.y);
        ctx.quadraticCurveTo(o.x - w, o.y - h * 1.3, o.x, o.y - h * 1.3);
        ctx.quadraticCurveTo(o.x + w, o.y - h * 1.3, o.x + w, o.y);
        ctx.stroke();
        for (let k = 0; k < 5; k++) {
          const bx = o.x - w * 0.7 + (k * w * 1.4) / 4;
          ctx.beginPath(); ctx.moveTo(bx, o.y);
          for (let j = 1; j <= 6; j++) ctx.lineTo(bx + Math.sin(t * 2 + o.f + j * 0.7 + k) * 4, o.y + j * o.s * 0.28);
          ctx.stroke();
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // gamberi rossi sul fondale: si vedono solo alla luce della torcia, e scattano all'indietro
    const vG = fascia(m, 690, 900, 50);
    if (vG > 0) {
      for (const o of gamberi) {
        const dx = o.x - tor.x, dy2 = o.y - tor.y, d = Math.hypot(dx, dy2);
        if (d < 90 && !o.salto) { o.salto = 1; o.v = (dx >= 0 ? 1 : -1) * 7; }
        if (o.salto) { o.v *= 0.9; if (Math.abs(o.v) < 0.3) { o.salto = 0; o.v = rnd(-0.25, 0.25); } }
        o.x += o.v * dt; o.y -= sposta * 0.3;
        o.y += (rnd(vh * 0.74, vh * 0.9) - o.y) * 0.002;
        if (o.x < -40) o.x = vw + 40; else if (o.x > vw + 40) o.x = -40;
        const l = luceIn(o.x, o.y);
        const verso = o.v >= 0 ? -1 : 1, s = o.s;
        ctx.globalAlpha = vG * lim(0.05 + l * 1.3);
        ctx.strokeStyle = '#ff5f4a'; ctx.lineCap = 'round';
        ctx.lineWidth = s * 0.22;
        ctx.beginPath(); ctx.moveTo(o.x + verso * s * 0.55, o.y);
        ctx.quadraticCurveTo(o.x, o.y - s * 0.32, o.x - verso * s * 0.5, o.y + s * 0.12);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(o.x + verso * s * 0.55, o.y - 2);
        ctx.quadraticCurveTo(o.x + verso * s * 1.3, o.y - s * 0.6 + Math.sin(t * 3 + o.f) * 3, o.x + verso * s * 2, o.y - s * 0.2);
        ctx.stroke();
        ctx.fillStyle = '#ff5f4a';
        ctx.beginPath();
        ctx.moveTo(o.x - verso * s * 0.5, o.y + s * 0.12);
        ctx.lineTo(o.x - verso * s * 0.78, o.y - s * 0.02);
        ctx.lineTo(o.x - verso * s * 0.74, o.y + s * 0.3);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  // ---- Sonar ----
  let pingInizio = -1, ultimoPing = -9999;
  const aggiornaEsito = () => {
    const tot = tesori.length;
    esito.innerHTML = trovate === tot
      ? `<strong>Carniere completo:</strong> hai trovato tutte e ${tot} le eccellenze.`
      : `Hai trovato <strong>${trovate} su ${tot}</strong> eccellenze. Risali e usa il sonar per le altre, oppure guardale tutte nel <a href="eccellenze.html">catalogo</a>.`;
  };
  const scopri = (t) => {
    if (t.classList.contains('scoperta')) return;
    const daTastiera = document.activeElement === $('.segnale', t);
    t.classList.add('scoperta');
    trovate++;
    doc.dataset.trovate = String(trovate);
    out.carniere.textContent = `${trovate} / ${tesori.length}`;
    dire(`Trovata: ${t.dataset.nome}. ${trovate} su ${tesori.length}.`);
    audio.trovato();
    aggiornaEsito();
    if (daTastiera) $('.carta a', t).focus({ preventScroll: true });
  };
  const sonar = () => {
    const ora = performance.now();
    if (ora - ultimoPing < 900) return;
    ultimoPing = ora;
    pingInizio = ora;
    tastoSonar.classList.remove('attivo'); void tastoSonar.offsetWidth; tastoSonar.classList.add('attivo');
    audio.ping();
    const cx = vw / 2, cy = vh / 2;
    const vicini = tesori.filter((t) => !t.classList.contains('scoperta')).map((t) => [t, t.getBoundingClientRect()]).filter(([, r]) => r.top < vh * 0.97 && r.bottom > vh * 0.03);
    if (!vicini.length) {
      dire(trovate === tesori.length ? 'Carniere completo: le hai trovate tutte.' : 'Nessun segnale qui. Scendi ancora e riprova.');
      return;
    }
    for (const [t, r] of vicini) {
      const d = Math.hypot(r.left - cx, r.top - cy) / vh;
      setTimeout(() => scopri(t), calmo ? 0 : (d / 0.9) * 1000);
    }
  };
  tastoSonar.addEventListener('click', sonar);
  tesori.forEach((t) => $('.segnale', t).addEventListener('click', () => { audio.ping(); scopri(t); }));
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test(document.activeElement?.tagName || '')) sonar();
  });
  $('[data-azione=risali]').addEventListener('click', () => {
    audio.bolle();
    scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' });
    $('.apertura h1').setAttribute('tabindex', '-1');
    setTimeout(() => $('.apertura h1').focus({ preventScroll: true }), calmo ? 0 : 1200);
  });

  // ---- Il ciclo ----
  let yPrec = scrollY, ultimo = performance.now(), avvio = ultimo, inCorso = false;
  const disegnaAcqua = (t, m) => {
    if (!gl) return;
    gl.uniform2f(U.uRes, tela.width, tela.height);
    gl.uniform2f(U.uPtr, tor.x * scala, (vh - tor.y) * scala);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uDepth, m / MAX);
    gl.uniform1f(U.uScroll, (scrollY * scala) % (tela.height * 50));
    gl.uniform1f(U.uTorch, torcia);
    gl.uniform1f(U.uAmb, amb);
    const eta = pingInizio < 0 ? -1 : (performance.now() - pingInizio) / 1000;
    gl.uniform3f(U.uPing, (vw / 2) * scala, (vh / 2) * scala, eta > 1.6 ? -1 : eta);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const passo = (ora) => {
    const dt = Math.min(3, (ora - ultimo) / 16.67);
    ultimo = ora;
    const y = scrollY, dy = y - yPrec;
    yPrec = y;
    const m = metri(y);
    strumenti(m);
    amb = Math.max(0.025, Math.exp(-m / 120));
    torcia = morbido(0.45, 0.15, amb);
    if (!ptr.mosso) { ptr.x = vw / 2; ptr.y = vh * 0.45; }
    tor.x += (ptr.x - tor.x) * 0.12; tor.y += (ptr.y - tor.y) * 0.12;
    const t = (ora - avvio) / 1000;
    disegnaAcqua(t, m);
    disegnaVita(dt, dy, m, t);
    audio.aggiorna(m, Math.abs(dy));
  };
  // telefono lento: se si scende sotto ~35 immagini al secondo, il mare si disegna piu' leggero
  let media = 1, contati = 0;
  const qualita = (dt) => {
    media = media * 0.95 + dt * 0.05;
    if (++contati > 90 && media > 1.7 && scala > 0.3 && gl) {
      scala *= 0.75; contati = 0; media = 1;
      tela.width = Math.round(vw * scala); tela.height = Math.round(vh * scala); gl.viewport(0, 0, tela.width, tela.height);
    }
  };
  const ciclo = (ora) => {
    if (document.hidden) { inCorso = false; return; }
    qualita(Math.min(6, (ora - ultimo) / 16.67));
    passo(ora);
    requestAnimationFrame(ciclo);
  };
  const parti = () => { if (!inCorso && !calmo) { inCorso = true; ultimo = performance.now(); requestAnimationFrame(ciclo); } };

  if (calmo) {
    // meno movimento: niente animali che nuotano, il mare si ridisegna solo scorrendo
    vita.hidden = true;
    let richiesto = false;
    const statico = () => {
      richiesto = false;
      const m = metri(scrollY);
      strumenti(m);
      amb = Math.max(0.025, Math.exp(-m / 120));
      torcia = morbido(0.45, 0.15, amb);
      tor.x = ptr.mosso ? ptr.x : vw / 2; tor.y = ptr.mosso ? ptr.y : vh * 0.45;
      disegnaAcqua(0, m);
      audio.aggiorna(m, 0);
    };
    const chiedi = () => { if (!richiesto) { richiesto = true; requestAnimationFrame(statico); } };
    addEventListener('scroll', chiedi, { passive: true });
    addEventListener('pointermove', chiedi, { passive: true });
    addEventListener('resize', () => { ridimensiona(); chiedi(); });
    ridimensiona(); statico();
  } else {
    addEventListener('scroll', () => strumenti(metri(scrollY)), { passive: true });
    addEventListener('resize', ridimensiona);
    document.addEventListener('visibilitychange', parti);
    ridimensiona();
    passo(performance.now());
    parti();
  }
  addEventListener('load', misura);
  if ('ResizeObserver' in window) new ResizeObserver(() => misura()).observe($('#discesa'));
  strumenti(metri(scrollY));
  aggiornaEsito();
  esito.textContent = 'Usa il sonar durante la discesa per trovare tutte le eccellenze.';
})();
