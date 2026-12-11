// Ecrã Pratos: sugere-me, filtros, detalhe de um prato, editar/novo prato.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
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
  const nossos = p => Store.ativo(p) && (p.habitual || p.proprio || Store.ehFav(p));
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
    if (filtro === 'favoritos' && !Store.ehFav(p)) return false;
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
    const lista = pratos.filter(p => passaFiltro(p) && !Store.sugerido(p)).sort((a, b) => (Store.ehFav(b) - Store.ehFav(a)) || a.nome.localeCompare(b.nome, 'pt'));
    const nomePerfil = id => (Casas.perfis().find(x => x.id === id) || {}).nome || 'alguém';
    // Pratos criados por outras pessoas ficam como sugestão até serem aceites.
    const sug = pratos.filter(p => Store.sugerido(p) && (!pesquisa || norm(p.nome).includes(norm(pesquisa))));
    const blocoSug = sug.length && filtro !== 'favoritos' ? `<section class="grupo-tipo"><h2 class="sub t">Sugeridos para ti <span class="mute">${sug.length}</span></h2>${sug.map(p => `<div class="sug-linha" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--linha,#e5e7eb)"><button class="lnk" data-ver="${esc(p.id)}" style="text-align:left"><b>${esc(p.nome)}</b><br><small class="mute">Sugerido por ${esc(nomePerfil(p.criadoPor))}</small></button><span style="display:flex;gap:8px"><button class="btn pri" data-sug="sim" data-id="${esc(p.id)}">Adicionar</button><button class="btn" data-sug="nao" data-id="${esc(p.id)}">Agora não</button></span></div>`).join('')}</section>` : '';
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
      ${blocoFilasPratos()}${blocoSug}${corpo}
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
          <div class="acoes"><button class="btn ${Store.ehFav(p) ? 'pri' : ''}" data-acao="fav">${Store.ehFav(p) ? '♥ Favorito' : '♡ Favorito'}</button>${botoesGosto(p, true)}<button class="btn" data-acao="editar">Editar prato</button></div>
        </div></div>`;
    };
    folha.onclick = e => {
      const a = e.target.closest('[data-acao]')?.dataset.acao;
      if (a === 'fechar') folha.close();
      else if (a === 'menos') { porcoes = Math.max(0.5, porcoes - 1); desenhar(); }
      else if (a === 'mais') { porcoes += 1; desenhar(); }
      else if (a === 'fav') { Store.alternarFavorito(p.id); Object.assign(p, Store.get().pratos.find(x => x.id === p.id)); desenhar(); }
      else if (a === 'editar') editarPrato(p.id);
      else if (a === 'gosto-sim' || a === 'gosto-nao') { gostar(p.id, a === 'gosto-sim' ? 1 : -1); Object.assign(p, Store.get().pratos.find(x => x.id === p.id)); desenhar(); }
    };
    folha.onsubmit = null;
    desenhar();
    abrirFolha();
    ligarEcra(true); // só se a pessoa o escolheu em Mais; larga-se ao fechar (novidades.js)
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
