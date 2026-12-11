// Passos 3 a 5: plano com trocas, escolher supermercado, lista de compras, modo loja.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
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
      <form class="add" id="f-extra"><input id="extra" ${Store.teste('soltos') ? 'list="sug-extra" autocomplete="off"' : ''} placeholder="Acrescentar: detergente, fruta…" aria-label="Acrescentar à lista"><button class="btn pri">Juntar</button>${datalistSoltos()}</form>
      <div class="lista-c">${corpo || '<p class="vazio">Nada para comprar.</p>'}</div>
      ${comPassos ? `<div class="acoes" style="margin:0 16px"><button class="btn" data-ir="4">← Voltar</button><button class="btn" data-ir="3">Ver o plano</button><button class="btn pri" id="p5-fim">Terminar planeamento</button></div>` : ''}
    </div>`;
  }
  // Modo loja: só a lista, letra muito grande, ecrã sempre ligado; o que já está no carrinho vai para o fundo.
  let modoLoja = false, trinco = null;
  async function ligarEcra(ligar) {
    try {
      if (ligar && Store.get().definicoes.ecraLigado && 'wakeLock' in navigator && !trinco) { trinco = await navigator.wakeLock.request('screen'); trinco.addEventListener('release', () => { trinco = null; }); }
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
