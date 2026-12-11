// Pedidos por voz ou escrita (desligado por agora; VOZ = false em arranque.js).
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  /* ---------- Voz: fala ou escrita, com comandos simples já a funcionar ----------
     Na fase 5 os pedidos que estas regras não percebem passam para o assistente (Claude). */
  const Reconhecer = window.SpeechRecognition || window.webkitSpeechRecognition;
  const DIAS_VOZ = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
  function diaDoTexto(t) {
    const hoje = new Date(), d = n => Plano.iso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n));
    if (/depois de amanha/.test(t)) return d(2);
    if (/amanha/.test(t)) return d(1);
    if (/hoje|logo|esta noite/.test(t)) return d(0);
    for (const [k, v] of Object.entries(DIAS_VOZ)) if (new RegExp(`\\b${k}`).test(t)) { for (let i = 0; i < 7; i++) if (new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i).getDay() === v) return d(i); }
    return null;
  }
  function refeicaoDoTexto(t, plano) {
    const data = diaDoTexto(t), tipo = /almoc/.test(t) ? 'almoco' : /jant/.test(t) ? 'jantar' : null;
    const hojeIso = Plano.iso(new Date()), agora = new Date().getHours();
    let cands = plano.refeicoes.filter(r => (!data || r.data === data) && (!tipo || r.tipo === tipo));
    if (!data) cands = cands.filter(r => r.data > hojeIso || (r.data === hojeIso && (r.tipo === 'jantar' || agora < 16)));
    return cands[0] || null;
  }
  const quandoTxt = r => `${r.data === Plano.iso(new Date()) ? 'hoje' : Plano.nomeDia(r.data, true).toLowerCase()} ao ${NOME_REF[r.tipo].toLowerCase()}`;
  function interpretar(original) {
    const t = norm(original).replace(/[.!?]/g, ' ').replace(/\s+/g, ' ').trim();
    const { plano, pessoas } = Store.get();
    if (!t) return { msg: 'Não ouvi nada. Tente outra vez.' };
    // Lista de compras
    let m = t.match(/^(?:acrescenta|acrescentar|junta|juntar|poe|por|adiciona|adicionar|comprar|falta|faltam)\s+(?:a |o |os |as )?(.+?)(?:\s+(?:a|na|para a) lista)?$/);
    if (m) {
      if (!plano) return { msg: 'Ainda não há plano nem lista. Comece por planear.' };
      const coisas = m[1].split(/,| e /).map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1));
      Store.mudarPlano(pl => { pl.extras = [...(pl.extras || []), ...coisas]; });
      return { msg: `Juntei à lista: ${coisas.join(', ')}.` };
    }
    if (!plano) return { msg: 'Ainda não há plano. Comece por "Quem come" no Início.' };
    const r = refeicaoDoTexto(t, plano);
    // O que há para comer
    if (/(o que|que) (e|ha|vamos comer|temos)|qual e o (almoco|jantar)/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição no plano.' };
      const p = pratoPorId(r.pratoId), sopa = r.sopaId && pratoPorId(r.sopaId);
      return { msg: `${quandoTxt(r)[0].toUpperCase() + quandoTxt(r).slice(1)}: ${r.estado === 'cozinhar' ? p?.nome : ESTADOS[r.estado]}${sopa ? `, com ${sopa.nome.toLowerCase()}` : ''}. Comem ${nomesPessoas(r.pessoas)}.` };
    }
    // Já está feito
    if (/ja (esta|estao) feit|ja comemos|ja fizemos|marca(r)? como feit/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      if (!r.feito) marcarFeito(r.id);
      return { msg: `Marquei ${quandoTxt(r)} como feito. Bom proveito!` };
    }
    // Pessoas: "amanhã vem a Filipa jantar", "a Xana não vem no domingo"
    const nomes = pessoas.filter(p => new RegExp(`\\b${norm(p.nome)}\\b`).test(t) || (p.id === 'pai' && /\bpai\b/.test(t)) || (p.id === 'mae' && /\bmae\b/.test(t)));
    if (nomes.length && /\b(vem|vêm|veem|vao|vai|come|comem|tambem|janta|almoca|nao vem|nao vao|nao come|nao comem)\b/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição no plano. Diga o dia e se é almoço ou jantar.' };
      const tirar = /\bnao\b/.test(t);
      Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === r.id); const ids = nomes.map(p => p.id); x.pessoas = tirar ? x.pessoas.filter(i => !ids.includes(i)) : [...new Set([...x.pessoas, ...ids])]; });
      return { msg: `${tirar ? 'Tirei' : 'Juntei'} ${nomes.map(p => p.nome).join(' e ')} ${tirar ? 'de' : 'a'} ${quandoTxt(r)}. A lista de compras já foi ajustada.` };
    }
    // Sopa
    if (/\bsopa\b/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      const quer = !/\bsem sopa\b|\bnao\b/.test(t);
      Store.mudarPlano(pl => { const x = pl.refeicoes.find(y => y.id === r.id); Plano.porSopa(Store.get().pratos, pl, x, quer); });
      const x = Store.get().plano.refeicoes.find(y => y.id === r.id);
      return { msg: quer ? `Pus ${(pratoPorId(x.sopaId)?.nome || 'sopa').toLowerCase()} ${quandoTxt(r)}.` : `Tirei a sopa ${quandoTxt(r)}.` };
    }
    // Take away
    if (/take ?away|encomendar|pedir comida|comida de fora/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      Store.mudarPlano(pl => { pl.refeicoes.find(y => y.id === r.id).estado = 'takeaway'; });
      return { msg: `Marquei ${quandoTxt(r)} como take away.`, depois: () => abrirRefeicao(r.id) };
    }
    // Trocar
    if (/troca|trocar|mudar|outro prato|outra coisa|nao me apetece|nao apetece/.test(t)) {
      if (!r) return { msg: 'Não encontrei essa refeição.' };
      return { msg: `Aqui estão 3 ideias para ${quandoTxt(r)}.`, depois: () => trocarRefeicao(r.id) };
    }
    return { msg: 'Ainda não percebi esse pedido. Experimente um dos exemplos. Quando a voz inteligente estiver ligada, vai perceber muito mais.' };
  }
  function abrirVoz(resposta = '') {
    const exemplos = ['O que é o jantar de hoje?', 'Amanhã vem a Filipa jantar', 'Troca o almoço de sexta', 'Sopa ao jantar de amanhã', 'Acrescenta leite e fruta', 'Já está feito'];
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-voz"><div class="corpo">
      <h2 class="t">Peça à app</h2>
      ${Reconhecer ? `<button type="button" class="voz-mic" id="voz-ouvir" aria-label="Tocar e falar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg></button>
        <p class="mute" id="voz-estado" style="margin:0;text-align:center">Toque no microfone e fale</p>` : '<p class="mute" style="margin:0">Este navegador não deixa falar com a app. Escreva o pedido, ou use o microfone do teclado.</p>'}
      ${resposta ? `<div class="voz-resp" role="status">${esc(resposta)}</div>` : ''}
      <label class="campo">Ou escreva<input id="voz-txt" placeholder="Ex.: amanhã vem a Xana jantar" autocomplete="off"></label>
      <button class="btn pri">Fazer</button>
      <h3 class="t">Exemplos</h3>
      <div class="etq-sel">${exemplos.map(x => `<button type="button" class="chip" data-voz-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <button type="button" class="btn full" data-acao="fechar">Fechar</button>
    </div></form>`;
    const executar = texto => {
      const out = interpretar(texto);
      if (out.depois) { out.depois(); toast(out.msg); } else abrirVoz(`«${texto}» · ${out.msg}`);
    };
    folha.onsubmit = e => { e.preventDefault(); const v = $('#voz-txt').value.trim(); if (v) executar(v); };
    folha.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.acao === 'fechar') folha.close();
      else if (b.dataset.vozEx) executar(b.dataset.vozEx);
      else if (b.id === 'voz-ouvir') {
        const rec = new Reconhecer(); rec.lang = 'pt-PT'; rec.interimResults = true;
        b.classList.add('a-ouvir'); $('#voz-estado').textContent = 'A ouvir…';
        rec.onresult = ev => { const r = ev.results[ev.results.length - 1]; $('#voz-txt').value = r[0].transcript; if (r.isFinal) executar(r[0].transcript); };
        rec.onerror = ev => { b.classList.remove('a-ouvir'); $('#voz-estado').textContent = ev.error === 'not-allowed' ? 'Sem autorização para o microfone. Pode escrever o pedido.' : 'Não ouvi bem. Toque outra vez.'; };
        rec.onend = () => b.classList.remove('a-ouvir');
        rec.start();
      }
    };
    abrirFolha();
  }
