{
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
      ${p.favorito ? '<span class="fav" aria-hidden="true">♥</span>' : ''}${Plano.escalao(p) ? `<span class="eur-tag" aria-hidden="true">${'€'.repeat(Plano.escalao(p))}</span>` : ''}
      <span class="rot">${sub ? `<small>${esc(sub)}</small>` : ''}<b>${esc(p.nome)}</b></span></button>`;
  const fila = (titulo, lista, subFn) => lista.length ? `<section class="fila"><div class="fila-cab"><h2 class="t">${titulo}</h2><span>${lista.length} ${lista.length === 1 ? 'prato' : 'pratos'}</span></div>
      <div class="rolo">${lista.map(p => cartao(p, subFn ? subFn(p) : '')).join('')}</div></section>` : '';

  /* ---------- Navegação ---------- */
  function mudarTab(t, inicial) {
    if (modoLoja && t !== 'compras') { modoLoja = false; document.documentElement.classList.remove('em-loja'); ligarEcra(false); }
    tab = t;
    document.querySelectorAll('.menu button[data-tab]').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    render();
    window.scrollTo(0, 0);
    if (inicial) history.replaceState({ tab, passo: passoAtual }, ''); else guardarNav();
  }
  let escolherCasa = false; // ecrã "Quem está a usar?"
  function render() {
    aplicarDefinicoes();
    document.documentElement.classList.toggle('a-escolher', escolherCasa);
    const barra = document.getElementById('perfil-barra');
    if (barra) barra.innerHTML = escolherCasa || modoLoja ? '' : chipCasa();
    if (escolherCasa) { renderEscolherCasa(); return; }
    ({ inicio: renderInicio, pratos: renderPratos, compras: renderCompras, mais: renderMais })[tab]();
  }

  /* ---------- Planeamento guiado (5 passos) e acompanhamento ---------- */
  const PASSOS = ['Quem come', 'Ter em conta', 'Plano', 'Supermercado', 'Lista'];
  const ESTADOS = { cozinhar: 'Cozinhar', takeaway: 'Take away', fora: 'Comer fora', restos: 'Restos' };
  const NOME_REF = { almoco: 'Almoço', jantar: 'Jantar' };
  let rascunho = null; // passos 1 e 2, antes de existir plano
  let passoAtual = null; // 1..5 enquanto se planeia; null = acompanhamento

  const pessoasPorId = () => Object.fromEntries(Store.get().pessoas.map(p => [p.id, p]));
  const pratoPorId = id => Store.get().pratos.find(p => p.id === id);
  const nomesPessoas = ids => { const m = pessoasPorId(); const n = ids.map(id => m[id]?.nome).filter(Boolean); return n.length <= 4 ? n.join(', ').replace(/, ([^,]*)$/, ' e $1') : `${n.length} pessoas`; };

  const CORES_PESSOA = ['#2456e6', '#c2410c', '#6d5a2e', '#2f7d5b', '#7c3aed', '#db2777', '#0e7490', '#a16207', '#4d7c0f', '#be123c'];
  const iniciais = n => { const w = String(n).trim().split(/\s+/); return w.length > 1 ? (w[0][0] + w[w.length - 1][0]).toUpperCase() : w[0].slice(0, 2); };
  function avatar(id, extra = '') {
    const ps = Store.get().pessoas, i = ps.findIndex(p => p.id === id), p = ps[i];
    if (!p) return '';
    return `<span class="av ${extra}" style="--c:${CORES_PESSOA[i % CORES_PESSOA.length]}" title="${esc(p.nome)}" aria-hidden="true">${esc(iniciais(p.nome))}</span>`;
  }
  const avatares = (ids, max = 4) => `<span class="avs">${ids.slice(0, max).map(id => avatar(id)).join('')}${ids.length > max ? `<span class="av mais">+${ids.length - max}</span>` : ''}</span>`;
  const chave = (d, t) => `${d}|${t}`;
  const APPS_ENTREGA = { glovo: ['Glovo', 'https://glovoapp.com/pt/pt/'], uber: ['Uber Eats', 'https://www.ubereats.com/pt'], bolt: ['Bolt Food', 'https://food.bolt.eu/pt-PT/'] };
  const restPorId = id => Store.get().restaurantes.find(r => r.id === id);
  // Botões para encomendar: ligar e abrir a app de entregas (não há encomenda dentro da app: estas apps não deixam).
  function botoesEncomenda(rest) {
    if (!rest) return '';
    return `${rest.telefone ? `<a class="btn pri" href="tel:${esc(rest.telefone.replace(/[^+\d]/g, ''))}">📞 Ligar</a>` : ''}${rest.app && APPS_ENTREGA[rest.app] ? `<a class="btn" target="_blank" rel="noopener" href="${APPS_ENTREGA[rest.app][1]}">Abrir ${APPS_ENTREGA[rest.app][0]}</a>` : ''}`;
  }
  const DIAS_SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const ACOES = { assado: 'É assado com batatas', pessoas: 'Vêm também…', sopa: 'Há sopa', nao: 'Não planear', peixe: 'É peixe', carne: 'É carne', vegetariano: 'É vegetariano', takeaway: 'É take away', prato: 'Prato fixo…' };
  function textoRotina(r) {
    const quando = r.dia === 'todos' ? 'Todos os dias' : r.dia === 'fds' ? 'Ao fim de semana' : r.dia === 'uteis' ? 'Nos dias úteis' : `${DIAS_SEM[+r.dia]}${['0', '6'].includes(String(r.dia)) ? '' : '-feira'}`;
    const ref = r.refeicao === 'ambas' ? 'ao almoço e ao jantar' : r.refeicao === 'almoco' ? 'ao almoço' : 'ao jantar';
    const o = r.acao === 'pessoas' ? `vêm ${nomesPessoas(r.pessoas || []) || 'ninguém'}` : r.acao === 'prato' ? (pratoPorId(r.pratoId)?.nome || 'prato apagado') : ACOES[r.acao].toLowerCase();
    return `${quando} ${ref}: ${o}`;
  }
  function novoRascunho() {
    const base = Store.get().pessoas.filter(p => p.porDefeito).map(p => p.id);
    const slots = {};
    for (const d of Plano.proximosDias(14)) for (const t of ['almoco', 'jantar']) slots[chave(d, t)] = { ativo: true, pessoas: [...base], sopa: false };
    aplicarRotinas(slots);
    return { slots, dias: Plano.proximosDias(7), terEmConta: '' };
  }
  // Rotinas de pessoas, sopa e "não planear" entram logo no passo 1 (também quando se cria uma rotina a meio).
  function aplicarRotinas(slots) {
    const { rotinas } = Store.get();
    for (const [k, s] of Object.entries(slots)) {
      const [d, t] = k.split('|');
      for (const r of Plano.rotinasDe(rotinas, d, t)) {
        if (r.acao === 'pessoas') s.pessoas = [...new Set([...s.pessoas, ...(r.pessoas || [])])];
        else if (r.acao === 'sopa') s.sopa = true;
        else if (r.acao === 'nao') s.ativo = false;
      }
    }
  }
  function rascunhoDoPlano(pl) {
    const r = novoRascunho();
    for (const k in r.slots) r.slots[k].ativo = false;
    for (const x of pl.refeicoes) r.slots[chave(x.data, x.tipo)] = { ativo: true, pessoas: [...x.pessoas], sopa: !!(x.querSopa || x.sopaId) };
    const datas = [...new Set(pl.refeicoes.map(x => x.data))].filter(d => r.slots[chave(d, 'almoco')]);
    if (datas.length) r.dias = Plano.proximosDias(14).filter(d => datas.includes(d));
    r.terEmConta = pl.terEmConta || '';
    return r;
  }
  const chipCasa = () => { const p = Casas.perfil(); return `<button class="casa-chip" id="mudar-casa" aria-label="${esc(p ? p.nome + ', ' : '')}${esc(nomeCasaAtual())}. Mudar de perfil">${p ? avatarNome(p.nome, Math.max(0, Casas.perfis().findIndex(x => x.id === p.id))) : ic('casa', '🏠', 'mini')}<span class="chip-txt"><b>${esc(p ? p.nome : 'Escolher perfil')}</b> · ${esc(nomeCasaAtual())}</span><span class="chip-mudar">Mudar</span></button>`; };
  function cabPassos(n) {
    return `<div class="cab"><h1 class="over">Planear · passo ${n} de 5: ${PASSOS[n - 1]}</h1>
      <ol class="passos" aria-label="Passos">${PASSOS.map((t, i) => i + 1 < n
        ? `<li class="feito"><button class="passo-b" data-ir-passo="${i + 1}" aria-label="Voltar ao passo ${i + 1}: ${t}"><span>✓</span>${t}</button></li>`
        : `<li ${i + 1 === n ? 'aria-current="step"' : ''}><span>${i + 1}</span>${t}</li>`).join('')}</ol></div>`;
  }

  function renderInicio() {
    const plano = Store.get().plano;
    if (passoAtual == null && (!plano || plano.passo !== 'feito')) passoAtual = plano ? plano.passo : 1;
    if (passoAtual == null) return renderAcompanhamento();
    if (passoAtual <= 2 && !rascunho) rascunho = novoRascunho();
    ({ 1: passo1, 2: passo2, 3: passo3, 4: passo4, 5: passo5 })[passoAtual]();
  }
  // Botão "voltar" do telemóvel: recua um passo ou fecha a folha aberta, em vez de sair da app.
  let ignorarPop = false;
  function guardarNav() { history.pushState({ tab, passo: passoAtual }, ''); }
  function abrirFolha() { if (!folha.open) { folha.showModal(); history.pushState({ tab, passo: passoAtual, folha: true }, ''); } }
  window.addEventListener('popstate', e => {
    if (ignorarPop) { ignorarPop = false; return; }
    if (folha.open) { folha.dataset.porVoltar = '1'; folha.close(); return; }
    const st = e.state || { tab: 'inicio', passo: passoAtual };
    tab = st.tab || 'inicio';
    passoAtual = st.passo ?? null;
    if (tab === 'inicio' && passoAtual != null && passoAtual <= 2 && !rascunho) rascunho = Store.get().plano ? rascunhoDoPlano(Store.get().plano) : novoRascunho();
    if (tab === 'inicio' && passoAtual >= 3 && !Store.get().plano) passoAtual = 1;
    document.querySelectorAll('.menu button[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    render(); window.scrollTo(0, 0);
  });
  function irPara(n) {
    passoAtual = n; pintar = null;
    if (n >= 3) Store.mudarPlanoNav(p => { if (p.passo !== 'feito') p.passo = n; });
    tab = 'inicio';
    document.querySelectorAll('.menu button[data-tab]').forEach(b => b.dataset.tab === 'inicio' ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    render();
    window.scrollTo(0, 0);
    guardarNav();
  }

  // Passo 1: quem come em cada refeição
  // Texto curto de quem come: "Os de sempre", "Os de sempre + Avô Neca", "Sem Fátima"...
  function resumoQuem(ids) {
    const ps = Store.get().pessoas, base = ps.filter(p => p.porDefeito).map(p => p.id);
    const nome = id => ps.find(p => p.id === id)?.nome || '';
    if (!ids.length) return '<span class="gs-ninguem">Ninguém</span>';
    const extra = ids.filter(id => !base.includes(id)), falta = base.filter(id => !ids.includes(id));
    if (falta.length >= base.length || falta.length > 1 && extra.length) return `<span class="gs-nomes">${esc(ids.map(nome).join(', '))}</span>`;
    let t = falta.length ? `<span class="gs-base">Sem ${esc(falta.map(nome).join(', '))}</span>` : `<span class="gs-base">Os de sempre</span>`;
    if (extra.length) t += `<span class="gs-extra">+ ${esc(extra.map(nome).join(', '))}</span>`;
    return t;
  }
  let pintar = null; // pessoa escolhida para marcar refeição a refeição
  const slotsEscolhidos = r => Object.entries(r.slots).filter(([k]) => r.dias.includes(k.split('|')[0]));
  // Que dias planear: atalhos e uma fita com os próximos 14 dias.
  function htmlDias(r) {
    const todos = Plano.proximosDias(14), hoje = todos[0];
    const fds = todos.filter(d => [0, 6].includes(new Date(d + 'T12:00').getDay())).slice(0, 2);
    const igual = a => a.length === r.dias.length && a.every(d => r.dias.includes(d));
    const at = [['hoje', 'Só hoje', [hoje]], ['3', '3 dias', todos.slice(0, 3)], ['fds', 'Fim de semana', fds], ['7', 'Uma semana', todos.slice(0, 7)], ['14', 'Duas semanas', todos]];
    return `<section class="bloco"><h2 class="t">Que dias?</h2>
      <div class="etq-sel">${at.map(([k, t, ds]) => `<button class="chip grande" data-p1-dias="${k}" aria-pressed="${igual(ds)}">${t}</button>`).join('')}</div>
      <div class="fita" role="group" aria-label="Escolher os dias">${todos.map((d, i) => { const [dn, num] = Plano.nomeDia(d).split(' '); return `<button class="fita-d" data-p1-dia="${d}" aria-pressed="${r.dias.includes(d)}"><small>${i === 0 ? 'Hoje' : esc(dn)}</small><b>${num}</b></button>`; }).join('')}</div>
      <p class="mute" style="margin:0">${r.dias.length} ${r.dias.length === 1 ? 'dia escolhido' : 'dias escolhidos'}. Toque num dia para o juntar ou tirar.</p></section>`;
  }
  function passo1() {
    const r = rascunho;
    const { pessoas } = Store.get();
    const base = pessoas.filter(p => p.porDefeito);
    const dias = r.dias;
    const ativos = slotsEscolhidos(r).filter(([, s]) => s.ativo && s.pessoas.length).length;
    const pp = pintar && pessoas.find(p => p.id === pintar);
    if (pintar && !pp) pintar = null;
    const nVezes = id => slotsEscolhidos(r).filter(([, s]) => s.ativo && s.pessoas.includes(id)).length;
    ecra.innerHTML = `<div class="pag" style="gap:16px">${cabPassos(1)}
      ${htmlDias(r)}
      <section class="bloco"><h2 class="t">Quem come?</h2>
        <p class="mute" style="margin:0">Os de sempre: <b style="color:var(--ink)">${esc(base.map(p => p.nome).join(', ').replace(/, ([^,]*)$/, ' e $1') || 'ninguém')}</b>. Para juntar ou tirar alguém, toque na pessoa e depois nas refeições.</p>
        <div class="quem-pessoas" role="group" aria-label="Escolher uma pessoa para marcar">${pessoas.map(p => `<button class="qp ${p.porDefeito ? 'sempre' : ''}" data-p1-pintar="${esc(p.id)}" aria-pressed="${pintar === p.id}">${avatar(p.id)}<span class="qp-n">${esc(p.nome)}</span><small>${nVezes(p.id)} ${nVezes(p.id) === 1 ? 'refeição' : 'refeições'}</small></button>`).join('')}</div>
        ${Store.get().rotinas.length && avancado() ? `<p class="mute" style="margin:0">${Store.get().rotinas.length === 1 ? 'A vossa rotina já está aplicada' : `As vossas ${Store.get().rotinas.length} rotinas já estão aplicadas`}. <button class="lnk" data-tab-ir="mais">Ver rotinas</button></p>` : ''}
      </section>
      ${pp ? `<section class="pintar" aria-live="polite">${avatar(pp.id)}<div><b>A marcar ${esc(pp.nome)}</b><span>Toque nas refeições em que ${esc(pp.nome)} come.</span></div>
        <div class="pintar-at"><button class="chip" data-p1-todas="todas">Todas</button><button class="chip" data-p1-todas="almocos">Almoços</button><button class="chip" data-p1-todas="jantares">Jantares</button><button class="chip" data-p1-todas="fds">Fim de semana</button><button class="chip" data-p1-todas="nenhuma">Nenhuma</button></div>
        <button class="btn pri" data-p1-pintar="${esc(pp.id)}">Feito</button></section>` : ''}
      <div class="grelha-sem ${pp ? 'a-pintar' : ''}" role="group" aria-label="Quem come em cada refeição">
        <div class="gs-cab" aria-hidden="true"><span></span><span>Almoço</span><span>Jantar</span></div>
        ${dias.map(d => { const [dn, num] = Plano.nomeDia(d).split(' '); return `<div class="gs-lin"><div class="gs-dia" aria-hidden="true"><small>${d === Plano.iso(new Date()) ? 'Hoje' : esc(dn)}</small><b>${num}</b></div>
          ${['almoco', 'jantar'].map(t => { const k = chave(d, t), s = r.slots[k], tem = pp && s.ativo && s.pessoas.includes(pp.id);
            const rot = `${esc(Plano.nomeDia(d, true))}, ${NOME_REF[t]}`;
            return pp
              ? `<button class="gs-cel pin ${s.ativo ? '' : 'off'}"  data-p1-marca="${k}" aria-pressed="${!!tem}" aria-label="${rot}: ${esc(pp.nome)} ${tem ? 'come' : 'não come'}">${s.ativo ? `<span class="pin-ic">${tem ? '✓' : '+'}</span><span class="gs-info">${tem ? esc(pp.nome) : 'Tocar para juntar'}</span>` : '<span class="gs-nao">Não planear</span>'}</button>`
              : `<button class="gs-cel ${s.ativo ? '' : 'off'}"  data-p1-quem="${k}" aria-label="${rot}: ${s.ativo ? esc(nomesPessoas(s.pessoas) || 'ninguém') + (s.sopa ? ', com sopa' : '') : 'não planear'}">
            ${s.ativo ? `${s.pessoas.length ? avatares(s.pessoas, 5) : ''}${resumoQuem(s.pessoas)}<span class="gs-info">${s.pessoas.length} ${s.pessoas.length === 1 ? 'pessoa' : 'pessoas'}${s.sopa ? ` · ${ic('sopa', '🥣', 'mini')} sopa` : ''}</span>` : '<span class="gs-nao">Não planear</span>'}</button>`; }).join('')}</div>`; }).join('')}
      </div>
      <details class="bloco mais-op"><summary class="t">Mais opções: só almoços ou jantares, sopa, repetir</summary>
        <div class="etq-sel" style="margin-top:10px"><span class="rot-sopa">Refeições:</span><button class="chip" data-p1-atalho="tudo">Almoços e jantares</button><button class="chip" data-p1-atalho="almocos">Só almoços</button><button class="chip" data-p1-atalho="jantares">Só jantares</button></div>
        <div class="etq-sel" role="group" aria-label="Sopa"><span class="rot-sopa">${ic('sopa', '🥣', 'mini')} Sopa:</span><button class="chip" data-p1-sopa="todas">Em todas</button><button class="chip" data-p1-sopa="jantares">Aos jantares</button><button class="chip" data-p1-sopa="almocos">Aos almoços</button><button class="chip" data-p1-sopa="nenhuma">Sem sopa</button></div>
        ${anteriorParaRepetir() ? `<button class="btn" id="p1-repetir">↻ Repetir os pratos do plano anterior</button>` : ''}
        <p class="mute" style="margin:0">Para mudar uma refeição em particular (sopa, não planear), toque nela na grelha.</p>
      </details>
      <div class="acoes" style="margin:0 16px">${Store.get().plano ? '<button class="btn" id="p1-cancelar">← Voltar ao plano atual</button>' : ''}<button class="btn pri" id="p1-seguir" ${ativos ? '' : 'disabled'}>Continuar com ${ativos} ${ativos === 1 ? 'refeição' : 'refeições'}</button></div>
    </div>`;
  }
  function quemCome(k) {
    const r = rascunho, s = r.slots[k], [d, t] = k.split('|');
    const { pessoas } = Store.get();
    const base = pessoas.filter(p => p.porDefeito).map(p => p.id);
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo">
      <span class="over">${esc(Plano.nomeDia(d, true))} · ${NOME_REF[t]}</span>
      <h2 class="t">Quem come?</h2>
      <div class="etq-sel"><button class="chip grande" data-q-ativo="1" aria-pressed="${s.ativo}">Planear esta refeição</button><button class="chip grande" data-q-ativo="0" aria-pressed="${!s.ativo}">Não planear</button></div>
      ${s.ativo ? `<div class="pessoas-sel">${pessoas.map(p => `<button class="pessoa-b" data-q-pessoa="${esc(p.id)}" aria-pressed="${s.pessoas.includes(p.id)}">${avatar(p.id)}<span>${esc(p.nome)}</span></button>`).join('')}</div>
      <h3 class="t">Apetece sopa?</h3>
      <div class="etq-sel"><button class="chip grande" data-q-sopa="1" aria-pressed="${!!s.sopa}">${ic('sopa', '🥣', 'mini')} Com sopa</button><button class="chip grande" data-q-sopa="0" aria-pressed="${!s.sopa}">Só o prato</button></div>
      <h3 class="t">Atalhos</h3>
      <div class="acoes"><button class="btn" data-q="todos">Todos</button><button class="btn" data-q="base">Só ${esc(pessoas.filter(p => p.porDefeito).map(p => p.nome).join(' e ') || 'os de sempre')}</button></div>
      <h3 class="t">Usar o mesmo (pessoas e sopa) também em</h3>
      <div class="etq-sel"><button class="chip" data-q-copia="dia">Todo este dia</button><button class="chip" data-q-copia="tipo">Todos os ${t === 'almoco' ? 'almoços' : 'jantares'}</button><button class="chip" data-q-copia="semana">Toda a semana</button></div>
      ` : ''}<button class="btn pri full" data-acao="fechar">Feito</button>
    </div></div>`;
    folha.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.qAtivo) { s.ativo = b.dataset.qAtivo === '1'; quemCome(k); }
      else if (b.dataset.qPessoa) { const id = b.dataset.qPessoa; s.pessoas = s.pessoas.includes(id) ? s.pessoas.filter(x => x !== id) : [...s.pessoas, id]; quemCome(k); }
      else if (b.dataset.qSopa) { s.sopa = b.dataset.qSopa === '1'; quemCome(k); }
      else if (b.dataset.q === 'todos') { s.pessoas = pessoas.map(p => p.id); quemCome(k); }
      else if (b.dataset.q === 'base') { s.pessoas = [...base]; quemCome(k); }
      else if (b.dataset.qCopia) {
        const modo = b.dataset.qCopia; let n = 0;
        for (const [kk, ss] of Object.entries(r.slots)) {
          const [dd, tt] = kk.split('|');
          if (kk === k || !ss.ativo) continue;
          if (modo === 'semana' || (modo === 'dia' && dd === d) || (modo === 'tipo' && tt === t)) { ss.pessoas = [...s.pessoas]; ss.sopa = !!s.sopa; n++; }
        }
        toast(`Aplicado a mais ${n} ${n === 1 ? 'refeição' : 'refeições'}`);
      }
      else if (b.dataset.acao === 'fechar') folha.close();
    };
    folha.onsubmit = null;
    abrirFolha();
    folha.scrollTop = 0;
  }
  // Passo 2: há alguma coisa a ter em conta?
  function passo2() {
    const r = rascunho;
    const itens = Plano.interpretarTerEmConta(r.terEmConta, Store.get().pratos);
    ecra.innerHTML = `<div class="pag" style="gap:18px">${cabPassos(2)}
      <section class="bloco"><h2 class="t" style="font-size:calc(26px * var(--esc))">Há alguma coisa a ter em conta?</h2>
        <p class="mute">Algo perto da validade, alguma coisa que vos deram, ou que já têm muito em casa.</p>
        <label class="campo"><span class="sr">A vossa resposta</span><textarea id="p2-texto" placeholder="Ex.: a vizinha deu-nos uma abóbora e o fiambre acaba na sexta">${esc(r.terEmConta)}</textarea></label>
        <div class="etq-sel">${['A vizinha deu-nos ', 'Acaba na sexta: ', 'Temos muito '].map(t => `<button class="chip" data-p2-ex="${esc(t)}">${esc(t.trim().replace(/:$/, ''))}…</button>`).join('')}</div>
        <p id="p2-entendi" class="entendi" ${itens.length ? '' : 'hidden'}>Vou dar prioridade a pratos com: <b>${esc(itens.join(', ').toLowerCase())}</b></p>
      </section>
      <div class="acoes" style="margin:0 16px"><button class="btn" id="p2-voltar">← Voltar</button><button class="btn" id="p2-nada">Nada, obrigado</button><button class="btn pri" id="p2-seguir">Fazer o plano</button></div>
    </div>`;
    const ta = $('#p2-texto');
    ta.addEventListener('input', () => {
      r.terEmConta = ta.value;
      const it = Plano.interpretarTerEmConta(ta.value, Store.get().pratos), el = $('#p2-entendi');
      el.hidden = !it.length;
      el.innerHTML = `Vou dar prioridade a pratos com: <b>${esc(it.join(', ').toLowerCase())}</b>`;
    });
  }
  const anteriorParaRepetir = () => { const { plano, historico } = Store.get(); return plano && plano.passo === 'feito' ? plano : historico[0] || null; };
  // Pergunta antes de apagar ou substituir alguma coisa. Devolve uma promessa: true = sim.
  function confirmar(titulo, texto, sim = 'Sim, continuar', nao = 'Não, deixar como está') {
    return new Promise(res => {
      let feito = false;
      const acabar = v => { if (feito) return; feito = true; folha.removeEventListener('close', aoFechar); if (folha.open) folha.close(); res(v); };
      const aoFechar = () => acabar(false);
      folha.innerHTML = `<div class="folha" style="padding-top:20px" role="alertdialog" aria-labelledby="cf-t"><div class="corpo">
        <h2 class="t" id="cf-t" style="font-size:calc(24px * var(--esc))">${esc(titulo)}</h2><p style="margin:0">${esc(texto)}</p>
        <div class="acoes"><button type="button" class="btn" data-cf="0">${esc(nao)}</button><button type="button" class="btn pri perigo-pri" data-cf="1">${esc(sim)}</button></div></div></div>`;
      folha.onclick = e => { const b = e.target.closest('[data-cf]'); if (b) acabar(b.dataset.cf === '1'); };
      folha.addEventListener('close', aoFechar);
      abrirFolha();
    });
  }
  // O plano atual tem coisas que se perdem se for substituído?
  function planoComValor() {
    const pl = Store.get().plano; if (!pl) return false;
    const hoje = Plano.iso(new Date());
    if (pl.refeicoes.every(r => r.data < hoje)) return false;
    return pl.passo === 'feito' || Object.values(pl.marcados || {}).some(Boolean) || (pl.extras || []).length > 0 || pl.refeicoes.some(r => r.feito);
  }
  function fazerPlano(repetir, confirmado) {
    if (!confirmado && planoComValor()) {
      confirmar('Substituir o plano atual?', 'O plano que está em uso e a lista de compras (com o que já está marcado) vão ser trocados pelo plano novo.', 'Sim, fazer o novo', 'Não, manter o atual')
        .then(ok => { if (ok) fazerPlano(repetir, true); });
      return;
    }
    const { pratos, rotinas, historico } = Store.get();
    const r = rascunho;
    let slots = slotsEscolhidos(r).filter(([, s]) => s.ativo && s.pessoas.length).map(([k, s]) => {
      const [data, tipo] = k.split('|'), x = { data, tipo, pessoas: [...s.pessoas], sopa: !!s.sopa };
      for (const ro of Plano.rotinasDe(rotinas, data, tipo)) {
        if (['peixe', 'carne', 'vegetariano'].includes(ro.acao)) x.tipoPrato = ro.acao;
        else if (ro.acao === 'takeaway') x.estado = 'takeaway';
        else if (ro.acao === 'assado') x.grupo = 'assado';
        else if (ro.acao === 'prato' && pratoPorId(ro.pratoId)) x.pratoId = ro.pratoId;
      }
      return x;
    }).sort((x, y) => x.data.localeCompare(y.data) || (x.tipo === 'almoco' ? -1 : 1));
    const ant = repetir && anteriorParaRepetir();
    if (ant) slots = Plano.repetirDe(ant, slots);
    const plano = Plano.gerarPlano({ pratos, slots, terEmConta: r.terEmConta, habitos: Store.get().habitos });
    plano.passo = 3;
    Store.guardarPlano(plano);
    irPara(3);
  }

  // Cartão de uma refeição na lista do plano
  function linhaRefeicao(r, compacta, C) {
    const p = pratoPorId(r.pratoId), plano = Store.get().plano;
    const c = (C || custosDoPlano()).porRef[r.id];
    const custoTxt = !c ? '' : c.tipo === 'fora' ? '' : c.valor ? `<span class="custo-l">${r.estado === 'cozinhar' && p ? notaEur(p) + ' ' : ''}≈ ${eur(c.valor)}${c.tipo === 'casa' && c.porPessoa && r.pessoas.length > 1 ? ` <span class="mute">(${eur(c.porPessoa)}/pessoa)</span>` : ''}</span>` : c.tipo === 'takeaway' ? '<span class="custo-l mute">Custo do take away por definir</span>' : '';
    const u = p ? Plano.usa(p, plano.itens || []) : [];
    const mae = r.estado === 'restos' && r.deId && plano.refeicoes.find(x => x.id === r.deId);
    const rest = r.estado === 'takeaway' && restPorId(r.restauranteId);
    const estado = mae ? `Restos: ${p?.nome || ''}` : rest ? `Take away: ${rest.nome}` : r.estado !== 'cozinhar' ? ESTADOS[r.estado] : '';
    const filhas = plano.refeicoes.filter(x => x.estado === 'restos' && x.deId === r.id);
    return `<li class="ref ${r.feito ? 'feita' : ''}">
      <button class="ref-img" data-ref="${r.id}" aria-label="Abrir ${esc(NOME_REF[r.tipo])}">${r.estado === 'cozinhar' && p ? arte(p) : `<span class="ref-ic">${r.estado === 'takeaway' ? ic('takeaway', '🥡') : r.estado === 'fora' ? ic('fora', '🍽') : ic('restos', '♻')}</span>`}</button>
      <div class="ref-txt"><span class="over">${NOME_REF[r.tipo]}${r.feito ? ' · feito' : ''}</span>
        <b>${esc(estado || p?.nome || '—')}</b>
        ${!estado && r.sopaId ? `<span class="sopa-l">${ic('sopa', '🥣', 'mini')} ${esc(pratoPorId(r.sopaId)?.nome || 'Sopa')}${(() => { const a = plano.refeicoes.find(y => y.sopaId === r.sopaId); return a && a !== r ? ` <span class="mute">(feita ${a.data === r.data ? 'ao almoço' : esc(Plano.nomeDia(a.data).toLowerCase())})</span>` : ''; })()}${compacta ? '' : ` <button class="lnk" data-trocar-sopa="${r.id}">trocar sopa</button>`}</span>` : ''}
        <span class="mute">${esc(nomesPessoas(r.pessoas))}${u.length ? ` · <span class="usa">Usa ${esc(u[0].toLowerCase())}</span>` : ''}</span>
        ${custoTxt}${(() => { const k = Plano.kcalRef(r, porIdPratos()); return k ? `<span class="kcal-l mute">${kcalTxt(k)} por pessoa</span>` : ''; })()}
        ${mae ? `<span class="mute">Feito ${esc(Plano.nomeDia(mae.data).toLowerCase())} ao ${NOME_REF[mae.tipo].toLowerCase()}</span>` : ''}
        ${filhas.length || +r.marmitas ? `<span class="extra-l">${filhas.length ? `Fazer a dobrar: dá também para ${filhas.map(x => `${esc(Plano.nomeDia(x.data).split(' ')[0])} ${NOME_REF[x.tipo].toLowerCase()}`).join(', ')}` : ''}${filhas.length && +r.marmitas ? ' · ' : ''}${+r.marmitas ? `+${r.marmitas} ${+r.marmitas === 1 ? 'marmita' : 'marmitas'}` : ''}</span>` : ''}</div>
      ${compacta ? '' : `<button class="btn troca" data-trocar="${r.id}" aria-label="Trocar ${esc(p?.nome || '')}">Trocar</button>`}
    </li>`;
  }
  function listaPlano(compacta) {
    const plano = Store.get().plano, C = custosDoPlano();
    const dias = [...new Set(plano.refeicoes.map(r => r.data))];
    return dias.map(d => `<section class="dia"><h3 class="t">${esc(Plano.nomeDia(d, true))}${d === Plano.iso(new Date()) ? ' · hoje' : ''}${C.porDia[d] ? `<span class="dia-custo">≈ ${eur(C.porDia[d])}</span>` : ''}${(() => { const pid = porIdPratos(), k = plano.refeicoes.filter(r => r.data === d).reduce((t, r) => t + Plano.kcalRef(r, pid), 0); return k ? `<span class="dia-kcal">${kcalTxt(k)}/pessoa</span>` : ''; })()}</h3>
      <ul class="refs">${plano.refeicoes.filter(r => r.data === d).map(r => linhaRefeicao(r, compacta, C)).join('')}</ul></section>`).join('');
  }
  // Quanto vai custar: total, compras, take away, por dia, por pessoa e o orçamento.
  function htmlCustos() {
    const C = custosDoPlano(), orc = +Store.get().orcamento || 0;
    const orcPlano = orc ? orc * C.dias / 7 : 0, pct = orcPlano ? Math.min(100, Math.round(C.total / orcPlano * 100)) : 0;
    const passa = orcPlano && C.total > orcPlano;
    const plano = Store.get().plano, porId = Object.fromEntries(Store.get().pratos.map(p => [p.id, p]));
    const caros = plano.refeicoes.filter(r => r.estado === 'cozinhar' && Plano.escalao(porId[r.pratoId]) === 3).length;
    return `<section class="bloco custos" id="custos">
      <div class="custos-top"><div><span class="over">Quanto vai custar</span><div class="t custo-total">≈ ${eur(C.total)}</div>
        <span class="mute">${C.dias === 1 ? '1 dia' : `${C.dias} dias`} · preços médios aproximados</span></div>
        ${orcPlano ? `<div class="orc ${passa ? 'passa' : ''}"><b>${passa ? `Passa ${eur(C.total - orcPlano)}` : `Sobram ${eur(orcPlano - C.total)}`}</b><span class="mute">do orçamento (${eur(orcPlano)})</span></div>` : ''}</div>
      ${orcPlano ? `<div class="barra-orc ${passa ? 'passa' : ''}" role="img" aria-label="${pct}% do orçamento"><span style="width:${pct}%"></span></div>` : ''}
      <dl class="custos-num">
        <div><dt>Supermercado</dt><dd>${eur(C.compras)}</dd></div>
        ${C.takeaway ? `<div><dt>Take away</dt><dd>${eur(C.takeaway)}</dd></div>` : ''}
        <div><dt>Por dia</dt><dd>${eur(C.porDiaMedio)}</dd></div>
        <div><dt>Por pessoa e refeição</dt><dd>${eur(C.porDose)}</dd></div>
      </dl>
      ${passa && caros ? `<p class="mute" style="margin:0">Para baixar: ${caros === 1 ? 'há 1 prato' : `há ${caros} pratos`} €€€. Em "Trocar" aparece uma ideia mais em conta.</p>` : ''}
      ${avancado() ? `<form class="orc-f" id="f-orc"><label class="campo">Orçamento por semana (€)<input id="orc" type="number" min="0" step="5" inputmode="decimal" value="${orc || ''}" placeholder="Ex.: 80"></label><button class="btn">${orc ? 'Mudar' : 'Guardar'}</button></form>` : ''}
    </section>`;
  }
  // Passo 3: o plano, com trocas fáceis
  function passo3() {
    const plano = Store.get().plano;
    ecra.innerHTML = `<div class="pag" style="gap:16px">${cabPassos(3)}
      <div class="bloco"><h2 class="t">O vosso plano</h2><p class="mute">Toque em "Trocar" para ver 3 alternativas, ou na imagem para mudar quem come, marcar take away ou restos.${plano.itens?.length ? ` Dei prioridade a: ${esc(plano.itens.join(', ').toLowerCase())}.` : ''}</p></div>
      ${htmlCustos()}
      <div class="plano">${listaPlano(false)}</div>
      <div class="acoes" style="margin:0 16px"><button class="btn" id="p3-voltar">← Voltar</button><button class="btn" id="p3-refazer">Fazer outro plano</button><button class="btn pri" id="p3-seguir">Está bom, continuar</button></div>
    </div>`;
  }
  // Passo 4: escolher supermercado
  function passo4() {
    const plano = Store.get().plano;
    ecra.innerHTML = `<div class="pag" style="gap:16px">${cabPassos(4)}
      <section class="bloco"><h2 class="t">Onde vão às compras?</h2>
        <div class="lojas">${Plano.LOJAS.map(l => `<button class="loja" data-loja="${l.id}" aria-pressed="${plano.loja === l.id}">${l.nome}</button>`).join('')}</div>
        <p class="mute">Ver as promoções da semana no site de cada loja: ${Plano.LOJAS.map(l => `<a href="${l.site}" target="_blank" rel="noopener">${l.nome}</a>`).join(' · ')}</p></section>
      <div class="acoes" style="margin:0 16px"><button class="btn" id="p4-voltar">← Voltar</button></div>
    </div>`;
  }
  // Passo 5: lista para ir marcando
  // Link para ver o produto no site da loja: o link guardado no preferido, ou a pesquisa do site.
  function linkProduto(i, loja) {
    if (!loja?.pesquisa) return '';
    const ok = i.link && i.link.toLowerCase().startsWith(loja.site.toLowerCase());
    return ok ? i.link : loja.pesquisa(i.preferido || i.nome);
  }
  function btnVerLoja(i, loja) {
    const url = linkProduto(i, loja);
    return url ? `<a class="ver-loja" data-ver-loja href="${esc(url)}" target="_blank" rel="noopener" aria-label="Ver ${esc(i.nome)} no ${esc(loja.nome)}">Ver<span class="ver-l"> no ${esc(loja.nome)}</span> ↗</a>` : '';
  }
  function htmlLista(comPassos) {
    const { pratos, pessoas, plano } = Store.get();
    const itens = Plano.lista(pratos, pessoas, plano);
    const loja = Plano.LOJAS.find(l => l.id === plano.loja);
    const feitos = itens.filter(i => plano.marcados[i.chave]).length;
    const custo = itens.reduce((s, i) => s + i.custo, 0);
    let sec = '', corpo = '';
    for (const i of itens) {
      if (i.seccao !== sec) { corpo += `${sec ? '</ul>' : ''}<h2 class="sec t">${esc(i.seccao)}</h2><ul class="compras">`; sec = i.seccao; }
      const m = !!plano.marcados[i.chave];
      corpo += `<li><label class="${m ? 'feito' : ''}"><input type="checkbox" data-marcar="${esc(i.chave)}" ${m ? 'checked' : ''}><span class="nm">${esc(i.nome)}${i.preferido ? `<em class="pref">★ ${esc(i.preferido)}</em>` : ''}${i.pratos.size ? `<small>${esc([...i.pratos].join(', '))}</small>` : ''}</span><b>${esc(i.texto)}</b></label>${btnVerLoja(i, loja)}${!i.extra && loja ? `<button class="pref-b" data-pref="${esc(i.nome)}" aria-label="Produto preferido para ${esc(i.nome)}">${i.preferido ? '★' : '☆'}</button>` : ''}</li>`;
    }
    if (sec) corpo += '</ul>';
    const pct = itens.length ? Math.round(feitos / itens.length * 100) : 0;
    return `<div class="pag" style="gap:16px">${comPassos ? cabPassos(5) : '<div class="cab"><h1 class="t">Compras</h1></div>'}
      <section class="resumo-lista"><div class="anel" style="--p:${pct}"><span>${feitos}/${itens.length}</span></div>
        <div><span class="over">${esc(loja ? loja.nome : 'Sem loja escolhida')}</span><div class="t" style="font-size:calc(28px * var(--esc))">Cerca de ${eur(custo)}</div><span class="mute">Preços médios aproximados</span>${(() => { const ta = plano.refeicoes.filter(r => r.estado === 'takeaway').reduce((t, r) => t + (+restPorId(r.restauranteId)?.custo || 0), 0); return ta ? `<br><span class="mute">Mais ${eur(ta)} em take away</span>` : ''; })()}</div></section>
      <div style="margin:0 16px"><button class="btn pri full modo-loja-b" id="modo-loja">${ic('carrinho', '🛒')} Estou na loja: modo loja</button></div>
      <div class="acoes" style="margin:0 16px">
        <a class="btn" style="background:#15803d;color:#fff" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(Plano.textoWhatsApp(itens, loja?.nome, plano.marcados))}">Enviar por WhatsApp</a>
        ${loja ? `<a class="btn" href="${loja.site}" target="_blank" rel="noopener">Promoções ${esc(loja.nome)}</a>` : ''}
        <button class="btn" data-ir="4">Mudar de loja</button></div>
      <form class="add" id="f-extra"><input id="extra" placeholder="Acrescentar: detergente, fruta…" aria-label="Acrescentar à lista"><button class="btn pri">Juntar</button></form>
      <div class="lista-c">${corpo || '<p class="vazio">Nada para comprar.</p>'}</div>
      ${comPassos ? `<div class="acoes" style="margin:0 16px"><button class="btn" data-ir="4">← Voltar</button><button class="btn" data-ir="3">Ver o plano</button><button class="btn pri" id="p5-fim">Terminar planeamento</button></div>` : ''}
    </div>`;
  }
  // Modo loja: só a lista, letra muito grande, ecrã sempre ligado; o que já está no carrinho vai para o fundo.
  let modoLoja = false, trinco = null;
  async function ligarEcra(ligar) {
    try {
      if (ligar && 'wakeLock' in navigator && !trinco) { trinco = await navigator.wakeLock.request('screen'); trinco.addEventListener('release', () => { trinco = null; }); }
      if (!ligar && trinco) { await trinco.release(); trinco = null; }
    } catch (e) { /* o telemóvel não deixou; a lista funciona na mesma */ }
  }
  document.addEventListener('visibilitychange', () => { if (modoLoja && document.visibilityState === 'visible') ligarEcra(true); });
  function htmlModoLoja() {
    const { pratos, pessoas, plano } = Store.get();
    const itens = Plano.lista(pratos, pessoas, plano);
    const falta = itens.filter(i => !plano.marcados[i.chave]), ja = itens.filter(i => plano.marcados[i.chave]);
    const loja = Plano.LOJAS.find(l => l.id === plano.loja);
    const li = i => { const m = !!plano.marcados[i.chave]; return `<li><label class="${m ? 'feito' : ''}"><input type="checkbox" data-marcar="${esc(i.chave)}" ${m ? 'checked' : ''}><span class="nm">${esc(i.nome)}${i.preferido ? `<em class="pref">★ ${esc(i.preferido)}</em>` : ''}</span><b>${esc(i.texto)}</b></label>${btnVerLoja(i, loja)}</li>`; };
    let sec = '', corpo = '';
    for (const i of falta) { if (i.seccao !== sec) { corpo += `${sec ? '</ul>' : ''}<h2 class="sec t">${esc(i.seccao)}</h2><ul class="compras loja-l">`; sec = i.seccao; } corpo += li(i); }
    if (sec) corpo += '</ul>';
    return `<div class="pag modo-loja" style="gap:14px">
      <div class="loja-topo"><div><span class="over">${esc(loja ? loja.nome : 'Compras')}</span><h1 class="t loja-conta">${falta.length ? `Faltam ${falta.length}` : 'Está tudo!'}</h1><span class="mute">${ja.length} de ${itens.length} no carrinho${trinco ? ' · ecrã sempre ligado' : ''}</span></div>
        <button class="btn" id="sair-loja">Sair</button></div>
      <div class="lista-c">${corpo || '<p class="vazio" style="font-size:calc(22px * var(--esc))">Já têm tudo. Boas compras!</p>'}
      ${ja.length ? `<h2 class="sec t">Já no carrinho (${ja.length})</h2><ul class="compras loja-l ja">${ja.map(li).join('')}</ul>` : ''}</div>
    </div>`;
  }
  function entrarModoLoja() { modoLoja = true; document.documentElement.classList.add('em-loja'); ligarEcra(true).then(() => render()); render(); window.scrollTo(0, 0); }
  function sairModoLoja() { modoLoja = false; document.documentElement.classList.remove('em-loja'); ligarEcra(false); render(); window.scrollTo(0, 0); }
  function passo5() { ecra.innerHTML = modoLoja ? htmlModoLoja() : htmlLista(true); }
  function renderCompras() {
    const plano = Store.get().plano;
    // A lista é sempre a do plano que está no Início: a planear de novo, sem plano ou com o plano já passado, fica vazia.
    const aPlanear = passoAtual != null && passoAtual <= 2;
    const passou = plano && plano.refeicoes.every(r => r.data < Plano.iso(new Date()));
    if (!plano || aPlanear || passou) {
      const [tit, txt, bt] = aPlanear ? ['A lista ainda está vazia', 'Estão a fazer um plano novo. Quando o plano estiver pronto, a lista de compras aparece aqui sozinha.', 'Continuar a planear']
        : passou ? ['Não há compras por fazer', 'O último plano já passou. Façam o plano dos próximos dias e a lista aparece aqui.', 'Planear os próximos dias']
        : ['Ainda não há plano', 'A lista faz-se sozinha a partir do plano das refeições.', 'Começar a planear'];
      ecra.innerHTML = `<div class="pag"><div class="cab"><h1 class="t">Compras</h1></div><div class="bloco vazio-compras"><h2 class="t">${tit}</h2><p class="mute">${txt}</p><button class="btn pri" id="compras-planear">${bt}</button></div></div>`;
      return;
    }
    if (!plano.loja) { passo4(); return; }
    ecra.innerHTML = modoLoja ? htmlModoLoja() : htmlLista(false);
  }

  // Acompanhamento: o ecrã "Hoje", simples. Almoço e jantar de hoje em letra grande; o resto a um toque.
  let verSemana = false;
  function cartaoHoje(r, titulo) {
    const p = pratoPorId(r.pratoId), plano = Store.get().plano;
    const mae = r.estado === 'restos' && r.deId && plano.refeicoes.find(x => x.id === r.deId);
    const rest = r.estado === 'takeaway' && restPorId(r.restauranteId);
    const nome = r.estado === 'cozinhar' || r.estado === 'restos' ? (p?.nome || '—') : ESTADOS[r.estado];
    return `<section class="hoje-c ${r.feito ? 'feita' : ''}" aria-label="${esc(titulo)}">
      <button class="hoje-img" data-ref="${r.id}" aria-label="Abrir ${esc(titulo)}">${(r.estado === 'cozinhar' || r.estado === 'restos') && p ? arte(p) : `<span class="ref-ic">${r.estado === 'takeaway' ? ic('takeaway', '🥡') : ic('fora', '🍽')}</span>`}</button>
      <div class="hoje-txt">
        <span class="over">${esc(titulo)}${r.feito ? ' · feito' : ''}</span>
        <h2 class="t">${r.estado === 'restos' ? 'Restos: ' : ''}${esc(nome)}</h2>
        ${r.sopaId && r.estado !== 'takeaway' && r.estado !== 'fora' ? `<span class="hoje-l">${ic('sopa', '🥣', 'mini')} Com ${esc((pratoPorId(r.sopaId)?.nome || 'sopa').toLowerCase())}</span>` : ''}
        ${mae ? `<span class="hoje-l mute">Do ${NOME_REF[mae.tipo].toLowerCase()} ${mae.data === Plano.iso(new Date()) ? 'de hoje' : `de ${esc(Plano.nomeDia(mae.data, true).toLowerCase())}`}</span>` : ''}
        ${rest ? `<span class="hoje-l">${esc(rest.nome)}${rest.pedido ? ` · ${esc(rest.pedido)}` : ''}</span>` : r.estado === 'takeaway' ? `<button class="btn" data-ref="${r.id}">Escolher o restaurante</button>` : ''}
        <span class="hoje-l mute">${esc(nomesPessoas(r.pessoas))}${(() => { const k = Plano.kcalRef(r, porIdPratos()); return k ? ` · ${kcalTxt(k)} por pessoa` : ''; })()}</span>
        <div class="acoes">${r.feito ? `<button class="btn" data-feito="${r.id}">Afinal ainda não</button>` : `<button class="btn pri" data-feito="${r.id}">✓ Já está feito</button>`}<button class="btn" data-trocar="${r.id}">Trocar</button>${(r.estado === 'cozinhar') && p?.preparacao?.length ? `<button class="btn" data-receita="${esc(p.id)}">${ic('livro', '📖')} Receita</button>` : ''}${rest ? botoesEncomenda(rest) : ''}</div>
      </div></section>`;
  }
  function renderAcompanhamento() {
    const { plano } = Store.get();
    const hoje = new Date(), hojeIso = Plano.iso(hoje);
    const amanhaIso = Plano.iso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1));
    const deHoje = plano.refeicoes.filter(r => r.data === hojeIso).sort((x, y) => (x.tipo === 'almoco' ? -1 : 1));
    const deAmanha = plano.refeicoes.filter(r => r.data === amanhaIso).sort((x, y) => (x.tipo === 'almoco' ? -1 : 1));
    const prox = plano.refeicoes.filter(r => !r.feito && r.data > hojeIso)[0];
    const lemb = Plano.lembretes(Store.get().pratos, plano);
    const itens = Plano.lista(Store.get().pratos, Store.get().pessoas, plano);
    const feitos = itens.filter(i => plano.marcados[i.chave]).length;
    const nomeR = r => r.estado === 'cozinhar' || r.estado === 'restos' ? (pratoPorId(r.pratoId)?.nome || '—') : ESTADOS[r.estado];
    const acabou = !plano.refeicoes.some(r => r.data >= hojeIso && !r.feito);
    ecra.innerHTML = `<div class="pag" style="gap:18px">
      <div class="topo-ini"><div><span class="over">${esc(hoje.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }))}</span><h1 class="t hoje-t">Hoje</h1></div><button class="btn ajuda-b" id="ajuda" aria-label="Ajuda">${ic('ajuda', '?')} Ajuda</button></div>
      ${deHoje.length ? deHoje.map(r => cartaoHoje(r, NOME_REF[r.tipo])).join('')
        : acabou ? `<div class="bloco"><h2 class="t">O plano acabou</h2><p class="mute">Todas as refeições planeadas já passaram. Façam o plano dos próximos dias.</p><button class="btn pri" id="nova-semana">Planear os próximos dias</button></div>`
        : `<div class="bloco"><h2 class="t">Hoje não há refeições planeadas</h2>${prox ? `<p class="mute">A próxima é ${esc(Plano.nomeDia(prox.data, true).toLowerCase())} ao ${NOME_REF[prox.tipo].toLowerCase()}: <b style="color:var(--ink)">${esc(nomeR(prox))}</b>.</p>` : ''}</div>`}
      ${lemb.map(l => `<div class="aviso">${ic('relogio', '⏰')} ${esc(l.texto)}</div>`).join('')}
      ${deAmanha.length ? `<p class="amanha"><span class="over">Amanhã</span> ${deAmanha.map(r => `${NOME_REF[r.tipo]}: <b>${esc(nomeR(r))}</b>`).join(' · ')}</p>` : ''}
      ${precisaCopia() ? `<section class="bloco lembra-copia" aria-label="Cópia de segurança"><h2 class="t">Guardar uma cópia de segurança?</h2><p class="mute" style="margin:0">Já passou um mês. Fica um ficheiro com os vossos pratos, receitas e planos, para o caso de mudarem de telemóvel.</p><div class="acoes"><button class="btn pri" id="copia-guardar">Guardar cópia</button><button class="btn" id="copia-depois">Agora não</button></div></section>` : ''}
      <div class="atalhos">
        <button class="atalho" data-tab-ir="compras">${ic('carrinho', '🛒')}<span><b>Lista de compras</b><small>${feitos} de ${itens.length} no carrinho</small></span></button>
        <button class="atalho" id="ver-semana" aria-expanded="${verSemana}">${ic('calendario', '📅')}<span><b>${verSemana ? 'Esconder a semana' : 'Ver a semana toda'}</b><small>${plano.refeicoes.filter(r => r.feito).length} de ${plano.refeicoes.length} refeições feitas</small></span></button>
      </div>
      ${verSemana ? `${htmlCustos()}
      <section class="fila"><div class="fila-cab"><h2 class="t">A semana</h2></div><div class="plano">${listaPlano(true)}</div></section>
      <div class="acoes" style="margin:0 16px"><button class="btn" data-ir="3">Mudar o plano</button><button class="btn pri" id="nova-semana">Planear de novo</button></div>` : ''}
    </div>`;
  }

  // Folha de uma refeição: quem come, estado, trocar, feito
  function abrirRefeicao(id) {
    const plano = Store.get().plano;
    const r = plano.refeicoes.find(x => x.id === id);
    if (!r) return;
    const p = pratoPorId(r.pratoId);
    const { pessoas } = Store.get();
    folha.innerHTML = `<div class="folha">${p ? `<div class="topo-img">${arte(p)}<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></div>` : '<div style="height:16px"></div>'}
      <div class="corpo">
        <span class="over">${esc(Plano.nomeDia(r.data, true))} · ${NOME_REF[r.tipo]}</span>
        <h2 class="t">${esc(r.estado === 'cozinhar' ? p?.nome : ESTADOS[r.estado])}</h2>
        <h3 class="t">Quem come</h3>
        <div class="etq-sel">${pessoas.map(x => `<button class="chip grande" data-r-pessoa="${esc(x.id)}" aria-pressed="${r.pessoas.includes(x.id)}">${esc(x.nome)}</button>`).join('')}</div>
        ${r.estado === 'cozinhar' ? `<h3 class="t">Sopa</h3>
        <div class="etq-sel"><button class="chip grande" data-r-sopa="1" aria-pressed="${!!r.sopaId}">${ic('sopa', '🥣', 'mini')} ${r.sopaId ? esc(pratoPorId(r.sopaId)?.nome || 'Com sopa') : 'Com sopa'}</button><button class="chip grande" data-r-sopa="0" aria-pressed="${!r.sopaId}">Sem sopa</button>${r.sopaId ? '<button class="btn" data-acao="trocar-sopa">Trocar sopa</button>' : ''}</div>` : ''}
        ${r.estado === 'cozinhar' && avancado() ? (() => {
          const depois = plano.refeicoes.filter(x => x !== r && (x.data > r.data || (x.data === r.data && r.tipo === 'almoco')) && (Plano.deIso ? true : true)).filter(x => (new Date(x.data) - new Date(r.data)) / 864e5 <= 3 && (x.estado !== 'restos' || x.deId === r.id) && x.estado !== 'takeaway' && x.estado !== 'fora').slice(0, 6);
          return `<h3 class="t">Cozinhar a dobrar</h3><p class="mute" style="margin:0">Fazer a mais e comer outra vez em:</p>
          <div class="etq-sel">${depois.length ? depois.map(x => `<button class="chip grande" data-r-dobrar="${x.id}" aria-pressed="${x.estado === 'restos' && x.deId === r.id}">${esc(Plano.nomeDia(x.data))} · ${NOME_REF[x.tipo]}</button>`).join('') : '<span class="mute">Não há refeições nos 3 dias seguintes.</span>'}</div>
          <h3 class="t">Marmitas</h3>
          <div class="passo"><span>Doses a mais para levar</span><div><button data-r-marm="-1" aria-label="Menos uma marmita">−</button><output>${+r.marmitas || 0}</output><button data-r-marm="1" aria-label="Mais uma marmita">+</button></div></div>`; })() : ''}
        ${r.estado === 'takeaway' ? (() => {
          const rs = Store.get().restaurantes, rest = restPorId(r.restauranteId);
          return `<h3 class="t">De onde?</h3>
          ${rs.length ? `<div class="etq-sel">${rs.map(x => `<button class="chip grande" data-r-rest="${esc(x.id)}" aria-pressed="${r.restauranteId === x.id}">${esc(x.nome)}</button>`).join('')}</div>` : '<p class="mute" style="margin:0">Ainda não há restaurantes. Juntem os preferidos em Mais, Take away.</p>'}
          ${rest ? `${rest.pedido ? `<p style="margin:0"><b>Pedido habitual:</b> ${esc(rest.pedido)}</p>` : ''}<div class="acoes">${botoesEncomenda(rest)}</div>` : ''}
          <button class="btn" data-acao="novo-rest">+ Novo restaurante</button>`; })() : ''}
        <h3 class="t">Esta refeição é</h3>
        <div class="etq-sel">${Object.entries(ESTADOS).map(([k, t]) => `<button class="chip grande" data-r-estado="${k}" aria-pressed="${r.estado === k}">${t}</button>`).join('')}</div>
        <div class="acoes"><button class="btn" data-acao="trocar">Trocar prato</button><button class="btn ${r.feito ? '' : 'pri'}" data-acao="feito">${r.feito ? 'Desmarcar feito' : '✓ Já está feito'}</button></div>
        <button class="btn full" data-acao="fechar">Fechar</button>
      </div></div>`;
    folha.onclick = e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.acao === 'fechar') folha.close();
      else if (t.dataset.acao === 'trocar') trocarRefeicao(id);
      else if (t.dataset.acao === 'trocar-sopa') trocarRefeicao(id, 'sopa');
      else if (t.dataset.rRest) { Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === id); x.restauranteId = x.restauranteId === t.dataset.rRest ? null : t.dataset.rRest; }); abrirRefeicao(id); }
      else if (t.dataset.acao === 'novo-rest') editarRestaurante(null, id);
      else if (t.dataset.rDobrar) {
        Store.mudarPlano(pl => { const alvo = pl.refeicoes.find(y => y.id === t.dataset.rDobrar), src = pl.refeicoes.find(y => y.id === id);
          if (alvo.estado === 'restos' && alvo.deId === id) { alvo.estado = 'cozinhar'; delete alvo.deId; }
          else { alvo.estado = 'restos'; alvo.deId = id; alvo.pratoId = src.pratoId; } });
        abrirRefeicao(id);
      }
      else if (t.dataset.rMarm) { Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === id); x.marmitas = Math.max(0, Math.min(8, (+x.marmitas || 0) + +t.dataset.rMarm)); }); abrirRefeicao(id); }
      else if (t.dataset.rSopa) { Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === id); Plano.porSopa(Store.get().pratos, pl, x, t.dataset.rSopa === '1'); }); abrirRefeicao(id); }
      else if (t.dataset.acao === 'feito') { marcarFeito(id); folha.close(); }
      else if (t.dataset.rPessoa) { Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === id); const k = t.dataset.rPessoa; x.pessoas = x.pessoas.includes(k) ? x.pessoas.filter(z => z !== k) : [...x.pessoas, k]; }); abrirRefeicao(id); }
      else if (t.dataset.rEstado) { Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === id); x.estado = t.dataset.rEstado; if (x.estado !== 'restos') delete x.deId; if (x.estado !== 'cozinhar') pl.refeicoes.forEach(y => { if (y.deId === id) { y.estado = 'cozinhar'; delete y.deId; } }); }); abrirRefeicao(id); }
    };
    folha.onsubmit = null;
    abrirFolha();
    folha.scrollTop = 0;
  }
  function editarRestaurante(rid, refeicaoId) {
    const r = restPorId(rid) || { nome: '', telefone: '', pedido: '', app: '', custo: '' };
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-rest"><div class="corpo">
      <h2 class="t">${rid ? 'Editar restaurante' : 'Novo restaurante'}</h2>
      <label class="campo">Nome<input id="re-nome" required value="${esc(r.nome)}" placeholder="Ex.: Churrasqueira do bairro"></label>
      <label class="campo">Telefone<input id="re-tel" type="tel" inputmode="tel" value="${esc(r.telefone)}" placeholder="Ex.: 21 123 4567"></label>
      <label class="campo">Pedido habitual<input id="re-pedido" value="${esc(r.pedido)}" placeholder="Ex.: 1 frango piri-piri e batatas"></label>
      <div class="duas"><label class="campo">App de entregas<select id="re-app"><option value="">Nenhuma</option>${Object.entries(APPS_ENTREGA).map(([k, [n]]) => `<option value="${k}" ${r.app === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="campo">Custo habitual (€)<input id="re-custo" type="number" min="0" step="0.5" inputmode="decimal" value="${esc(r.custo)}"></label></div>
      <div class="acoes">${rid ? '<button type="button" class="btn perigo" data-acao="apagar">Apagar</button>' : ''}<button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Guardar</button></div>
    </div></form>`;
    folha.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.acao === 'fechar') folha.close(); else if (b.dataset.acao === 'apagar') { Store.apagarRestaurante(rid); folha.close(); toast('Restaurante apagado'); } };
    folha.onsubmit = e => {
      e.preventDefault();
      const novo = { ...r, nome: $('#re-nome').value.trim(), telefone: $('#re-tel').value.trim(), pedido: $('#re-pedido').value.trim(), app: $('#re-app').value, custo: $('#re-custo').value };
      if (!novo.nome) return;
      Store.guardarRestaurante(novo);
      if (refeicaoId) { const nr = Store.get().restaurantes[Store.get().restaurantes.length - 1]; Store.mudarPlanoNav(pl => { const x = pl.refeicoes.find(y => y.id === refeicaoId); if (x && !rid) x.restauranteId = nr.id; }); abrirRefeicao(refeicaoId); }
      else folha.close();
      toast('Restaurante guardado');
    };
    abrirFolha();
  }
  function editarPreferido(nome) {
    const { plano, preferidos } = Store.get();
    const loja = Plano.LOJAS.find(l => l.id === plano.loja);
    const atual = preferidos[plano.loja]?.[nome] || '';
    const linkAtual = Store.get().preferidosLink?.[plano.loja]?.[nome] || '';
    const comLink = !!loja?.pesquisa;
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-pref"><div class="corpo">
      <span class="over">Preferido no ${esc(loja?.nome || '')}</span>
      <h2 class="t">${esc(nome)}</h2>
      <p class="mute" style="margin:0">Que marca ou produto costumam comprar? Aparece na lista sempre que forem a este supermercado.</p>
      <label class="campo">Produto preferido<input id="pref-txt" value="${esc(atual)}" placeholder="Ex.: marca, tamanho, a do talho"></label>
      ${comLink ? `<label class="campo">Link do produto no ${esc(loja.nome)} (opcional)<input id="pref-link" type="text" inputmode="url" autocapitalize="off" spellcheck="false" value="${esc(linkAtual)}" placeholder="https://www.continente.pt/produto/…"></label>
      <p class="mute" style="margin:0;font-size:calc(14px * var(--esc))">Abram o produto no site do ${esc(loja.nome)}, copiem o endereço e colem aqui. Assim o botão «Ver» abre logo esse produto.</p>
      <a class="btn" target="_blank" rel="noopener" href="${esc(loja.pesquisa(atual || nome))}">Procurar no site do ${esc(loja.nome)} ↗</a>
      <p class="erro-campo" id="pref-erro" hidden>O link tem de ser do site do ${esc(loja.nome)} (começa por ${esc(loja.site)}).</p>` : ''}
      <div class="acoes">${atual ? '<button type="button" class="btn perigo" data-acao="limpar">Tirar</button>' : ''}<button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Guardar</button></div>
    </div></form>`;
    folha.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.acao === 'fechar') folha.close(); else if (b.dataset.acao === 'limpar') { Store.definirPreferido(plano.loja, nome, '', ''); folha.close(); } };
    folha.onsubmit = e => {
      e.preventDefault();
      let link;
      if (comLink) {
        link = $('#pref-link').value.trim();
        if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
        if (link && !link.toLowerCase().startsWith(loja.site.toLowerCase()) && !link.toLowerCase().startsWith(loja.site.replace('://www.', '://').toLowerCase())) { $('#pref-erro').hidden = false; $('#pref-link').focus(); return; }
      }
      Store.definirPreferido(plano.loja, nome, $('#pref-txt').value.trim(), link);
      folha.close(); toast('Guardado');
    };
    abrirFolha();
  }
  function novaRotina() {
    const { pessoas, pratos } = Store.get();
    const nr = { dia: '5', refeicao: 'jantar', acao: 'peixe', pessoas: [], pratoId: '' };
    const desenhar = () => {
      folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-rotina"><div class="corpo">
        <h2 class="t">Nova rotina</h2>
        <p class="mute" style="margin:0">Uma regra que se repete todas as semanas. A app aplica-a sozinha a cada plano novo.</p>
        <div class="duas"><label class="campo">Quando<select id="ro-dia"><option value="todos">Todos os dias</option><option value="uteis" ${nr.dia === 'uteis' ? 'selected' : ''}>Dias úteis</option><option value="fds" ${nr.dia === 'fds' ? 'selected' : ''}>Fim de semana</option>${[1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}" ${String(nr.dia) === String(d) ? 'selected' : ''}>${DIAS_SEM[d]}</option>`).join('')}</select></label>
          <label class="campo">Refeição<select id="ro-ref">${[['almoco', 'Almoço'], ['jantar', 'Jantar'], ['ambas', 'As duas']].map(([k, t]) => `<option value="${k}" ${nr.refeicao === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
        <label class="campo">O que acontece<select id="ro-acao">${Object.entries(ACOES).map(([k, t]) => `<option value="${k}" ${nr.acao === k ? 'selected' : ''}>${t.replace('…', '')}</option>`).join('')}</select></label>
        ${nr.acao === 'pessoas' ? `<div class="pessoas-sel">${pessoas.filter(p => !p.porDefeito).map(p => `<button type="button" class="pessoa-b" data-ro-pessoa="${esc(p.id)}" aria-pressed="${nr.pessoas.includes(p.id)}">${avatar(p.id)}<span>${esc(p.nome)}</span></button>`).join('')}</div>` : ''}
        ${nr.acao === 'prato' ? `<label class="campo">Que prato<select id="ro-prato"><option value="">Escolher…</option>${[...pratos].filter(p => !Plano.eSopa(p)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt')).map(p => `<option value="${esc(p.id)}" ${nr.pratoId === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>` : ''}
        <div class="acoes"><button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Guardar rotina</button></div>
      </div></form>`;
    };
    desenhar();
    folha.onchange = e => { if (!$('#ro-dia')) return; nr.dia = $('#ro-dia').value; nr.refeicao = $('#ro-ref').value; const a = $('#ro-acao').value; if ($('#ro-prato')) nr.pratoId = $('#ro-prato').value; if (a !== nr.acao) { nr.acao = a; desenhar(); } };
    folha.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.acao === 'fechar') folha.close(); else if (b.dataset.roPessoa) { const id = b.dataset.roPessoa; nr.pessoas = nr.pessoas.includes(id) ? nr.pessoas.filter(x => x !== id) : [...nr.pessoas, id]; desenhar(); } };
    folha.onsubmit = e => {
      e.preventDefault();
      if (nr.acao === 'pessoas' && !nr.pessoas.length) { toast('Escolha quem vem'); return; }
      if (nr.acao === 'prato' && !nr.pratoId) { toast('Escolha o prato'); return; }
      Store.guardarRotina({ dia: nr.dia, refeicao: nr.refeicao, acao: nr.acao, ...(nr.acao === 'pessoas' ? { pessoas: nr.pessoas } : {}), ...(nr.acao === 'prato' ? { pratoId: nr.pratoId } : {}) });
      if (rascunho && passoAtual != null && passoAtual <= 2) aplicarRotinas(rascunho.slots);
      folha.close(); toast(rascunho && passoAtual <= 2 ? 'Rotina guardada e aplicada a este plano.' : 'Rotina guardada. Vale a partir do próximo plano.');
    };
    abrirFolha();
  }

  /* ---------- Voz: fala ou escrita, com comandos simples já a funcionar ----------
     Na fase 5 os pedidos que estas regras não percebem passam para o assistente (Claude). */
  const Reconhecer = window.SpeechRecognition || window.webkitSpeechRecognition;
  const DIAS_VOZ = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
  function diaDoTexto(t) {
    const hoje = new Date(), d = n => Plano.iso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n));
    if (/depois de amanha/.test(t)) return d(2);
    if (/amanha/.test(t)) return d(1);
    if (/hoje|logo|esta noite/.test(t)) return d(0);
    for (const [k, v] of Object.entries(DIAS_VOZ)) if (new RegExp(`\\b${k}`).test(t)) { for (let i = 0; i < 7; i++) if (new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i).getDay() === v) return d(i); }
    return null;
  }
  function refeicaoDoTexto(t, plano) {
    const data = diaDoTexto(t), tipo = /almoc/.test(t) ? 'almoco' : /jant/.test(t) ? 'jantar' : null;
    const hojeIso = Plano.iso(new Date()), agora = new Date().getHours();
    let cands = plano.refeicoes.filter(r => (!data || r.data === data) && (!tipo || r.tipo === tipo));
    if (!data) cands = cands.filter(r => r.data > hojeIso || (r.data === hojeIso && (r.tipo === 'jantar' || agora < 16)));
    return cands[0] || null;
  }
  const quandoTxt = r => `${r.data === Plano.iso(new Date()) ? 'hoje' : Plano.nomeDia(r.data, true).toLowerCase()} ao ${NOME_REF[r.tipo].toLowerCase()}`;
  function interpretar(original) {
    const t = norm(original).replace(/[.!?]/g, ' ').replace(/\s+/g, ' ').trim();
    const { plano, pessoas } = Store.get();
    if (!t) return { msg: 'Não ouvi nada. Tente outra vez.' };
    // Lista de compras
    let m = t.match(/^(?:acrescenta|acrescentar|junta|juntar|poe|por|adiciona|adicionar|comprar|falta|faltam)\s+(?:a |o |os |as )?(.+?)(?:\s+(?:a|na|para a) lista)?$/);
    if (m) {
      if (!plano) return { msg: 'Ainda não há plano nem lista. Comece por planear.' };
      const coisas = m[1].split(/,| e /).map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1));
      Store.mudarPlano(pl => { pl.extras = [...(pl.extras || []), ...coisas]; });
      return { msg: `Juntei à lista: ${coisas.join(', ')}.` };
    }
    if (!plano) return { msg: 'Ainda não há plano. Comece por "Quem come" no Início.' };
    const r = refeicaoDoTexto(t, plano);
    // O que há para comer
    if (/(o que|que) (e|ha|vamos comer|temos)|qual e o (almoco|jantar)/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição no plano.' };
      const p = pratoPorId(r.pratoId), sopa = r.sopaId && pratoPorId(r.sopaId);
      return { msg: `${quandoTxt(r)[0].toUpperCase() + quandoTxt(r).slice(1)}: ${r.estado === 'cozinhar' ? p?.nome : ESTADOS[r.estado]}${sopa ? `, com ${sopa.nome.toLowerCase()}` : ''}. Comem ${nomesPessoas(r.pessoas)}.` };
    }
    // Já está feito
    if (/ja (esta|estao) feit|ja comemos|ja fizemos|marca(r)? como feit/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      if (!r.feito) marcarFeito(r.id);
      return { msg: `Marquei ${quandoTxt(r)} como feito. Bom proveito!` };
    }
    // Pessoas: "amanhã vem a Filipa jantar", "a Xana não vem no domingo"
    const nomes = pessoas.filter(p => new RegExp(`\\b${norm(p.nome)}\\b`).test(t) || (p.id === 'pai' && /\bpai\b/.test(t)) || (p.id === 'mae' && /\bmae\b/.test(t)));
    if (nomes.length && /\b(vem|vêm|veem|vao|vai|come|comem|tambem|janta|almoca|nao vem|nao vao|nao come|nao comem)\b/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição no plano. Diga o dia e se é almoço ou jantar.' };
      const tirar = /\bnao\b/.test(t);
      Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === r.id); const ids = nomes.map(p => p.id); x.pessoas = tirar ? x.pessoas.filter(i => !ids.includes(i)) : [...new Set([...x.pessoas, ...ids])]; });
      return { msg: `${tirar ? 'Tirei' : 'Juntei'} ${nomes.map(p => p.nome).join(' e ')} ${tirar ? 'de' : 'a'} ${quandoTxt(r)}. A lista de compras já foi ajustada.` };
    }
    // Sopa
    if (/\bsopa\b/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      const quer = !/\bsem sopa\b|\bnao\b/.test(t);
      Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === r.id); Plano.porSopa(Store.get().pratos, pl, x, quer); });
      const x = Store.get().plano.refeicoes.find(y => y.id === r.id);
      return { msg: quer ? `Pus ${(pratoPorId(x.sopaId)?.nome || 'sopa').toLowerCase()} ${quandoTxt(r)}.` : `Tirei a sopa ${quandoTxt(r)}.` };
    }
    // Take away
    if (/take ?away|encomendar|pedir comida|comida de fora/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      Store.mudarPlano(pl => { pl.refeicoes.find(y => y.id === r.id).estado = 'takeaway'; });
      return { msg: `Marquei ${quandoTxt(r)} como take away.`, depois: () => abrirRefeicao(r.id) };
    }
    // Trocar
    if (/troca|trocar|mudar|outro prato|outra coisa|nao me apetece|nao apetece/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      return { msg: `Aqui estão 3 ideias para ${quandoTxt(r)}.`, depois: () => trocarRefeicao(r.id) };
    }
    return { msg: 'Ainda não percebi esse pedido. Experimente um dos exemplos. Quando a voz inteligente estiver ligada, vai perceber muito mais.' };
  }
  function abrirVoz(resposta = '') {
    const exemplos = ['O que é o jantar de hoje?', 'Amanhã vem a Filipa jantar', 'Troca o almoço de sexta', 'Sopa ao jantar de amanhã', 'Acrescenta leite e fruta', 'Já está feito'];
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-voz"><div class="corpo">
      <h2 class="t">Peça à app</h2>
      ${Reconhecer ? `<button type="button" class="voz-mic" id="voz-ouvir" aria-label="Tocar e falar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg></button>
        <p class="mute" id="voz-estado" style="margin:0;text-align:center">Toque no microfone e fale</p>` : '<p class="mute" style="margin:0">Este navegador não deixa falar com a app. Escreva o pedido, ou use o microfone do teclado.</p>'}
      ${resposta ? `<div class="voz-resp" role="status">${esc(resposta)}</div>` : ''}
      <label class="campo">Ou escreva<input id="voz-txt" placeholder="Ex.: amanhã vem a Xana jantar" autocomplete="off"></label>
      <button class="btn pri">Fazer</button>
      <h3 class="t">Exemplos</h3>
      <div class="etq-sel">${exemplos.map(x => `<button type="button" class="chip" data-voz-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <button type="button" class="btn full" data-acao="fechar">Fechar</button>
    </div></form>`;
    const executar = texto => {
      const out = interpretar(texto);
      if (out.depois) { out.depois(); toast(out.msg); } else abrirVoz(`«${texto}» · ${out.msg}`);
    };
    folha.onsubmit = e => { e.preventDefault(); const v = $('#voz-txt').value.trim(); if (v) executar(v); };
    folha.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.acao === 'fechar') folha.close();
      else if (b.dataset.vozEx) executar(b.dataset.vozEx);
      else if (b.id === 'voz-ouvir') {
        const rec = new Reconhecer(); rec.lang = 'pt-PT'; rec.interimResults = true;
        b.classList.add('a-ouvir'); $('#voz-estado').textContent = 'A ouvir…';
        rec.onresult = ev => { const r = ev.results[ev.results.length - 1]; $('#voz-txt').value = r[0].transcript; if (r.isFinal) executar(r[0].transcript); };
        rec.onerror = ev => { b.classList.remove('a-ouvir'); $('#voz-estado').textContent = ev.error === 'not-allowed' ? 'Sem autorização para o microfone. Pode escrever o pedido.' : 'Não ouvi bem. Toque outra vez.'; };
        rec.onend = () => b.classList.remove('a-ouvir');
        rec.start();
      }
    };
    abrirFolha();
  }
  function marcarFeito(id) {
    let antes;
    Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === id); antes = x.feito; x.feito = !x.feito; });
    const r = Store.get().plano.refeicoes.find(y => y.id === id);
    if (!antes && r.estado === 'cozinhar') { Store.pontuar(r.pratoId, 1); toast('Bom proveito! ✓'); }
  }
  function trocarRefeicao(id, curso = 'prato') {
    const { pratos: todos, plano } = Store.get();
    const r = plano.refeicoes.find(x => x.id === id);
    const campo = curso === 'sopa' ? 'sopaId' : 'pratoId';
    const pratos = todos.filter(p => curso === 'sopa' ? Plano.eSopa(p) : !Plano.eSopa(p));
    const alts = Plano.alternativas(todos, plano, r, curso);
    const atual = pratoPorId(r[campo]);
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo">
      <span class="over">${esc(Plano.nomeDia(r.data, true))} · ${NOME_REF[r.tipo]}</span>
      <h2 class="t">Trocar ${esc(atual?.nome || '')}</h2>
      <div class="alts">${alts.map(a => `<button class="prato" data-escolher="${esc(a.p.id)}" aria-label="Escolher ${esc(a.p.nome)}">${arte(a.p)}<span class="rot"><small>${esc(a.porque)}</small><b>${esc(a.p.nome)}</b>${notaEur(a.p, true)}</span></button>`).join('')}</div>
      ${atual && Plano.escalao(atual) ? `<p class="mute" style="margin:0">Agora: ${esc(atual.nome)} ${notaEur(atual, true)}</p>` : ''}
      <label class="campo">Ou escolher ${curso === 'sopa' ? 'outra sopa' : 'outro prato'}<select id="t-outro"><option value="">Escolher…</option>${[...pratos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt')).map(p => `<option value="${esc(p.id)}">${esc(p.nome)}${Plano.escalao(p) ? ` · ${'€'.repeat(Plano.escalao(p))}` : ''}</option>`).join('')}</select></label>
      <div class="acoes"><button class="btn" data-acao="mais3">Outras 3 ideias</button><button class="btn" data-acao="fechar">Cancelar</button></div>
    </div></div>`;
    const escolher = novo => {
      if (r[campo]) Store.pontuar(r[campo], -1);
      Store.pontuar(novo, 2);
      Store.mudarPlano(pl => {
        const x = pl.refeicoes.find(y => y.id === id);
        // A sopa é uma panela para várias refeições: troca-se em todas as que a partilham.
        if (curso === 'sopa' && x.sopaId) { const velha = x.sopaId; pl.refeicoes.forEach(y => { if (y.sopaId === velha) y.sopaId = novo; }); }
        if (curso !== 'sopa') pl.refeicoes.forEach(y => { if (y.deId === id) y.pratoId = novo; });
        x[campo] = novo; if (curso === 'sopa') x.querSopa = true; else { x.estado = 'cozinhar'; delete x.deId; }
      });
      folha.close();
      toast('Trocado');
    };
    folha.onclick = e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.escolher) escolher(t.dataset.escolher);
      else if (t.dataset.acao === 'mais3') trocarRefeicao(id, curso);
      else if (t.dataset.acao === 'fechar') folha.close();
    };
    folha.onchange = e => { if (e.target.id === 't-outro' && e.target.value) escolher(e.target.value); };
    abrirFolha();
    folha.scrollTop = 0;
  }

  // Eventos do fluxo
  ecra.addEventListener('click', e => {
    const t = e.target.closest('button,a');
    if (!t) return;
    const r = rascunho;
    const alterna = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
    if (t.dataset.p1Quem) quemCome(t.dataset.p1Quem);
    else if (t.dataset.p1Dias) {
      const todos = Plano.proximosDias(14), m = t.dataset.p1Dias;
      r.dias = m === 'hoje' ? [todos[0]] : m === 'fds' ? todos.filter(d => [0, 6].includes(new Date(d + 'T12:00').getDay())).slice(0, 2) : todos.slice(0, +m);
      for (const d of r.dias) for (const tp of ['almoco', 'jantar']) { const s = r.slots[chave(d, tp)]; if (s && !s.pessoas.length && !s.ativo) s.ativo = true; }
      const y = window.scrollY; passo1(); window.scrollTo(0, y);
    }
    else if (t.dataset.p1Dia) {
      const d = t.dataset.p1Dia;
      r.dias = r.dias.includes(d) ? r.dias.filter(x => x !== d) : Plano.proximosDias(14).filter(x => x === d || r.dias.includes(x));
      const y = window.scrollY; passo1(); window.scrollTo(0, y);
    }
    else if (t.dataset.p1Pintar) { pintar = pintar === t.dataset.p1Pintar ? null : t.dataset.p1Pintar; passo1(); if (pintar) document.querySelector('.pintar')?.scrollIntoView({ block: 'nearest' }); }
    else if (t.dataset.p1Marca) {
      const s = r.slots[t.dataset.p1Marca];
      if (!s.ativo) { s.ativo = true; s.pessoas = []; }
      s.pessoas = s.pessoas.includes(pintar) ? s.pessoas.filter(x => x !== pintar) : [...s.pessoas, pintar];
      const y = window.scrollY; passo1(); window.scrollTo(0, y);
    }
    else if (t.dataset.p1Todas) {
      const m = t.dataset.p1Todas;
      for (const [k, s] of Object.entries(r.slots)) {
        if (!s.ativo) continue;
        const [d, tp] = k.split('|'), fds = [0, 6].includes(new Date(d + 'T12:00').getDay());
        const quer = m === 'todas' || (m === 'almocos' && tp === 'almoco') || (m === 'jantares' && tp === 'jantar') || (m === 'fds' && fds);
        s.pessoas = quer ? [...new Set([...s.pessoas, pintar])] : s.pessoas.filter(x => x !== pintar);
      }
      const y = window.scrollY; passo1(); window.scrollTo(0, y);
    }
    else if (t.dataset.p1Atalho) {
      const m = t.dataset.p1Atalho, hoje = chave(Plano.iso(new Date()), 'jantar');
      for (const [k, s] of Object.entries(r.slots)) s.ativo = m === 'tudo' || (m === 'jantares' && k.endsWith('|jantar')) || (m === 'almocos' && k.endsWith('|almoco'));
      passo1();
    }
    else if (t.dataset.p1Sopa) {
      const m = t.dataset.p1Sopa;
      for (const [k, s] of Object.entries(r.slots)) s.sopa = m === 'todas' || (m === 'jantares' && k.endsWith('|jantar')) || (m === 'almocos' && k.endsWith('|almoco'));
      toast(m === 'nenhuma' ? 'Sem sopa' : `Sopa ${m === 'todas' ? 'em todas as refeições' : m === 'jantares' ? 'aos jantares' : 'aos almoços'}`);
      passo1();
    }
    else if (t.id === 'p1-seguir') irPara(2);
    else if (t.id === 'p1-cancelar') { const pl = Store.get().plano; rascunho = null; if (pl.passo === 'feito') { passoAtual = null; render(); guardarNav(); } else irPara(pl.passo); }
    else if (t.dataset.irPasso) { const n = +t.dataset.irPasso; if (n <= 2 && !rascunho) rascunho = rascunhoDoPlano(Store.get().plano); irPara(n); }
    else if (t.id === 'p1-repetir') { r.terEmConta = ''; fazerPlano(true); toast('Mesmos pratos do plano anterior'); }
    else if (t.dataset.p2Ex) { const ta = $('#p2-texto'); ta.value = (ta.value ? ta.value.trim() + ', ' : '') + t.dataset.p2Ex; ta.dispatchEvent(new Event('input')); ta.focus(); }
    else if (t.id === 'p2-voltar') irPara(1);
    else if (t.id === 'p2-nada') { r.terEmConta = ''; fazerPlano(); }
    else if (t.id === 'p2-seguir') fazerPlano();
    else if (t.id === 'compras-planear') { const pl = Store.get().plano; if (!(passoAtual != null && passoAtual <= 2)) { rascunho = novoRascunho(); passoAtual = 1; } mudarTab('inicio'); }
    else if (t.id === 'p3-voltar') { rascunho = rascunho || rascunhoDoPlano(Store.get().plano); irPara(2); }
    else if (t.id === 'p3-refazer') confirmar('Fazer outro plano?', 'Os pratos deste plano, e as trocas que já fizeram, vão ser substituídos por outros.', 'Sim, fazer outro', 'Não, manter este').then(ok => { if (!ok) return; if (!rascunho) rascunho = rascunhoDoPlano(Store.get().plano); fazerPlano(false, true); });
    else if (t.id === 'p3-seguir') irPara(Store.get().plano.loja ? 5 : 4);
    else if (t.dataset.loja) { Store.mudarPlano(pl => { pl.loja = t.dataset.loja; }); if (tab === 'compras') renderCompras(); else irPara(5); }
    else if (t.id === 'p4-voltar') irPara(3);
    else if (t.id === 'p5-fim') { Store.mudarPlano(pl => { pl.passo = 'feito'; }); passoAtual = null; rascunho = null; render(); window.scrollTo(0, 0); toast('Plano pronto. Bom apetite!'); guardarNav(); }
    else if (t.dataset.ir) irPara(+t.dataset.ir);
    else if (t.dataset.trocar) trocarRefeicao(t.dataset.trocar);
    else if (t.dataset.trocarSopa) trocarRefeicao(t.dataset.trocarSopa, 'sopa');
    else if (t.dataset.ref) abrirRefeicao(t.dataset.ref);
    else if (t.dataset.feito) marcarFeito(t.dataset.feito);
    else if (t.dataset.tabIr) mudarTab(t.dataset.tabIr);
    else if (t.dataset.pref) editarPreferido(t.dataset.pref);
    else if (t.id === 'modo-loja') entrarModoLoja();
    else if (t.id === 'sair-loja') sairModoLoja();
    else if (t.id === 'ajuda') abrirAjuda();
    else if (t.dataset.guia) abrirGuia(0);
    else if (t.id === 'av-ligar') Avisos.ligar().then(r => { toast(r === 'granted' ? 'Avisos ligados' : r === 'denied' ? 'O telemóvel não deixou ligar os avisos' : 'Não foi possível ligar os avisos', false); render(); });
    else if (t.id === 'av-testar') Avisos.testar();
    else if (t.id === 'av-desligar') { Avisos.desligar(); toast('Avisos desligados', false); }
    else if (t.id === 'ver-semana') { verSemana = !verSemana; renderAcompanhamento(); }
    else if (t.id === 'nova-semana') { rascunho = novoRascunho(); passoAtual = 1; render(); window.scrollTo(0, 0); guardarNav(); }
  });
  ecra.addEventListener('change', e => {
    if (e.target.dataset.p1Ativo) { rascunho.slots[e.target.dataset.p1Ativo].ativo = e.target.checked; passo1(); return; }
    const k = e.target.dataset.marcar;
    if (k != null) { Store.mudarPlano(pl => { pl.marcados[k] = e.target.checked; }); if (!modoLoja) toast(e.target.checked ? 'No carrinho ✓' : 'Tirado do carrinho'); else mudouAgora = false; }
  });
  ecra.addEventListener('submit', e => {
    if (e.target.id === 'f-orc') { e.preventDefault(); Store.definirOrcamento(+String($('#orc').value).replace(',', '.') || 0); return; }
    if (e.target.id !== 'f-extra') return;
    e.preventDefault();
    const v = $('#extra').value.trim();
    if (v) Store.mudarPlano(pl => { pl.extras = [...(pl.extras || []), v]; });
  });

  /* ---------- Pratos ---------- */
  // "Sugere-me um prato": um prato de cada vez, outra sugestão, ou pôr numa refeição do plano.
  function sugereMe(vistos) {
    const { pratos, plano, habitos } = Store.get();
    let sug = Plano.sugerir(pratos, plano, vistos, habitos);
    if (!sug) { vistos = new Set(); sug = Plano.sugerir(pratos, plano, vistos, habitos); }
    if (!sug) return;
    const p = sug.p; vistos.add(p.id);
    const hoje = Plano.iso(new Date());
    const vivo = plano && plano.passo !== undefined && !plano.refeicoes.every(r => r.data < hoje) && !(passoAtual != null && passoAtual <= 2);
    const refs = vivo ? plano.refeicoes.filter(r => !r.feito && r.data >= hoje) : [];
    const tags = [sug.porque, TIPOS[p.tipo], p.tempo ? `${p.tempo} min` : '', p.leve ? 'Leve' : ''].filter(Boolean);
    folha.innerHTML = `<div class="folha"><div class="topo-img">${arte(p)}<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></div><div class="corpo">
      <span class="over">Sugestão</span><h2 class="t">${esc(p.nome)}</h2>
      <div class="etiquetas">${tags.map(t => `<span>${esc(t)}</span>`).join('')}${Plano.escalao(p) ? `<span class="et-eur">${notaEur(p, true)}</span>` : ''}</div>
      <div class="acoes"><button class="btn pri" data-acao="outra">↻ Outra sugestão</button><button class="btn" data-acao="ver">Ver prato</button></div>
      ${refs.length ? `<label class="campo">Pôr numa refeição do plano<select id="s-ref"><option value="">Escolher a refeição…</option>${refs.map(r => `<option value="${r.id}">${esc(Plano.nomeDia(r.data, true))} · ${NOME_REF[r.tipo]} (agora: ${esc(r.estado === 'cozinhar' ? pratoPorId(r.pratoId)?.nome || '—' : ESTADOS[r.estado])})</option>`).join('')}</select></label>`
        : `<p class="mute" style="margin:0">Quando houver um plano, pode pôr este prato numa das refeições daqui.</p>`}
    </div></div>`;
    folha.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.acao === 'fechar') folha.close();
      else if (b.dataset.acao === 'outra') sugereMe(vistos);
      else if (b.dataset.acao === 'ver') verPrato(p.id);
    };
    folha.onchange = e => {
      if (e.target.id !== 's-ref' || !e.target.value) return;
      const id = e.target.value, r = plano.refeicoes.find(x => x.id === id);
      if (r.pratoId && r.pratoId !== p.id) Store.pontuar(r.pratoId, -1);
      Store.pontuar(p.id, 2);
      Store.mudarPlano(pl => {
        const x = pl.refeicoes.find(y => y.id === id);
        pl.refeicoes.forEach(y => { if (y.deId === id) y.pratoId = p.id; });
        x.pratoId = p.id; x.estado = 'cozinhar'; delete x.deId;
      });
      folha.close();
      toast(`${p.nome}: ${Plano.nomeDia(r.data, true).toLowerCase()} ao ${NOME_REF[r.tipo].toLowerCase()}`);
    };
    abrirFolha();
  }

  // Pratos: 1) quais (os nossos / todos / favoritos), 2) tipo de comida, 3) "só" (em conta, leves, época, marmitas).
  const VISTAS = [['nossos', 'Os nossos'], ['todos', 'Todos'], ['favoritos', '♥ Favoritos']];
  const TIPOS_COMIDA = [['frango', 'Frango e peru'], ['carne', 'Carne'], ['peixe', 'Peixe'], ['bacalhau', 'Bacalhau'], ['marisco', 'Marisco e polvo'], ['massas', 'Massas e arroz'], ['ovos', 'Ovos'], ['vegetariano', 'Vegetariano'], ['sopas', 'Sopas']];
  const SO = [['barato', '€ Em conta'], ['leve', 'Leves'], ['epoca', 'Da época'], ['marmita', 'Marmitas']];
  const nossos = p => p.habitual || p.proprio || p.favorito;
  function tipoDeComida(p) {
    const n = norm(p.nome);
    if (Plano.eSopa(p)) return 'sopas';
    if (/bacalhau/.test(n)) return 'bacalhau';
    if (/marisco|polvo|pota|ameijoa|camarao|lula/.test(n)) return 'marisco';
    if (/omelete|ovos/.test(n)) return 'ovos';
    if (/esparguete|lasanha|massa|risotto|arroz de pato|arroz de frango/.test(n)) return 'massas';
    if (/frango|peru|galinha|pato/.test(n)) return 'frango';
    if (p.tipo === 'peixe') return 'peixe';
    if (p.tipo === 'vegetariano') return 'vegetariano';
    return 'carne';
  }
  function passaFiltro(p) {
    if (pesquisa && !norm(p.nome).includes(norm(pesquisa))) return false;
    if (!pesquisa && filtro === 'nossos' && !nossos(p)) return false;
    if (filtro === 'favoritos' && !p.favorito) return false;
    if (tipoComida !== 'todos' && tipoDeComida(p) !== tipoComida) return false;
    for (const f of soFiltros) {
      if (f === 'barato' && Plano.escalao(p) !== 1) return false;
      if (f === 'leve' && !p.leve) return false;
      if (f === 'epoca' && !daEpoca(p)) return false;
      if (f === 'marmita' && !p.marmita) return false;
    }
    return true;
  }
  function renderPratos() {
    const { pratos } = Store.get();
    const lista = pratos.filter(passaFiltro).sort((a, b) => (b.favorito - a.favorito) || a.nome.localeCompare(b.nome, 'pt'));
    const sub = p => `${TIPOS[p.tipo]}${p.tempo ? ` · ${p.tempo} min` : ''}`;
    const grelha = l => `<div class="grelha">${l.map(p => cartao(p, sub(p))).join('')}</div>`;
    // Sem tipo escolhido, os pratos aparecem arrumados por tipo de comida.
    const corpo = !lista.length ? `<p class="vazio">Nenhum prato encontrado.${filtro === 'favoritos' ? ' Abra um prato e toque em "Favorito".' : ''}${filtro === 'nossos' ? ' Experimente "Todos".' : ''}</p>`
      : tipoComida === 'todos' ? TIPOS_COMIDA.map(([k, t]) => { const l = lista.filter(p => tipoDeComida(p) === k); return l.length ? `<section class="grupo-tipo"><h2 class="sub t">${t} <span class="mute">${l.length}</span></h2>${grelha(l)}</section>` : ''; }).join('')
      : grelha(lista);
    const vista = VISTAS.find(v => v[0] === filtro)[1];
    ecra.innerHTML = `<div class="pag" style="gap:16px">
      <div class="cab"><h1 class="t">Pratos</h1>
        <button class="btn pri full sugere" id="sugere">${ic('brilho', '✨')} Sugere-me um prato</button>
        <label class="procura"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
          <input id="pesquisa" type="search" placeholder="Procurar entre ${pratos.length} pratos" value="${esc(pesquisa)}" aria-label="Procurar prato"></label>
        <div class="filtro-g"><span class="filtro-l">Mostrar</span><div class="seg" role="group" aria-label="Que pratos mostrar">${VISTAS.map(([k, t]) => `<button data-vista="${k}" aria-pressed="${filtro === k}">${t}</button>`).join('')}</div></div>
        <div class="filtro-g"><span class="filtro-l">Tipo de comida</span><div class="chips" role="group" aria-label="Tipo de comida"><button class="chip" data-tipo-c="todos" aria-pressed="${tipoComida === 'todos'}">Todos os tipos</button>${TIPOS_COMIDA.map(([k, t]) => `<button class="chip" data-tipo-c="${k}" aria-pressed="${tipoComida === k}">${t}</button>`).join('')}</div></div>
        <div class="filtro-g"><span class="filtro-l">Só</span><div class="chips" role="group" aria-label="Só pratos">${SO.map(([k, t]) => `<button class="chip" data-so="${k}" aria-pressed="${soFiltros.has(k)}">${t}</button>`).join('')}</div></div>
        <p class="mute resumo-f" role="status">${pesquisa ? `A procurar em todos os pratos: ${lista.length}` : `${vista}${tipoComida !== 'todos' ? ` · ${TIPOS_COMIDA.find(x => x[0] === tipoComida)[1]}` : ''}${soFiltros.size ? ` · só ${SO.filter(x => soFiltros.has(x[0])).map(x => x[1].replace('€ ', '').toLowerCase()).join(', ')}` : ''}: ${lista.length} ${lista.length === 1 ? 'prato' : 'pratos'}`}${filtro !== 'nossos' || tipoComida !== 'todos' || soFiltros.size ? ' · <button class="lnk" id="limpar-f">Limpar filtros</button>' : ''}</p>
        <button class="btn full" id="novo">+ Adicionar um prato nosso</button>
      </div>
      ${corpo}
    </div>`;
    const inp = $('#pesquisa');
    inp.addEventListener('input', () => { pesquisa = inp.value; const pos = inp.selectionStart; renderPratos(); const n = $('#pesquisa'); n.focus(); n.setSelectionRange(pos, pos); });
  }

  /* ---------- Detalhe de um prato ---------- */
  function verPrato(id, irReceita) {
    const p = Store.get().pratos.find(x => x.id === id);
    if (!p) return;
    let porcoes = porcoesBase();
    const desenhar = () => {
      const q = n => { const v = Math.round(n * 100) / 100; return v.toLocaleString('pt-PT'); };
      // Unidades inteiras (un, dente, molho) arredondam para cima ao quarto: 0,3 un passa a ½.
      const qu = (n, u) => {
        if (!['un', 'dente', 'molho'].includes(u)) return q(n);
        const r = Math.ceil(n * 4 - 1e-9) / 4, int = Math.floor(r), fr = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[r - int] || '';
        return (int ? int + (fr ? ' ' : '') : '') + fr || '0';
      };
      const total = Plano.custoPrato(p) * porcoes;
      const kc = Plano.kcalPrato(p);
      const passos = (p.preparacao || []).filter(Boolean);
      const tags = [TIPOS[p.tipo], p.proprio ? 'Nosso' : p.origem === 'tradicional' ? 'Tradicional' : 'Outros', p.tempo ? `${p.tempo} min` : '', daEpoca(p) ? 'Da época' : '', p.marmita ? 'Bom para marmitas' : ''].filter(Boolean);
      folha.innerHTML = `<div class="folha">
        <div class="topo-img">${arte(p)}<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></div>
        <div class="corpo">
          <h2 class="t">${esc(p.nome)}</h2>
          <div class="etiquetas">${tags.map(t => `<span>${esc(t)}</span>`).join('')}${Plano.escalao(p) ? `<span class="et-eur">${notaEur(p, true)}</span>` : ''}</div>
          <div class="passo"><span style="font-weight:800">Porções</span><div>
            <button data-acao="menos" aria-label="Menos uma porção">−</button><output aria-live="polite">${q(porcoes)}</output><button data-acao="mais" aria-label="Mais uma porção">+</button></div></div>
          <h3 class="t">Ingredientes</h3>
          <ul class="ings">${p.ingredientes.map(i => `<li><span>${esc(i.nome)}</span><b>${qu(i.qtd * porcoes, i.unidade)} ${esc(['dente', 'molho', 'colher'].includes(i.unidade) && i.qtd * porcoes > 1 ? i.unidade + 's' : i.unidade)}</b></li>`).join('')}</ul>
          ${kc ? `<p class="mute kcal-p" style="margin:0;font-weight:700">Calorias: <b style="color:var(--ink)">${kcalTxt(kc)}</b> por porção. ${+p.kcalManual > 0 ? 'Valor escrito por vocês.' : 'Estimativa pelos ingredientes.'}</p>` : ''}
          <p class="mute" style="margin:0;font-weight:700">Custo estimado: <b style="color:var(--ink)">${eur(total)}</b> (${eur(total / porcoes)} por porção). ${+p.custoManual > 0 ? 'Valor escrito por vocês.' : 'Preços médios aproximados.'}</p>
          <h3 class="t" id="receita">Modo de preparação</h3>
          ${passos.length ? `<ol class="passos-r">${passos.map((t, n) => `<li><label><input type="checkbox" aria-label="Passo ${n + 1} feito"><span>${esc(t)}</span></label></li>`).join('')}</ol><p class="mute" style="margin:0">Toquem em cada passo à medida que o fazem.</p>` : `<p class="mute" style="margin:0">Ainda não há receita. Podem escrevê-la em «Editar prato».</p>`}
          <div class="acoes"><button class="btn ${p.favorito ? 'pri' : ''}" data-acao="fav">${p.favorito ? '♥ Favorito' : '♡ Favorito'}</button><button class="btn" data-acao="editar">Editar prato</button></div>
        </div></div>`;
    };
    folha.onclick = e => {
      const a = e.target.closest('[data-acao]')?.dataset.acao;
      if (a === 'fechar') folha.close();
      else if (a === 'menos') { porcoes = Math.max(0.5, porcoes - 1); desenhar(); }
      else if (a === 'mais') { porcoes += 1; desenhar(); }
      else if (a === 'fav') { Store.alternarFavorito(p.id); Object.assign(p, Store.get().pratos.find(x => x.id === p.id)); desenhar(); }
      else if (a === 'editar') editarPrato(p.id);
    };
    folha.onsubmit = null;
    desenhar();
    abrirFolha();
    folha.scrollTop = 0;
    if (irReceita) requestAnimationFrame(() => $('#receita')?.scrollIntoView({ block: 'start' }));
  }

  /* ---------- Editar / novo prato ---------- */
  function editarPrato(id) {
    const orig = id && Store.get().pratos.find(p => p.id === id);
    const p = orig ? JSON.parse(JSON.stringify(orig)) : { id: '', nome: '', origem: 'outros', tipo: 'carne', tempo: 45, marmita: false, epoca: [], ingredientes: [{ nome: '', qtd: '', unidade: 'g', seccao: SECCOES[0] }] };
    let confirmar = false;
    const desenhar = () => {
      folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-prato">
        <div class="corpo">
          <h2 class="t">${orig ? 'Editar prato' : 'Novo prato'}</h2>
          <label class="campo">Nome do prato<input id="p-nome" required value="${esc(p.nome)}" placeholder="Ex.: Arroz de polvo da mãe"></label>
          <div class="duas">
            <label class="campo">Tipo<select id="p-tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${p.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <label class="campo">Categoria<select id="p-origem"><option value="tradicional" ${p.origem === 'tradicional' ? 'selected' : ''}>Tradicional</option><option value="outros" ${p.origem === 'outros' ? 'selected' : ''}>Outros</option></select></label>
          </div>
          <label class="campo">É<select id="p-cat"><option value="prato">Prato principal</option><option value="sopa" ${p.categoria === 'sopa' ? 'selected' : ''}>Sopa</option></select></label>
          <div class="duas">
            <label class="campo">Tempo (minutos)<input id="p-tempo" inputmode="numeric" value="${esc(p.tempo || '')}"></label>
            <label class="check" style="align-self:end"><input type="checkbox" id="p-marmita" ${p.marmita ? 'checked' : ''}> Bom para marmitas</label>
          </div>
          <label class="campo">Custo por pessoa (€) <span class="mute" style="font-weight:700">Deixe vazio para a app calcular pelos ingredientes${(() => { const v = Plano.custoPrato({ ...p, custoManual: 0 }); return v ? ` (≈ ${eur(v)})` : ''; })()}</span><input id="p-custo" type="number" min="0" step="0.1" inputmode="decimal" value="${+p.custoManual > 0 ? esc(p.custoManual) : ''}"></label>
          <label class="campo">Calorias por porção <span class="mute" style="font-weight:700">Deixe vazio para a app calcular${(() => { const v = Plano.kcalPrato({ ...p, kcalManual: 0 }); return v ? ` (${kcalTxt(v)})` : ''; })()}</span><input id="p-kcal" type="number" min="0" step="1" inputmode="numeric" value="${+p.kcalManual > 0 ? esc(p.kcalManual) : ''}"></label>
          <div class="campo" style="font-weight:800">Meses da época <span class="mute" style="font-weight:700">(nenhum = todo o ano)</span></div>
          <div class="meses">${MESES.map((m, n) => `<label><input type="checkbox" data-mes="${n + 1}" ${(p.epoca || []).includes(n + 1) ? 'checked' : ''}>${m}</label>`).join('')}</div>
          <h3 class="t">Ingredientes</h3>
          <p class="mute" style="margin:0">Quantidade para <b>uma pessoa</b>. A app multiplica pelo número de pessoas.</p>
          ${p.ingredientes.map((x, n) => `<div class="ing">
              <input data-i="${n}" data-k="nome" value="${esc(x.nome)}" placeholder="Ingrediente" aria-label="Ingrediente">
              <input data-i="${n}" data-k="qtd" value="${esc(x.qtd)}" inputmode="decimal" placeholder="Qtd" aria-label="Quantidade">
              <select data-i="${n}" data-k="unidade" aria-label="Unidade">${UNIDADES.map(u => `<option ${x.unidade === u ? 'selected' : ''}>${u}</option>`).join('')}</select>
              <button type="button" class="x" data-rm="${n}" aria-label="Remover ingrediente">✕</button>
              <select class="sec-sel" data-i="${n}" data-k="seccao" aria-label="Zona do supermercado">${SECCOES.map(s => `<option ${x.seccao === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
            </div>`).join('')}
          <button type="button" class="btn full" data-acao="add-ing">+ Ingrediente</button>
          <h3 class="t">Modo de preparação</h3>
          <label class="campo"><span class="mute" style="font-weight:700">Um passo por linha.</span><textarea id="p-prep" rows="7" placeholder="Ex.: Aloure a cebola em azeite.">${esc((p.preparacao || []).join('\n'))}</textarea></label>
          <div class="acoes"><button type="button" class="btn" data-acao="cancelar">Cancelar</button><button type="submit" class="btn pri">Guardar</button></div>
          ${orig ? `<button type="button" class="btn perigo full" data-acao="apagar">${confirmar ? 'Tocar outra vez para apagar' : 'Apagar prato'}</button>` : ''}
        </div></form>`;
    };
    const ler = () => {
      p.nome = $('#p-nome').value.trim();
      p.tipo = $('#p-tipo').value;
      p.categoria = $('#p-cat').value === 'sopa' ? 'sopa' : undefined;
      p.origem = $('#p-origem').value;
      p.tempo = parseInt($('#p-tempo').value, 10) || 0;
      p.marmita = $('#p-marmita').checked;
      p.custoManual = +String($('#p-custo').value).replace(',', '.') || 0;
      p.kcalManual = parseInt($('#p-kcal').value, 10) || 0;
      p.preparacao = $('#p-prep').value.split('\n').map(x => x.trim()).filter(Boolean);
      p.epoca = [...folha.querySelectorAll('[data-mes]:checked')].map(el => +el.dataset.mes);
      folha.querySelectorAll('[data-i]').forEach(el => { p.ingredientes[+el.dataset.i][el.dataset.k] = el.dataset.k === 'qtd' ? el.value.replace(',', '.') : el.value; });
    };
    folha.onclick = e => {
      const t = e.target.closest('[data-acao],[data-rm]');
      if (!t) return;
      const a = t.dataset.acao;
      if (a === 'add-ing') { ler(); p.ingredientes.push({ nome: '', qtd: '', unidade: 'g', seccao: SECCOES[0] }); desenhar(); }
      else if (t.dataset.rm != null) { ler(); p.ingredientes.splice(+t.dataset.rm, 1); desenhar(); }
      else if (a === 'cancelar') orig ? verPrato(orig.id) : folha.close();
      else if (a === 'apagar') {
        if (!confirmar) { ler(); confirmar = true; desenhar(); }
        else { Store.apagarPrato(orig.id); folha.close(); toast('Prato apagado'); }
      }
    };
    folha.onsubmit = e => {
      e.preventDefault();
      ler();
      if (!p.nome) return;
      p.ingredientes = p.ingredientes.filter(x => x.nome.trim()).map(x => ({ ...x, nome: x.nome.trim(), qtd: parseFloat(x.qtd) || 0 }));
      if (!p.id) p.id = Store.uid();
      Store.guardarPrato(p);
      toast('Prato guardado');
      verPrato(p.id);
    };
    desenhar();
    abrirFolha();
    folha.scrollTop = 0;
  }

  /* ---------- Cópia de segurança ---------- */
  const DIA_MS = 864e5;
  function textoCopia() {
    const { definicoes: d, ...dados } = JSON.parse(JSON.stringify(Store.get()));
    return JSON.stringify({ app: 'ca-em-casa', formato: 1, criada: new Date().toISOString(), dados }, null, 1);
  }
  function nomeCopia() { return `ca-em-casa-copia-${Plano.iso(new Date())}.json`; }
  async function guardarCopia(enviar) {
    const txt = textoCopia(), nome = nomeCopia();
    const fich = new File([txt], nome, { type: 'application/json' });
    if (enviar && navigator.canShare && navigator.canShare({ files: [fich] })) {
      try { await navigator.share({ files: [fich], title: 'Cópia de segurança Cá em casa' }); }
      catch (e) { if (e.name === 'AbortError') return; }
    } else {
      const url = URL.createObjectURL(fich), a = document.createElement('a');
      a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    Store.definir('ultimaCopia', Date.now());
    toast(enviar ? 'Cópia pronta a enviar' : 'Cópia guardada nas transferências');
  }
  function lerCopia(texto) {
    let j; try { j = JSON.parse(texto); } catch (e) { return null; }
    const d = j && j.app === 'ca-em-casa' ? j.dados : null;
    return d && Array.isArray(d.pratos) && Array.isArray(d.pessoas) ? { dados: d, criada: j.criada } : null;
  }
  async function reporCopia(ficheiro) {
    if (!ficheiro) return;
    if (ficheiro.size > 5e6) { toast('Este ficheiro não é uma cópia da app'); return; }
    const c = lerCopia(await ficheiro.text());
    if (!c) { toast('Este ficheiro não é uma cópia da app'); return; }
    const quando = c.criada ? new Date(c.criada).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }) : 'uma data antiga';
    const ok = await confirmar('Repor esta cópia?', `A cópia é de ${quando}. Os pratos, o plano e as listas de agora são trocados pelos da cópia${Sync.ligado() ? ', também nos telemóveis da família' : ''}. Pode desfazer logo a seguir.`, 'Sim, repor', 'Não');
    if (!ok) return;
    Store.repor(c.dados);
    toast('Cópia reposta');
  }
  function precisaCopia() {
    const d = Store.get().definicoes, agora = Date.now();
    if (!d.copiaDesde) { Store.definir('copiaDesde', agora); return false; }
    if (d.lembrarCopia && agora < d.lembrarCopia) return false;
    return agora - (d.ultimaCopia || d.copiaDesde) > 30 * DIA_MS;
  }
  function htmlCopia() {
    const u = Store.get().definicoes.ultimaCopia;
    return `<p style="margin:0">Guarda tudo (pratos, receitas, plano, listas, preferidos) num ficheiro. Se mudarem de telemóvel ou algo correr mal, podem repor a cópia.</p>
      <p class="mute" style="margin:0">${u ? `Última cópia: ${esc(new Date(u).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }))}.` : 'Ainda não guardaram nenhuma cópia neste telemóvel.'} A app lembra uma vez por mês.</p>
      <div class="acoes"><button class="btn pri" id="copia-guardar">Guardar uma cópia</button>${'share' in navigator ? '<button class="btn" id="copia-enviar">Enviar cópia (WhatsApp, email…)</button>' : ''}
      <label class="btn" for="copia-ficheiro">Repor uma cópia</label><input type="file" id="copia-ficheiro" accept=".json,application/json" hidden></div>`;
  }

  /* ---------- Perfis e casas: "Quem está a usar?" ---------- */
  const avatarNome = (nome, i, cls = '') => `<span class="av ${cls}" style="--c:${CORES_PESSOA[i % CORES_PESSOA.length]}" aria-hidden="true">${esc(iniciais(nome))}</span>`;
  const nomeCasaAtual = () => Casas.casa().nome;
  const listaNomes = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : (a[0] || '');
  function renderEscolherCasa() {
    const casas = Casas.lista(), nomeDe = id => casas.find(c => c.id === id)?.nome || '';
    if (escolherCasa === 'perfis' || escolherCasa === true) {
      const perfis = Casas.perfis();
      ecra.innerHTML = `<div class="pag escolher-casa">
        <h1 class="t">Quem está a usar?</h1>
        <div class="casas-g">${perfis.map((p, i) => `<button class="casa-b perfil-b ${Casas.perfil()?.id === p.id ? 'atual' : ''}" data-perfil="${esc(p.id)}">
            ${avatarNome(p.nome, i, 'grande')}<b>${esc(p.nome)}</b><small>${esc(listaNomes(p.casas.map(nomeDe))) || 'Sem casa'}</small></button>`).join('')}
          <button class="casa-b nova" id="perfil-novo"><span class="av mais grande">+</span><b>Novo perfil</b><small>Para mais alguém</small></button>
        </div>
      </div>`;
      return;
    }
    const p = Casas.perfis().find(x => x.id === escolherCasa.perfil);
    ecra.innerHTML = `<div class="pag escolher-casa">
      <h1 class="t">Olá, ${esc(p?.nome || '')}!</h1>
      <p class="mute">Que casa vão planear?</p>
      <div class="casas-g">${(p?.casas || []).map(id => casas.find(c => c.id === id)).filter(Boolean).map(c => `<button class="casa-b ${c.id === Casas.atual() ? 'atual' : ''}" data-casa="${esc(c.id)}">
          <span class="casa-avs">${c.pessoas.slice(0, 4).map((x, i) => avatarNome(x.nome, i)).join('') || ic('casa', '🏠')}</span>
          <b>${esc(c.nome)}</b><small>${esc(listaNomes(c.pessoas.map(x => x.nome).slice(0, 4))) || 'Ainda sem pessoas'}${c.partilhada ? ' · partilhada' : ''}</small>
        </button>`).join('')}
        <button class="casa-b nova" id="casa-nova"><span class="casa-avs"><span class="av mais">+</span></span><b>Nova casa</b><small>Para planear outra casa</small></button>
      </div>
      <button class="btn" id="voltar-perfis">← Outra pessoa</button>
    </div>`;
  }
  function fimEscolha() { escolherCasa = false; render(); window.scrollTo(0, 0); if (!Store.get().definicoes.vistoGuia) abrirGuia(0); }
  function escolherPerfil(id) {
    const p = Casas.perfis().find(x => x.id === id);
    if (!p) return;
    if (!p.casas.length) { editarPerfil(id); return; }
    if (p.casas.length === 1) { if (!Casas.entrar(p.id, p.casas[0])) fimEscolha(); return; }
    escolherCasa = { perfil: p.id }; render(); window.scrollTo(0, 0);
  }
  function escolherCasaId(id) {
    const perfil = escolherCasa && escolherCasa.perfil ? escolherCasa.perfil : undefined;
    if (!Casas.entrar(perfil, id)) fimEscolha();
  }
  function editarPerfil(id) {
    const p = id ? Casas.perfis().find(x => x.id === id) : { nome: '', casas: [] };
    const casas = Casas.lista();
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-perfil"><div class="corpo">
      <h2 class="t">${id ? 'Editar perfil' : 'Novo perfil'}</h2>
      <label class="campo">Nome<input id="perfil-nome" required maxlength="30" value="${esc(p.nome)}" placeholder="Ex.: Edgar"></label>
      <div class="campo" style="font-weight:800">Casas que planeia</div>
      <div class="linhas" style="margin:0">${casas.map(c => `<label class="linha"><span>${esc(c.nome)}</span><input type="checkbox" data-perfil-casa="${esc(c.id)}" ${p.casas.includes(c.id) ? 'checked' : ''}></label>`).join('')}</div>
      <label class="campo">Ou uma casa nova <span class="mute" style="font-weight:600">(opcional)</span><input id="perfil-casa-nova" maxlength="40" placeholder="Ex.: Casa do Pedro"></label>
      <div class="acoes">${id ? '<button type="button" class="btn perigo" data-acao="apagar">Apagar perfil</button>' : ''}<button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Guardar</button></div>
    </div></form>`;
    folha.onclick = e => {
      const a = e.target.closest('[data-acao]')?.dataset.acao;
      if (a === 'fechar') folha.close();
      else if (a === 'apagar') confirmar(`Apagar o perfil ${p.nome}?`, 'As casas e os seus dados ficam iguais. Só deixa de aparecer este perfil.', 'Sim, apagar', 'Não').then(ok => { if (ok) { Casas.removerPerfil(id); render(); toast('Perfil apagado', false); } });
    };
    folha.onsubmit = e => {
      e.preventDefault();
      const nome = $('#perfil-nome').value.trim();
      if (!nome) return;
      const sel = [...folha.querySelectorAll('[data-perfil-casa]:checked')].map(x => x.dataset.perfilCasa);
      const nova = $('#perfil-casa-nova').value.trim();
      if (!sel.length && !nova) { toast('Escolham pelo menos uma casa', false); return; }
      if (nova) { const c = Casas.criar({ nome: nova, pessoas: [nome], definicoes: { ...Store.get().definicoes, vistoGuia: true, avisos: false } }); if (c) sel.push(c); }
      Casas.guardarPerfil({ id, nome, casas: sel });
      folha.close(); toast(id ? 'Perfil guardado' : `Perfil de ${nome} criado`, false);
    };
    abrirFolha();
  }
  function novaCasa() {
    const d = Store.get().definicoes, perfilId = escolherCasa && escolherCasa.perfil;
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-casa"><div class="corpo">
      <h2 class="t">Nova casa</h2>
      <p class="mute" style="margin:0">Uma casa nova tem o seu plano, pratos e lista de compras. As outras casas ficam iguais.</p>
      <label class="campo">Nome da casa<input id="casa-nome" required maxlength="40" placeholder="Ex.: Casa do Pedro"></label>
      <label class="campo">Quem come lá normalmente<input id="casa-pessoas" placeholder="Ex.: Pedro, Xana"><span class="mute" style="font-weight:600">Nomes separados por vírgulas. Podem juntar mais depois.</span></label>
      <div class="acoes"><button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Criar e abrir</button></div>
    </div></form>`;
    folha.onclick = e => { if (e.target.closest('[data-acao=fechar]')) folha.close(); };
    folha.onsubmit = e => {
      e.preventDefault();
      const nome = $('#casa-nome').value.trim();
      if (!nome) return;
      const pessoas = $('#casa-pessoas').value.split(/,|\se\s/).map(x => x.trim()).filter(Boolean).slice(0, 12);
      const id = Casas.criar({ nome, pessoas, definicoes: { ...d, vistoGuia: true, avisos: false } });
      if (!id) { toast('Não foi possível criar a casa', false); return; }
      if (perfilId) { const p = Casas.perfis().find(x => x.id === perfilId); if (p && !p.casas.includes(id)) Casas.guardarPerfil({ ...p, casas: [...p.casas, id] }); }
      folha.close();
      Casas.entrar(perfilId || undefined, id);
    };
    abrirFolha();
  }
  function htmlCasas() {
    const casas = Casas.lista(), atual = Casas.atual(), perfis = Casas.perfis(), nomeDe = id => casas.find(c => c.id === id)?.nome || '';
    return `<h2 class="sub t" id="perfis">Perfis e casas</h2>
      <div class="bloco">
        <p style="margin:0">Este telemóvel entra sempre com o último perfil escolhido. Para mudar, toquem em «Mudar», em cima. Cada perfil abre as suas casas.${Casas.perfil() ? ` Agora: <b>${esc(Casas.perfil().nome)}</b> na <b>${esc(nomeCasaAtual())}</b>.` : ''}</p>
        <button class="btn pri full" data-mudar-perfil="1">Mudar de pessoa ou de casa</button>
        <div class="linhas" style="margin:0">${perfis.map((p, i) => `<div class="linha"><span style="display:flex;gap:10px;align-items:center">${avatarNome(p.nome, i)}<span><span class="nome">${esc(p.nome)}</span><br><span class="mute">${esc(listaNomes(p.casas.map(nomeDe))) || 'Sem casa'}</span></span></span><button class="btn" style="min-height:44px" data-editar-perfil="${esc(p.id)}">Editar</button></div>`).join('')}</div>
        <button class="btn full" id="perfil-novo">+ Novo perfil</button>
        <h3 class="t" style="margin:8px 0 0">Esta casa</h3>
        <form id="f-nome-casa" class="add" style="margin:0"><input id="nome-casa" maxlength="40" value="${esc(nomeCasaAtual())}" aria-label="Nome desta casa"><button class="btn">Mudar o nome</button></form>
        ${casas.length > 1 ? `<h3 class="t" style="margin:8px 0 0">Outras casas neste telemóvel</h3><div class="linhas" style="margin:0">${casas.filter(c => c.id !== atual).map(c => `<div class="linha"><span><span class="nome">${esc(c.nome)}</span><br><span class="mute">${esc(listaNomes(c.pessoas.map(p => p.nome).slice(0, 4)))}</span></span><div class="ops"><button class="btn pri" style="min-height:44px" data-casa="${esc(c.id)}">Abrir</button><button class="btn perigo" style="min-height:44px" data-rm-casa="${esc(c.id)}">Tirar</button></div></div>`).join('')}</div>` : ''}
        <button class="btn full" id="casa-nova">+ Nova casa</button>
      </div>`;
  }

  /* ---------- A família: partilhar os dados entre telemóveis ---------- */
  function textoEstado() {
    const e = Sync.estado(), u = Sync.ultimaVez();
    if (e === 'ok') return { cls: 'ok', txt: u ? `Tudo partilhado · ${u.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}` : 'Tudo partilhado' };
    if (e === 'a-ligar') return { cls: '', txt: 'A partilhar…' };
    if (e === 'sem-rede') return { cls: 'aviso', txt: 'Sem rede. Fica guardado aqui e segue quando a rede voltar.' };
    if (e === 'erro') return { cls: 'aviso', txt: 'Não foi possível partilhar agora. Tenta outra vez daqui a pouco.' };
    return { cls: '', txt: '' };
  }
  function htmlFamilia() {
    if (!Sync.ligado()) return `<h2 class="sub t" id="familia">A família</h2>
      <div class="bloco">
        <p style="margin:0">Partilhar o plano e a lista entre os telemóveis da família. O que um muda, os outros veem.</p>
        <button class="btn pri full" id="fam-criar">Partilhar com a família</button>
        <form id="f-fam-codigo" style="display:grid;gap:8px"><label class="campo">Já têm uma casa? Código do convite<input id="fam-codigo" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Ex.: k7m2p9…"></label><button class="btn full">Entrar</button></form>
      </div>`;
    const st = textoEstado(), quem = Sync.quem();
    const p = Store.get().pessoas.find(x => x.id === quem);
    return `<h2 class="sub t" id="familia">A família</h2>
      <div class="bloco">
        <p class="fam-estado ${st.cls}" role="status"><span class="ponto"></span>${esc(st.txt)}</p>
        ${p ? `<p class="mute" style="margin:0">Este telemóvel é do(a) ${esc(p.nome)}.</p>` : ''}
        <a class="btn full" style="background:#15803d;color:#fff" target="_blank" rel="noopener" id="fam-convite" href="https://wa.me/?text=${encodeURIComponent('Abre este link para teres o plano das refeições no teu telemóvel (Cá em casa):\n' + Sync.link())}">Convidar por WhatsApp</a>
        <button class="btn full" id="fam-copiar">Copiar link do convite</button>
        <details class="mais-op"><summary class="t">Mais opções</summary>
          <p class="mute">Código da casa: <code class="codigo">${esc(Sync.codigo())}</code></p>
          <button class="btn full" id="fam-agora">Partilhar agora</button>
          <button class="btn perigo full" id="fam-sair">Deixar de partilhar neste telemóvel</button>
        </details>
      </div>`;
  }
  async function criarCasa() {
    try { await Sync.criar(); toast('A casa está pronta. Agora convida a família.', false); }
    catch (e) { toast('Sem ligação. Tenta outra vez com rede.', false); }
    render();
  }
  // Ecrã de quem abre o link do convite: escolhe quem é e entra.
  async function abrirConvite(codigo, remotas) {
    if (!remotas) {
      folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo"><h2 class="t">Juntar-se à família</h2><p class="mute" style="margin:0">A abrir o convite…</p></div></div>`;
      folha.onclick = null; if (!folha.open) abrirFolha();
      let dados = null;
      try { dados = await Sync.espreitar(codigo); } catch (e) { folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo"><h2 class="t">Sem ligação</h2><p style="margin:0">Para abrir o convite é preciso internet. Tentem outra vez com rede.</p><div class="acoes"><button type="button" class="btn pri" data-acao="fechar">Fechar</button></div></div></div>`; folha.onclick = ev => { if (ev.target.closest('[data-acao=fechar]')) folha.close(); }; return; }
      if (!dados) { Sync.limparLink(); folha.close(); toast('Este convite já não é válido. Peçam um novo.', false); setTimeout(desistirCasaVazia, 1500); return; }
      return abrirConvite(codigo, Array.isArray(dados.pessoas) && dados.pessoas.length ? dados.pessoas : Store.get().pessoas);
    }
    const ps = remotas;
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo">
      <h2 class="t">Juntar-se à família</h2>
      <p style="margin:0">Este telemóvel vai passar a ver o mesmo plano e a mesma lista que o resto da família.</p>
      <p class="t" style="margin:6px 0 0">Quem vai usar este telemóvel?</p>
      <div class="quem-sou">${ps.map((p, i) => `<button type="button" class="pessoa-b" data-sou="${esc(p.id)}">${avatarNome(p.nome, i)}<span>${esc(p.nome)}</span></button>`).join('')}</div>
      <div class="acoes"><button type="button" class="btn" data-acao="fechar">Agora não</button></div>
    </div></div>`;
    folha.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.acao === 'fechar') { Sync.limparLink(); folha.close(); desistirCasaVazia(); return; }
      if (b.dataset.sou) {
        b.disabled = true;
        let ok = false;
        try { ok = await Sync.entrar(codigo, b.dataset.sou); } catch (er) { toast('Sem ligação. Abre o link outra vez com rede.', false); b.disabled = false; return; }
        Sync.limparLink(); folha.close();
        toast(ok ? 'Pronto! Já estão a partilhar.' : 'Este convite já não é válido. Pede um novo.', false);
        if (ok) { passoAtual = null; mudarTab('inicio'); if (!Store.get().definicoes.vistoGuia) abrirGuia(0); }
      }
    };
    if (!folha.open) abrirFolha();
  }

  // Casa criada só para um convite que não chegou a ser aceite: volta à anterior e tira-a.
  function desistirCasaVazia() {
    if (Sync.ligado() || !Casas.varias() || Store.get().pessoas.length) return;
    const vazia = Casas.atual(), outra = Casas.perfil()?.casas.find(c => c !== vazia) || Casas.lista().find(c => c.id !== vazia)?.id;
    if (outra) { Casas.mudar(outra); Casas.remover(vazia); }
  }
  // Convite para uma casa: se este telemóvel já tem outra casa com dados, o convite abre como casa nova.
  async function tratarConvite(convite) {
    const st = Store.get(), temDados = !!(st.plano || st.historico.length || st.pratos.some(p => p.proprio));
    const jaCa = Casas.lista().find(c => Sync.codigoDe(c.id) === convite);
    if (Sync.codigo() === convite) { Sync.limparLink(); toast('Já estão nesta casa', false); }
    else if (jaCa) Casas.mudar(jaCa.id);
    else if (Sync.ligado() || temDados) {
      // Se já há neste telemóvel uma casa com o mesmo nome, ainda por partilhar e sem plano, usa essa.
      let nomeRemoto = null;
      try { nomeRemoto = (await Sync.espreitar(convite))?.nomeCasa; } catch (e) { /* sem rede: segue */ }
      const igual = nomeRemoto && Casas.lista().find(c => c.id !== Casas.atual() && !c.partilhada && c.nome.toLowerCase() === nomeRemoto.toLowerCase());
      if (igual) { Casas.mudar(igual.id, '#casa=' + convite); return; }
      const id = Casas.criar({ nome: '', pessoas: [], definicoes: { ...st.definicoes, avisos: false } });
      if (id) Casas.mudar(id, '#casa=' + convite); else abrirConvite(convite);
    } else abrirConvite(convite);
  }

  /* ---------- Avisos, ajuda e guia da primeira vez ---------- */
  function htmlAvisos() {
    const e = Avisos.estado();
    const ios = /iphone|ipad/i.test(navigator.userAgent), instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (e === 'nao-suportado') return `<p class="mute">${ios && !instalada ? 'No iPhone, os avisos só funcionam com a app no ecrã principal: no Safari toque em Partilhar e depois em "Adicionar ao ecrã principal". Depois abra a app por esse ícone e volte aqui.' : 'Este navegador não deixa mostrar avisos.'}</p>`;
    if (e === 'bloqueado') return `<p class="mute">Os avisos estão bloqueados nas definições do telemóvel para esta app. Para os ligar, abra as definições do navegador, procure "Notificações" e autorize a Cá em casa.</p>`;
    return `<p style="margin:0">Avisa à véspera para tirar do congelador ou pôr o bacalhau de molho, e lembra o que é o almoço (10h30) e o jantar (17h30).</p>
      ${e === 'ligado' ? `<p class="fam-estado ok" style="margin:0"><span class="ponto"></span>Avisos ligados</p><div class="acoes"><button class="btn" id="av-testar">Experimentar um aviso</button><button class="btn" id="av-desligar">Desligar</button></div>`
        : `<button class="btn pri full" id="av-ligar">Ligar os avisos</button>`}
      <p class="mute" style="margin:0;font-size:calc(14px * var(--esc))">${ios ? 'No iPhone aparecem quando abrem a app.' : 'Com a app instalada no telemóvel, aparecem mesmo com a app fechada (o telemóvel decide a hora exata). Com a app aberta, aparecem à hora certa.'}</p>`;
  }
  const AJUDA = [
    ['Como faço o plano da semana?', 'No Início, toque em "Planear". Escolha os dias e quem come em cada refeição. Diga se há alguma coisa a aproveitar (por exemplo, uma abóbora que vos deram). A app sugere os pratos. Depois escolha o supermercado e a lista fica pronta.'],
    ['Como troco um prato?', 'Toque em "Trocar" ao lado do prato. Aparecem 3 ideias; toque na que quiser. Também pode escolher qualquer prato da lista em baixo.'],
    ['Como digo quem vem comer?', 'Ao planear, toque na pessoa e depois nas refeições em que ela vem. Num plano já feito, toque na imagem da refeição e escolha quem come.'],
    ['Como mudo de pessoa ou de casa?', 'Em cima, em qualquer ecrã, toque em «Mudar», ao lado do seu nome. Aparece «Quem está a usar?»: toque em quem é. A app lembra-se e da próxima vez entra logo com essa pessoa. Quem planeia mais de uma casa escolhe a seguir qual. Em Mais, na parte "Perfis e casas", pode criar perfis e casas novas.'],
    ['Onde vejo a receita?', 'No Início, no cartão da refeição de hoje, toque em "Receita". Também está em cada prato, em Pratos. Podem mudar a receita em "Editar prato", um passo por linha.'],
    ['Como guardo uma cópia dos dados?', 'Em Mais, na parte "Cópia de segurança", toque em "Guardar uma cópia". Fica um ficheiro nas transferências. Para voltar atrás, toque em "Repor uma cópia" e escolha esse ficheiro.'],
    ['Como uso a lista no supermercado?', 'Em Compras, toque em "Estou na loja". A letra fica grande e o ecrã não se apaga. Vá tocando no que põe no carrinho: passa para o fundo da lista.'],
    ['Enganei-me. Como desfaço?', 'Depois de cada mudança aparece em baixo o botão "Desfazer". Toque nele e fica como estava. O botão "Voltar" do telemóvel também volta ao ecrã anterior.'],
    ['Já cozinhei. Onde marco?', 'No Início, em baixo do prato, toque em "Já está feito". A app aprende os pratos de que gostam.'],
    ['Como partilho com a família?', 'Em Mais, na parte "A família", toque em "Convidar por WhatsApp". Quem abrir o link passa a ver o mesmo plano e a mesma lista.'],
  ];
  const htmlAjuda = () => `<div class="ajuda-l">${AJUDA.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div>
    <button class="btn full" data-guia="1">Ver o guia do início outra vez</button>`;
  function abrirAjuda() {
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 class="t">Ajuda</h2><button class="btn" data-acao="fechar">Fechar</button></div>
      ${htmlAjuda()}
      <p class="mute" style="margin:0">Têm uma dúvida que não está aqui? Escrevam em Mais, "A vossa opinião", e o Pedro responde.</p>
    </div></div>`;
    folha.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.acao === 'fechar') folha.close(); else if (b.dataset.guia) abrirGuia(0); };
    abrirFolha();
  }
  const GUIA = [
    ['carrinho', 'Bem-vindos à Cá em casa', 'Aqui planeiam as refeições dos próximos dias e a app faz a lista de compras sozinha.'],
    ['calendario', 'Planear', 'Escolham os dias e quem come. A app sugere os pratos de que gostam; se não gostarem de um, toquem em "Trocar".'],
    ['brilho', 'Hoje', 'No Início está o almoço e o jantar de hoje, em letra grande. Depois de comer, toquem em "Já está feito".'],
    ['carrinho', 'No supermercado', 'Em Compras, toquem em "Estou na loja". A letra fica grande e o ecrã não se apaga. Vão tocando no que põem no carrinho.'],
    ['ajuda', 'Enganaram-se?', 'Toquem em "Desfazer", que aparece em baixo depois de cada mudança. E o botão "Ajuda" está sempre no Início.'],
  ];
  function abrirGuia(n) {
    const [icone, tit, txt] = GUIA[n], ultimo = n === GUIA.length - 1;
    folha.innerHTML = `<div class="folha guia" style="padding-top:22px"><div class="corpo">
      <div class="guia-ic">${ic(icone, '')}</div>
      <span class="over">${n + 1} de ${GUIA.length}</span>
      <h2 class="t">${esc(tit)}</h2><p style="margin:0;font-size:calc(19px * var(--esc))">${esc(txt)}</p>
      <div class="guia-pontos" aria-hidden="true">${GUIA.map((_, i) => `<span class="${i === n ? 'on' : ''}"></span>`).join('')}</div>
      <div class="acoes">${ultimo ? '' : '<button class="btn" data-g="fim">Saltar</button>'}<button class="btn pri" data-g="${ultimo ? 'fim' : n + 1}">${ultimo ? 'Começar' : 'Seguinte'}</button></div>
    </div></div>`;
    folha.onclick = e => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      if (b.dataset.g === 'fim') { Store.definir('vistoGuia', true); folha.close(); }
      else abrirGuia(+b.dataset.g);
    };
    abrirFolha();
  }

  /* ---------- Mais: pessoas, definições, opinião ---------- */
  function renderMais() {
    const { pessoas, definicoes: d, opinioes } = Store.get();
    const base = pessoas.filter(p => p.porDefeito);
    const tam = [['normal', 'Normal', 18], ['grande', 'Grande', 22], ['muito', 'Muito grande', 27]];
    const tog = (k, t) => `<label class="linha">${t}<input type="checkbox" data-def="${k}" ${d[k] ? 'checked' : ''}></label>`;
    ecra.innerHTML = `<div class="pag" style="gap:16px">
      <div class="cab"><h1 class="t">Mais</h1></div>
      ${htmlCasas()}
      ${htmlFamilia()}

      <h2 class="sub t" id="pessoas">Quem come</h2>
      <p class="mute" style="margin:0 16px">Normalmente à mesa: <b style="color:var(--ink)">${base.map(p => esc(p.nome)).join(', ') || 'ninguém'}</b>. No plano pode juntar mais pessoas a cada refeição.</p>
      <div class="linhas">${pessoas.map(p => `<div class="linha">
          <span class="nome">${esc(p.nome)}</span>
          <div class="ops">
            <label class="check" style="min-height:44px"><input type="checkbox" data-defeito="${esc(p.id)}" ${p.porDefeito ? 'checked' : ''}> Come cá sempre</label>
            <select data-porcao="${esc(p.id)}" aria-label="Porção de ${esc(p.nome)}">${PORCOES.map(([v, t]) => `<option value="${v}" ${+p.porcao === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
            ${['pai', 'mae'].includes(p.id) ? '' : `<button class="btn perigo" style="min-height:44px" data-rm-pessoa="${esc(p.id)}">Remover</button>`}
          </div></div>`).join('')}</div>
      <form class="add" id="f-pessoa"><input id="nova-pessoa" placeholder="Nome de outra pessoa" aria-label="Nome de outra pessoa"><button class="btn pri">Juntar</button></form>

      ${avancado() ? `      <h2 class="sub t" id="habitos">Hábitos da casa</h2>
      <div class="linhas">
        <label class="linha"><span>Travessas dão para outra refeição<br><span class="mute" style="font-weight:600">Assados, lasanha, empadão… o que sobra fica planeado para a refeição seguinte</span></span><input type="checkbox" data-habito="sobras" ${Store.get().habitos?.sobras !== false ? 'checked' : ''}></label>
        <label class="linha"><span>Comer leve e saudável<br><span class="mute" style="font-weight:600">Sugere mais grelhados, cozidos e forno; menos fritos e enchidos</span></span><input type="checkbox" data-habito="saudavel" ${Store.get().habitos?.saudavel !== false ? 'checked' : ''}></label>
      </div>

      <h2 class="sub t" id="rotinas">Rotinas</h2>
      <p class="mute" style="margin:0 16px">Regras de todas as semanas, por exemplo "sexta ao jantar é peixe" ou "domingo ao almoço vêm os avós".</p>
      ${Store.get().rotinas.length ? `<div class="linhas">${Store.get().rotinas.map(ro => `<div class="linha"><span>${esc(textoRotina(ro))}</span><button class="btn perigo" style="min-height:44px" data-rm-rotina="${esc(ro.id)}">Apagar</button></div>`).join('')}</div>` : ''}
      <div style="margin:0 16px"><button class="btn pri full" id="nova-rotina">+ Nova rotina</button></div>` : ''}

      <h2 class="sub t" id="takeaway">Take away</h2>
      <p class="mute" style="margin:0 16px">Os restaurantes de costume, com o telefone e o pedido habitual. Numa refeição marcada como take away aparecem os botões para ligar ou abrir a app de entregas.</p>
      ${Store.get().restaurantes.length ? `<div class="linhas">${Store.get().restaurantes.map(x => `<div class="linha"><span><span class="nome">${esc(x.nome)}</span><br><span class="mute">${esc([x.pedido, x.custo ? eur(+x.custo) : ''].filter(Boolean).join(' · '))}</span></span><button class="btn" style="min-height:44px" data-ed-rest="${esc(x.id)}">Editar</button></div>`).join('')}</div>` : ''}
      <div style="margin:0 16px"><button class="btn full" id="novo-rest">+ Novo restaurante</button></div>

      <h2 class="sub t" id="avisos">Avisos no telemóvel</h2>
      <div class="bloco">${htmlAvisos()}</div>

      <h2 class="sub t" id="copia">Cópia de segurança</h2>
      <div class="bloco copia">${htmlCopia()}</div>

      <h2 class="sub t" id="ajuda-sec">Ajuda</h2>
      <div class="bloco">${htmlAjuda()}</div>

      <h2 class="sub t" id="definicoes">Ver e ouvir</h2>
      <div class="tamanhos" role="group" aria-label="Tamanho da letra">${tam.map(([k, t, px]) => `<button data-letra="${k}" aria-pressed="${d.letra === k}"><span style="font-size:${px}px">Aa</span><small>${t}</small></button>`).join('')}</div>
      <div class="linhas">${tog('botoes', 'Botões maiores')}${tog('contraste', 'Alto contraste')}${tog('escuro', 'Modo escuro')}</div>

      <h2 class="sub t" id="avancado">Para quem organiza</h2>
      <div class="linhas"><label class="linha"><span>Modo avançado<br><span class="mute" style="font-weight:500">Mostra rotinas, hábitos da casa, orçamento, marmitas e cozinhar a dobrar. Só neste telemóvel.</span></span><input type="checkbox" data-def="avancado" ${d.avancado ? 'checked' : ''}></label></div>

      <h2 class="sub t" id="opiniao">A vossa opinião</h2>
      <div class="bloco">
        <p>O que gostavam que fosse diferente? O Pedro lê tudo e vai melhorando a app.</p>
        <form id="f-opiniao" style="display:grid;gap:10px">
          <label class="campo">Quem escreve<select id="op-quem">${pessoas.map(p => `<option ${Sync.quem() === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
          <label class="campo">Mensagem<textarea id="op-texto" placeholder="Ex.: queria ver as receitas com fotografias"></textarea></label>
          <button class="btn pri">Guardar opinião</button>
        </form>
      </div>
      ${opinioes.length ? `<ul class="opinioes">${opinioes.map(o => `<li><span>${esc(o.texto)}</span><small>${esc(o.quem)} · ${new Date(o.quando).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })}</small></li>`).join('')}</ul>
        <div style="margin:0 16px"><a class="btn full" style="background:#15803d;color:#fff" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Opiniões sobre a app Cá em casa:\n' + opinioes.map(o => `- ${o.texto} (${o.quem})`).join('\n'))}">Enviar ao Pedro por WhatsApp</a></div>` : ''}
    </div>`;
    $('#f-pessoa').onsubmit = e => { e.preventDefault(); const n = $('#nova-pessoa').value.trim(); if (n) { Store.guardarPessoa({ nome: n }); toast(`${n} juntou-se`); } };
    const fc = $('#f-fam-codigo');
    if (fc) fc.onsubmit = async e => {
      e.preventDefault();
      const c = $('#fam-codigo').value.trim().replace(/.*casa=/, '');
      if (c) tratarConvite(c.toLowerCase().replace(/[^a-z0-9]/g, ''));
    };
    $('#f-nome-casa').onsubmit = e => { e.preventDefault(); const n = $('#nome-casa').value.trim(); if (n) { Store.definirNomeCasa(n); toast('Nome guardado'); } };
    $('#copia-ficheiro').onchange = e => { reporCopia(e.target.files[0]); e.target.value = ''; };
    $('#f-opiniao').onsubmit = e => { e.preventDefault(); const t = $('#op-texto').value.trim(); if (t) { Store.darOpiniao(t, $('#op-quem').value); toast('Obrigado! Opinião guardada'); } };
  }

  /* ---------- Eventos ---------- */
  document.getElementById('perfil-barra')?.addEventListener('click', e => { if (e.target.closest('#mudar-casa')) { if (folha.open) folha.close(); escolherCasa = 'perfis'; render(); window.scrollTo(0, 0); } });
  ecra.addEventListener('click', e => {
    const t = e.target.closest('button,[data-ver]');
    if (!t) return;
    if (t.dataset.ver) verPrato(t.dataset.ver);
    else if (t.dataset.receita) verPrato(t.dataset.receita, true);
    else if (t.dataset.casa) escolherCasaId(t.dataset.casa);
    else if (t.id === 'casa-nova') novaCasa();
    else if (t.id === 'mudar-casa' || t.id === 'voltar-perfis' || t.dataset.mudarPerfil) { escolherCasa = 'perfis'; render(); window.scrollTo(0, 0); }
    else if (t.dataset.perfil) escolherPerfil(t.dataset.perfil);
    else if (t.id === 'perfil-novo') editarPerfil(null);
    else if (t.dataset.editarPerfil) editarPerfil(t.dataset.editarPerfil);
    else if (t.dataset.rmCasa) { const c = Casas.lista().find(x => x.id === t.dataset.rmCasa); confirmar(`Tirar «${c?.nome}» deste telemóvel?`, c?.partilhada ? 'A casa continua no telemóvel da família. Para a voltar a ter aqui, abram outra vez o convite.' : 'Os dados desta casa são apagados deste telemóvel. Guardem antes uma cópia de segurança se a quiserem manter.', 'Sim, tirar', 'Não').then(ok => { if (ok && Casas.remover(t.dataset.rmCasa)) { render(); toast('Casa tirada deste telemóvel', false); } }); }
    else if (t.id === 'copia-guardar') guardarCopia(false);
    else if (t.id === 'copia-enviar') guardarCopia(true);
    else if (t.id === 'copia-depois') { Store.definir('lembrarCopia', Date.now() + 7 * DIA_MS); }
    else if (t.dataset.vista) { filtro = t.dataset.vista; renderPratos(); }
    else if (t.dataset.tipoC) { tipoComida = t.dataset.tipoC; renderPratos(); }
    else if (t.dataset.so) { soFiltros.has(t.dataset.so) ? soFiltros.delete(t.dataset.so) : soFiltros.add(t.dataset.so); renderPratos(); }
    else if (t.id === 'limpar-f') { filtro = 'nossos'; tipoComida = 'todos'; soFiltros.clear(); renderPratos(); }
    else if (t.id === 'sugere') sugereMe(new Set());
    else if (t.id === 'novo') editarPrato(null);
    else if (t.dataset.rmPessoa) { const id = t.dataset.rmPessoa, n = Store.get().pessoas.find(x => x.id === id)?.nome || ''; confirmar(`Remover ${n}?`, `${n} deixa de aparecer na lista de quem come.`, 'Sim, remover', 'Não').then(ok => ok && Store.apagarPessoa(id)); }
    else if (t.dataset.rmRotina) { const id = t.dataset.rmRotina; confirmar('Apagar esta rotina?', textoRotina(Store.get().rotinas.find(r => r.id === id) || {}), 'Sim, apagar', 'Não').then(ok => ok && Store.apagarRotina(id)); }
    else if (t.id === 'nova-rotina') novaRotina();
    else if (t.id === 'fam-criar') criarCasa();
    else if (t.id === 'fam-agora') Sync.agora().then(() => toast(Sync.estado() === 'ok' ? 'Partilhado' : textoEstado().txt, false));
    else if (t.id === 'fam-sair') confirmar('Deixar de partilhar?', 'Este telemóvel deixa de receber o plano e a lista da família. Os dados que estão cá ficam.', 'Sim, deixar', 'Não').then(ok => { if (ok) { Sync.sair(); toast('Este telemóvel deixou de partilhar. Os dados ficam cá.', false); render(); } });
    else if (t.id === 'fam-copiar') { (navigator.clipboard ? navigator.clipboard.writeText(Sync.link()) : Promise.reject()).then(() => toast('Link copiado', false), () => toast(Sync.link(), false)); }
    else if (t.id === 'novo-rest') editarRestaurante(null);
    else if (t.dataset.edRest) editarRestaurante(t.dataset.edRest);
    else if (t.dataset.letra) Store.definir('letra', t.dataset.letra);
  });
  ecra.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.def) return Store.definir(t.dataset.def, t.checked);
    if (t.dataset.habito) return Store.definirHabito(t.dataset.habito, t.checked);
    const id = t.dataset.defeito || t.dataset.porcao;
    const p = id && Store.get().pessoas.find(x => x.id === id);
    if (!p) return;
    if (t.dataset.defeito) Store.guardarPessoa({ ...p, porDefeito: t.checked });
    else Store.guardarPessoa({ ...p, porcao: +t.value });
  });
  document.querySelector('.menu').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'mic') abrirVoz();
    else if (b.dataset.tab) mudarTab(b.dataset.tab);
  });
  folha.addEventListener('close', () => {
    if (folha.dataset.porVoltar) delete folha.dataset.porVoltar;
    else if (history.state && history.state.folha) { ignorarPop = true; history.back(); }
    folha.onchange = null; folha.onsubmit = null; if (tab === 'inicio' && passoAtual === 1) passo1(); else render(); });

  // Re-render do ecrã quando os dados mudam, sem fechar uma folha aberta.
  Store.onChange((s, tipo) => {
    if (tipo === 'remoto') {
      const pl = Store.get().plano;
      if (passoAtual != null && passoAtual >= 2 && !(pl && pl.passo !== 'feito')) passoAtual = pl ? null : 1;
      if (!folha.open) { render(); toast('Atualizado com as mudanças da família', false); }
      return;
    }
    if (tipo === 'desfazer') {
      const pl = Store.get().plano;
      if (passoAtual == null || passoAtual >= 3) passoAtual = pl && pl.passo !== 'feito' ? pl.passo : (pl ? null : 1);
      if (folha.open) folha.close();
      render();
      toast('Desfeito. Ficou como estava antes.', false);
      return;
    }
    if (!folha.open) render(); else aplicarDefinicoes();
    if (tipo === 'mudou') { mudouAgora = true; queueMicrotask(() => { if (mudouAgora) toast('Guardado'); }); }
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.target.closest('input, textarea, select')) { e.preventDefault(); desfazer(); }
  });
  // Estado da partilha: só redesenha o "Mais" (onde aparece).
  Sync.onEstado(() => { const el = document.querySelector('.fam-estado'); if (el && tab === 'mais') { const st = textoEstado(); el.className = 'fam-estado ' + st.cls; el.lastChild.textContent = st.txt; } });
  // Voz desligada por agora (pedido do Pedro, 2026-12-11). O código fica; para voltar, pôr VOZ = true.
  const VOZ = false;
  const mic = document.getElementById('mic');
  if (mic && !VOZ) { mic.hidden = true; document.querySelector('.menu').classList.add('sem-voz'); }
  mudarTab('inicio', true);
  const convite = Sync.codigoDoLink();
  if (new URLSearchParams(location.search).get('guia') === '0' && !Store.get().definicoes.vistoGuia) Store.get().definicoes.vistoGuia = true;
  // A primeira casa (dos pais) não tinha nome guardado nos dados: passa a ter, para ir na partilha.
  if (Casas.atual() === 'principal' && !Store.get().nomeCasa) Store.get().nomeCasa = Casas.casa().nome;
  addEventListener('hashchange', () => { const c = Sync.codigoDoLink(); if (c) { escolherCasa = false; tratarConvite(c); } });
  if (convite) tratarConvite(convite);
  else if (Casas.precisaEscolher() && new URLSearchParams(location.search).get('perfil') !== '0') { escolherCasa = 'perfis'; render(); }
  else if (!Store.get().definicoes.vistoGuia) abrirGuia(0);
}
