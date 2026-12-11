# Compras sempre iguais ao Início: sem plano, a planear de novo, plano passado => lista vazia.
from playwright.sync_api import sync_playwright
import os
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0&perfil=0')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    for w,h,pre in [(390,844,'k_m'),(1440,900,'k_d')]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(U); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
        comp=lambda: (pg.click('.menu [data-tab=compras]'), pg.wait_for_timeout(200), (pg.locator('.vazio-compras h2').inner_text() if pg.locator('.vazio-compras').count() else f"itens {pg.locator('[data-marcar]').count()}"))[2]
        print('sem plano:', comp())
        pg.click('#compras-planear'); pg.wait_for_timeout(200); print('foi para passo 1:', pg.locator('#p1-seguir').count())
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        print('plano no passo 3:', comp())
        pg.click('.menu [data-tab=inicio]'); pg.wait_for_timeout(200)
        pg.click('#p3-seguir'); pg.wait_for_timeout(200); pg.click('[data-loja=lidl]'); pg.wait_for_timeout(300)
        pg.click('#p5-fim'); pg.wait_for_timeout(300)
        print('plano feito:', comp())
        pg.click('.menu [data-tab=inicio]'); pg.wait_for_timeout(200)
        pg.click('#ver-semana'); pg.wait_for_timeout(200); pg.click('#nova-semana'); pg.wait_for_timeout(300)
        print('a planear nova semana:', comp())
        pg.screenshot(path=pre+'1_vazia.png')
        pg.click('#compras-planear'); pg.wait_for_timeout(200); print('continua no passo 1:', pg.locator('#p1-seguir').count())
        pg.click('#p1-cancelar'); pg.wait_for_timeout(300)
        print('cancelou, volta o plano:', comp())
        pg.evaluate("Store.mudarPlano(pl=>pl.refeicoes.forEach(r=>r.data='2026-01-0'+(1+(r.data.charCodeAt(9)%8))))"); pg.wait_for_timeout(200)
        print('plano passado:', comp())
        print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
        pg.close()
    b.close()
print('ERRORS', errs)
