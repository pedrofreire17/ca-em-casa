// Partilha com a família: os dados da casa ficam no Supabase e cada telemóvel mantém uma cópia.
// Sem rede a app continua a funcionar; as mudanças vão quando a rede voltar.
// Se duas pessoas mudarem ao mesmo tempo, junta as duas versões (3 vias): o que cada um mudou fica.
(function () {
  const URL = 'https://jnbiexzhokesdwmhlpcg.supabase.co';
  const CHAVE = 'sb_publishable_JJTgHexQWKQEREuX3xz3PQ_rlvH0wHh'; // chave pública (pode estar no código)
  const K = window.Casas ? Casas.chave('cacasa.sync') : 'cacasa.sync';
  const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';

  let cfg = null;
  try { cfg = JSON.parse(localStorage.getItem(K)); } catch (e) { cfg = null; }
  const guardarCfg = () => { try { cfg ? localStorage.setItem(K, JSON.stringify(cfg)) : localStorage.removeItem(K); } catch (e) { /* ignorar */ } };

  let estado = cfg ? 'a-ligar' : 'desligado'; // desligado | a-ligar | ok | sem-rede | erro
  let ultimaVez = null;
  const ouvintes = new Set();
  const avisar = () => ouvintes.forEach(fn => fn(estado));
  const marcar = e => { if (e === 'ok') ultimaVez = new Date(); if (e !== estado || e === 'ok') { estado = e; avisar(); } };

  const objeto = x => x && typeof x === 'object' && !Array.isArray(x);
  // O que se partilha: tudo menos as definições de ver e ouvir (cada telemóvel tem as suas).
  const partilhado = s => { const { definicoes, ...r } = s; return r; };
  // Texto estável (chaves por ordem): a base de dados devolve as chaves noutra ordem.
  const json = x => JSON.stringify(x, (k, v) => objeto(v) ? Object.keys(v).sort().reduce((o, c) => (o[c] = v[c], o), {}) : v);

  async function rpc(fn, args) {
    const r = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: CHAVE, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { http: r.status });
    return r.json();
  }

  // Junta três versões. base = última versão em comum; o que o telemóvel mudou desde a base ganha.
  const comIds = a => Array.isArray(a) && a.every(x => objeto(x) && x.id != null);
  function juntar(base, local, remoto) {
    if (json(local) === json(base)) return remoto;
    if (json(remoto) === json(base)) return local;
    if (objeto(local) && objeto(remoto)) {
      const b = objeto(base) ? base : {}, r = {};
      for (const k of new Set([...Object.keys(remoto), ...Object.keys(local)])) {
        if (!(k in local) && k in b) continue; // apagado aqui
        if (!(k in remoto) && k in b && json(local[k]) === json(b[k])) continue; // apagado lá
        r[k] = k in remoto ? (k in local ? juntar(b[k], local[k], remoto[k]) : remoto[k]) : local[k];
      }
      return r;
    }
    if (comIds(local) && comIds(remoto)) {
      const b = new Map((comIds(base) ? base : []).map(x => [x.id, x]));
      const l = new Map(local.map(x => [x.id, x]));
      const r = [];
      for (const x of remoto) {
        if (l.has(x.id)) r.push(juntar(b.get(x.id), l.get(x.id), x));
        else if (!b.has(x.id)) r.push(x); // novo lá
        // se existia na base e não existe aqui, foi apagado aqui
      }
      const vistos = new Set(remoto.map(x => x.id));
      for (const x of local) if (!vistos.has(x.id) && !b.has(x.id)) r.push(x); // novo aqui
      return r;
    }
    return local;
  }

  let aEnviar = false, deNovo = false;
  async function enviar() {
    if (!cfg) return;
    if (aEnviar) { deNovo = true; return; }
    aEnviar = true;
    try {
      for (let i = 0; i < 4; i++) {
        const local = partilhado(Store.get());
        if (json(local) === cfg.base) { marcar('ok'); break; }
        marcar('a-ligar');
        const [res] = await rpc('casa_guardar', { p_codigo: cfg.codigo, p_dados: local, p_versao: cfg.versao });
        if (res.ok) { cfg.versao = res.versao; cfg.base = json(local); guardarCfg(); marcar('ok'); break; }
        if (res.dados == null) { marcar('erro'); cfg.perdida = true; guardarCfg(); break; } // a casa já não existe
        // Alguém mudou entretanto: junta e tenta outra vez.
        const junto = juntar(JSON.parse(cfg.base), local, res.dados);
        cfg.versao = res.versao; cfg.base = json(res.dados); guardarCfg();
        Store.aplicarRemoto(junto);
      }
    } catch (e) {
      marcar(navigator.onLine === false || !e.http ? 'sem-rede' : 'erro');
    } finally {
      aEnviar = false;
      if (deNovo) { deNovo = false; enviar(); }
    }
  }

  async function receber() {
    if (!cfg || aEnviar) return;
    try {
      const [res] = await rpc('casa_obter', { p_codigo: cfg.codigo });
      if (!res) { cfg.perdida = true; guardarCfg(); marcar('erro'); return; }
      if (res.versao !== cfg.versao) {
        const local = partilhado(Store.get());
        const mudeiAqui = json(local) !== cfg.base;
        const novo = mudeiAqui ? juntar(JSON.parse(cfg.base), local, res.dados) : res.dados;
        cfg.versao = res.versao; cfg.base = json(res.dados); guardarCfg();
        Store.aplicarRemoto(novo);
        if (mudeiAqui) await enviar();
      }
      marcar('ok');
    } catch (e) { marcar(navigator.onLine === false || !e.http ? 'sem-rede' : 'erro'); }
  }

  // Envia pouco depois de cada mudança; vai buscar ao abrir, ao voltar à app e a cada 20 segundos.
  let t = null;
  Store.onChange((s, tipo) => { if (cfg && tipo !== 'remoto') { clearTimeout(t); t = setTimeout(enviar, 1200); } });
  addEventListener('online', () => enviar().then(receber));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') receber(); });
  setInterval(() => { if (document.visibilityState === 'visible') receber(); }, 20000);
  if (cfg) setTimeout(() => receber().then(enviar), 50);

  const novoCodigo = () => { const a = new Uint32Array(20); crypto.getRandomValues(a); return Array.from(a, n => LETRAS[n % LETRAS.length]).join(''); };
  const limpar = c => String(c || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  window.Sync = {
    ligado: () => !!cfg,
    estado: () => estado,
    ultimaVez: () => ultimaVez,
    codigo: () => cfg && cfg.codigo,
    quem: () => cfg && cfg.quem,
    definirQuem(q) { if (cfg) { cfg.quem = q; guardarCfg(); avisar(); } },
    onEstado: fn => ouvintes.add(fn),
    link: () => cfg ? `${location.origin}${location.pathname}#casa=${cfg.codigo}` : '',
    codigoDoLink() { const m = location.hash.match(/casa=([a-z0-9]+)/i); return m ? limpar(m[1]) : null; },
    limparLink() { if (/casa=/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search); },

    // Cria a casa com os dados deste telemóvel.
    async criar() {
      const codigo = novoCodigo(), local = partilhado(Store.get());
      const [res] = await rpc('casa_guardar', { p_codigo: codigo, p_dados: local, p_versao: 0 });
      if (!res.ok) throw new Error('não criou');
      cfg = { codigo, versao: res.versao, base: json(local) }; guardarCfg(); marcar('ok');
      return codigo;
    },
    // Junta-se a uma casa que já existe: passa a usar os dados da família.
    async entrar(codigo, quem) {
      codigo = limpar(codigo);
      if (codigo.length < 16) return false;
      const [res] = await rpc('casa_obter', { p_codigo: codigo });
      if (!res) return false;
      cfg = { codigo, versao: res.versao, base: json(res.dados), quem: quem || null }; guardarCfg();
      Store.aplicarRemoto(res.dados); marcar('ok');
      return true;
    },
    // Vê os dados de uma casa sem se juntar (para mostrar quem lá vive).
    async espreitar(codigo) {
      codigo = limpar(codigo);
      if (codigo.length < 16) return null;
      const [res] = await rpc('casa_obter', { p_codigo: codigo });
      return res ? res.dados : null;
    },
    // O código guardado noutra casa deste telemóvel (para não a duplicar).
    codigoDe(id) { try { const c = JSON.parse(localStorage.getItem(Casas.chave('cacasa.sync', id))); return c && c.codigo; } catch (e) { return null; } },
    sair() { cfg = null; guardarCfg(); marcar('desligado'); },
    agora: () => enviar().then(receber),
    _juntar: juntar,
    _json: json,
  };
})();
