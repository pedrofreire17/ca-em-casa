// Novidades: «Continuar», 👍/👎, filas de pratos, semanas anteriores, alergias, itens soltos e versão de testes.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  /* ---------- Versão de testes: um interruptor geral + um por funcionalidade (por telemóvel) ---------- */
  // Para juntar uma funcionalidade nova em teste: acrescentar aqui e usar Store.teste('id') onde ela aparece.
  const TESTES = [
    { id: 'soltos', nome: 'Itens soltos com sugestões', desc: 'Ao juntar um item à lista, a app sugere nomes e arruma-o na secção certa da loja.' },
  ];
  function htmlTestes() {
    const d = Store.get().definicoes;
    return `<h2 class="sub t" id="testes">Versão de testes</h2>
      <div class="linhas"><label class="linha"><span>Experimentar novidades<br><span class="mute" style="font-weight:500">Funcionalidades ainda em teste. Podem mudar ou sair. Só neste telemóvel.</span></span><input type="checkbox" data-def="testes" ${d.testes ? 'checked' : ''}></label>
      ${d.testes ? TESTES.map(t => `<label class="linha"><span>${esc(t.nome)}<br><span class="mute" style="font-weight:500">${esc(t.desc)}</span></span><input type="checkbox" data-def="teste_${t.id}" ${d['teste_' + t.id] !== false ? 'checked' : ''}></label>`).join('') : ''}</div>`;
  }
  const datalistSoltos = () => Store.teste('soltos') ? `<datalist id="sug-extra">${Plano.sugestoesSoltos().map(n => `<option value="${esc(n)}">`).join('')}</datalist>` : '';

  /* ---------- 👍 / 👎 nos pratos ---------- */
  function botoesGosto(p, folhaAberta) {
    const g = Store.gosto(p), at = (k, v) => folhaAberta ? `data-acao="gosto-${k}"` : `data-gosto="${v}" data-pid="${esc(p.id)}"`;
    return `<button class="btn gosto ${g === 1 ? 'pri' : ''}" ${at('sim', 1)} aria-pressed="${g === 1}" aria-label="Gosto deste prato">👍</button><button class="btn gosto ${g === -1 ? 'pri' : ''}" ${at('nao', -1)} aria-pressed="${g === -1}" aria-label="Não gosto deste prato">👎</button>`;
  }
  function gostar(id, v) {
    const n = Store.opinar(id, v);
    toast(n === 1 ? 'Vai aparecer mais vezes' : n === -1 ? 'Vai aparecer menos vezes' : 'Opinião retirada', false);
  }

  /* ---------- «Continuar de onde ficou» no Início ---------- */
  function htmlContinuar() {
    const { plano, pratos, pessoas } = Store.get();
    if (!plano || plano.passo !== 'feito') return '';
    const cartao = (tit, txt, botao, attr) => `<section class="continuar" aria-label="Continuar"><span class="over">Continuar de onde ficou</span><b class="t">${esc(tit)}</b><span class="mute">${esc(txt)}</span><button class="btn pri" ${attr}>${esc(botao)}</button></section>`;
    const itens = Plano.lista(pratos, pessoas, plano), feitos = itens.filter(i => plano.marcados[i.chave]).length;
    if (feitos > 0 && feitos < itens.length) {
      const loja = Plano.LOJAS.find(l => l.id === plano.loja);
      return cartao('Lista de compras', `${feitos} de ${itens.length} no carrinho${loja ? ` · ${loja.nome}` : ''}`, 'Continuar as compras', 'data-tab-ir="compras"');
    }
    const hoje = Plano.iso(new Date());
    const prox = plano.refeicoes.filter(r => !r.feito && r.data >= hoje).sort((a, b) => a.data.localeCompare(b.data) || (a.tipo === 'almoco' ? -1 : 1))[0];
    if (prox && prox.data > hoje) {
      const p = pratoPorId(prox.pratoId), nome = prox.estado === 'cozinhar' || prox.estado === 'restos' ? (p?.nome || '—') : ESTADOS[prox.estado];
      return cartao(`${Plano.nomeDia(prox.data, true)} · ${NOME_REF[prox.tipo]}`, nome, 'Ver a refeição', `data-ref="${prox.id}"`);
    }
    return '';
  }

  /* ---------- Filas na lista de pratos: os mais cozinhados e há muito que não fazem ---------- */
  function estatisticasPratos() {
    const { plano, historico } = Store.get(), m = new Map();
    for (const pl of [plano, ...(historico || [])]) for (const r of (pl ? pl.refeicoes : [])) {
      if (!r.feito || r.estado !== 'cozinhar') continue;
      const e = m.get(r.pratoId) || { n: 0, ultima: '' }; e.n++; if (r.data > e.ultima) e.ultima = r.data; m.set(r.pratoId, e);
    }
    return m;
  }
  function blocoFilasPratos() {
    if (pesquisa || tipoComida !== 'todos' || soFiltros.size) return '';
    const est = estatisticasPratos(), porId = Object.fromEntries(Store.get().pratos.map(p => [p.id, p]));
    const limite = Plano.iso(new Date(Date.now() - 21 * 864e5));
    const vivos = [...est].filter(([id]) => porId[id] && Store.ativo(porId[id]));
    const mais = vivos.filter(([, e]) => e.n >= 2).sort((a, b) => b[1].n - a[1].n || b[1].ultima.localeCompare(a[1].ultima)).slice(0, 8);
    const velhos = vivos.filter(([, e]) => e.ultima <= limite).sort((a, b) => a[1].ultima.localeCompare(b[1].ultima)).slice(0, 8);
    const fila = (tit, l, sub) => l.length ? `<section class="fila"><div class="fila-cab"><h2 class="t">${tit}</h2></div><div class="fila-h">${l.map(([id, e]) => cartao(porId[id], sub(e))).join('')}</div></section>` : '';
    const hd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }); };
    return fila('Os mais cozinhados', mais, e => `${e.n} vezes`) + fila('Há muito que não fazem', velhos, e => `Última vez: ${hd(e.ultima)}`);
  }

  /* ---------- Semanas anteriores: ver e repetir ---------- */
  function abrirHistorico() {
    const h = Store.get().historico || [], pid = Object.fromEntries(Store.get().pratos.map(p => [p.id, p]));
    const dias = pl => { const d = [...new Set(pl.refeicoes.map(r => r.data))].sort(); return d.length > 1 ? `${Plano.nomeDia(d[0])} a ${Plano.nomeDia(d[d.length - 1])}` : Plano.nomeDia(d[0]); };
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo"><h2 class="t">Semanas anteriores</h2>
      <p class="mute" style="margin:0">Toque em «Repetir» para fazer um plano novo com os mesmos pratos.</p>
      ${h.map((pl, i) => `<section class="bloco"><span class="over">${esc(dias(pl))}</span><p style="margin:4px 0 10px">${esc([...new Set(pl.refeicoes.filter(r => r.estado === 'cozinhar').map(r => pid[r.pratoId]?.nome).filter(Boolean))].slice(0, 6).join(' · '))}</p><button class="btn pri" data-repetir="${i}">↻ Repetir esta semana</button></section>`).join('')}
      <div class="acoes"><button class="btn" data-acao="fechar">Fechar</button></div></div></div>`;
    folha.onclick = e => {
      if (e.target.closest('[data-acao="fechar"]')) return folha.close();
      const b = e.target.closest('[data-repetir]'); if (!b) return;
      const pl = h[+b.dataset.repetir]; if (!pl) return;
      repetirEste = pl; rascunho = novoRascunho(); passoAtual = 1; folha.close(); render(); window.scrollTo(0, 0); guardarNav();
      toast('Escolha os dias e toque em «Repetir os pratos»', false);
    };
    abrirFolha();
  }

  /* ---------- Alergias de cada pessoa ---------- */
  function editarAlergias(id) {
    const x = Store.get().pessoas.find(p => p.id === id); if (!x) return;
    let sel = [...(x.alergias || [])];
    const desenhar = () => {
      const outras = sel.filter(a => !Plano.NOMES_ALERGIAS.includes(a));
      folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo"><h2 class="t">Alergias de ${esc(x.nome)}</h2>
        <p class="mute" style="margin:0">A app evita estes ingredientes nas sugestões e avisa se um prato os tiver.</p>
        <div class="chips" role="group" aria-label="Alergias">${Plano.NOMES_ALERGIAS.map(a => `<button type="button" class="chip" data-al="${esc(a)}" aria-pressed="${sel.includes(a)}">${esc(a)}</button>`).join('')}${outras.map(a => `<button type="button" class="chip" data-al="${esc(a)}" aria-pressed="true">${esc(a)} ✕</button>`).join('')}</div>
        <form id="f-al" class="add"><input id="al-outra" placeholder="Outra (ex.: kiwi)" aria-label="Outra alergia"><button class="btn">Juntar</button></form>
        <div class="acoes"><button class="btn" data-acao="fechar">Cancelar</button><button class="btn pri" data-acao="guardar">Guardar</button></div></div></div>`;
    };
    folha.onclick = e => {
      const a = e.target.closest('[data-al]')?.dataset.al, ac = e.target.closest('[data-acao]')?.dataset.acao;
      if (a) { sel = sel.includes(a) ? sel.filter(y => y !== a) : [...sel, a]; desenhar(); }
      else if (ac === 'fechar') folha.close();
      else if (ac === 'guardar') { Store.guardarPessoa({ ...x, alergias: sel }); folha.close(); toast('Guardado', false); }
    };
    folha.onsubmit = e => { e.preventDefault(); const v = folha.querySelector('#al-outra').value.trim().toLowerCase(); if (v && !sel.includes(v)) sel.push(v); desenhar(); };
    desenhar(); abrirFolha();
  }

  /* ---------- Mais legumes: acompanhamento por refeição e contador semanal ---------- */
  function htmlAcomp(r, compacta) {
    if (r.estado !== 'cozinhar') return '';
    const a = r.acompId && Legumes.acompanhamento(r.acompId);
    if (!a) return r.acompTirado && !compacta ? `<span class="acomp-l mute">Sem legumes de acompanhamento <button class="lnk" data-acomp="${r.id}" data-ac="mudar">pôr</button></span>` : '';
    const n = (r.pessoas || []).length;
    return `<span class="acomp-l">🥦 Com ${esc(a.nome.toLowerCase())} <span class="mute">(≈ ${Legumes.PORCAO_G} g por pessoa${n ? `, ${n * Legumes.PORCAO_G >= 1000 ? (n * Legumes.PORCAO_G / 1000).toLocaleString('pt-PT') + ' kg' : n * Legumes.PORCAO_G + ' g'} no total` : ''})</span>${compacta ? '' : ` <button class="lnk" data-acomp="${r.id}" data-ac="mudar">mudar</button> <button class="lnk" data-acomp="${r.id}" data-ac="tirar">tirar</button>`}</span>`;
  }
  function htmlContador() {
    const { plano, pratos } = Store.get();
    if (!plano || plano.passo !== 'feito' || !plano.refeicoes.length) return '';
    const c = Legumes.contador(plano, pratos);
    return `<section class="contador-leg ${c.ok ? 'ok' : ''}" aria-label="Legumes na semana"><span class="cl-num">${c.com}<small> de ${c.total}</small></span><span><b>refeições com legumes</b><br><span class="mute">${c.ok ? 'Meta cumprida! 👍' : `Meta da semana: ${c.meta}. Faltam ${c.meta - c.com}.`}</span></span></section>`;
  }

  /* ---------- Eventos destas novidades ---------- */
  ecra.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.gosto) gostar(t.dataset.pid, +t.dataset.gosto);
    else if (t.dataset.alergias) editarAlergias(t.dataset.alergias);
    else if (t.dataset.acomp) Store.mudarPlano(pl => { const r = pl.refeicoes.find(x => x.id === t.dataset.acomp); if (r) Legumes.mudarAcomp(r, t.dataset.ac); });
    else if (t.id === 'ver-historico') abrirHistorico();
  });
  // Se a pessoa escolheu manter o ecrã ligado, larga-se ao fechar a receita.
  folha.addEventListener('close', () => { if (!modoLoja) ligarEcra(false); });
