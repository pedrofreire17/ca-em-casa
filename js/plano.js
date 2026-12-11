// Lógica do plano da semana e da lista de compras (sem interface).
(function () {
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const DIAS_LONGO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const LOJAS = [
    { id: 'continente', nome: 'Continente', site: 'https://www.continente.pt/', pesquisa: q => `https://www.continente.pt/pesquisa/?q=${encodeURIComponent(q)}` },
    { id: 'pingodoce', nome: 'Pingo Doce', site: 'https://www.pingodoce.pt/' },
    { id: 'lidl', nome: 'Lidl', site: 'https://www.lidl.pt/' },
    { id: 'mercadona', nome: 'Mercadona', site: 'https://info.mercadona.pt/pt' },
    { id: 'aldi', nome: 'Aldi', site: 'https://www.aldi.pt/' },
  ];
  // Ordem de passagem habitual numa loja.
  const ORDEM = ['Frutas e legumes', 'Padaria', 'Talho', 'Peixaria', 'Laticínios e frio', 'Mercearia', 'Congelados', 'Outros'];

  // Data local em AAAA-MM-DD (nunca toISOString, que usa UTC).
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  function proximosDias(n = 7) {
    const out = [], d = new Date();
    for (let i = 0; i < n; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); out.push(iso(x)); }
    return out;
  }
  const nomeDia = (s, longo) => { const d = deIso(s); return `${(longo ? DIAS_LONGO : DIAS)[d.getDay()]} ${d.getDate()}`; };
  const fimDeSemana = s => [0, 6].includes(deIso(s).getDay());

  // "Há alguma coisa a ter em conta?": encontra ingredientes do catálogo referidos no texto.
  const PALAVRAS_VAZIAS = new Set(['de', 'do', 'da', 'dos', 'das', 'em', 'para', 'com', 'que', 'uma', 'um', 'nos', 'temos', 'tem', 'acaba', 'muito', 'muita', 'deu', 'deram', 'vizinha', 'vizinho', 'sexta', 'sabado', 'domingo', 'segunda', 'terca', 'quarta', 'quinta', 'amanha', 'hoje', 'semana', 'casa']);
  function interpretarTerEmConta(texto, pratos) {
    const palavras = norm(texto).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !PALAVRAS_VAZIAS.has(w));
    if (!palavras.length) return [];
    const ingredientes = new Set();
    for (const p of pratos) for (const i of p.ingredientes) ingredientes.add(i.nome);
    const achados = [];
    for (const nome of ingredientes) {
      const n = norm(nome);
      const raiz = w => w.replace(/(oes|aes|es|s)$/, '');
      if (palavras.some(w => n.split(/\s+/).some(t => raiz(t) === raiz(w) || (w.length > 4 && t.startsWith(raiz(w)))))) achados.push(nome);
    }
    return achados;
  }
  const usa = (p, itens) => p.ingredientes.filter(i => itens.includes(i.nome)).map(i => i.nome);

  // Alergias e restrições: palavras que denunciam cada alergia nos nomes dos ingredientes.
  const ALERGIAS = {
    'glúten': ['massa', 'pao', 'farinha', 'esparguete', 'espiral', 'macarrao', 'cuscuz', 'trigo', 'cerveja', 'bolacha', 'panado', 'empanad', 'aletria', 'broa', 'lasanha', 'pizza', 'cevada', 'tosta', 'croutons', 'bechamel'],
    'lactose': ['leite', 'queijo', 'natas', 'manteiga', 'iogurte', 'requeij', 'bechamel', 'gelado', 'mozzarella', 'chantilly'],
    'marisco': ['camarao', 'ameijoa', 'mexilh', 'lagosta', 'lingue', 'marisco', 'polvo', 'lula', 'santola', 'percebe', 'caranguejo', 'berbigao', 'gamba', 'choco', 'sepia'],
    'peixe': ['peixe', 'bacalhau', 'salmao', 'atum', 'sardinha', 'pescada', 'dourada', 'robalo', 'carapau', 'cavala', 'espadarte', 'linguado', 'polvo'],
    'ovos': ['ovo', 'maionese', 'gema'],
    'frutos secos': ['amendoa', 'noz', 'nozes', 'avela', 'caju', 'pinhao', 'pistacio', 'amendoim'],
    'amendoim': ['amendoim'],
    'soja': ['soja', 'tofu', 'edamame'],
  };
  const NOMES_ALERGIAS = Object.keys(ALERGIAS);
  const palavrasDe = a => ALERGIAS[a] || [norm(a)];
  // Pessoas (entre as que comem) a quem o prato faz mal: [{ pessoa, alergia }].
  function conflitos(p, pessoasIds) {
    if (!p) return [];
    const todas = Store.get().pessoas, out = [];
    const textos = [p.nome, ...(p.ingredientes || []).map(i => i.nome)].map(norm);
    for (const id of pessoasIds || []) {
      const x = todas.find(y => y.id === id);
      for (const a of (x && x.alergias) || []) if (palavrasDe(a).some(w => textos.some(t => t.includes(w)))) out.push({ pessoa: x.nome, alergia: a });
    }
    return out;
  }
  const avisoAlergia = (p, ids) => { const c = conflitos(p, ids); return c.length ? `Atenção: ${[...new Set(c.map(x => `${x.pessoa} (${x.alergia})`))].join(', ')}` : ''; };

  // Secção da loja para um item solto (funcionalidade em teste): primeiro o catálogo, depois palavras-chave.
  function seccaoSolto(nome) {
    const n = norm(nome).trim();
    const cat = (window.PRATOS_BASE || []).flatMap(p => p.ingredientes);
    const i = cat.find(x => norm(x.nome) === n) || cat.find(x => n.length > 3 && norm(x.nome).includes(n));
    if (i && i.seccao) return i.seccao;
    const regras = [['Frutas e legumes', /fruta|maca|pera|banana|laranja|limao|tomate|alface|cebola|batata|cenoura|couve|legum|morango|uva|kiwi|abacate|salada/], ['Padaria', /\bpao\b|broa|bolo|pastel|padaria/], ['Talho', /carne|frango|bife|porco|vitela|peru|chourico|fiambre|presunto|salsicha/], ['Peixaria', /peixe|bacalhau|salmao|atum|sardinha|marisco|camarao/], ['Laticínios e frio', /leite|queijo|iogurte|manteiga|natas|ovos?\b|nata|requeij/], ['Congelados', /congelad|gelado|pizza/]];
    for (const [s, re] of regras) if (re.test(n)) return s;
    return /agua|sumo|vinho|cerveja|arroz|massa|azeite|cafe|cha\b|bolacha|cereais|acucar|sal\b|farinha|conserva|molho/.test(n) ? 'Mercearia' : 'Outros';
  }
  // Nomes para sugerir ao juntar um item solto (catálogo + coisas de casa).
  const SOLTOS_CASA = ['Detergente da loiça', 'Papel higiénico', 'Papel de cozinha', 'Sacos do lixo', 'Água', 'Sumo', 'Café', 'Fruta', 'Pão', 'Leite', 'Bolachas', 'Iogurtes', 'Champô', 'Pasta de dentes'];
  const sugestoesSoltos = () => [...new Set([...SOLTOS_CASA, ...(window.PRATOS_BASE || []).flatMap(p => p.ingredientes.map(i => i.nome))])].sort((a, b) => a.localeCompare(b, 'pt'));

  // Pontuação de um prato para uma refeição.
  function peso(p, ctx, slot) {
    const mes = new Date().getMonth() + 1;
    let w = 1 + Math.max(-0.8, (p.pontos || 0) * 0.15);
    if (Store.ehFav(p)) w *= 2;
    if (p.habitual) w *= 2.5; // os pratos que a família costuma fazer
    if (window.Legumes) w *= Legumes.bonus(p); // mais legumes e legumes da época
    if (ctx.saudavel && p.leve) w *= 1.6;
    if (ctx.saudavel && p.pesado) w *= 0.35;
    if ((p.epoca || []).includes(mes)) w *= 1.5;
    const u = usa(p, ctx.itens);
    if (u.length) w *= 4;
    const muitos = (slot.pessoas || []).length >= 5;
    if ((p.tempo || 0) >= 90 && !fimDeSemana(slot.data) && !muitos) w *= 0.2; // pratos demorados ao fim de semana
    if (muitos && ((p.tempo || 0) >= 90 || p.origem === 'tradicional')) w *= 2; // mesa cheia: pratos de família
    if (slot.tipo === 'jantar' && (p.tempo || 0) > 60) w *= 0.6;
    return w;
  }
  function escolher(pratos, ctx, slot, rnd, excluir = new Set()) {
    const seguros = (slot.pessoas || []).length ? pratos.filter(p => !conflitos(p, slot.pessoas).length) : pratos;
    if (seguros.length) pratos = seguros; // evita pratos com alergias de quem come (se houver alternativa)
    const usados = ctx.usados;
    const mesmoDia = ctx.refeicoes.filter(r => r.data === slot.data && r.pratoId).map(r => ctx.porId[r.pratoId]?.tipo);
    const bacalhaus = ctx.refeicoes.filter(r => /bacalhau/i.test(ctx.porId[r.pratoId]?.nome || '')).length;
    const cands = pratos.filter(p => !usados.has(p.id) && !excluir.has(p.id)
      && !(bacalhaus >= 2 && /bacalhau/i.test(p.nome))
      && !(mesmoDia.includes(p.tipo) && p.tipo !== 'vegetariano' && pratos.length > 10));
    const lista = cands.length ? cands : pratos.filter(p => !excluir.has(p.id));
    const pesos = lista.map(p => peso(p, ctx, slot));
    let t = rnd() * pesos.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lista.length; i++) { t -= pesos[i]; if (t <= 0) return lista[i]; }
    return lista[lista.length - 1];
  }
  function gerador(seed) {
    let s = seed % 2147483647 || 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  // Gera o plano para os dias e refeições escolhidos.
  const eSopa = p => p && p.categoria === 'sopa';
  function gerarPlano({ pratos: todos0, slots, terEmConta, habitos }) {
    const todos = todos0.filter(Store.ativo);
    const itens = interpretarTerEmConta(terEmConta, todos);
    const pratos = todos.filter(p => !eSopa(p));
    const h = habitos || { sobras: true, saudavel: true };
    const ctx = { itens, usados: new Set(), refeicoes: [], porId: Object.fromEntries(pratos.map(p => [p.id, p])), saudavel: h.saudavel !== false };
    const rnd = gerador(Date.now());
    // Primeiro garante que os itens a ter em conta são usados cedo.
    for (const { data, tipo, pessoas, sopa, pratoId, sopaId, tipoPrato, estado, grupo } of slots) {
      const slot = { data, tipo, pessoas };
      const fixo = pratoId && ctx.porId[pratoId];
      const lista = grupo ? pratos.filter(p => p[grupo]) : tipoPrato ? pratos.filter(p => p.tipo === tipoPrato) : pratos;
      const p = fixo || escolher(lista.length ? lista : pratos, ctx, slot, rnd);
      ctx.usados.add(p.id);
      ctx.refeicoes.push({ id: Math.random().toString(36).slice(2, 9), data, tipo, pratoId: p.id, sopaId: sopaId || null, querSopa: !!(sopa || sopaId), sopaFixa: !!sopaId,
        pessoas: [...pessoas], estado: estado || 'cozinhar', fixo: !!(fixo || tipoPrato || estado || grupo) });
    }
    // Cada coisa "a ter em conta" é usada pelo menos uma vez, o mais cedo possível.
    for (const item of itens) {
      if (ctx.refeicoes.some(r => usa(ctx.porId[r.pratoId], [item]).length)) continue;
      const comItem = pratos.filter(p => usa(p, [item]).length && !ctx.usados.has(p.id));
      const alvo = ctx.refeicoes.find(r => !r.fixo && !usa(ctx.porId[r.pratoId], itens).length);
      if (comItem.length && alvo) {
        const p = comItem.sort((a, b) => peso(b, ctx, alvo) - peso(a, ctx, alvo))[0];
        ctx.usados.delete(alvo.pratoId); alvo.pratoId = p.id; ctx.usados.add(p.id);
      }
    }
    // Pelo menos 2 refeições de peixe numa semana de 6 ou mais refeições.
    const nPeixe = ctx.refeicoes.filter(r => ctx.porId[r.pratoId].tipo === 'peixe').length;
    if (ctx.refeicoes.length >= 6 && nPeixe < 2) {
      const peixes = pratos.filter(p => p.tipo === 'peixe' && !ctx.usados.has(p.id));
      const trocar = ctx.refeicoes.filter(r => !r.fixo && ctx.porId[r.pratoId].tipo !== 'peixe' && !usa(ctx.porId[r.pratoId], itens).length);
      for (let i = 0; i < 2 - nPeixe && peixes[i] && trocar[i * 2]; i++) trocar[i * 2].pratoId = peixes[i].id;
    }
    if (h.sobras !== false) planearSobras(ctx.refeicoes, ctx.porId);
    escolherSopas(todos, ctx.refeicoes, itens, rnd);
    if (window.Legumes) Legumes.juntarAcompanhamentos(ctx.refeicoes, ctx.porId);
    return { criado: new Date().toISOString(), terEmConta, itens, refeicoes: ctx.refeicoes, loja: null, marcados: {}, extras: [] };
  }

  // Sopas: uma panela dá para 3 refeições seguidas (em até 3 dias), depois faz-se outra.
  // "Sugere-me um prato": um prato principal pelos gostos da família, época e comer leve.
  function sugerir(todos, plano, excluir, habitos) {
    const pratos = todos.filter(p => !eSopa(p) && Store.ativo(p));
    const ctx = { itens: plano?.itens || [], usados: new Set(), refeicoes: [], porId: Object.fromEntries(pratos.map(p => [p.id, p])), saudavel: (habitos || {}).saudavel !== false };
    const agora = new Date();
    const slot = { data: iso(agora), tipo: agora.getHours() < 16 ? 'almoco' : 'jantar', pessoas: [] };
    const p = escolher(pratos, ctx, slot, gerador(Date.now() + excluir.size * 7919), new Set(excluir));
    if (!p) return null;
    const porque = Store.ehFav(p) ? 'Um dos vossos favoritos' : p.habitual ? 'Costumam fazer' : (p.epoca || []).includes(agora.getMonth() + 1) ? 'Da época' : p.leve ? 'Leve e saudável' : 'Para variar';
    return { p, porque };
  }

  // Travessas: o que sobra fica para a refeição seguinte (o jantar do mesmo dia ou o almoço do dia a seguir).
  function planearSobras(refeicoes, porId) {
    const ordem = r => `${r.data}|${r.tipo === 'almoco' ? 0 : 1}`;
    const ord = [...refeicoes].sort((a, b) => ordem(a).localeCompare(ordem(b)));
    const peixes = () => refeicoes.filter(r => r.estado === 'cozinhar' && porId[r.pratoId]?.tipo === 'peixe').length;
    for (let i = 0; i < ord.length - 1; i++) {
      const r = ord[i], p = porId[r.pratoId];
      if (r.estado !== 'cozinhar' || !p || !p.travessa || refeicoes.some(x => x.deId === r.id)) continue;
      const alvo = ord[i + 1];
      const dias = (deIso(alvo.data) - deIso(r.data)) / 864e5;
      if (alvo.fixo || alvo.estado !== 'cozinhar' || alvo.deId || dias > 1 || refeicoes.some(x => x.deId === alvo.id)) continue;
      if (porId[alvo.pratoId]?.tipo === 'peixe' && peixes() <= 2) continue;
      alvo.estado = 'restos'; alvo.deId = r.id; alvo.pratoId = r.pratoId; alvo.sobra = true;
      i++;
    }
  }

  function escolherSopas(todos, refeicoes, itens, rnd) {
    const sopas = todos.filter(eSopa);
    if (!sopas.length) return;
    const ctx = { itens, usados: new Set(), refeicoes: [], porId: {} };
    let atual = null, usos = 0, inicio = null;
    for (const r of refeicoes) {
      if (!r.querSopa) { r.sopaId = null; continue; }
      if (r.sopaFixa) { atual = ctx.porId[r.sopaId] || todos.find(p => p.id === r.sopaId) || atual; usos = 1; inicio = r.data; continue; }
      const dias = inicio ? (deIso(r.data) - deIso(inicio)) / 864e5 : 0;
      if (!atual || usos >= 3 || dias > 2) {
        atual = escolher(sopas, ctx, r, rnd); ctx.usados.add(atual.id); usos = 0; inicio = r.data;
      }
      r.sopaId = atual.id; usos++;
    }
  }
  // Liga ou desliga a sopa numa refeição já planeada (reaproveita a sopa da refeição anterior, se houver).
  function porSopa(todos, plano, refeicao, quer) {
    refeicao.querSopa = quer;
    if (!quer) { refeicao.sopaId = null; return; }
    const perto = plano.refeicoes.filter(r => r.sopaId && r !== refeicao && Math.abs(deIso(refeicao.data) - deIso(r.data)) / 864e5 <= 2)
      .sort((a, b) => Math.abs(deIso(refeicao.data) - deIso(a.data)) - Math.abs(deIso(refeicao.data) - deIso(b.data)));
    const viz = perto.find(r => plano.refeicoes.filter(y => y.sopaId === r.sopaId).length < 3);
    if (viz) { refeicao.sopaId = viz.sopaId; return; }
    const sopas = todos.filter(eSopa);
    const ctx = { itens: plano.itens || [], usados: new Set(plano.refeicoes.map(r => r.sopaId).filter(Boolean)), refeicoes: [], porId: {} };
    refeicao.sopaId = escolher(sopas, ctx, refeicao, gerador(Date.now())).id;
  }

  // 3 alternativas para trocar: uma favorita, uma que não aparece há tempo, uma nova.
  function alternativas(todos, plano, refeicao, curso = 'prato') {
    const campo = curso === 'sopa' ? 'sopaId' : 'pratoId';
    const pratos = todos.filter(p => Store.ativo(p) && (curso === 'sopa' ? eSopa(p) : !eSopa(p)));
    const ctx = { itens: plano.itens || [], usados: new Set(plano.refeicoes.map(r => r[campo]).filter(Boolean)), refeicoes: curso === 'sopa' ? [] : plano.refeicoes.filter(r => r !== refeicao), porId: Object.fromEntries(todos.map(p => [p.id, p])) };
    const rnd = gerador(Date.now());
    const out = [], excl = new Set([refeicao[campo]]);
    const favs = pratos.filter(p => Store.ehFav(p) && !ctx.usados.has(p.id));
    if (favs.length) { const f = favs[Math.floor(rnd() * favs.length)]; out.push({ p: f, porque: 'Favorito' }); excl.add(f.id); }
    while (out.length < 3) {
      const p = escolher(pratos, ctx, refeicao, rnd, excl);
      if (!p || excl.has(p.id)) break;
      excl.add(p.id);
      const u = usa(p, ctx.itens);
      out.push({ p, porque: u.length ? `Usa ${u[0].toLowerCase()}` : (p.pontos || 0) < 0 ? 'Para variar' : (p.epoca || []).includes(new Date().getMonth() + 1) ? 'Da época' : 'Sugestão' });
    }
    // Se nenhuma das ideias for mais barata do que o prato atual, troca a última por uma mais em conta.
    const atual = ctx.porId[refeicao[campo]], ca = custoPrato(atual);
    if (atual && ca && !out.some(a => custoPrato(a.p) && custoPrato(a.p) < ca * 0.85)) {
      const baratos = pratos.filter(p => !excl.has(p.id) && custoPrato(p) && custoPrato(p) < ca * 0.85 && !ctx.usados.has(p.id));
      if (baratos.length) {
        const b = baratos[Math.floor(rnd() * baratos.length)];
        if (out.length >= 3) out.pop();
        out.push({ p: b, porque: 'Mais em conta' });
      }
    }
    return out;
  }

  // Lista de compras: soma ingredientes de todas as refeições a cozinhar.
  function lista(pratos, pessoasTodas, plano) {
    const porId = Object.fromEntries(pratos.map(p => [p.id, p]));
    const porcao = Object.fromEntries(pessoasTodas.map(p => [p.id, +p.porcao || 1]));
    const soma = new Map();
    const doses = r => r.pessoas.reduce((s, id) => s + (porcao[id] || 1), 0) + (+r.marmitas || 0);
    for (const r of plano.refeicoes) {
      if (!['cozinhar', 'restos'].includes(r.estado)) continue;
      // Cozinhar a dobrar: as refeições de restos que saem desta contam aqui.
      const filhas = plano.refeicoes.filter(x => x.estado === 'restos' && x.deId === r.id);
      const nPrato = r.estado === 'cozinhar' ? doses(r) + filhas.reduce((s, x) => s + doses(x), 0) : 0;
      const nSopa = doses(r);
      const ac = r.acompId && window.Legumes && Legumes.acompanhamento(r.acompId);
      for (const [p, n] of [[porId[r.pratoId], nPrato], [porId[r.sopaId], nSopa], [ac && { nome: ac.nome, ingredientes: ac.ingredientes }, ac ? nSopa : 0]]) if (p && n) for (const i of p.ingredientes) {
        if ((plano.itens || []).includes(i.nome)) continue; // já há em casa
        const k = `${i.nome}|${i.unidade}`;
        const cur = soma.get(k) || { nome: i.nome, unidade: i.unidade, seccao: i.seccao || 'Outros', qtd: 0, custo: 0, pratos: new Set() };
        cur.qtd += (+i.qtd || 0) * n;
        cur.custo += window.custoIngrediente(i, n);
        cur.pratos.add(p.nome);
        soma.set(k, cur);
      }
    }
    for (const e of plano.extras || []) soma.set(`extra|${e}`, { nome: e, unidade: '', seccao: Store.teste('soltos') ? seccaoSolto(e) : 'Outros', qtd: 0, custo: 0, pratos: new Set(), extra: true });
    const pref = (window.Store && plano.loja && window.Store.get().preferidos?.[plano.loja]) || {};
    const links = (window.Store && plano.loja && window.Store.get().preferidosLink?.[plano.loja]) || {};
    const itens = [...soma.values()].map(x => ({ ...x, chave: `${x.nome}|${x.unidade}`, texto: formatarQtd(x.qtd, x.unidade), preferido: pref[x.nome] || '', link: links[x.nome] || '' }));
    itens.sort((a, b) => (ORDEM.indexOf(a.seccao) - ORDEM.indexOf(b.seccao)) || a.nome.localeCompare(b.nome, 'pt'));
    return itens;
  }
  function formatarQtd(q, u) {
    if (!u) return '';
    const fmt = (v, d = 0) => v.toLocaleString('pt-PT', { maximumFractionDigits: d });
    if (u === 'g') return q >= 1000 ? `${fmt(Math.ceil(q / 100) / 10, 1)} kg` : `${fmt(Math.ceil(q / 50) * 50)} g`;
    if (u === 'ml') return q >= 1000 ? `${fmt(Math.ceil(q / 100) / 10, 1)} l` : `${fmt(Math.ceil(q / 50) * 50)} ml`;
    if (['un', 'dente', 'molho'].includes(u)) { const n = Math.ceil(q - 1e-9); return `${fmt(n)} ${u === 'un' || n === 1 ? u : u + 's'}`; }
    return `${fmt(q, 1)} ${u}`;
  }
  function textoWhatsApp(itens, loja, marcados) {
    let sec = '', out = `Lista de compras${loja ? ` (${loja})` : ''}:\n`;
    for (const i of itens) {
      if (marcados[i.chave]) continue;
      if (i.seccao !== sec) { sec = i.seccao; out += `\n*${sec}*\n`; }
      out += `- ${i.nome}${i.texto ? ` (${i.texto})` : ''}${i.preferido ? ` [${i.preferido}]` : ''}\n`;
    }
    return out;
  }

  // Lembretes de preparação para as refeições de amanhã (e bacalhau 2 dias antes).
  function lembretes(pratos, plano, dia) {
    const porId = Object.fromEntries(pratos.map(p => [p.id, p]));
    const hoje = dia || new Date(), d = n => iso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n));
    const out = [];
    for (const r of plano.refeicoes) {
      if (r.estado !== 'cozinhar' || r.feito) continue;
      const p = porId[r.pratoId]; if (!p) continue;
      const quando = `${r.tipo === 'almoco' ? 'o almoço' : 'o jantar'} de ${r.data === d(1) ? 'amanhã' : nomeDia(r.data, true).split(' ')[0].toLowerCase()}`;
      if (r.data === d(1)) {
        const cong = p.ingredientes.filter(i => i.seccao === 'Congelados' && !/bacalhau|ervilha/i.test(i.nome)).map(i => i.nome.toLowerCase());
        if (cong.length) out.push({ data: r.data, texto: `Hoje à noite: tirar ${cong.join(' e ')} do congelador para ${quando} (${p.nome}).` });
      }
      if ([d(1), d(2)].includes(r.data) && p.ingredientes.some(i => /^lombo de bacalhau/i.test(i.nome))) out.push({ data: r.data, texto: `Pôr o bacalhau de molho para ${quando} (${p.nome}).` });
      else if (r.data === d(1) && p.ingredientes.some(i => /bacalhau/i.test(i.nome))) out.push({ data: r.data, texto: `Tirar o bacalhau do congelador para ${quando} (${p.nome}).` });
    }
    return out;
  }

  // ---- Custos ----
  // Custo por pessoa de um prato: o valor que a família escreveu, senão a soma dos ingredientes.
  function custoPrato(p, semItens) {
    if (!p) return 0;
    if (+p.custoManual > 0) return +p.custoManual;
    return p.ingredientes.reduce((s, i) => s + ((semItens || []).includes(i.nome) ? 0 : window.custoIngrediente(i)), 0);
  }
  // Calorias por porção: escritas por vocês, ou somadas pelos ingredientes + o azeite de cozinhar (estimativa).
  function kcalPrato(p) {
    if (!p) return 0;
    if (+p.kcalManual > 0) return Math.round(+p.kcalManual);
    const ing = p.ingredientes.reduce((s, i) => s + (window.kcalIngrediente ? window.kcalIngrediente(i) : 0), 0);
    if (!ing) return 0;
    const gordura = p.ingredientes.some(i => i.nome === 'Azeite') ? 0 : eSopa(p) ? 25 : 60;
    return Math.round((ing + gordura) / 10) * 10;
  }
  // Calorias de uma refeição para uma pessoa (prato + sopa). 0 = não se sabe (take away, fora).
  function kcalRef(r, porId) {
    if (!['cozinhar', 'restos'].includes(r.estado)) return 0;
    return kcalPrato(porId[r.pratoId]) + kcalPrato(porId[r.sopaId]);
  }
  // Escala de € a €€€ (as sopas são mais baratas, por isso têm a sua própria escala).
  const LIMITES = { prato: [2.2, 3.5], sopa: [0.6, 1] };
  function escalao(p) {
    const v = custoPrato(p);
    if (!v) return 0;
    const [a, b] = LIMITES[eSopa(p) ? 'sopa' : 'prato'];
    return v < a ? 1 : v <= b ? 2 : 3;
  }
  const NOMES_ESCALAO = ['', 'Em conta', 'Médio', 'Mais caro'];
  // Custo de cada refeição, de cada dia e do plano. Restos contam na refeição em que se comem;
  // marmitas na refeição em que se fazem. O que já há em casa não conta (como na lista).
  function custos(pratos, pessoasTodas, plano, restaurantes) {
    const porId = Object.fromEntries(pratos.map(p => [p.id, p]));
    const porcao = Object.fromEntries(pessoasTodas.map(p => [p.id, +p.porcao || 1]));
    const itens = plano.itens || [];
    const rest = Object.fromEntries((restaurantes || []).map(r => [r.id, r]));
    const porRef = {}, porDia = {};
    let compras = 0, takeaway = 0, doses = 0;
    for (const r of plano.refeicoes) {
      const n = r.pessoas.reduce((s, id) => s + (porcao[id] || 1), 0);
      let v = 0, tipo = 'casa';
      if (r.estado === 'cozinhar' || r.estado === 'restos') {
        v = custoPrato(porId[r.pratoId], itens) * (n + (r.estado === 'cozinhar' ? +r.marmitas || 0 : 0)) + custoPrato(porId[r.sopaId], itens) * (n + (+r.marmitas || 0));
        compras += v; doses += n;
      } else if (r.estado === 'takeaway') { v = +rest[r.restauranteId]?.custo || 0; takeaway += v; tipo = 'takeaway'; }
      else tipo = 'fora';
      porRef[r.id] = { valor: v, tipo, porPessoa: n ? v / n : 0 };
      porDia[r.data] = (porDia[r.data] || 0) + v;
    }
    const dias = Object.keys(porDia).length || 1;
    return { porRef, porDia, compras, takeaway, total: compras + takeaway, porDiaMedio: (compras + takeaway) / dias, porDose: doses ? compras / doses : 0, dias };
  }

  // Repetir um plano anterior: o mesmo prato no mesmo dia da semana e refeição.
  function repetirDe(antigo, slots) {
    const porDia = {};
    for (const r of antigo.refeicoes) porDia[`${deIso(r.data).getDay()}|${r.tipo}`] = r;
    return slots.map(s => {
      const r = porDia[`${deIso(s.data).getDay()}|${s.tipo}`];
      if (!r) return s;
      return { ...s, pratoId: r.pratoId, sopaId: r.sopaId || null, sopa: !!r.sopaId, estado: ['takeaway', 'fora'].includes(r.estado) ? r.estado : undefined };
    });
  }
  // Rotinas que se aplicam a uma refeição (dia da semana 0-6 ou 'todos'; refeição almoco/jantar/ambas).
  const rotinasDe = (rotinas, data, tipo) => (rotinas || []).filter(r => (r.dia === 'todos' || (r.dia === 'fds' && fimDeSemana(data)) || (r.dia === 'uteis' && !fimDeSemana(data)) || (!['todos', 'fds', 'uteis'].includes(r.dia) && +r.dia === deIso(data).getDay())) && (r.refeicao === 'ambas' || r.refeicao === tipo));

  window.Plano = { ALERGIAS, NOMES_ALERGIAS, conflitos, avisoAlergia, sugestoesSoltos, seccaoSolto, kcalPrato, kcalRef, sugerir, planearSobras, custoPrato, escalao, NOMES_ESCALAO, custos, repetirDe, rotinasDe, iso, eSopa, porSopa, escolherSopas, lembretes, DIAS, LOJAS, ORDEM, proximosDias, nomeDia, interpretarTerEmConta, gerarPlano, alternativas, lista, textoWhatsApp, usa };
})();
