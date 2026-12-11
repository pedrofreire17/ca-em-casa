// Marcar feito, trocar prato/sopa e eventos (cliques) do fluxo de planeamento.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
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
      <label class="campo">Ou escolher ${curso === 'sopa' ? 'outra sopa' : 'outro prato'}<select id="t-outro"><option value="">Escolher…</option>${[...pratos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt')).map(p => `<option value="${esc(p.id)}">${Plano.conflitos(p, r.pessoas).length ? '⚠ ' : ''}${esc(p.nome)}${Plano.escalao(p) ? ` · ${'€'.repeat(Plano.escalao(p))}` : ''}</option>`).join('')}</select></label>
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
        x[campo] = novo; if (curso === 'sopa') x.querSopa = true; else { x.estado = 'cozinhar'; delete x.deId; x.acompId = null; Legumes.juntarAcompanhamentos([x], Object.fromEntries(Store.get().pratos.map(p => [p.id, p]))); }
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
