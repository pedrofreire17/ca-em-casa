// Ajudantes de interface: texto seguro, euros, ícones, avisos em baixo (toast), desfazer, definições, arte dos pratos.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  const $ = sel => document.querySelector(sel);
  const ecra = $('#ecra');
  const folha = $('#folha');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: n < 10 ? 2 : 0 });
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const TIPOS = { carne: 'Carne', peixe: 'Peixe', vegetariano: 'Vegetariano' };
  const CORES_TIPO = { carne: ['#8c4a2a', '#2e140a'], peixe: ['#2d6f8f', '#0e2a38'], vegetariano: ['#5f8a3a', '#1e2e12'] };
  const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const PORCOES = [[0.5, 'Criança / pouco'], [0.75, 'Pequena'], [1, 'Normal'], [1.25, 'Grande']];
  const UNIDADES = ['g', 'kg', 'ml', 'l', 'un', 'dente', 'molho', 'colher'];
  const mesAtual = new Date().getMonth() + 1;

  // Visual "profissional" (aprovado pelo Pedro, 2026-12-11; o antigo ainda abre com ?visual=antigo): ícones desenhados em vez de emojis
  // e pratos com ícone por tipo de comida.
  // Modo avançado (só no telemóvel de quem organiza): rotinas, hábitos, orçamento, marmitas, cozinhar a dobrar.
  const avancado = () => !!Store.get().definicoes.avancado;
  const pro = () => document.documentElement.dataset.visual === 'pro';
  // Ícones de linha (vários desenhos da biblioteca Lucide, licença ISC).
  const P_IC = {
    sopa: '<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/><path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"/><path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"/>',
    takeaway: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    restos: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
    fora: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    casa: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    livro: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    carrinho: '<path d="M3 4h2.5l2.2 11h11l2-8H6.4"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    brilho: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    relogio: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M5 4 3 6M19 4l2 2"/>',
    frango: '<path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"/><path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"/>',
    carne: '<circle cx="12.5" cy="8.5" r="2.5"/><path d="M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"/><path d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/>',
    peixe: '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/>',
    marisco: '<path d="M20 6c-3-2-8-1-10 3-1.5 3 0 7 3 8"/><path d="M13 17c-2 1-5 1-7-1l-3 2M6 16l-2-4M9 16.5 8 20"/><path d="M20 6l1.5-2M20 6l2 1"/>',
    massas: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M7 12c0-4 2-7 2-7M11 12c0-5 1-8 1-8M15 12c0-4 1.5-6 1.5-6"/>',
    ovos: '<path d="M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z"/>',
    vegetariano: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  };
  const ic = (n, emoji, cls = '') => pro() ? `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P_IC[n]}</svg>` : emoji;
  // Cores suaves por tipo de comida (fundo, ícone).
  const TONS = { frango: ['#fff4e5', '#b4690e'], carne: ['#fdecec', '#b42318'], peixe: ['#e8f4fb', '#1570a6'], bacalhau: ['#f3f0e8', '#7a5c1e'], marisco: ['#fff0eb', '#c4320a'], massas: ['#fef7e6', '#a15c07'], ovos: ['#fefbe8', '#a16207'], vegetariano: ['#ecf8ef', '#1f7a3f'], sopas: ['#eef6ec', '#3f7a1f'] };
  function arteLimpa(p) {
    const t = tipoDeComida(p), [fundo, cor] = TONS[t] || TONS.carne;
    const nIc = t === 'sopas' ? 'sopa' : t === 'bacalhau' ? 'peixe' : t;
    return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="arte-limpa" style="background:${fundo};color:${cor}">
      <circle cx="100" cy="75" r="44" fill="#fff" opacity="0.75"/>
      <g transform="translate(76 51) scale(2)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${P_IC[nIc]}</g></svg>`;
  }

  let tab = 'inicio', filtro = 'nossos', tipoComida = 'todos', soFiltros = new Set(), pesquisa = '';

  /* ---------- Utilidades ---------- */
  const daEpoca = p => (p.epoca || []).includes(mesAtual);
  const porcoesBase = () => Store.get().pessoas.filter(p => p.porDefeito).reduce((s, p) => s + (+p.porcao || 1), 0) || 1;
  // Aviso em baixo. Se os dados acabaram de mudar, traz o botão "Desfazer".
  let mudouAgora = false;
  function toast(txt, comDesfazer) {
    const desf = (comDesfazer ?? mudouAgora) && Store.podeDesfazer();
    mudouAgora = false;
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status');
    const sp = document.createElement('span'); sp.textContent = txt; t.appendChild(sp);
    if (desf) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'desfazer'; b.textContent = '↶ Desfazer';
      b.onclick = () => { t.remove(); desfazer(); };
      t.appendChild(b);
    }
    document.body.appendChild(t);
    setTimeout(() => t.remove(), desf ? 7000 : 2800);
  }
  function desfazer() {
    if (!Store.desfazer()) { toast('Não há nada para desfazer', false); return; }
  }
  function aplicarDefinicoes() {
    const d = Store.get().definicoes, r = document.documentElement;
    r.dataset.letra = d.letra;
    r.toggleAttribute('data-escuro', !!d.escuro);
    r.toggleAttribute('data-contraste', !!d.contraste);
    r.toggleAttribute('data-botoes', !!d.botoes);
    const qv = new URLSearchParams(location.search).get('visual');
    r.dataset.visual = qv || d.visual || 'pro';
  }

  // Imagem desenhada de um prato: fundo nas cores do prato, um prato visto de cima com comida.
  function arte(p) {
    if (pro()) return arteLimpa(p);
    let h = 0; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const r = () => (h = (h * 16807) % 2147483647) / 2147483647;
    const cor = p.cor || CORES_TIPO[p.tipo] || CORES_TIPO.carne;
    const tons = [cor[0], '#f3e2b8', '#e9a85a', '#7fae4e', '#c4553c'];
    let comida = '';
    for (let i = 0; i < 6; i++) {
      comida += `<ellipse cx="${70 + r() * 60}" cy="${62 + r() * 26}" rx="${10 + r() * 16}" ry="${6 + r() * 8}" fill="${tons[(i + (h % 3)) % tons.length]}" opacity="0.95"/>`;
    }
    return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:linear-gradient(150deg,${cor[0]},${cor[1]})">
      <circle cx="${150 + r() * 30}" cy="${20 + r() * 20}" r="40" fill="rgba(255,255,255,0.07)"/>
      <ellipse cx="100" cy="86" rx="72" ry="36" fill="rgba(0,0,0,0.35)"/>
      <ellipse cx="100" cy="78" rx="66" ry="33" fill="#f7f3ea"/>
      <ellipse cx="100" cy="76" rx="52" ry="25" fill="#e6dfcf"/>${comida}
      <path d="M152 30c8 10 8 22 0 32M164 34c6 8 6 16 0 24" stroke="rgba(255,255,255,0.35)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  }
  // Escala de preço de um prato: €, €€ ou €€€ (as que faltam ficam esbatidas).
  const notaEur = (p, comTexto) => {
    const e = Plano.escalao(p); if (!e) return '';
    return `<span class="eur" role="img" title="${Plano.NOMES_ESCALAO[e]}: cerca de ${eur(Plano.custoPrato(p))} por pessoa" aria-label="${Plano.NOMES_ESCALAO[e]}, cerca de ${eur(Plano.custoPrato(p))} por pessoa"><span aria-hidden="true">${'€'.repeat(e)}<span class="eur-x">${'€'.repeat(3 - e)}</span></span>${comTexto ? ` <span class="eur-t">${Plano.NOMES_ESCALAO[e]} · ${eur(Plano.custoPrato(p))}/pessoa</span>` : ''}</span>`;
  };
  const kcalTxt = n => n ? `≈ ${Math.round(n).toLocaleString('pt-PT')} kcal` : '';
  const porIdPratos = () => Object.fromEntries(Store.get().pratos.map(p => [p.id, p]));
  const custosDoPlano = () => { const { pratos, pessoas, plano, restaurantes } = Store.get(); return Plano.custos(pratos, pessoas, plano, restaurantes); };
  const cartao = (p, sub) => `<button class="prato" data-ver="${esc(p.id)}" aria-label="${esc(p.nome)}">${arte(p)}
      ${Store.ehFav(p) ? '<span class="fav" aria-hidden="true">♥</span>' : ''}${Plano.escalao(p) ? `<span class="eur-tag" aria-hidden="true">${'€'.repeat(Plano.escalao(p))}</span>` : ''}
      <span class="rot">${sub ? `<small>${esc(sub)}</small>` : ''}<b>${esc(p.nome)}</b></span></button>`;
  const fila = (titulo, lista, subFn) => lista.length ? `<section class="fila"><div class="fila-cab"><h2 class="t">${titulo}</h2><span>${lista.length} ${lista.length === 1 ? 'prato' : 'pratos'}</span></div>
      <div class="rolo">${lista.map(p => cartao(p, subFn ? subFn(p) : '')).join('')}</div></section>` : '';
