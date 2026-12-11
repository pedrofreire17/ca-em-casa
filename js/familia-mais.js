// Partilha da família, convites, avisos, ajuda, guia inicial e o separador «Mais».
// Parte da app (scripts clássicos partilham o mesmo espaço; ver CLAUDE.md).
  /* ---------- A família: partilhar os dados entre telemóveis ---------- */
  function textoEstado() {
    const e = Sync.estado(), u = Sync.ultimaVez();
    if (e === 'ok') return { cls: 'ok', txt: u ? `Tudo partilhado · ${u.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}` : 'Tudo partilhado' };
    if (e === 'a-ligar') return { cls: '', txt: 'A partilhar…' };
    if (e === 'sem-rede') return { cls: 'aviso', txt: 'Sem rede. Fica guardado aqui e segue quando a rede voltar.' };
    if (e === 'erro') return { cls: 'aviso', txt: 'Não foi possível partilhar agora. Tenta outra vez daqui a pouco.' };
    return { cls: '', txt: '' };
  }
  function htmlFamilia() {
    if (!Sync.ligado()) return `<h2 class="sub t" id="familia">A família</h2>
      <div class="bloco">
        <p style="margin:0">Partilhar o plano e a lista entre os telemóveis da família. O que um muda, os outros veem.</p>
        <button class="btn pri full" id="fam-criar">Partilhar com a família</button>
        <form id="f-fam-codigo" style="display:grid;gap:8px"><label class="campo">Já têm uma casa? Código do convite<input id="fam-codigo" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Ex.: k7m2p9…"></label><button class="btn full">Entrar</button></form>
      </div>`;
    const st = textoEstado(), quem = Sync.quem();
    const p = Store.get().pessoas.find(x => x.id === quem);
    return `<h2 class="sub t" id="familia">A família</h2>
      <div class="bloco">
        <p class="fam-estado ${st.cls}" role="status"><span class="ponto"></span>${esc(st.txt)}</p>
        ${p ? `<p class="mute" style="margin:0">Este telemóvel é do(a) ${esc(p.nome)}.</p>` : ''}
        <a class="btn full" style="background:#15803d;color:#fff" target="_blank" rel="noopener" id="fam-convite" href="https://wa.me/?text=${encodeURIComponent('Abre este link para teres o plano das refeições no teu telemóvel (Cá em casa):\n' + Sync.link())}">Convidar por WhatsApp</a>
        <button class="btn full" id="fam-copiar">Copiar link do convite</button>
        <details class="mais-op"><summary class="t">Mais opções</summary>
          <p class="mute">Código da casa: <code class="codigo">${esc(Sync.codigo())}</code></p>
          <button class="btn full" id="fam-agora">Partilhar agora</button>
          <button class="btn perigo full" id="fam-sair">Deixar de partilhar neste telemóvel</button>
        </details>
      </div>`;
  }
  async function criarCasa() {
    try { await Sync.criar(); toast('A casa está pronta. Agora convida a família.', false); }
    catch (e) { toast('Sem ligação. Tenta outra vez com rede.', false); }
    render();
  }
  // Ecrã de quem abre o link do convite: escolhe quem é e entra.
  async function abrirConvite(codigo, remotas) {
    if (!remotas) {
      folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo"><h2 class="t">Juntar-se à família</h2><p class="mute" style="margin:0">A abrir o convite…</p></div></div>`;
      folha.onclick = null; if (!folha.open) abrirFolha();
      let dados = null;
      try { dados = await Sync.espreitar(codigo); } catch (e) { folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo"><h2 class="t">Sem ligação</h2><p style="margin:0">Para abrir o convite é preciso internet. Tentem outra vez com rede.</p><div class="acoes"><button type="button" class="btn pri" data-acao="fechar">Fechar</button></div></div></div>`; folha.onclick = ev => { if (ev.target.closest('[data-acao=fechar]')) folha.close(); }; return; }
      if (!dados) { Sync.limparLink(); folha.close(); toast('Este convite já não é válido. Peçam um novo.', false); setTimeout(desistirCasaVazia, 1500); return; }
      return abrirConvite(codigo, Array.isArray(dados.pessoas) && dados.pessoas.length ? dados.pessoas : Store.get().pessoas);
    }
    const ps = remotas;
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo">
      <h2 class="t">Juntar-se à família</h2>
      <p style="margin:0">Este telemóvel vai passar a ver o mesmo plano e a mesma lista que o resto da família.</p>
      <p class="t" style="margin:6px 0 0">Quem vai usar este telemóvel?</p>
      <div class="quem-sou">${ps.map((p, i) => `<button type="button" class="pessoa-b" data-sou="${esc(p.id)}">${avatarNome(p.nome, i)}<span>${esc(p.nome)}</span></button>`).join('')}</div>
      <div class="acoes"><button type="button" class="btn" data-acao="fechar">Agora não</button></div>
    </div></div>`;
    folha.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.acao === 'fechar') { Sync.limparLink(); folha.close(); desistirCasaVazia(); return; }
      if (b.dataset.sou) {
        b.disabled = true;
        let ok = false;
        try { ok = await Sync.entrar(codigo, b.dataset.sou); } catch (er) { toast('Sem ligação. Abre o link outra vez com rede.', false); b.disabled = false; return; }
        Sync.limparLink(); folha.close();
        toast(ok ? 'Pronto! Já estão a partilhar.' : 'Este convite já não é válido. Pede um novo.', false);
        if (ok) { passoAtual = null; mudarTab('inicio'); if (!Store.get().definicoes.vistoGuia) abrirGuia(0); }
      }
    };
    if (!folha.open) abrirFolha();
  }

  // Casa criada só para um convite que não chegou a ser aceite: volta à anterior e tira-a.
  function desistirCasaVazia() {
    if (Sync.ligado() || !Casas.varias() || Store.get().pessoas.length) return;
    const vazia = Casas.atual(), outra = Casas.perfil()?.casas.find(c => c !== vazia) || Casas.lista().find(c => c.id !== vazia)?.id;
    if (outra) { Casas.mudar(outra); Casas.remover(vazia); }
  }
  // Convite para uma casa: se este telemóvel já tem outra casa com dados, o convite abre como casa nova.
  async function tratarConvite(convite) {
    const st = Store.get(), temDados = !!(st.plano || st.historico.length || st.pratos.some(p => p.proprio));
    const jaCa = Casas.lista().find(c => Sync.codigoDe(c.id) === convite);
    if (Sync.codigo() === convite) { Sync.limparLink(); toast('Já estão nesta casa', false); }
    else if (jaCa) Casas.mudar(jaCa.id);
    else if (Sync.ligado() || temDados) {
      // Se já há neste telemóvel uma casa com o mesmo nome, ainda por partilhar e sem plano, usa essa.
      let nomeRemoto = null;
      try { nomeRemoto = (await Sync.espreitar(convite))?.nomeCasa; } catch (e) { /* sem rede: segue */ }
      const igual = nomeRemoto && Casas.lista().find(c => c.id !== Casas.atual() && !c.partilhada && c.nome.toLowerCase() === nomeRemoto.toLowerCase());
      if (igual) { Casas.mudar(igual.id, '#casa=' + convite); return; }
      const id = Casas.criar({ nome: '', pessoas: [], definicoes: { ...st.definicoes, avisos: false } });
      if (id) Casas.mudar(id, '#casa=' + convite); else abrirConvite(convite);
    } else abrirConvite(convite);
  }

  /* ---------- Avisos, ajuda e guia da primeira vez ---------- */
  function htmlAvisos() {
    const e = Avisos.estado();
    const ios = /iphone|ipad/i.test(navigator.userAgent), instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (e === 'nao-suportado') return `<p class="mute">${ios && !instalada ? 'No iPhone, os avisos só funcionam com a app no ecrã principal: no Safari toque em Partilhar e depois em "Adicionar ao ecrã principal". Depois abra a app por esse ícone e volte aqui.' : 'Este navegador não deixa mostrar avisos.'}</p>`;
    if (e === 'bloqueado') return `<p class="mute">Os avisos estão bloqueados nas definições do telemóvel para esta app. Para os ligar, abra as definições do navegador, procure "Notificações" e autorize a Cá em casa.</p>`;
    return `<p style="margin:0">Avisa à véspera para tirar do congelador ou pôr o bacalhau de molho, e lembra o que é o almoço (10h30) e o jantar (17h30).</p>
      ${e === 'ligado' ? `<p class="fam-estado ok" style="margin:0"><span class="ponto"></span>Avisos ligados</p><label class="check" style="min-height:44px"><input type="checkbox" data-def="avisoManha" ${Store.get().definicoes.avisoManha !== false ? 'checked' : ''}> Aviso de manhã (8h30) com o que há hoje e o que preparar</label><div class="acoes"><button class="btn" id="av-testar">Experimentar um aviso</button><button class="btn" id="av-desligar">Desligar</button></div>`
        : `<button class="btn pri full" id="av-ligar">Ligar os avisos</button>`}
      <p class="mute" style="margin:0;font-size:calc(14px * var(--esc))">${ios ? 'No iPhone aparecem quando abrem a app.' : 'Com a app instalada no telemóvel, aparecem mesmo com a app fechada (o telemóvel decide a hora exata). Com a app aberta, aparecem à hora certa.'}</p>`;
  }
  const AJUDA = [
    ['Como faço o plano da semana?', 'No Início, toque em "Planear". Escolha os dias e quem come em cada refeição. Diga se há alguma coisa a aproveitar (por exemplo, uma abóbora que vos deram). A app sugere os pratos. Depois escolha o supermercado e a lista fica pronta.'],
    ['Como troco um prato?', 'Toque em "Trocar" ao lado do prato. Aparecem 3 ideias; toque na que quiser. Também pode escolher qualquer prato da lista em baixo.'],
    ['Como digo quem vem comer?', 'Ao planear, toque na pessoa e depois nas refeições em que ela vem. Num plano já feito, toque na imagem da refeição e escolha quem come.'],
    ['Como mudo de pessoa ou de casa?', 'Em cima, em qualquer ecrã, toque em «Mudar», ao lado do seu nome. Aparece «Quem está a usar?»: toque em quem é. A app lembra-se e da próxima vez entra logo com essa pessoa. Quem planeia mais de uma casa escolhe a seguir qual. Em Mais, na parte "Perfis e casas", pode criar perfis e casas novas.'],
    ['Onde vejo a receita?', 'No Início, no cartão da refeição de hoje, toque em "Receita". Também está em cada prato, em Pratos. Podem mudar a receita em "Editar prato", um passo por linha.'],
    ['Como guardo uma cópia dos dados?', 'Em Mais, na parte "Cópia de segurança", toque em "Guardar uma cópia". Fica um ficheiro nas transferências. Para voltar atrás, toque em "Repor uma cópia" e escolha esse ficheiro.'],
    ['Como uso a lista no supermercado?', 'Em Compras, toque em "Estou na loja". A letra fica grande (e, se ligarem «Manter o ecrã ligado» em Mais, o ecrã não se apaga). Vá tocando no que põe no carrinho: passa para o fundo da lista.'],
    ['Enganei-me. Como desfaço?', 'Depois de cada mudança aparece em baixo o botão "Desfazer". Toque nele e fica como estava. O botão "Voltar" do telemóvel também volta ao ecrã anterior.'],
    ['Já cozinhei. Onde marco?', 'No Início, em baixo do prato, toque em "Já está feito". A app aprende os pratos de que gostam.'],
    ['Como partilho com a família?', 'Em Mais, na parte "A família", toque em "Convidar por WhatsApp". Quem abrir o link passa a ver o mesmo plano e a mesma lista.'],
  ];
  const htmlAjuda = () => `<div class="ajuda-l">${AJUDA.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div>
    <button class="btn full" data-guia="1">Ver o guia do início outra vez</button>`;
  function abrirAjuda() {
    folha.innerHTML = `<div class="folha" style="padding-top:18px"><div class="corpo">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 class="t">Ajuda</h2><button class="btn" data-acao="fechar">Fechar</button></div>
      ${htmlAjuda()}
      <p class="mute" style="margin:0">Têm uma dúvida que não está aqui? Escrevam em Mais, "A vossa opinião", e o Pedro responde.</p>
    </div></div>`;
    folha.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.acao === 'fechar') folha.close(); else if (b.dataset.guia) abrirGuia(0); };
    abrirFolha();
  }
  const GUIA = [
    ['carrinho', 'Bem-vindos à Cá em casa', 'Aqui planeiam as refeições dos próximos dias e a app faz a lista de compras sozinha.'],
    ['calendario', 'Planear', 'Escolham os dias e quem come. A app sugere os pratos de que gostam; se não gostarem de um, toquem em "Trocar".'],
    ['brilho', 'Hoje', 'No Início está o almoço e o jantar de hoje, em letra grande. Depois de comer, toquem em "Já está feito".'],
    ['carrinho', 'No supermercado', 'Em Compras, toquem em "Estou na loja". A letra fica grande e o ecrã não se apaga. Vão tocando no que põem no carrinho.'],
    ['ajuda', 'Enganaram-se?', 'Toquem em "Desfazer", que aparece em baixo depois de cada mudança. E o botão "Ajuda" está sempre no Início.'],
  ];
  function abrirGuia(n) {
    const [icone, tit, txt] = GUIA[n], ultimo = n === GUIA.length - 1;
    folha.innerHTML = `<div class="folha guia" style="padding-top:22px"><div class="corpo">
      <div class="guia-ic">${ic(icone, '')}</div>
      <span class="over">${n + 1} de ${GUIA.length}</span>
      <h2 class="t">${esc(tit)}</h2><p style="margin:0;font-size:calc(19px * var(--esc))">${esc(txt)}</p>
      <div class="guia-pontos" aria-hidden="true">${GUIA.map((_, i) => `<span class="${i === n ? 'on' : ''}"></span>`).join('')}</div>
      <div class="acoes">${ultimo ? '' : '<button class="btn" data-g="fim">Saltar</button>'}<button class="btn pri" data-g="${ultimo ? 'fim' : n + 1}">${ultimo ? 'Começar' : 'Seguinte'}</button></div>
    </div></div>`;
    folha.onclick = e => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      if (b.dataset.g === 'fim') { Store.definir('vistoGuia', true); folha.close(); }
      else abrirGuia(+b.dataset.g);
    };
    abrirFolha();
  }

  /* ---------- Mais: pessoas, definições, opinião ---------- */
  function renderMais() {
    const { pessoas, definicoes: d, opinioes } = Store.get();
    const base = pessoas.filter(p => p.porDefeito);
    const tam = [['normal', 'Normal', 18], ['grande', 'Grande', 22], ['muito', 'Muito grande', 27]];
    const tog = (k, t) => `<label class="linha">${t}<input type="checkbox" data-def="${k}" ${d[k] ? 'checked' : ''}></label>`;
    ecra.innerHTML = `<div class="pag" style="gap:16px">
      <div class="cab"><h1 class="t">Mais</h1></div>
      ${htmlCasas()}
      ${htmlFamilia()}

      <h2 class="sub t" id="pessoas">Quem come</h2>
      <p class="mute" style="margin:0 16px">Normalmente à mesa: <b style="color:var(--ink)">${base.map(p => esc(p.nome)).join(', ') || 'ninguém'}</b>. No plano pode juntar mais pessoas a cada refeição.</p>
      <div class="linhas">${pessoas.map(p => `<div class="linha">
          <span class="nome">${esc(p.nome)}${(p.alergias || []).length ? `<br><span class="mute alerg-l">Alergias: ${esc(p.alergias.join(', '))}</span>` : ''}</span>
          <div class="ops">
            <button class="btn" style="min-height:44px" data-alergias="${esc(p.id)}">Alergias</button>
            <label class="check" style="min-height:44px"><input type="checkbox" data-defeito="${esc(p.id)}" ${p.porDefeito ? 'checked' : ''}> Come cá sempre</label>
            <select data-porcao="${esc(p.id)}" aria-label="Porção de ${esc(p.nome)}">${PORCOES.map(([v, t]) => `<option value="${v}" ${+p.porcao === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
            ${['pai', 'mae'].includes(p.id) ? '' : `<button class="btn perigo" style="min-height:44px" data-rm-pessoa="${esc(p.id)}">Remover</button>`}
          </div></div>`).join('')}</div>
      <form class="add" id="f-pessoa"><input id="nova-pessoa" placeholder="Nome de outra pessoa" aria-label="Nome de outra pessoa"><button class="btn pri">Juntar</button></form>

      ${avancado() ? `      <h2 class="sub t" id="habitos">Hábitos da casa</h2>
      <div class="linhas">
        <label class="linha"><span>Travessas dão para outra refeição<br><span class="mute" style="font-weight:600">Assados, lasanha, empadão… o que sobra fica planeado para a refeição seguinte</span></span><input type="checkbox" data-habito="sobras" ${Store.get().habitos?.sobras !== false ? 'checked' : ''}></label>
        <label class="linha"><span>Comer leve e saudável<br><span class="mute" style="font-weight:600">Sugere mais grelhados, cozidos e forno; menos fritos e enchidos</span></span><input type="checkbox" data-habito="saudavel" ${Store.get().habitos?.saudavel !== false ? 'checked' : ''}></label>
      </div>

      <h2 class="sub t" id="rotinas">Rotinas</h2>
      <p class="mute" style="margin:0 16px">Regras de todas as semanas, por exemplo "sexta ao jantar é peixe" ou "domingo ao almoço vêm os avós".</p>
      ${Store.get().rotinas.length ? `<div class="linhas">${Store.get().rotinas.map(ro => `<div class="linha"><span>${esc(textoRotina(ro))}</span><button class="btn perigo" style="min-height:44px" data-rm-rotina="${esc(ro.id)}">Apagar</button></div>`).join('')}</div>` : ''}
      <div style="margin:0 16px"><button class="btn pri full" id="nova-rotina">+ Nova rotina</button></div>` : ''}

      <h2 class="sub t" id="takeaway">Take away</h2>
      <p class="mute" style="margin:0 16px">Os restaurantes de costume, com o telefone e o pedido habitual. Numa refeição marcada como take away aparecem os botões para ligar ou abrir a app de entregas.</p>
      ${Store.get().restaurantes.length ? `<div class="linhas">${Store.get().restaurantes.map(x => `<div class="linha"><span><span class="nome">${esc(x.nome)}</span><br><span class="mute">${esc([x.pedido, x.custo ? eur(+x.custo) : ''].filter(Boolean).join(' · '))}</span></span><button class="btn" style="min-height:44px" data-ed-rest="${esc(x.id)}">Editar</button></div>`).join('')}</div>` : ''}
      <div style="margin:0 16px"><button class="btn full" id="novo-rest">+ Novo restaurante</button></div>

      <h2 class="sub t" id="avisos">Avisos no telemóvel</h2>
      <div class="bloco">${htmlAvisos()}</div>

      <h2 class="sub t" id="copia">Cópia de segurança</h2>
      <div class="bloco copia">${htmlCopia()}</div>

      <h2 class="sub t" id="ajuda-sec">Ajuda</h2>
      <div class="bloco">${htmlAjuda()}</div>

      <h2 class="sub t" id="definicoes">Ver e ouvir</h2>
      <div class="tamanhos" role="group" aria-label="Tamanho da letra">${tam.map(([k, t, px]) => `<button data-letra="${k}" aria-pressed="${d.letra === k}"><span style="font-size:${px}px">Aa</span><small>${t}</small></button>`).join('')}</div>
      <div class="linhas">${tog('botoes', 'Botões maiores')}${tog('contraste', 'Alto contraste')}${tog('escuro', 'Modo escuro')}</div>

      <h2 class="sub t" id="ecra-l">Ecrã ligado</h2>
      <div class="linhas"><label class="linha"><span>Manter o ecrã ligado<br><span class="mute" style="font-weight:500">Enquanto estão no modo loja ou a ver uma receita, o ecrã não se apaga. Cada pessoa escolhe, só neste telemóvel.</span></span><input type="checkbox" data-def="ecraLigado" ${d.ecraLigado ? 'checked' : ''}></label></div>

      ${htmlTestes()}

      <h2 class="sub t" id="avancado">Para quem organiza</h2>
      <div class="linhas"><label class="linha"><span>Modo avançado<br><span class="mute" style="font-weight:500">Mostra rotinas, hábitos da casa, orçamento, marmitas e cozinhar a dobrar. Só neste telemóvel.</span></span><input type="checkbox" data-def="avancado" ${d.avancado ? 'checked' : ''}></label></div>

      <h2 class="sub t" id="opiniao">A vossa opinião</h2>
      <div class="bloco">
        <p>O que gostavam que fosse diferente? O Pedro lê tudo e vai melhorando a app.</p>
        <form id="f-opiniao" style="display:grid;gap:10px">
          <label class="campo">Quem escreve<select id="op-quem">${pessoas.map(p => `<option ${Sync.quem() === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
          <label class="campo">Mensagem<textarea id="op-texto" placeholder="Ex.: queria ver as receitas com fotografias"></textarea></label>
          <button class="btn pri">Guardar opinião</button>
        </form>
      </div>
      ${opinioes.length ? `<ul class="opinioes">${opinioes.map(o => `<li><span>${esc(o.texto)}</span><small>${esc(o.quem)} · ${new Date(o.quando).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })}</small></li>`).join('')}</ul>
        <div style="margin:0 16px"><a class="btn full" style="background:#15803d;color:#fff" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Opiniões sobre a app Cá em casa:\n' + opinioes.map(o => `- ${o.texto} (${o.quem})`).join('\n'))}">Enviar ao Pedro por WhatsApp</a></div>` : ''}
    </div>`;
    $('#f-pessoa').onsubmit = e => { e.preventDefault(); const n = $('#nova-pessoa').value.trim(); if (n) { Store.guardarPessoa({ nome: n }); toast(`${n} juntou-se`); } };
    const fc = $('#f-fam-codigo');
    if (fc) fc.onsubmit = async e => {
      e.preventDefault();
      const c = $('#fam-codigo').value.trim().replace(/.*casa=/, '');
      if (c) tratarConvite(c.toLowerCase().replace(/[^a-z0-9]/g, ''));
    };
    $('#f-nome-casa').onsubmit = e => { e.preventDefault(); const n = $('#nome-casa').value.trim(); if (n) { Store.definirNomeCasa(n); toast('Nome guardado'); } };
    $('#copia-ficheiro').onchange = e => { reporCopia(e.target.files[0]); e.target.value = ''; };
    $('#f-opiniao').onsubmit = e => { e.preventDefault(); const t = $('#op-texto').value.trim(); if (t) { Store.darOpiniao(t, $('#op-quem').value); toast('Obrigado! Opinião guardada'); } };
  }
