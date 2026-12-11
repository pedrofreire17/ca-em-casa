// Perfis e casas no mesmo telemóvel ("Quem está a usar?", como no Netflix).
// Um perfil é quem usa a app (Dino, Fátima, Pedro...). Uma casa tem o seu plano, pratos e lista.
// Cada perfil abre uma ou mais casas. A primeira casa usa as chaves antigas, por isso quem
// já tinha a app não perde nada.
(function () {
  const K = 'cacasa.casas';
  const SESSAO = 'cacasa.escolhida';
  const uid = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return Array.from(a, n => n.toString(36)).join('').slice(0, 10); };
  const chave = (base, id) => id === 'principal' ? base : `${base}@${id}`;
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const escrever = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  let reg = ler(K);
  if (!reg || !Array.isArray(reg.lista) || !reg.lista.length) {
    // Primeira vez: a casa que já existe é a Casa Casal (pais); a Casa Zurich é da Filipa e do Edgar.
    const zurich = 'zurich';
    if (!ler(chave('refeicoes.v1', zurich))) escrever(chave('refeicoes.v1', zurich), {
      versao: 3, nomeCasa: 'Casa Zurich', rotinas: [],
      pessoas: [{ id: 'filipa', nome: 'Filipa', porDefeito: true, porcao: 1 }, { id: 'edgar', nome: 'Edgar', porDefeito: true, porcao: 1 }],
      definicoes: (ler('refeicoes.v1') || {}).definicoes,
    });
    reg = {
      atual: 'principal', perfil: null,
      lista: [{ id: 'principal', nome: 'Casa Casal' }, { id: zurich, nome: 'Casa Zurich' }],
      perfis: [
        { id: 'dino', nome: 'Dino', casas: ['principal'] },
        { id: 'fatima', nome: 'Fátima', casas: ['principal'] },
        { id: 'pedro', nome: 'Pedro', casas: ['principal', zurich] },
        { id: 'filipa', nome: 'Filipa', casas: [zurich] },
      ],
    };
  }
  if (!Array.isArray(reg.perfis)) reg.perfis = [];
  if (!reg.lista.some(c => c.id === reg.atual)) reg.atual = reg.lista[0].id;
  const guardar = () => escrever(K, reg);
  guardar();
  const chaveAtual = (base, id = reg.atual) => chave(base, id);

  // Resumo de uma casa (nome e quem lá come) lido diretamente dos dados guardados.
  function resumo(id) {
    const d = ler(chave('refeicoes.v1', id));
    const pessoas = d && Array.isArray(d.pessoas) ? d.pessoas : [];
    const sempre = pessoas.filter(p => p.porDefeito);
    const ps = sempre.length ? sempre : pessoas;
    const nomes = ps.slice(0, 3).map(p => p.nome);
    const deQuem = nomes.length ? `Casa de ${nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0]}` : 'Casa nova';
    const r1 = reg.lista.find(c => c.id === id) || {};
    return { id, nome: (d && d.nomeCasa) || r1.nome || deQuem, pessoas: ps, partilhada: !!ler(chave('cacasa.sync', id)) };
  }
  const casaExiste = id => reg.lista.some(c => c.id === id);

  window.Casas = {
    chave: chaveAtual,
    atual: () => reg.atual,
    lista: () => reg.lista.map(c => resumo(c.id)),
    casa: id => resumo(id || reg.atual),
    varias: () => reg.lista.length > 1,
    // Perfis
    perfis: () => reg.perfis.map(p => ({ ...p, casas: p.casas.filter(casaExiste) })),
    perfil: () => reg.perfis.find(p => p.id === reg.perfil) || null,
    guardarPerfil({ id, nome, casas }) {
      nome = String(nome || '').trim().slice(0, 30);
      if (!nome) return null;
      casas = (casas || []).filter(casaExiste);
      const p = reg.perfis.find(x => x.id === id);
      if (p) { p.nome = nome; p.casas = casas; } else { id = uid(); reg.perfis.push({ id, nome, casas }); }
      guardar(); return id;
    },
    removerPerfil(id) { reg.perfis = reg.perfis.filter(p => p.id !== id); if (reg.perfil === id) reg.perfil = null; guardar(); },
    // Só pergunta se este telemóvel ainda não sabe quem o usa; depois entra sempre com esse perfil.
    precisaEscolher: () => !reg.perfis.some(p => p.id === reg.perfil),
    escolhida() { try { sessionStorage.setItem(SESSAO, '1'); } catch (e) { /* ignorar */ } },
    // Entra com um perfil numa casa: guarda e recarrega a app já com essa casa (se for outra).
    entrar(perfilId, casaId, hash) {
      if (perfilId !== undefined) reg.perfil = perfilId;
      const mudou = !!casaId && casaId !== reg.atual && casaExiste(casaId);
      if (mudou) reg.atual = casaId;
      guardar(); this.escolhida();
      if (mudou || hash) { history.replaceState(null, '', location.pathname + location.search + (hash || '')); location.reload(); return true; }
      return false;
    },
    mudar(id, hash) { return this.entrar(undefined, id, hash); },
    // Cria uma casa nova com estas pessoas (e as mesmas definições de ver e ouvir deste telemóvel).
    criar({ nome, pessoas, definicoes }) {
      const id = uid();
      const ps = (pessoas || []).map((n, i) => ({ id: `p${i + 1}-${uid().slice(0, 4)}`, nome: n, porDefeito: true, porcao: 1 }));
      if (!escrever(chave('refeicoes.v1', id), { versao: 3, nomeCasa: nome || undefined, pessoas: ps, rotinas: [], definicoes: definicoes ? { ...definicoes } : undefined })) return null;
      reg.lista.push({ id, nome: nome || '' });
      const p = reg.perfis.find(x => x.id === reg.perfil);
      if (p && !p.casas.includes(id)) p.casas.push(id); // quem cria a casa passa a tê-la no seu perfil
      guardar();
      return id;
    },
    // Tira uma casa deste telemóvel (os dados partilhados continuam no Supabase para os outros).
    remover(id) {
      if (id === reg.atual || reg.lista.length < 2) return false;
      reg.lista = reg.lista.filter(c => c.id !== id);
      for (const p of reg.perfis) p.casas = p.casas.filter(c => c !== id);
      guardar();
      try { localStorage.removeItem(chave('refeicoes.v1', id)); localStorage.removeItem(chave('cacasa.sync', id)); } catch (e) { /* ignorar */ }
      return true;
    },
  };
})();
