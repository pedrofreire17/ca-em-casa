from playwright.sync_api import sync_playwright
import os
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0&perfil=0')
errs=[]
def pratos(pg): return pg.evaluate("JSON.parse(localStorage.getItem('refeicoes.v1')).plano?.refeicoes.map(r=>r.pratoId)")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h,pre in [(390,844,'u_m'),(1440,900,'u_d')]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(U); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
        pg.click('#p1-seguir'); pg.wait_for_timeout(100)
        print('passos clicaveis no 2:', pg.locator('[data-ir-passo]').count())
        pg.go_back(); pg.wait_for_timeout(200)
        print('back -> passo1:', pg.locator('#p1-seguir').count()==1)
        pg.click('#p1-seguir'); pg.click('#p2-nada'); pg.wait_for_timeout(300)
        antes=pratos(pg)
        # swap and undo via toast
        pg.locator('[data-trocar]').first.click(); pg.wait_for_timeout(200)
        pg.locator('dialog [data-escolher]').first.click(); pg.wait_for_timeout(200)
        print('trocou:', pratos(pg)[0]!=antes[0], '| toast:', pg.locator('.toast').inner_text().replace('\n',' '))
        pg.screenshot(path=pre+'1_toast.png')
        pg.click('.toast .desfazer'); pg.wait_for_timeout(250)
        print('desfeito:', pratos(pg)==antes, pg.locator('.toast').inner_text())
        # back closes sheet
        pg.locator('.ref-img').first.click(); pg.wait_for_timeout(200)
        pg.go_back(); pg.wait_for_timeout(200)
        print('back fecha folha:', not pg.evaluate("document.getElementById('folha').open"), 'ainda no plano:', pg.locator('#p3-seguir').count()==1)
        # sheet closed by button then back goes to step 2
        pg.locator('.ref-img').first.click(); pg.wait_for_timeout(150); pg.click('dialog [data-acao=fechar]'); pg.wait_for_timeout(200)
        pg.go_back(); pg.wait_for_timeout(250)
        print('back do plano -> passo 2:', pg.locator('#p2-seguir').count()==1)
        pg.go_forward(); pg.wait_for_timeout(250)
        print('forward -> plano:', pg.locator('#p3-seguir').count()==1)
        pg.click('#p3-seguir'); pg.locator('[data-loja]').first.click(); pg.wait_for_timeout(300)
        pg.locator('[data-marcar]').first.check(); pg.wait_for_timeout(150)
        print('marcar toast:', pg.locator('.toast').inner_text().replace('\n',' '))
        if w>1000:
            pg.keyboard.press('Control+z'); pg.wait_for_timeout(250)
            print('ctrl+z desmarcou:', not pg.locator('[data-marcar]').first.is_checked())
        else:
            pg.click('.toast .desfazer'); pg.wait_for_timeout(250)
            print('desfazer desmarcou:', not pg.locator('[data-marcar]').first.is_checked())
        print('passo4 clicavel na lista:', pg.locator('[data-ir-passo]').count())
        pg.locator('[data-ir-passo="3"]').click(); pg.wait_for_timeout(200)
        print('clicar passo 3:', pg.locator('#p3-seguir').count()==1)
        pg.locator('[data-ir-passo="1"]').click(); pg.wait_for_timeout(200)
        print('clicar passo 1, cancelar existe:', pg.locator('#p1-cancelar').count())
        pg.click('#p1-cancelar'); pg.wait_for_timeout(200)
        print('cancelar -> plano:', pg.locator('#p3-seguir').count()==1)
        # Mais: apagar pessoa + desfazer
        pg.click('[data-tab=mais]'); pg.locator('[data-rm-pessoa=edgar]').click(); pg.wait_for_timeout(300); pg.click('[data-cf="1"]'); pg.wait_for_timeout(300)
        pg.screenshot(path=pre+'2_mais.png')
        pg.click('.toast .desfazer'); pg.wait_for_timeout(200)
        print('edgar voltou:', pg.locator('[data-rm-pessoa=edgar]').count()==1)
        print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
    print('ERRORS', errs)
