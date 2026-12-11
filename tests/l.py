# Links do Continente: "Ver no Continente" em cada produto e link guardado no preferido.
from playwright.sync_api import sync_playwright
import os, urllib.parse
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0&perfil=0')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    for w,h,pre in [(390,844,'l_m'),(1440,900,'l_d')]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(U); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        pg.click('#p3-seguir'); pg.wait_for_timeout(200); pg.click('[data-loja=lidl]'); pg.wait_for_timeout(300)
        print('lidl: links', pg.locator('[data-ver-loja]').count())
        pg.click('[data-ir="4"] >> nth=0'); pg.wait_for_timeout(200); pg.click('[data-loja=continente]'); pg.wait_for_timeout(300)
        n=pg.locator('[data-ver-loja]').count(); m=pg.locator('[data-marcar]').count()
        print('continente: links', n, 'itens', m)
        a=pg.locator('[data-ver-loja]').first; nome=pg.locator('.compras li .nm').first.evaluate('e=>e.firstChild.textContent')
        href=a.get_attribute('href'); print('href', href, 'nome', nome)
        assert href=='https://www.continente.pt/pesquisa/?q='+urllib.parse.quote(nome, safe="!'()*~-_."), href
        assert a.get_attribute('target')=='_blank'
        pg.screenshot(path=pre+'1_lista.png')
        # preferido com link
        pg.locator('[data-pref]').first.click(); pg.wait_for_timeout(300)
        pg.fill('#pref-txt','Marca X 1kg'); pg.fill('#pref-link','https://www.google.com/x'); pg.click('#f-pref .btn.pri'); pg.wait_for_timeout(200)
        print('erro link estranho visível', pg.locator('#pref-erro').is_visible())
        pg.screenshot(path=pre+'2_folha.png')
        pg.fill('#pref-link','www.continente.pt/produto/marca-x-1kg-123.html'); pg.click('#f-pref .btn.pri'); pg.wait_for_timeout(300)
        href2=pg.locator('[data-ver-loja]').first.get_attribute('href'); print('href preferido', href2)
        assert href2=='https://www.continente.pt/produto/marca-x-1kg-123.html'
        print('pref', pg.locator('.compras li .pref').first.inner_text())
        # modo loja
        pg.click('#modo-loja'); pg.wait_for_timeout(300)
        print('modo loja links', pg.locator('.loja-l [data-ver-loja]').count(), pg.locator('.loja-l [data-ver-loja]').first.get_attribute('href'))
        pg.screenshot(path=pre+'3_loja.png')
        pg.click('#sair-loja'); pg.wait_for_timeout(200)
        # tirar
        pg.locator('[data-pref]').first.click(); pg.wait_for_timeout(300); pg.click('[data-acao=limpar]'); pg.wait_for_timeout(300)
        href3=pg.locator('[data-ver-loja]').first.get_attribute('href'); print('depois de tirar', href3)
        assert 'pesquisa' in href3
        # clicar no link não marca o produto
        pg.locator('[data-ver-loja]').first.evaluate("a=>a.addEventListener('click',e=>e.preventDefault(),{once:true})")
        pg.locator('[data-ver-loja]').first.click(); pg.wait_for_timeout(200)
        print('marcados após clicar ver', pg.evaluate('Object.values(Store.get().plano.marcados).filter(Boolean).length'))
        print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
        pg.close()
    b.close()
print('ERRORS', errs)
