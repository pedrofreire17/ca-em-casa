// Planear passos 1 e 2 (quem come, dias, ter em conta), gerar o plano, lista do plano, custos.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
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
  let repetirEste = null; // semana antiga escolhida em «Semanas anteriores»
  const anteriorParaRepetir = () => { const { plano, historico } = Store.get(); return repetirEste || plano && plano.passo === 'feito' ? plano : historico[0] || null; };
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
    repetirEste = null;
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
        ${htmlAcomp(r, compacta)}
        ${r.estado === 'cozinhar' && p && Plano.avisoAlergia(p, r.pessoas) ? `<span class="alerta-al">⚠ ${esc(Plano.avisoAlergia(p, r.pessoas))}</span>` : ''}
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
