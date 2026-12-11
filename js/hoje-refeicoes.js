// Ecrã «Hoje», folha de uma refeição, restaurantes, produtos preferidos, nova rotina.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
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
        ${htmlAcomp(r, false)}
        ${r.estado === 'cozinhar' && p && Plano.avisoAlergia(p, r.pessoas) ? `<span class="alerta-al">⚠ ${esc(Plano.avisoAlergia(p, r.pessoas))}</span>` : ''}
        <span class="hoje-l mute">${esc(nomesPessoas(r.pessoas))}${(() => { const k = Plano.kcalRef(r, porIdPratos()); return k ? ` · ${kcalTxt(k)} por pessoa` : ''; })()}</span>
        <div class="acoes">${r.feito ? `<button class="btn" data-feito="${r.id}">Afinal ainda não</button>` : `<button class="btn pri" data-feito="${r.id}">✓ Já está feito</button>`}<button class="btn" data-trocar="${r.id}">Trocar</button>${(r.estado === 'cozinhar') && p?.preparacao?.length ? `<button class="btn" data-receita="${esc(p.id)}">${ic('livro', '📖')} Receita</button>` : ''}${r.estado === 'cozinhar' && p ? botoesGosto(p) : ''}${rest ? botoesEncomenda(rest) : ''}</div>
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
      ${htmlContinuar()}
      ${htmlContador()}
      ${deHoje.length ? deHoje.map(r => cartaoHoje(r, NOME_REF[r.tipo])).join('')
        : acabou ? `<div class="bloco"><h2 class="t">O plano acabou</h2><p class="mute">Todas as refeições planeadas já passaram. Façam o plano dos próximos dias.</p><button class="btn pri" id="nova-semana">Planear os próximos dias</button></div>`
        : `<div class="bloco"><h2 class="t">Hoje não há refeições planeadas</h2>${prox ? `<p class="mute">A próxima é ${esc(Plano.nomeDia(prox.data, true).toLowerCase())} ao ${NOME_REF[prox.tipo].toLowerCase()}: <b style="color:var(--ink)">${esc(nomeR(prox))}</b>.</p>` : ''}</div>`}
      ${lemb.map(l => `<div class="aviso">${ic('relogio', '⏰')} ${esc(l.texto)}</div>`).join('')}
      ${deAmanha.length ? `<p class="amanha"><span class="over">Amanhã</span> ${deAmanha.map(r => `${NOME_REF[r.tipo]}: <b>${esc(nomeR(r))}</b>`).join(' · ')}</p>` : ''}
      ${precisaCopia() ? `<section class="bloco lembra-copia" aria-label="Cópia de segurança"><h2 class="t">Guardar uma cópia de segurança?</h2><p class="mute" style="margin:0">Já passou um mês. Fica um ficheiro com os vossos pratos, receitas e planos, para o caso de mudarem de telemóvel.</p><div class="acoes"><button class="btn pri" id="copia-guardar">Guardar cópia</button><button class="btn" id="copia-depois">Agora não</button></div></section>` : ''}
      <div class="atalhos">
        <button class="atalho" data-tab-ir="compras">${ic('carrinho', '🛒')}<span><b>Lista de compras</b><small>${feitos} de ${itens.length} no carrinho</small></span></button>
        ${(Store.get().historico || []).length ? `<button class="atalho" id="ver-historico">${ic('calendario', '🗓')}<span><b>Semanas anteriores</b><small>Ver e repetir uma semana</small></span></button>` : ''}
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
