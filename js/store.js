// Camada de dados. Por agora guarda no próprio telemóvel (localStorage).
// A partilha com a família (Supabase) está em js/sync.js e usa aplicarRemoto().
(function () {
  const KEY = window.Casas ? Casas.chave('refeicoes.v1') : 'refeicoes.v1';

  const PESSOAS_BASE = [
    { id: 'pai', nome: 'Dino', porDefeito: true, porcao: 1 },
    { id: 'mae', nome: 'Fátima', porDefeito: true, porcao: 1 },
    { id: 'avo-colaco', nome: 'Avô Colaço', porDefeito: false, porcao: 1 },
    { id: 'avo-neca', nome: 'Avô Neca', porDefeito: false, porcao: 1 },
    { id: 'pedro', nome: 'Pedro', porDefeito: false, porcao: 1 },
    { id: 'xana', nome: 'Xana', porDefeito: false, porcao: 1 },
    { id: 'filipa', nome: 'Filipa', porDefeito: false, porcao: 1 },
    { id: 'edgar', nome: 'Edgar', porDefeito: false, porcao: 1 },
  ];

  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    return normalizar(s);
  }
  function normalizar(s) {
    if (!s) s = { pratos: [], pessoas: PESSOAS_BASE.map(p => ({ ...p })) };
    if (!s.pratos) s.pratos = [];
    if (!s.pessoas) s.pessoas = PESSOAS_BASE.map(p => ({ ...p }));
    // Acrescenta pratos do catálogo base que ainda não existam (por id), sem mexer nos editados.
    if (!s.opinioes) s.opinioes = [];
    if (!s.rotinas) s.rotinas = [];
    if (!s.historico) s.historico = [];
    if (!s.preferidos) s.preferidos = {};
    if (!s.preferidosLink) s.preferidosLink = {};
    if (!s.restaurantes) s.restaurantes = [];
    // Hábitos da família (dito pelo Pedro): o avô Colaço come sempre; o avô Neca vem aos almoços de fim de semana.
    if (!s.versao || s.versao < 2) {
      const colaco = (s.pessoas || []).find(x => x.id === 'avo-colaco');
      if (colaco) colaco.porDefeito = true;
      if ((s.pessoas || []).some(x => x.id === 'avo-neca') && !s.rotinas.some(r => r.acao === 'pessoas' && (r.pessoas || []).includes('avo-neca')))
        s.rotinas.push({ id: 'neca-fds', dia: 'fds', refeicao: 'almoco', acao: 'pessoas', pessoas: ['avo-neca'] });
      s.versao = 2;
    }
    // Hábitos da família (Pedro): domingo ao almoço é assado com batatas; travessas dão para outra refeição; comer leve.
    if (s.versao < 3) {
      if (!s.rotinas.some(r => r.acao === 'assado')) s.rotinas.push({ id: 'domingo-assado', dia: 0, refeicao: 'almoco', acao: 'assado' });
      s.versao = 3;
    }
    // Pedro (2026-12-11): por defeito comem só o Dino e a Fátima; os avôs ficam como opção.
    if (s.versao < 4) {
      const colaco = s.pessoas.find(x => x.id === 'avo-colaco');
      if (colaco) colaco.porDefeito = false;
      s.versao = 4;
    }
    if (!s.habitos) s.habitos = { sobras: true, saudavel: true };
    // Nomes verdadeiros dos pais (antes apareciam como Pai e Mãe).
    for (const x of s.pessoas || []) { if (x.id === 'pai' && x.nome === 'Pai') x.nome = 'Dino'; if (x.id === 'mae' && x.nome === 'Mãe') x.nome = 'Fátima'; }
    if (!s.definicoes) s.definicoes = { letra: 'grande', contraste: false, claro: false, botoes: true };
    // Pratos base já guardados recebem campos novos do catálogo (época, cores...), sem perder edições.
    const base = new Map(window.PRATOS_BASE.map(p => [p.id, p]));
    for (const p of s.pratos) {
      const b = base.get(p.id);
      if (b) for (const k of ['epoca', 'tempo', 'marmita', 'cor', 'categoria', 'habitual', 'leve', 'pesado', 'travessa', 'assado', 'preparacao']) if (p[k] === undefined) p[k] = b[k];
      if (b && p.ingredientes) for (const i of p.ingredientes) if (!i.seccao) { const bi = b.ingredientes.find(x => x.nome === i.nome); if (bi) i.seccao = bi.seccao; }
    }
    const ids = new Set(s.pratos.map(p => p.id));
    for (const p of window.PRATOS_BASE) {
      if (!ids.has(p.id)) s.pratos.push({ ...p, ingredientes: p.ingredientes.map(x => ({ ...x })), favorito: false, proprio: false, pontos: 0 });
    }
    // Favoritos por pessoa: os favoritos antigos passam a ser de todos os perfis desta casa.
    const perfis = window.Casas ? Casas.perfis().filter(x => x.casas.includes(Casas.atual())).map(x => x.id) : [];
    for (const p of s.pratos) {
      if (!p.favoritoDe) p.favoritoDe = p.favorito ? perfis.slice() : [];
      if (!p.aceitePor) p.aceitePor = [];
      if (!p.dispensadoPor) p.dispensadoPor = [];
      if (!p.gostaPor) p.gostaPor = [];
      if (!p.naoGostaPor) p.naoGostaPor = [];
    }
    for (const x of s.pessoas) if (!x.alergias) x.alergias = [];
    return s;
  }
  const eu = () => (window.Casas && Casas.perfil()) ? Casas.perfil().id : null;
  // Prato ativo para quem usa: os de catálogo, os próprios e os de outros que já aceitou.
  const ativoPara = p => { const me = eu(); return !p.proprio || !p.criadoPor || !me || p.criadoPor === me || (p.aceitePor || []).includes(me); };
  const sugeridoPara = p => { const me = eu(); return !!(p.proprio && p.criadoPor && me && p.criadoPor !== me && !(p.aceitePor || []).includes(me) && !(p.dispensadoPor || []).includes(me)); };

  let state = load();
  const listeners = new Set();

  // Desfazer: guarda as últimas 30 versões dos dados (só nesta sessão).
  let ultimo = JSON.stringify(state);
  const pilha = [];
  function save(tipo) {
    const novo = JSON.stringify(state);
    if (novo !== ultimo && tipo !== 'nav') { pilha.push(ultimo); if (pilha.length > 30) pilha.shift(); }
    ultimo = novo;
    try { localStorage.setItem(KEY, novo); } catch (e) { /* sem espaço ou bloqueado */ }
    listeners.forEach(fn => fn(state, tipo || 'mudou'));
  }

  const uid = () => Math.random().toString(36).slice(2, 10);

  window.Store = {
    get: () => state,
    ehFav: p => { const me = eu(); return me ? (p.favoritoDe || []).includes(me) : !!p.favorito; },
    ativo: ativoPara,
    sugerido: sugeridoPara,
    aceitar(id, sim) {
      const p = state.pratos.find(x => x.id === id), me = eu();
      if (!p || !me) return;
      p.aceitePor = (p.aceitePor || []).filter(x => x !== me); p.dispensadoPor = (p.dispensadoPor || []).filter(x => x !== me);
      (sim ? p.aceitePor : p.dispensadoPor).push(me); save();
    },
    // Dados vindos da família (Supabase): substituem os partilhados, mantêm as definições deste telemóvel.
    aplicarRemoto(dados) {
      const def = state.definicoes;
      state = normalizar({ ...JSON.parse(JSON.stringify(dados)), definicoes: def });
      ultimo = JSON.stringify(state);
      pilha.length = 0; // não desfazer por cima das mudanças dos outros
      try { localStorage.setItem(KEY, ultimo); } catch (e) { /* ignorar */ }
      listeners.forEach(fn => fn(state, 'remoto'));
    },
    // Repor uma cópia de segurança: substitui os dados (pode desfazer), mantém as definições deste telemóvel.
    repor(dados) {
      const def = state.definicoes;
      state = normalizar({ ...JSON.parse(JSON.stringify(dados)), definicoes: def });
      save();
    },
    onChange: fn => listeners.add(fn),
    // 👍/👎 de cada pessoa: 1, -1 ou 0. Também move a pontuação que ajuda as sugestões.
    gosto(p) { const me = eu() || 'local'; return (p.gostaPor || []).includes(me) ? 1 : (p.naoGostaPor || []).includes(me) ? -1 : 0; },
    opinar(id, v) {
      const p = state.pratos.find(x => x.id === id), me = eu() || 'local';
      if (!p) return 0;
      const antes = Store.gosto(p), novo = antes === v ? 0 : v;
      p.gostaPor = (p.gostaPor || []).filter(x => x !== me); p.naoGostaPor = (p.naoGostaPor || []).filter(x => x !== me);
      if (novo === 1) p.gostaPor.push(me); if (novo === -1) p.naoGostaPor.push(me);
      p.pontos = (p.pontos || 0) + (novo - antes); save();
      return novo;
    },
    // Funcionalidades em teste: o interruptor geral + um por funcionalidade (por telemóvel).
    teste: id => !!(state.definicoes.testes && state.definicoes['teste_' + id] !== false),
    uid,

    // Pratos
    guardarPrato(prato) {
      const idx = state.pratos.findIndex(p => p.id === prato.id);
      if (idx >= 0) state.pratos[idx] = prato;
      else state.pratos.push({ favorito: false, favoritoDe: [], aceitePor: [], dispensadoPor: [], pontos: 0, ...prato, id: prato.id || uid(), proprio: true, criadoPor: (window.Casas && Casas.perfil() || {}).id || null });
      save();
    },
    apagarPrato(id) {
      state.pratos = state.pratos.filter(p => p.id !== id);
      save();
    },
    alternarFavorito(id) {
      const p = state.pratos.find(p => p.id === id);
      const me = eu();
      if (!p) return;
      if (!me) { p.favorito = !p.favorito; save(); return; }
      const l = p.favoritoDe || (p.favoritoDe = []);
      p.favoritoDe = l.includes(me) ? l.filter(x => x !== me) : [...l, me];
      p.favorito = p.favoritoDe.length > 0; save();
    },

    // Plano da semana
    guardarPlano(plano) {
      // Um plano terminado vai para o histórico (para poder repetir), guardando os últimos 6.
      const velho = state.plano;
      if (velho && velho !== plano && velho.passo === 'feito' && velho.criado !== plano.criado) state.historico = [velho, ...state.historico].slice(0, 6);
      state.plano = plano; save();
    },
    mudarPlano(fn) { if (state.plano) { fn(state.plano); save(); } },
    // Mudança de passo: guarda, mas não conta como alteração a desfazer.
    mudarPlanoNav(fn) { if (state.plano) { fn(state.plano); save('nav'); } },
    podeDesfazer: () => pilha.length > 0,
    desfazer() {
      if (!pilha.length) return false;
      ultimo = pilha.pop();
      state = JSON.parse(ultimo);
      try { localStorage.setItem(KEY, ultimo); } catch (e) { /* ignorar */ }
      listeners.forEach(fn => fn(state, 'desfazer'));
      return true;
    },
    apagarPlano() { state.plano = null; save(); },
    pontuar(id, delta) { const p = state.pratos.find(x => x.id === id); if (p) { p.pontos = (p.pontos || 0) + delta; save(); } },

    // Rotinas: regras fixas aplicadas a cada novo plano
    guardarRotina(r) { const i = state.rotinas.findIndex(x => x.id === r.id); if (i >= 0) state.rotinas[i] = r; else state.rotinas.push({ ...r, id: uid() }); save(); },
    apagarRotina(id) { state.rotinas = state.rotinas.filter(r => r.id !== id); save(); },

    // Produto preferido de cada ingrediente, por loja
    definirPreferido(loja, nome, texto, link) {
      const m = state.preferidos[loja] || (state.preferidos[loja] = {});
      if (texto) m[nome] = texto; else delete m[nome];
      if (link !== undefined) {
        const l = state.preferidosLink[loja] || (state.preferidosLink[loja] = {});
        if (link) l[nome] = link; else delete l[nome];
      }
      save();
    },

    // Take away: restaurantes favoritos
    guardarRestaurante(r) { const i = state.restaurantes.findIndex(x => x.id === r.id); if (i >= 0) state.restaurantes[i] = r; else state.restaurantes.push({ ...r, id: uid() }); save(); },
    apagarRestaurante(id) { state.restaurantes = state.restaurantes.filter(r => r.id !== id); save(); },

    // Opiniões para o Pedro
    darOpiniao(texto, quem) { state.opinioes.unshift({ id: uid(), texto, quem, quando: new Date().toISOString(), estado: 'nova' }); save(); },

    definirNomeCasa(n) { state.nomeCasa = String(n || '').trim().slice(0, 40); save(); },
    definirHabito(k, v) { state.habitos[k] = !!v; save(); },
    // Orçamento da família por semana (€), partilhado; 0 = sem orçamento.
    definirOrcamento(v) { state.orcamento = v > 0 ? Math.round(v * 100) / 100 : 0; save(); },

    // Definições
    definir(chave, valor) { state.definicoes[chave] = valor; save(); },

    // Pessoas
    guardarPessoa(pessoa) {
      const idx = state.pessoas.findIndex(p => p.id === pessoa.id);
      if (idx >= 0) state.pessoas[idx] = pessoa;
      else state.pessoas.push({ porDefeito: false, porcao: 1, ...pessoa, id: uid() });
      save();
    },
    apagarPessoa(id) {
      state.pessoas = state.pessoas.filter(p => p.id !== id);
      save();
    },
  };
})();
