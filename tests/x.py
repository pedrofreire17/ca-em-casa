# Partilha entre dois telemóveis: A (Pedro, computador) cria a casa, B (Fátima, telemóvel) entra pelo link.
from playwright.sync_api import sync_playwright
import os
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0&perfil=0')
errs=[]
def nova(b,w,h):
    c=b.new_context(viewport={'width':w,'height':h}); pg=c.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    return c,pg
nomes=lambda pg: pg.evaluate('Store.get().pessoas.map(p=>p.nome)')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    ca,A=nova(b,1440,900); cb,B=nova(b,390,844)
    A.goto(U); A.wait_for_timeout(400)
    # A faz um plano rápido
    A.click('#p1-seguir'); A.wait_for_timeout(200); A.click('#p2-seguir'); A.wait_for_timeout(300)
    A.click('.menu [data-tab=mais]'); A.wait_for_timeout(200)
    A.screenshot(path='x_d1_mais.png')
    A.click('#fam-criar'); A.wait_for_timeout(2500)
    print('A estado:', A.locator('.fam-estado').inner_text())
    A.screenshot(path='x_d2_partilhar.png')
    link=A.evaluate('Sync.link()'); print('link ok:', 'casa=' in link)
    B.goto(U.split('?')[0]+'?guia=0'+link[link.index('#'):]); B.wait_for_timeout(1500)
    B.screenshot(path='x_m1_convite.png')
    B.click('[data-sou=mae]'); B.wait_for_timeout(2000)
    print('B hash limpo:', 'casa=' not in B.url)
    print('B mesmo plano:', A.evaluate('Sync._json(Store.get().plano)')==B.evaluate('Sync._json(Store.get().plano)'), '| refeicoes B', B.evaluate('Store.get().plano && Store.get().plano.refeicoes.length'))
    B.screenshot(path='x_m2_inicio.png', full_page=True)
    # A acrescenta pessoa; B recebe
    A.fill('#nova-pessoa','Tia Rosa'); A.click('#f-pessoa button'); A.wait_for_timeout(3000)
    B.evaluate('Sync.agora()'); B.wait_for_timeout(2500)
    print('B tem Tia Rosa:', 'Tia Rosa' in nomes(B))
    # Ao mesmo tempo: os dois mudam sem ver o outro
    A.evaluate("Store.guardarPessoa({nome:'Primo Zé'})"); B.evaluate("Store.guardarPessoa({nome:'Vizinha Ana'})")
    A.wait_for_timeout(3500); B.wait_for_timeout(500)
    A.evaluate('Sync.agora()'); B.evaluate('Sync.agora()'); A.wait_for_timeout(3000)
    A.evaluate('Sync.agora()'); B.evaluate('Sync.agora()'); A.wait_for_timeout(3000)
    na,nb=nomes(A),nomes(B)
    print('conflito juntou:', all(x in na for x in ['Primo Zé','Vizinha Ana']), na==nb)
    # Sem rede no telemóvel
    cb.set_offline(True)
    B.click('.menu [data-tab=mais]'); B.wait_for_timeout(200)
    B.fill('#op-texto','Queria fotos das receitas'); B.click('#f-opiniao button'); B.wait_for_timeout(2500)
    print('B quem opiniao:', B.evaluate('Store.get().opinioes[0].quem'), '| estado offline:', B.locator('.fam-estado').inner_text())
    B.screenshot(path='x_m3_semrede.png', full_page=True)
    cb.set_offline(False); B.evaluate('dispatchEvent(new Event("online"))'); B.wait_for_timeout(3500)
    A.evaluate('Sync.agora()'); A.wait_for_timeout(2500)
    print('A recebeu opiniao:', A.evaluate('Store.get().opinioes.map(o=>o.texto+" ("+o.quem+")")'))
    print('B estado:', B.locator('.fam-estado').inner_text())
    # Definições não se partilham
    B.evaluate("Store.definir('letra','muito')"); B.wait_for_timeout(2500); A.evaluate('Sync.agora()'); A.wait_for_timeout(2000)
    print('letra A (nao muda):', A.evaluate('Store.get().definicoes.letra'))
    # Reload mantém ligação
    B.reload(); B.wait_for_timeout(1500); print('B ligado depois de recarregar:', B.evaluate('Sync.ligado()'))
    for pg,w in [(A,1440),(B,390)]: print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
    # Sem mudanças, não fica a enviar versões novas sem fim
    v1=A.evaluate('JSON.parse(localStorage.getItem("cacasa.sync")).versao')
    for i in range(3): A.evaluate('Sync.agora()'); B.evaluate('Sync.agora()'); A.wait_for_timeout(1500)
    v2=A.evaluate('JSON.parse(localStorage.getItem("cacasa.sync")).versao')
    print('versao estavel:', v1, v2, v1==v2)
    print('codigo len', len(A.evaluate('Sync.codigo()')))
    b.close()
print('ERRORS', [e for e in errs if 'INTERNET_DISCONNECTED' not in e])
