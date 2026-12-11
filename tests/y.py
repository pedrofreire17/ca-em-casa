# Convite para uma casa que já existe neste telemóvel com o mesmo nome (Casa Zurich): junta-se a essa, não duplica.
# Deixa no Supabase uma casa de teste com "Tia Rosa" e "Queria fotos das receitas" (apanhada pela limpeza).
from playwright.sync_api import sync_playwright
import os
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    A=b.new_context(viewport={'width':1440,'height':900}).new_page(); B=b.new_context(viewport={'width':390,'height':844}).new_page()
    for pg in (A,B): pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    A.goto(U); A.wait_for_timeout(400); A.click('[data-perfil=filipa]'); A.wait_for_timeout(800)
    print('A:', A.evaluate("Casas.perfil().nome+' · '+Casas.casa().nome"))
    A.click('.menu [data-tab=mais]'); A.wait_for_timeout(200)
    A.fill('#nova-pessoa','Tia Rosa'); A.click('#f-pessoa button'); A.wait_for_timeout(300)
    A.fill('#op-texto','Queria fotos das receitas'); A.click('#f-opiniao button'); A.wait_for_timeout(300)
    A.click('#fam-criar'); A.wait_for_timeout(2500)
    link=A.evaluate('Sync.link()'); print('link ok:', 'casa=' in link)
    B.goto(U); B.wait_for_timeout(400); B.click('[data-perfil=dino]'); B.wait_for_timeout(600)
    B.click('#p1-seguir'); B.wait_for_timeout(200); B.click('#p2-seguir'); B.wait_for_timeout(300)
    print('B antes:', B.evaluate("Casas.lista().map(c=>c.nome)"), B.evaluate("Casas.casa().nome"))
    B.goto(U.split('?')[0]+'?guia=0'+link[link.index('#'):]); B.wait_for_timeout(3500)
    print('B mudou para:', B.evaluate("Casas.casa().nome"), '| pessoas a escolher', B.locator('[data-sou]').all_inner_texts())
    B.locator('[data-sou]').first.click(); B.wait_for_timeout(2500)
    print('B depois:', B.evaluate("Casas.lista().map(c=>c.nome+(c.partilhada?' (partilhada)':''))"), '| Tia Rosa em B', 'Tia Rosa' in B.evaluate("Store.get().pessoas.map(p=>p.nome).join()"))
    B.evaluate("Casas.mudar('principal')"); B.wait_for_timeout(1200)
    print('B Casa Casal mantém o plano:', B.evaluate("!!Store.get().plano"), B.evaluate("Casas.casa().nome"))
    b.close()
print('ERRORS', [e for e in errs if 'Failed to load' not in e])
