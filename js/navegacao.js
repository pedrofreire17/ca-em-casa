// Navegação por separadores, render() geral, ajudantes de pessoas, rascunho do plano, botão «voltar» do telemóvel.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  /* ---------- Navegação ---------- */
  function mudarTab(t, inicial) {
    if (modoLoja && t !== 'compras') { modoLoja = false; document.documentElement.classList.remove('em-loja'); ligarEcra(false); }
    tab = t;
    document.querySelectorAll('.menu button[data-tab]').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    render();
    window.scrollTo(0, 0);
    if (inicial) history.replaceState({ tab, passo: passoAtual }, ''); else guardarNav();
  }
  let escolherCasa = false; // ecrã "Quem está a usar?"
  function render() {
    aplicarDefinicoes();
    document.documentElement.classList.toggle('a-escolher', escolherCasa);
    const barra = document.getElementById('perfil-barra');
    if (barra) barra.innerHTML = escolherCasa || modoLoja ? '' : chipCasa();
    if (escolherCasa) { renderEscolherCasa(); return; }
    ({ inicio: renderInicio, pratos: renderPratos, compras: renderCompras, mais: renderMais })[tab]();
  }

  /* ---------- Planeamento guiado (5 passos) e acompanhamento ---------- */
  const PASSOS = ['Quem come', 'Ter em conta', 'Plano', 'Supermercado', 'Lista'];
  const ESTADOS = { cozinhar: 'Cozinhar', takeaway: 'Take away', fora: 'Comer fora', restos: 'Restos' };
  const NOME_REF = { almoco: 'Almoço', jantar: 'Jantar' };
  let rascunho = null; // passos 1 e 2, antes de existir plano
  let passoAtual = null; // 1..5 enquanto se planeia; null = acompanhamento

  const pessoasPorId = () => Object.fromEntries(Store.get().pessoas.map(p => [p.id, p]));
  const pratoPorId = id => Store.get().pratos.find(p => p.id === id);
  const nomesPessoas = ids => { const m = pessoasPorId(); const n = ids.map(id => m[id]?.nome).filter(Boolean); return n.length <= 4 ? n.join(', ').replace(/, ([^,]*)$/, ' e $1') : `${n.length} pessoas`; };

  const CORES_PESSOA = ['#2456e6', '#c2410c', '#6d5a2e', '#2f7d5b', '#7c3aed', '#db2777', '#0e7490', '#a16207', '#4d7c0f', '#be123c'];
  const iniciais = n => { const w = String(n).trim().split(/\s+/); return w.length > 1 ? (w[0][0] + w[w.length - 1][0]).toUpperCase() : w[0].slice(0, 2); };
  function avatar(id, extra = '') {
    const ps = Store.get().pessoas, i = ps.findIndex(p => p.id === id), p = ps[i];
    if (!p) return '';
    return `<span class="av ${extra}" style="--c:${CORES_PESSOA[i % CORES_PESSOA.length]}" title="${esc(p.nome)}" aria-hidden="true">${esc(iniciais(p.nome))}</span>`;
  }
  const avatares = (ids, max = 4) => `<span class="avs">${ids.slice(0, max).map(id => avatar(id)).join('')}${ids.length > max ? `<span class="av mais">+${ids.length - max}</span>` : ''}</span>`;
  const chave = (d, t) => `${d}|${t}`;
  const APPS_ENTREGA = { glovo: ['Glovo', 'https://glovoapp.com/pt/pt/'], uber: ['Uber Eats', 'https://www.ubereats.com/pt'], bolt: ['Bolt Food', 'https://food.bolt.eu/pt-PT/'] };
  const restPorId = id => Store.get().restaurantes.find(r => r.id === id);
  // Botões para encomendar: ligar e abrir a app de entregas (não há encomenda dentro da app: estas apps não deixam).
  function botoesEncomenda(rest) {
    if (!rest) return '';
    return `${rest.telefone ? `<a class="btn pri" href="tel:${esc(rest.telefone.replace(/[^+\d]/g, ''))}">📞 Ligar</a>` : ''}${rest.app && APPS_ENTREGA[rest.app] ? `<a class="btn" target="_blank" rel="noopener" href="${APPS_ENTREGA[rest.app][1]}">Abrir ${APPS_ENTREGA[rest.app][0]}</a>` : ''}`;
  }
  const DIAS_SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const ACOES = { assado: 'É assado com batatas', pessoas: 'Vêm também…', sopa: 'Há sopa', nao: 'Não planear', peixe: 'É peixe', carne: 'É carne', vegetariano: 'É vegetariano', takeaway: 'É take away', prato: 'Prato fixo…' };
  function textoRotina(r) {
    const quando = r.dia === 'todos' ? 'Todos os dias' : r.dia === 'fds' ? 'Ao fim de semana' : r.dia === 'uteis' ? 'Nos dias úteis' : `${DIAS_SEM[+r.dia]}${['0', '6'].includes(String(r.dia)) ? '' : '-feira'}`;
    const ref = r.refeicao === 'ambas' ? 'ao almoço e ao jantar' : r.refeicao === 'almoco' ? 'ao almoço' : 'ao jantar';
    const o = r.acao === 'pessoas' ? `vêm ${nomesPessoas(r.pessoas || []) || 'ninguém'}` : r.acao === 'prato' ? (pratoPorId(r.pratoId)?.nome || 'prato apagado') : ACOES[r.acao].toLowerCase();
    return `${quando} ${ref}: ${o}`;
  }
  function novoRascunho() {
    const base = Store.get().pessoas.filter(p => p.porDefeito).map(p => p.id);
    const slots = {};
    for (const d of Plano.proximosDias(14)) for (const t of ['almoco', 'jantar']) slots[chave(d, t)] = { ativo: true, pessoas: [...base], sopa: false };
    aplicarRotinas(slots);
    return { slots, dias: Plano.proximosDias(7), terEmConta: '' };
  }
  // Rotinas de pessoas, sopa e "não planear" entram logo no passo 1 (também quando se cria uma rotina a meio).
  function aplicarRotinas(slots) {
    const { rotinas } = Store.get();
    for (const [k, s] of Object.entries(slots)) {
      const [d, t] = k.split('|');
      for (const r of Plano.rotinasDe(rotinas, d, t)) {
        if (r.acao === 'pessoas') s.pessoas = [...new Set([...s.pessoas, ...(r.pessoas || [])])];
        else if (r.acao === 'sopa') s.sopa = true;
        else if (r.acao === 'nao') s.ativo = false;
      }
    }
  }
  function rascunhoDoPlano(pl) {
    const r = novoRascunho();
    for (const k in r.slots) r.slots[k].ativo = false;
    for (const x of pl.refeicoes) r.slots[chave(x.data, x.tipo)] = { ativo: true, pessoas: [...x.pessoas], sopa: !!(x.querSopa || x.sopaId) };
    const datas = [...new Set(pl.refeicoes.map(x => x.data))].filter(d => r.slots[chave(d, 'almoco')]);
    if (datas.length) r.dias = Plano.proximosDias(14).filter(d => datas.includes(d));
    r.terEmConta = pl.terEmConta || '';
    return r;
  }
  const chipCasa = () => { const p = Casas.perfil(); return `<button class="casa-chip" id="mudar-casa" aria-label="${esc(p ? p.nome + ', ' : '')}${esc(nomeCasaAtual())}. Mudar de perfil">${p ? avatarNome(p.nome, Math.max(0, Casas.perfis().findIndex(x => x.id === p.id))) : ic('casa', '🏠', 'mini')}<span class="chip-txt"><b>${esc(p ? p.nome : 'Escolher perfil')}</b> · ${esc(nomeCasaAtual())}</span><span class="chip-mudar">Mudar</span></button>`; };
  function cabPassos(n) {
    return `<div class="cab"><h1 class="over">Planear · passo ${n} de 5: ${PASSOS[n - 1]}</h1>
      <ol class="passos" aria-label="Passos">${PASSOS.map((t, i) => i + 1 < n
        ? `<li class="feito"><button class="passo-b" data-ir-passo="${i + 1}" aria-label="Voltar ao passo ${i + 1}: ${t}"><span>✓</span>${t}</button></li>`
        : `<li ${i + 1 === n ? 'aria-current="step"' : ''}><span>${i + 1}</span>${t}</li>`).join('')}</ol></div>`;
  }

  function renderInicio() {
    const plano = Store.get().plano;
    if (passoAtual == null && (!plano || plano.passo !== 'feito')) passoAtual = plano ? plano.passo : 1;
    if (passoAtual == null) return renderAcompanhamento();
    if (passoAtual <= 2 && !rascunho) rascunho = novoRascunho();
    ({ 1: passo1, 2: passo2, 3: passo3, 4: passo4, 5: passo5 })[passoAtual]();
  }
  // Botão "voltar" do telemóvel: recua um passo ou fecha a folha aberta, em vez de sair da app.
  let ignorarPop = false;
  function guardarNav() { history.pushState({ tab, passo: passoAtual }, ''); }
  function abrirFolha() { if (!folha.open) { folha.showModal(); history.pushState({ tab, passo: passoAtual, folha: true }, ''); } }
  window.addEventListener('popstate', e => {
    if (ignorarPop) { ignorarPop = false; return; }
    if (folha.open) { folha.dataset.porVoltar = '1'; folha.close(); return; }
    const st = e.state || { tab: 'inicio', passo: passoAtual };
    tab = st.tab || 'inicio';
    passoAtual = st.passo ?? null;
    if (tab === 'inicio' && passoAtual != null && passoAtual <= 2 && !rascunho) rascunho = Store.get().plano ? rascunhoDoPlano(Store.get().plano) : novoRascunho();
    if (tab === 'inicio' && passoAtual >= 3 && !Store.get().plano) passoAtual = 1;
    document.querySelectorAll('.menu button[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    render(); window.scrollTo(0, 0);
  });
  function irPara(n) {
    passoAtual = n; pintar = null;
    if (n >= 3) Store.mudarPlanoNav(p => { if (p.passo !== 'feito') p.passo = n; });
    tab = 'inicio';
    document.querySelectorAll('.menu button[data-tab]').forEach(b => b.dataset.tab === 'inicio' ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    render();
    window.scrollTo(0, 0);
    guardarNav();
  }
