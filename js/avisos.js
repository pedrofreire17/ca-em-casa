// Avisos no telemóvel: tirar do congelador, pôr o bacalhau de molho, e o que é o almoço e o jantar.
// Sem servidor: a app calcula os avisos do plano e guarda-os; o "service worker" mostra-os
// quando a app abre e, no Android com a app instalada, também de vez em quando em segundo plano.
(function () {
  const CACHE = 'ca-em-casa-avisos', URL_AVISOS = './avisos.json';
  const suportado = 'Notification' in window && 'serviceWorker' in navigator;
  const NOME = { almoco: 'almoço', jantar: 'jantar' };

  // Todos os avisos do plano, com a hora a que devem aparecer.
  function calcular() {
    const { plano, pratos } = Store.get();
    if (!plano || plano.passo !== 'feito') return [];
    const porId = Object.fromEntries(pratos.map(p => [p.id, p]));
    const out = [];
    const datas = [...new Set(plano.refeicoes.map(r => r.data))].sort();
    if (!datas.length) return out;
    const [y, m, d] = datas[0].split('-').map(Number);
    // Preparações: vistas na véspera (e antevéspera para o bacalhau), às 19h30.
    for (let i = -2; i < datas.length; i++) {
      const dia = new Date(y, m - 1, d + i);
      for (const l of Plano.lembretes(pratos, plano, dia)) {
        const quando = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 19, 30).getTime();
        out.push({ id: `prep|${Plano.iso(dia)}|${l.texto}`, quando, titulo: 'Para amanhã', texto: l.texto });
      }
    }
    // Todas as manhãs (8h30): o que há hoje e o que preparar (descongelar, pratos demorados), ligado às receitas.
    if (Store.get().definicoes.avisoManha !== false) {
      for (const data of datas) {
        const doDia = plano.refeicoes.filter(r => r.data === data && r.estado === 'cozinhar' && !r.feito && porId[r.pratoId]);
        if (!doDia.length) continue;
        const [a, b, c] = data.split('-').map(Number);
        const partes = [], prep = [];
        for (const r of doDia) {
          const p = porId[r.pratoId], ref = NOME[r.tipo];
          partes.push(`${ref}: ${p.nome}`);
          const cong = p.ingredientes.filter(i => i.seccao === 'Congelados' && !/ervilha/i.test(i.nome)).map(i => i.nome.toLowerCase());
          if (cong.length) prep.push(`Tirar ${cong.join(' e ')} do congelador (${ref}).`);
          if ((p.tempo || 0) >= 75) prep.push(`${p.nome} demora ${p.tempo} min: começar a tempo.`);
        }
        out.push({ id: `manha|${data}`, quando: new Date(a, b - 1, c, 8, 30).getTime(), titulo: 'Hoje em casa', texto: [partes.join(' · '), ...prep].join(' ') });
      }
    }
    // Refeições do dia: o almoço às 10h30, o jantar às 17h30.
    for (const r of plano.refeicoes) {
      if (r.feito || r.estado === 'fora') continue;
      const [a, b, c] = r.data.split('-').map(Number);
      const quando = new Date(a, b - 1, c, r.tipo === 'almoco' ? 10 : 17, 30).getTime();
      const p = porId[r.pratoId];
      const texto = r.estado === 'takeaway' ? 'É take away.' : r.estado === 'restos' ? `Restos: ${p?.nome || ''}.` : `${p?.nome || ''}${p?.tempo ? ` (${p.tempo} min)` : ''}.`;
      out.push({ id: `ref|${r.id}`, quando, titulo: `Hoje ao ${NOME[r.tipo]}`, texto });
    }
    return out.sort((a, b) => a.quando - b.quando);
  }

  async function guardar() {
    if (!('caches' in window)) return;
    const ligados = Store.get().definicoes.avisos && suportado && Notification.permission === 'granted';
    const c = await caches.open(CACHE);
    await c.put(URL_AVISOS, new Response(JSON.stringify(ligados ? calcular() : []), { headers: { 'Content-Type': 'application/json' } }));
    const reg = await navigator.serviceWorker.getRegistration();
    reg?.active?.postMessage({ tipo: 'ver-avisos' });
  }

  // Com a app aberta, os avisos das próximas horas aparecem à hora certa.
  let temporizadores = [];
  function agendar() {
    temporizadores.forEach(clearTimeout); temporizadores = [];
    if (!(Store.get().definicoes.avisos && suportado && Notification.permission === 'granted')) return;
    const agora = Date.now();
    for (const a of calcular()) if (a.quando > agora && a.quando - agora < 12 * 36e5)
      temporizadores.push(setTimeout(() => navigator.serviceWorker.getRegistration().then(r => r?.active?.postMessage({ tipo: 'ver-avisos' })), a.quando - agora + 500));
  }

  async function ligar() {
    if (!suportado) return 'nao-suportado';
    const p = await Notification.requestPermission();
    if (p !== 'granted') { Store.definir('avisos', false); return p; }
    Store.definir('avisos', true);
    try {
      const reg = await navigator.serviceWorker.ready;
      if ('periodicSync' in reg) await reg.periodicSync.register('avisos', { minInterval: 3 * 36e5 });
    } catch (e) { /* o navegador não deixa em segundo plano; funciona quando a app abre */ }
    return 'granted';
  }
  async function testar() {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) reg.showNotification('Cá em casa', { body: 'Os avisos estão ligados. É assim que vão aparecer.', icon: 'icon.svg', tag: 'teste' });
    else new Notification('Cá em casa', { body: 'Os avisos estão ligados. É assim que vão aparecer.' });
  }

  let t = null;
  Store.onChange(() => { clearTimeout(t); t = setTimeout(() => { guardar(); agendar(); }, 800); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { guardar(); agendar(); } });
  setTimeout(() => { guardar(); agendar(); }, 1500);

  window.Avisos = {
    suportado,
    estado: () => !suportado ? 'nao-suportado' : Notification.permission === 'denied' ? 'bloqueado' : (Store.get().definicoes.avisos && Notification.permission === 'granted') ? 'ligado' : 'desligado',
    ligar, testar, calcular,
    desligar() { Store.definir('avisos', false); },
  };
})();
