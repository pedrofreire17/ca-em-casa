// Eventos globais e arranque da app. Tem de ser o último ficheiro de ecrãs.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  /* ---------- Eventos ---------- */
  document.getElementById('perfil-barra')?.addEventListener('click', e => { if (e.target.closest('#mudar-casa')) { if (folha.open) folha.close(); escolherCasa = 'perfis'; render(); window.scrollTo(0, 0); } });
  ecra.addEventListener('click', e => {
    const t = e.target.closest('button,[data-ver]');
    if (!t) return;
    if (t.dataset.sug) { Store.aceitar(t.dataset.id, t.dataset.sug === 'sim'); toast(t.dataset.sug === 'sim' ? 'Prato adicionado à tua lista' : 'Sem problema, fica só em «Todos»'); render(); }
    else if (t.dataset.ver) verPrato(t.dataset.ver);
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
