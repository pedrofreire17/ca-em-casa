// Cópia de segurança e «Quem está a usar?»: perfis, casas, editar perfil.
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  /* ---------- Cópia de segurança ---------- */
  const DIA_MS = 864e5;
  function textoCopia() {
    const { definicoes: d, ...dados } = JSON.parse(JSON.stringify(Store.get()));
    return JSON.stringify({ app: 'ca-em-casa', formato: 1, criada: new Date().toISOString(), dados }, null, 1);
  }
  function nomeCopia() { return `ca-em-casa-copia-${Plano.iso(new Date())}.json`; }
  async function guardarCopia(enviar) {
    const txt = textoCopia(), nome = nomeCopia();
    const fich = new File([txt], nome, { type: 'application/json' });
    if (enviar && navigator.canShare && navigator.canShare({ files: [fich] })) {
      try { await navigator.share({ files: [fich], title: 'Cópia de segurança Cá em casa' }); }
      catch (e) { if (e.name === 'AbortError') return; }
    } else {
      const url = URL.createObjectURL(fich), a = document.createElement('a');
      a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    Store.definir('ultimaCopia', Date.now());
    toast(enviar ? 'Cópia pronta a enviar' : 'Cópia guardada nas transferências');
  }
  function lerCopia(texto) {
    let j; try { j = JSON.parse(texto); } catch (e) { return null; }
    const d = j && j.app === 'ca-em-casa' ? j.dados : null;
    return d && Array.isArray(d.pratos) && Array.isArray(d.pessoas) ? { dados: d, criada: j.criada } : null;
  }
  async function reporCopia(ficheiro) {
    if (!ficheiro) return;
    if (ficheiro.size > 5e6) { toast('Este ficheiro não é uma cópia da app'); return; }
    const c = lerCopia(await ficheiro.text());
    if (!c) { toast('Este ficheiro não é uma cópia da app'); return; }
    const quando = c.criada ? new Date(c.criada).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }) : 'uma data antiga';
    const ok = await confirmar('Repor esta cópia?', `A cópia é de ${quando}. Os pratos, o plano e as listas de agora são trocados pelos da cópia${Sync.ligado() ? ', também nos telemóveis da família' : ''}. Pode desfazer logo a seguir.`, 'Sim, repor', 'Não');
    if (!ok) return;
    Store.repor(c.dados);
    toast('Cópia reposta');
  }
  function precisaCopia() {
    const d = Store.get().definicoes, agora = Date.now();
    if (!d.copiaDesde) { Store.definir('copiaDesde', agora); return false; }
    if (d.lembrarCopia && agora < d.lembrarCopia) return false;
    return agora - (d.ultimaCopia || d.copiaDesde) > 30 * DIA_MS;
  }
  function htmlCopia() {
    const u = Store.get().definicoes.ultimaCopia;
    return `<p style="margin:0">Guarda tudo (pratos, receitas, plano, listas, preferidos) num ficheiro. Se mudarem de telemóvel ou algo correr mal, podem repor a cópia.</p>
      <p class="mute" style="margin:0">${u ? `Última cópia: ${esc(new Date(u).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }))}.` : 'Ainda não guardaram nenhuma cópia neste telemóvel.'} A app lembra uma vez por mês.</p>
      <div class="acoes"><button class="btn pri" id="copia-guardar">Guardar uma cópia</button>${'share' in navigator ? '<button class="btn" id="copia-enviar">Enviar cópia (WhatsApp, email…)</button>' : ''}
      <label class="btn" for="copia-ficheiro">Repor uma cópia</label><input type="file" id="copia-ficheiro" accept=".json,application/json" hidden></div>`;
  }

  /* ---------- Perfis e casas: "Quem está a usar?" ---------- */
  const avatarNome = (nome, i, cls = '') => `<span class="av ${cls}" style="--c:${CORES_PESSOA[i % CORES_PESSOA.length]}" aria-hidden="true">${esc(iniciais(nome))}</span>`;
  const nomeCasaAtual = () => Casas.casa().nome;
  const listaNomes = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : (a[0] || '');
  function renderEscolherCasa() {
    const casas = Casas.lista(), nomeDe = id => casas.find(c => c.id === id)?.nome || '';
    if (escolherCasa === 'perfis' || escolherCasa === true) {
      const perfis = Casas.perfis();
      ecra.innerHTML = `<div class="pag escolher-casa">
        <h1 class="t">Quem está a usar?</h1>
        <div class="casas-g">${perfis.map((p, i) => `<button class="casa-b perfil-b ${Casas.perfil()?.id === p.id ? 'atual' : ''}" data-perfil="${esc(p.id)}">
            ${avatarNome(p.nome, i, 'grande')}<b>${esc(p.nome)}</b><small>${esc(listaNomes(p.casas.map(nomeDe))) || 'Sem casa'}</small></button>`).join('')}
          <button class="casa-b nova" id="perfil-novo"><span class="av mais grande">+</span><b>Novo perfil</b><small>Para mais alguém</small></button>
        </div>
      </div>`;
      return;
    }
    const p = Casas.perfis().find(x => x.id === escolherCasa.perfil);
    ecra.innerHTML = `<div class="pag escolher-casa">
      <h1 class="t">Olá, ${esc(p?.nome || '')}!</h1>
      <p class="mute">Que casa vão planear?</p>
      <div class="casas-g">${(p?.casas || []).map(id => casas.find(c => c.id === id)).filter(Boolean).map(c => `<button class="casa-b ${c.id === Casas.atual() ? 'atual' : ''}" data-casa="${esc(c.id)}">
          <span class="casa-avs">${c.pessoas.slice(0, 4).map((x, i) => avatarNome(x.nome, i)).join('') || ic('casa', '🏠')}</span>
          <b>${esc(c.nome)}</b><small>${esc(listaNomes(c.pessoas.map(x => x.nome).slice(0, 4))) || 'Ainda sem pessoas'}${c.partilhada ? ' · partilhada' : ''}</small>
        </button>`).join('')}
        <button class="casa-b nova" id="casa-nova"><span class="casa-avs"><span class="av mais">+</span></span><b>Nova casa</b><small>Para planear outra casa</small></button>
      </div>
      <button class="btn" id="voltar-perfis">← Outra pessoa</button>
    </div>`;
  }
  function fimEscolha() { escolherCasa = false; render(); window.scrollTo(0, 0); if (!Store.get().definicoes.vistoGuia) abrirGuia(0); }
  function escolherPerfil(id) {
    const p = Casas.perfis().find(x => x.id === id);
    if (!p) return;
    if (!p.casas.length) { editarPerfil(id); return; }
    if (p.casas.length === 1) { if (!Casas.entrar(p.id, p.casas[0])) fimEscolha(); return; }
    escolherCasa = { perfil: p.id }; render(); window.scrollTo(0, 0);
  }
  function escolherCasaId(id) {
    const perfil = escolherCasa && escolherCasa.perfil ? escolherCasa.perfil : undefined;
    if (!Casas.entrar(perfil, id)) fimEscolha();
  }
  function editarPerfil(id) {
    const p = id ? Casas.perfis().find(x => x.id === id) : { nome: '', casas: [] };
    const casas = Casas.lista();
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-perfil"><div class="corpo">
      <h2 class="t">${id ? 'Editar perfil' : 'Novo perfil'}</h2>
      <label class="campo">Nome<input id="perfil-nome" required maxlength="30" value="${esc(p.nome)}" placeholder="Ex.: Edgar"></label>
      <div class="campo" style="font-weight:800">Casas que planeia</div>
      <div class="linhas" style="margin:0">${casas.map(c => `<label class="linha"><span>${esc(c.nome)}</span><input type="checkbox" data-perfil-casa="${esc(c.id)}" ${p.casas.includes(c.id) ? 'checked' : ''}></label>`).join('')}</div>
      <label class="campo">Ou uma casa nova <span class="mute" style="font-weight:600">(opcional)</span><input id="perfil-casa-nova" maxlength="40" placeholder="Ex.: Casa do Pedro"></label>
      <div class="acoes">${id ? '<button type="button" class="btn perigo" data-acao="apagar">Apagar perfil</button>' : ''}<button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Guardar</button></div>
    </div></form>`;
    folha.onclick = e => {
      const a = e.target.closest('[data-acao]')?.dataset.acao;
      if (a === 'fechar') folha.close();
      else if (a === 'apagar') confirmar(`Apagar o perfil ${p.nome}?`, 'As casas e os seus dados ficam iguais. Só deixa de aparecer este perfil.', 'Sim, apagar', 'Não').then(ok => { if (ok) { Casas.removerPerfil(id); render(); toast('Perfil apagado', false); } });
    };
    folha.onsubmit = e => {
      e.preventDefault();
      const nome = $('#perfil-nome').value.trim();
      if (!nome) return;
      const sel = [...folha.querySelectorAll('[data-perfil-casa]:checked')].map(x => x.dataset.perfilCasa);
      const nova = $('#perfil-casa-nova').value.trim();
      if (!sel.length && !nova) { toast('Escolham pelo menos uma casa', false); return; }
      if (nova) { const c = Casas.criar({ nome: nova, pessoas: [nome], definicoes: { ...Store.get().definicoes, vistoGuia: true, avisos: false } }); if (c) sel.push(c); }
      Casas.guardarPerfil({ id, nome, casas: sel });
      folha.close(); toast(id ? 'Perfil guardado' : `Perfil de ${nome} criado`, false);
    };
    abrirFolha();
  }
  function novaCasa() {
    const d = Store.get().definicoes, perfilId = escolherCasa && escolherCasa.perfil;
    folha.innerHTML = `<form class="folha" style="padding-top:18px" id="f-casa"><div class="corpo">
      <h2 class="t">Nova casa</h2>
      <p class="mute" style="margin:0">Uma casa nova tem o seu plano, pratos e lista de compras. As outras casas ficam iguais.</p>
      <label class="campo">Nome da casa<input id="casa-nome" required maxlength="40" placeholder="Ex.: Casa do Pedro"></label>
      <label class="campo">Quem come lá normalmente<input id="casa-pessoas" placeholder="Ex.: Pedro, Xana"><span class="mute" style="font-weight:600">Nomes separados por vírgulas. Podem juntar mais depois.</span></label>
      <div class="acoes"><button type="button" class="btn" data-acao="fechar">Cancelar</button><button class="btn pri">Criar e abrir</button></div>
    </div></form>`;
    folha.onclick = e => { if (e.target.closest('[data-acao=fechar]')) folha.close(); };
    folha.onsubmit = e => {
      e.preventDefault();
      const nome = $('#casa-nome').value.trim();
      if (!nome) return;
      const pessoas = $('#casa-pessoas').value.split(/,|\se\s/).map(x => x.trim()).filter(Boolean).slice(0, 12);
      const id = Casas.criar({ nome, pessoas, definicoes: { ...d, vistoGuia: true, avisos: false } });
      if (!id) { toast('Não foi possível criar a casa', false); return; }
      if (perfilId) { const p = Casas.perfis().find(x => x.id === perfilId); if (p && !p.casas.includes(id)) Casas.guardarPerfil({ ...p, casas: [...p.casas, id] }); }
      folha.close();
      Casas.entrar(perfilId || undefined, id);
    };
    abrirFolha();
  }
  function htmlCasas() {
    const casas = Casas.lista(), atual = Casas.atual(), perfis = Casas.perfis(), nomeDe = id => casas.find(c => c.id === id)?.nome || '';
    return `<h2 class="sub t" id="perfis">Perfis e casas</h2>
      <div class="bloco">
        <p style="margin:0">Este telemóvel entra sempre com o último perfil escolhido. Para mudar, toquem em «Mudar», em cima. Cada perfil abre as suas casas.${Casas.perfil() ? ` Agora: <b>${esc(Casas.perfil().nome)}</b> na <b>${esc(nomeCasaAtual())}</b>.` : ''}</p>
        <button class="btn pri full" data-mudar-perfil="1">Mudar de pessoa ou de casa</button>
        <div class="linhas" style="margin:0">${perfis.map((p, i) => `<div class="linha"><span style="display:flex;gap:10px;align-items:center">${avatarNome(p.nome, i)}<span><span class="nome">${esc(p.nome)}</span><br><span class="mute">${esc(listaNomes(p.casas.map(nomeDe))) || 'Sem casa'}</span></span></span><button class="btn" style="min-height:44px" data-editar-perfil="${esc(p.id)}">Editar</button></div>`).join('')}</div>
        <button class="btn full" id="perfil-novo">+ Novo perfil</button>
        <h3 class="t" style="margin:8px 0 0">Esta casa</h3>
        <form id="f-nome-casa" class="add" style="margin:0"><input id="nome-casa" maxlength="40" value="${esc(nomeCasaAtual())}" aria-label="Nome desta casa"><button class="btn">Mudar o nome</button></form>
        ${casas.length > 1 ? `<h3 class="t" style="margin:8px 0 0">Outras casas neste telemóvel</h3><div class="linhas" style="margin:0">${casas.filter(c => c.id !== atual).map(c => `<div class="linha"><span><span class="nome">${esc(c.nome)}</span><br><span class="mute">${esc(listaNomes(c.pessoas.map(p => p.nome).slice(0, 4)))}</span></span><div class="ops"><button class="btn pri" style="min-height:44px" data-casa="${esc(c.id)}">Abrir</button><button class="btn perigo" style="min-height:44px" data-rm-casa="${esc(c.id)}">Tirar</button></div></div>`).join('')}</div>` : ''}
        <button class="btn full" id="casa-nova">+ Nova casa</button>
      </div>`;
  }
