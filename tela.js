// ============================================================
// CLARION — motor da tela (telão, palco, OBS e prévia do operador)
// "Tocai a trombeta… convocai uma assembleia solene" (Jl 2.15)
// Também guarda: a ligação entre aparelhos (mesmo computador e nuvem)
// e o acesso às mídias guardadas neste aparelho.
// ============================================================
(function () {
  'use strict';
  const VERSAO = '0.1.3';
  const SUPA_URL = 'https://ghjbljypxksubmcsvaig.supabase.co';
  const SUPA_KEY = 'sb_publishable_qXCYqg1WdmelY9D1mptZXg_U8NdoKby';

  const FONTES = ['Montserrat', 'Inter', 'Poppins', 'Raleway', 'Nunito', 'Bebas Neue', 'Lora', 'Merriweather', 'Playfair Display', 'Cinzel', 'Cormorant Garamond'];
  function carregarFontes() {
    if (document.getElementById('lc-fontes')) return;
    const l = document.createElement('link');
    l.id = 'lc-fontes'; l.rel = 'stylesheet';
    const PESOS = { 'Bebas Neue': '', 'Lora': '400;600;700', 'Merriweather': '400;700;900', 'Cormorant Garamond': '400;600;700' };
    l.href = 'https://fonts.googleapis.com/css2?' + FONTES.map(f => { const p = PESOS[f] ?? '400;600;700;800'; return 'family=' + f.replace(/ /g, '+') + (p ? ':wght@' + p : ''); }).join('&') + '&display=swap';
    document.head.appendChild(l);
  }

  // ---------------- fundos dinâmicos ----------------
  const FUNDOS = {
    aurora:  { nome: 'Aurora',   css: 'radial-gradient(60% 80% at 20% 30%,#1fb5a8aa,transparent 60%),radial-gradient(50% 70% at 80% 70%,#7b4fe0aa,transparent 60%),radial-gradient(40% 50% at 60% 20%,#2a6fdb88,transparent 60%),linear-gradient(135deg,#071224,#0d1030)', mover: true },
    cosmos:  { nome: 'Cosmos',   css: 'radial-gradient(45% 60% at 30% 40%,#5b2a86aa,transparent 65%),radial-gradient(50% 60% at 75% 65%,#0f6b7aaa,transparent 65%),linear-gradient(160deg,#05060f,#0b0b22)', mover: true, part: { n: 140, cor: '255,255,255', r: [0.4, 1.6], v: 0.06, brilho: true } },
    poeira:  { nome: 'Poeira de luz', css: 'radial-gradient(60% 70% at 50% 50%,#3a1f6e,transparent 70%),linear-gradient(135deg,#120a2a,#1d0f3d 50%,#0b1a33)', mover: true, part: { n: 70, cor: '214,160,255', r: [1.2, 4.5], v: 0.22, bokeh: true } },
    jardim:  { nome: 'Jardim',   css: 'radial-gradient(55% 65% at 50% 45%,#2f8f6b99,transparent 70%),radial-gradient(40% 50% at 15% 80%,#1d5e5a99,transparent 70%),linear-gradient(160deg,#04140f,#0a2a22)', mover: true, part: { n: 90, cor: '170,255,220', r: [0.6, 2.4], v: 0.12, bokeh: true } },
    brasa:   { nome: 'Brasa',    css: 'radial-gradient(60% 70% at 70% 70%,#d2561caa,transparent 65%),radial-gradient(50% 60% at 25% 30%,#8e1f3baa,transparent 65%),linear-gradient(135deg,#1a0707,#2a0c10)', mover: true },
    oceano:  { nome: 'Oceano',   css: 'radial-gradient(60% 70% at 30% 70%,#0f86b5aa,transparent 65%),radial-gradient(50% 60% at 75% 30%,#1440a0aa,transparent 65%),linear-gradient(160deg,#03101f,#06213a)', mover: true },
    vinho:   { nome: 'Vinho e ouro', css: 'radial-gradient(55% 65% at 70% 30%,#c9a22766,transparent 65%),radial-gradient(60% 70% at 25% 70%,#6b1230aa,transparent 65%),linear-gradient(135deg,#16060c,#2a0a18)', mover: true },
    noite:   { nome: 'Noite',    css: 'radial-gradient(70% 70% at 50% 40%,#16284d,transparent 70%),linear-gradient(180deg,#0b1428,#060b17)', mover: true },
    grafite: { nome: 'Grafite',  css: 'linear-gradient(160deg,#1b1f27,#0d0f14)' },
    preto:   { nome: 'Preto',    css: '#000' }
  };

  // partículas (estrelas, bokeh) desenhadas num canvas leve
  function particulas(canvas, cfg) {
    const ctx = canvas.getContext('2d'); let W = 0, H = 0, vivo = true, ps = [];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    function medir() { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function nova(y) { const esc = Math.max(W, H) / 1000; return { x: Math.random() * W, y: y ?? Math.random() * H, r: (cfg.r[0] + Math.random() * (cfg.r[1] - cfg.r[0])) * Math.max(.6, esc), vx: (Math.random() - .5) * cfg.v, vy: -Math.random() * cfg.v - .02, f: Math.random() * 6.28, a: .3 + Math.random() * .7 }; }
    medir(); ps = Array.from({ length: cfg.n }, () => nova());
    const ro = new ResizeObserver(medir); ro.observe(canvas);
    (function quadro() {
      if (!vivo) return;
      if (!canvas.isConnected) { vivo = false; ro.disconnect(); return; }
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy; p.f += .02;
        if (p.y < -10) Object.assign(p, nova(H + 10));
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        const a = cfg.brilho ? p.a * (.55 + .45 * Math.sin(p.f)) : p.a * .6;
        if (cfg.bokeh) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
          g.addColorStop(0, `rgba(${cfg.cor},${a})`); g.addColorStop(1, `rgba(${cfg.cor},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.29); ctx.fill();
        } else { ctx.fillStyle = `rgba(${cfg.cor},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); }
      }
      requestAnimationFrame(quadro);
    })();
  }

  // ---------------- mídias guardadas neste aparelho ----------------
  let _dbm;
  function dbMidia() {
    if (_dbm) return Promise.resolve(_dbm);
    return new Promise((ok, erro) => {
      const r = indexedDB.open('clarion-midias', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('arquivos', { keyPath: 'id' });
      r.onsuccess = () => { _dbm = r.result; ok(_dbm); };
      r.onerror = () => erro(r.error);
    });
  }
  const Midia = {
    async guardar(id, blob, nome, tipo) { const d = await dbMidia(); return new Promise((ok, erro) => { const t = d.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put({ id, blob, nome, tipo }); t.oncomplete = ok; t.onerror = () => erro(t.error); }); },
    async ler(id) { const d = await dbMidia(); return new Promise(ok => { const q = d.transaction('arquivos').objectStore('arquivos').get(id); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); },
    async apagar(id) { const d = await dbMidia(); return new Promise(ok => { const t = d.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').delete(id); t.oncomplete = ok; t.onerror = ok; }); },
    async ids() { const d = await dbMidia(); return new Promise(ok => { const q = d.transaction('arquivos').objectStore('arquivos').getAllKeys(); q.onsuccess = () => ok(new Set(q.result)); q.onerror = () => ok(new Set()); }); }
  };
  const _urls = new Map();
  async function urlMidia(id) {
    if (_urls.has(id)) return _urls.get(id);
    const m = await Midia.ler(id); if (!m) return null;
    const u = URL.createObjectURL(m.blob); _urls.set(id, u); return u;
  }

  // ---------------- tema padrão ----------------
  const TEMA_PADRAO = { nome: 'Padrão', fonte: 'Montserrat', peso: 700, tam: 7.2, cor: '#ffffff', alinh: 'center', pos: 'centro', caixaAlta: false,
    sombra: true, contorno: false, corContorno: '#000000', caixa: false, caixaOpac: 0.45, rodape: true, tamRodape: 3.2, entrelinha: 1.28,
    fundo: { tipo: 'aurora' }, escurecer: 0.15, transicao: 450, margem: 7 };
  const tema = t => Object.assign({}, TEMA_PADRAO, t || {});

  // ---------------- CSS do motor ----------------
  function injetarCSS() {
    if (document.getElementById('lc-tela-css')) return;
    const s = document.createElement('style'); s.id = 'lc-tela-css';
    s.textContent = `
.lc-tela{position:relative;overflow:hidden;container-type:size;background:#000;color:#fff;isolation:isolate}
.lc-tela>*{position:absolute;inset:0}
.lc-fundo{position:absolute;inset:0;transition:opacity .9s ease;background-size:200% 200%}
.lc-fundo.mover{animation:lcMover 38s ease-in-out infinite alternate}
@keyframes lcMover{0%{background-position:0% 0%}50%{background-position:100% 60%}100%{background-position:30% 100%}}
.lc-fundo canvas,.lc-fundo img,.lc-fundo video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.lc-esc{background:#000;pointer-events:none;transition:opacity .6s}
.lc-midia{display:flex;align-items:center;justify-content:center;background:#000;transition:opacity .5s}
.lc-midia img,.lc-midia video{width:100%;height:100%;object-fit:contain}
.lc-pagina{background:#000;transition:opacity .5s;pointer-events:none}
.lc-txt{display:flex;flex-direction:column;padding:calc(var(--m)*1cqw);transition:opacity var(--tr) ease}
.lc-txt.topo{justify-content:flex-start}.lc-txt.centro{justify-content:center}.lc-txt.base{justify-content:flex-end}
.lc-bloco{align-self:stretch;display:flex;flex-direction:column;gap:1.6cqh;border-radius:1.6cqh;max-height:100%}
.lc-bloco.caixa{padding:2.6cqh 3.4cqw}
.lc-linhas{white-space:pre-line;overflow-wrap:break-word;font-size:calc(var(--tam)*1cqh*var(--k,1));line-height:var(--el)}
.lc-rod{font-size:calc(var(--tr2)*1cqh);opacity:.85;font-weight:600;letter-spacing:.02em}
.lc-letreiro{top:0;bottom:auto;height:7.5cqh;background:linear-gradient(90deg,#b4231fee,#d2561cee);display:flex;align-items:center;overflow:hidden;z-index:5;transition:transform .5s;font:700 4cqh Montserrat,system-ui,sans-serif;color:#fff}
.lc-letreiro.oculto{transform:translateY(-110%)}
.lc-letreiro span{display:inline-block;white-space:nowrap;padding-left:100%}
@keyframes lcCorre{from{transform:translateX(0)}to{transform:translateX(-100%)}}
.lc-preto{background:#000;opacity:0;pointer-events:none;transition:opacity .45s;z-index:9}
.lc-preto.on{opacity:1}
/* OBS: fundo transparente e texto em faixa inferior */
.lc-tela.obs{background:transparent}
.lc-tela.obs .lc-txt{justify-content:flex-end;padding:0 6cqw 6cqh}
.lc-tela.obs .lc-bloco{background:rgba(8,12,28,.78);padding:2.4cqh 3cqw;border-radius:1.4cqh;border-left:.6cqh solid #2ec4b6}
`;
    document.head.appendChild(s);
  }

  // ---------------- montar uma tela ----------------
  // modo: 'telao' | 'preview' | 'obs' | 'miniatura'
  function montar(alvo, modo = 'telao', opcoes = {}) {
    injetarCSS(); carregarFontes();
    alvo.classList.add('lc-tela'); if (modo === 'obs') alvo.classList.add('obs');
    alvo.innerHTML = '<div class="lc-fundos"></div><div class="lc-esc"></div><div class="lc-midia" style="opacity:0"></div><div class="lc-pagina" style="opacity:0"></div><div class="lc-textos"></div><div class="lc-letreiro oculto"><span></span></div><div class="lc-preto"></div>';
    const $ = s => alvo.querySelector(s);
    const elFundos = $('.lc-fundos'), elEsc = $('.lc-esc'), elMidia = $('.lc-midia'), elPag = $('.lc-pagina'), elTextos = $('.lc-textos'), elLet = $('.lc-letreiro'), elPreto = $('.lc-preto');
    let chavePag = '', chaveFundo = null, chaveTexto = null, chaveMidia = null, chaveLet = null, video = null;
    const mudo = modo !== 'telao';

    async function pintarFundo(f) {
      if (modo === 'obs') return;
      const chave = JSON.stringify(f || {});
      if (chave === chaveFundo) return; chaveFundo = chave;
      const d = document.createElement('div'); d.className = 'lc-fundo'; d.style.opacity = '0';
      const tipo = (f && f.tipo) || 'aurora';
      if (tipo === 'cor') d.style.background = f.cor || '#000';
      else if (tipo === 'midia') {
        d.style.background = '#000';
        const u = await urlMidia(f.id);
        if (u) {
          if (f.video) { const v = document.createElement('video'); v.src = u; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; d.appendChild(v); v.play().catch(() => {}); }
          else { const i = new Image(); i.src = u; d.appendChild(i); }
        }
      } else {
        const def = FUNDOS[tipo] || FUNDOS.aurora;
        d.style.background = def.css;
        if (def.mover && modo !== 'miniatura') d.classList.add('mover');
        if (def.part && modo !== 'miniatura') { const c = document.createElement('canvas'); d.appendChild(c); requestAnimationFrame(() => particulas(c, def.part)); }
      }
      elFundos.appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = '1'; }));
      const velhos = [...elFundos.children].filter(x => x !== d);
      setTimeout(() => velhos.forEach(x => x.remove()), 1000);
    }

    function ajustar(linhas, caixa) {
      // diminui a letra até caber (nunca abaixo de 45%)
      let k = 1; linhas.style.setProperty('--k', k);
      const cabe = () => caixa.scrollHeight <= caixa.clientHeight + 1 && linhas.scrollWidth <= linhas.clientWidth + 1;
      let n = 0; while (!cabe() && k > .45 && n++ < 30) { k -= .04; linhas.style.setProperty('--k', k.toFixed(2)); }
    }

    function pintarTexto(slide, t, limpo) {
      const vis = slide && slide.texto && !limpo && slide.tipo !== 'midia';
      const chave = vis ? JSON.stringify([slide.texto, slide.rodape, t]) : '';
      if (chave === chaveTexto) return; chaveTexto = chave;
      const tr = (t.transicao ?? 450);
      [...elTextos.children].forEach(x => { x.style.opacity = '0'; setTimeout(() => x.remove(), tr + 50); });
      if (!vis) return;
      const d = document.createElement('div');
      d.className = 'lc-txt ' + (modo === 'obs' ? 'base' : (t.pos || 'centro'));
      d.style.cssText = `--m:${t.margem};--tr:${tr}ms;--tam:${modo === 'obs' ? Math.min(t.tam, 6) : t.tam};--el:${t.entrelinha};--tr2:${t.tamRodape};opacity:0;position:absolute;inset:0;` +
        `font-family:'${t.fonte}',system-ui,sans-serif;font-weight:${t.peso};color:${t.cor};text-align:${t.alinh};` +
        (t.caixaAlta ? 'text-transform:uppercase;' : '') +
        (t.sombra ? 'text-shadow:0 .25cqh 1.2cqh rgba(0,0,0,.75),0 0 .4cqh rgba(0,0,0,.6);' : '') +
        (t.contorno ? `-webkit-text-stroke:.18cqh ${t.corContorno};paint-order:stroke fill;` : '');
      const b = document.createElement('div'); b.className = 'lc-bloco' + (t.caixa ? ' caixa' : '');
      if (t.caixa && modo !== 'obs') b.style.background = `rgba(0,0,0,${t.caixaOpac})`;
      const l = document.createElement('div'); l.className = 'lc-linhas'; l.textContent = slide.texto;
      b.appendChild(l);
      if (t.rodape && slide.rodape) { const r = document.createElement('div'); r.className = 'lc-rod'; r.textContent = slide.rodape; b.appendChild(r); }
      d.appendChild(b); elTextos.appendChild(d);
      ajustar(l, b);
      requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = '1'; }));
    }

    async function pintarMidia(m) {
      if (modo === 'obs') return;
      const chave = m ? m.id + '|' + (m.vez || 0) : '';
      if (chave === chaveMidia) return; chaveMidia = chave;
      elMidia.style.opacity = '0';
      if (!m) { setTimeout(() => { if (!chaveMidia) { elMidia.innerHTML = ''; video = null; } }, 500); return; }
      const u = await urlMidia(m.id);
      elMidia.innerHTML = ''; video = null;
      if (!u) {
        elMidia.innerHTML = `<div style="font:600 3cqh system-ui;color:#aab;text-align:center;padding:4cqw">A mídia “${(m.nome || '').replace(/</g, '&lt;')}” não está guardada neste aparelho.</div>`;
      } else if (m.tipo === 'video') {
        video = document.createElement('video'); video.src = u; video.playsInline = true; video.muted = mudo; video.preload = 'auto';
        elMidia.appendChild(video);
        if (m.tocando !== false) video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
      } else { const i = new Image(); i.src = u; elMidia.appendChild(i); }
      elMidia.style.opacity = '1';
    }

    // página externa (ex.: projetor do Pregador Visual) ocupando o telão
    function pintarPagina(url) {
      if (modo === 'obs') url = null;
      const chave = url || '';
      if (chave === chavePag) return; chavePag = chave;
      if (!url) { elPag.style.opacity = '0'; elPag.style.pointerEvents = 'none'; setTimeout(() => { if (!chavePag) elPag.innerHTML = ''; }, 500); return; }
      elPag.innerHTML = '';
      const f = document.createElement('iframe'); f.src = url; f.allow = 'fullscreen; autoplay';
      f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#000';
      if (modo !== 'telao') f.style.pointerEvents = 'none';
      elPag.appendChild(f); elPag.style.opacity = '1'; elPag.style.pointerEvents = modo === 'telao' ? 'auto' : 'none';
    }

    // letreiro: passa N vezes (ou sem parar) e some sozinho; avisa quem montou a tela
    function pintarLetreiro(l) {
      const chave = l && l.texto ? (l.id || '') + '|' + l.texto + '|' + (l.vel || 1) + '|' + (l.vezes ?? 0) : '';
      if (chave === chaveLet) return; chaveLet = chave;
      const sp = elLet.querySelector('span');
      if (!chave || modo === 'obs') { elLet.classList.add('oculto'); setTimeout(() => { if (!chaveLet) sp.style.animation = 'none'; }, 600); return; }
      sp.textContent = l.texto;
      sp.style.animation = 'none'; void sp.offsetWidth;
      // velocidade constante: atravessa a largura da tela em ~7 s (normal)
      const largura = elLet.clientWidth || 1, distancia = sp.offsetWidth || largura;
      const dur = Math.max(4, distancia / (largura / 7) / (l.vel || 1));
      sp.style.animation = `lcCorre ${dur.toFixed(2)}s linear ${l.vezes ? l.vezes : 'infinite'}`;
      sp.onanimationend = () => { if (chaveLet !== chave) return; elLet.classList.add('oculto'); opcoes.aoFimLetreiro && opcoes.aoFimLetreiro(l.id); };
      elLet.classList.remove('oculto');
    }

    let ultimo = null;
    function aplicar(est) {
      ultimo = est || {};
      const atual = ultimo.atual, slide = atual && atual.slides ? atual.slides[atual.idx] : null;
      const t = tema(ultimo.tema);
      pintarFundo(t.fundo);
      elEsc.style.opacity = modo === 'obs' ? '0' : String(t.escurecer || 0);
      pintarMidia(slide && slide.tipo === 'midia' ? Object.assign({ vez: atual.vez }, slide.midia) : null);
      pintarPagina(slide && slide.tipo === 'pagina' ? slide.url : null);
      // no OBS, "tela preta" só esconde o texto (o fundo continua transparente)
      pintarTexto(slide, t, ultimo.limpo || (modo === 'obs' && ultimo.blackout));
      pintarLetreiro(ultimo.letreiro);
      elPreto.classList.toggle('on', !!ultimo.blackout && modo !== 'obs');
    }
    function comandoVideo(c) {
      if (!video) return;
      if (c.acao === 'play') video.play().catch(() => {});
      else if (c.acao === 'pause') video.pause();
      else if (c.acao === 'seek') { video.currentTime = c.valor; }
      else if (c.acao === 'vol' && !mudo) video.volume = c.valor;
      else if (c.acao === 'reiniciar') { video.currentTime = 0; video.play().catch(() => {}); }
    }
    return { aplicar, comandoVideo, get video() { return video; }, reajustar() { chaveTexto = null; if (ultimo) aplicar(ultimo); } };
  }

  // ---------------- ligação entre aparelhos ----------------
  // Mesmo computador: BroadcastChannel. Outros aparelhos: canal do Supabase "clarion-<sala>".
  function ligar({ sala, cliente, papel, aoReceber, aoStatus }) {
    const eu = papel + '-' + Math.random().toString(36).slice(2, 8);
    let bc = null; try { bc = new BroadcastChannel('clarion'); bc.onmessage = e => { if (e.data && e.data.de !== eu) aoReceber(e.data, 'local'); }; } catch {}
    let rt = null, status = 'off';
    function conectar(s) {
      if (rt) { try { rt.unsubscribe(); } catch {} rt = null; }
      if (!s || !window.supabase) { status = 'off'; aoStatus && aoStatus(status); return; }
      const cli = cliente || window.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'clarion-anon' } });
      rt = cli.channel('clarion-' + s, { config: { broadcast: { self: false } } });
      rt.on('broadcast', { event: 'msg' }, ({ payload }) => { if (payload && payload.de !== eu) aoReceber(payload, 'nuvem'); });
      rt.subscribe(st => {
        status = st === 'SUBSCRIBED' ? 'ok' : (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') ? 'erro' : 'off';
        aoStatus && aoStatus(status);
        if (st === 'SUBSCRIBED') enviar({ t: 'pedir' });
      });
    }
    function enviar(msg, soLocal) {
      msg = Object.assign({ de: eu, papel }, msg);
      try { bc && bc.postMessage(msg); } catch {}
      if (!soLocal && rt && status === 'ok') rt.send({ type: 'broadcast', event: 'msg', payload: msg }).catch(() => {});
    }
    conectar(sala);
    if (!sala) setTimeout(() => enviar({ t: 'pedir' }), 300);
    return { enviar, conectar, eu, get status() { return status; } };
  }

  // sala guardada neste aparelho (para telão, palco e OBS abertos sem endereço)
  function salaDaPagina() {
    const q = new URLSearchParams(location.search).get('sala');
    if (q) { try { localStorage.setItem('lc.sala', q); } catch {} return q; }
    try { return localStorage.getItem('lc.sala') || ''; } catch { return ''; }
  }

  // bloqueia o zoom por toque duplo no iPad
  function semZoom() {
    let ult = 0;
    document.addEventListener('touchend', e => { const a = Date.now(); if (a - ult < 320 && !e.target.closest('input,textarea,select,[contenteditable]')) e.preventDefault(); ult = a; }, { passive: false });
    document.addEventListener('gesturestart', e => e.preventDefault());
    document.addEventListener('dblclick', e => { if (!e.target.closest('.permite-dbl')) e.preventDefault(); }, { passive: false });
  }

  window.ClarionTela = { VERSAO, SUPA_URL, SUPA_KEY, FONTES, FUNDOS, TEMA_PADRAO, tema, montar, ligar, Midia, urlMidia, salaDaPagina, semZoom, carregarFontes };
})();
