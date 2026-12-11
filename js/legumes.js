// Mais legumes: quantidade de legumes de cada prato, acompanhamentos sugeridos, legumes da época e contador semanal.
(function () {
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const L = 'Frutas e legumes';
  const META_PCT = 0.7; // meta da semana: 70% das refeições (10 de 14) com legumes
  const PORCAO_G = 175; // acompanhamento: cerca de 150 a 200 g por pessoa (metade do prato)
  const g = (nome, qtd = PORCAO_G) => ({ nome, qtd, unidade: 'g', seccao: L });
  const todos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const ACOMPANHAMENTOS = [
    { id: 'ac-brocolos', nome: 'Brócolos cozidos', epoca: [10, 11, 12, 1, 2, 3, 4], ingredientes: [g('Brócolos')] },
    { id: 'ac-feijao-verde', nome: 'Feijão verde cozido', epoca: [6, 7, 8, 9, 10], ingredientes: [g('Feijão verde')] },
    { id: 'ac-cenoura', nome: 'Cenouras salteadas', epoca: todos, ingredientes: [{ nome: 'Cenoura', qtd: 2, unidade: 'un', seccao: L }] },
    { id: 'ac-espinafres', nome: 'Espinafres salteados', epoca: [10, 11, 12, 1, 2, 3, 4], ingredientes: [g('Espinafres')] },
    { id: 'ac-grelos', nome: 'Grelos salteados', epoca: [11, 12, 1, 2, 3], ingredientes: [g('Grelos')] },
    { id: 'ac-abobora', nome: 'Abóbora assada', epoca: [9, 10, 11, 12], ingredientes: [g('Abóbora')] },
    { id: 'ac-courgette', nome: 'Courgette salteada', epoca: [5, 6, 7, 8, 9, 10], ingredientes: [{ nome: 'Courgette', qtd: 0.75, unidade: 'un', seccao: L }] },
    { id: 'ac-salada', nome: 'Salada de alface e tomate', epoca: [4, 5, 6, 7, 8, 9, 10], ingredientes: [{ nome: 'Alface', qtd: 0.25, unidade: 'un', seccao: L }, { nome: 'Tomate', qtd: 1, unidade: 'un', seccao: L }] },
    { id: 'ac-couve', nome: 'Couve salteada', epoca: [10, 11, 12, 1, 2, 3], ingredientes: [{ nome: 'Couve', qtd: 0.25, unidade: 'un', seccao: L }] },
  ];
  const porId = Object.fromEntries(ACOMPANHAMENTOS.map(a => [a.id, a]));
  const acompanhamento = id => porId[id] || null;

  // Gramas de legumes por pessoa num prato (sem batata, cebola, alho, ervas nem fruta).
  const NAO_CONTA = /batata|cebola|alho|salsa|coentro|hortela|louro|manjeric|limao|laranja|maca|banana|pera|fruta|morango|uva|kiwi|abacate|ananas|melao|melancia|cogumelo|pimenta/;
  function gramas(p) {
    if (!p) return 0;
    if (p._lg === undefined) p._lg = 0;
    let t = 0;
    for (const i of p.ingredientes || []) {
      if (i.seccao !== L || NAO_CONTA.test(norm(i.nome))) continue;
      t += i.unidade === 'g' ? +i.qtd || 0 : i.unidade === 'un' ? (+i.qtd || 0) * 100 : 0;
    }
    return t;
  }
  const temLegumes = p => gramas(p) >= 80;
  const sopaTemLegumes = p => gramas(p) >= 60;

  // Legumes da época: um bom palpite pelo nome do legume (mês 1 a 12).
  const EPOCA = [[/brocolo|couve|grelos|espinafre|nabo|agriao/, [10, 11, 12, 1, 2, 3, 4]], [/abobora/, [9, 10, 11, 12]], [/ervilha|fava|espargo/, [3, 4, 5, 6]], [/courgette|beringela|pimento|tomate|feijao verde|pepino/, [5, 6, 7, 8, 9, 10]], [/alface|cenoura|cebola|alho|batata/, todos]];
  function legumesDaEpoca(p) {
    const mes = new Date().getMonth() + 1, out = [];
    for (const i of p.ingredientes || []) {
      if (i.seccao !== L) continue;
      const n = norm(i.nome), r = EPOCA.find(([re]) => re.test(n));
      if (r && r[1] !== todos && r[1].includes(mes)) out.push(i.nome);
    }
    return out;
  }
  // Multiplicador para as sugestões: mais legumes e legumes da época contam mais.
  function bonus(p) {
    let w = 1;
    const q = gramas(p);
    if (q >= 150) w *= 1.5; else if (q >= 80) w *= 1.25;
    if (legumesDaEpoca(p).length) w *= 1.3;
    return w;
  }

  // Acompanhamento sugerido a um prato com poucos legumes: da época, sem repetir o do dia anterior.
  function sugerirAcomp(prato, anterior) {
    const mes = new Date().getMonth() + 1;
    const bons = ACOMPANHAMENTOS.filter(a => a.epoca.includes(mes) && a.id !== anterior);
    const lista = bons.length ? bons : ACOMPANHAMENTOS;
    return lista[Math.floor(Math.random() * lista.length)].id;
  }
  // Junta um acompanhamento de legumes a cada refeição cozinhada cujo prato tem poucos legumes.
  function juntarAcompanhamentos(refeicoes, porPrato) {
    let ant = null;
    for (const r of refeicoes) {
      if (r.estado !== 'cozinhar' || r.acompTirado) continue;
      const p = porPrato[r.pratoId];
      if (!p || temLegumes(p) || r.acompId) continue;
      r.acompId = ant = sugerirAcomp(p, ant);
    }
  }
  // Muda o acompanhamento de uma refeição para o seguinte da época (ou tira-o / repõe-no).
  function mudarAcomp(r, acao) {
    if (acao === 'tirar') { r.acompId = null; r.acompTirado = true; return; }
    r.acompTirado = false;
    const mes = new Date().getMonth() + 1;
    const lista = ACOMPANHAMENTOS.filter(a => a.epoca.includes(mes)), base = lista.length ? lista : ACOMPANHAMENTOS;
    const i = base.findIndex(a => a.id === r.acompId);
    r.acompId = base[(i + 1) % base.length].id;
  }

  // Esta refeição tem legumes? (prato, acompanhamento ou sopa com legumes)
  function refeicaoTemLegumes(r, porPrato) {
    if (!['cozinhar', 'restos'].includes(r.estado)) return false;
    if (temLegumes(porPrato[r.pratoId]) || (r.acompId && porId[r.acompId])) return true;
    return !!(r.sopaId && sopaTemLegumes(porPrato[r.sopaId]));
  }
  // Contador: X de Y refeições com legumes e se a meta foi cumprida.
  function contador(plano, pratos) {
    const pp = Object.fromEntries(pratos.map(p => [p.id, p]));
    const total = plano.refeicoes.length, com = plano.refeicoes.filter(r => refeicaoTemLegumes(r, pp)).length;
    const meta = Math.ceil(total * META_PCT);
    return { com, total, meta, ok: com >= meta };
  }

  window.Legumes = { ACOMPANHAMENTOS, PORCAO_G, acompanhamento, gramas, temLegumes, legumesDaEpoca, bonus, juntarAcompanhamentos, mudarAcomp, contador, refeicaoTemLegumes };
})();
