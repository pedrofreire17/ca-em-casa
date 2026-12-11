# Receitas, calorias e cópia de segurança.
from playwright.sync_api import sync_playwright
import os, json
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0&perfil=0')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    for w,h,pre in [(390,844,'q_m'),(1440,900,'q_d')]:
        ctx=b.new_context(viewport={'width':w,'height':h}, accept_downloads=True)
        pg=ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(U); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
        # todos os pratos base têm receita e calorias razoáveis
        st=pg.evaluate("Store.get().pratos.map(p=>[p.id,(p.preparacao||[]).length,Plano.kcalPrato(p),p.categoria||'prato'])")
        sem=[x for x in st if x[1]==0]; print('pratos', len(st), 'sem receita', sem)
        kp=[x[2] for x in st if x[3]=='prato']; ks=[x[2] for x in st if x[3]=='sopa']
        print('kcal pratos min/max', min(kp), max(kp), 'sopas', min(ks), max(ks))
        assert not sem and 250<=min(kp) and max(kp)<=1300 and max(ks)<=400, (kp,ks)
        print('fora do normal', [(x[0],x[2]) for x in st if x[3]=='prato' and not 350<=x[2]<=1000])
        # plano + hoje
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        print('kcal nas linhas', pg.locator('.kcal-l').count(), pg.locator('.kcal-l').first.inner_text(), '| dia', pg.locator('.dia-kcal').first.inner_text())
        pg.click('#p3-seguir'); pg.wait_for_timeout(200); pg.click('[data-loja=lidl]'); pg.wait_for_timeout(300); pg.click('#p5-fim'); pg.wait_for_timeout(400)
        n=pg.locator('[data-receita]').count(); print('botões receita no Hoje', n)
        if n:
            pg.locator('[data-receita]').first.click(); pg.wait_for_timeout(500)
            print('passos', pg.locator('.passos-r li').count(), 'receita visível', pg.locator('#receita').is_visible())
            pg.locator('.passos-r li label').first.click(); print('passo marcado', pg.locator('.passos-r input').first.is_checked())
            pg.screenshot(path=pre+'1_receita.png'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        pg.screenshot(path=pre+'2_hoje.png', full_page=True)
        # editar receita e calorias de um prato
        pg.evaluate("document.querySelector('dialog[open]')?.close()")
        pg.click('.menu [data-tab=pratos]'); pg.wait_for_timeout(300)
        pg.locator('[data-ver]').first.click(); pg.wait_for_timeout(300)
        pid=pg.evaluate("Store.get().pratos.find(p=>document.querySelector('.folha h2').textContent===p.nome).id")
        pg.click('[data-acao=editar]'); pg.wait_for_timeout(300)
        pg.fill('#p-prep','Passo um\n\n  Passo dois  '); pg.fill('#p-kcal','555'); pg.click('#f-prato button[type=submit]'); pg.wait_for_timeout(300)
        print('editado', pg.evaluate(f"(p=>[p.preparacao,Plano.kcalPrato(p)])(Store.get().pratos.find(x=>x.id==='{pid}'))"), pg.locator('.passos-r li').count(), pg.locator('.kcal-p').inner_text())
        pg.screenshot(path=pre+'3_prato.png')
        pg.evaluate("document.querySelector('dialog[open]')?.close()")
        # cópia
        pg.click('.menu [data-tab=mais]'); pg.wait_for_timeout(300)
        with pg.expect_download() as d: pg.click('#copia-guardar')
        path=d.value.path(); nome=d.value.suggested_filename; j=json.load(open(path))
        print('cópia', nome, j['app'], len(j['dados']['pratos']), 'definicoes' in j['dados'])
        pg.screenshot(path=pre+'4_mais.png')
        antes=pg.evaluate("Store.get().pratos.length")
        pg.evaluate("Store.apagarPrato(Store.get().pratos[0].id); Store.apagarPlano()"); pg.wait_for_timeout(200)
        pg.set_input_files('#copia-ficheiro', path); pg.wait_for_timeout(500)
        print('confirmação', pg.locator('.folha h2').first.inner_text()); pg.click('[data-cf="1"]'); pg.wait_for_timeout(400)
        print('reposto', antes, pg.evaluate("Store.get().pratos.length"), 'plano', pg.evaluate("!!Store.get().plano"))
        assert antes==pg.evaluate("Store.get().pratos.length")
        # ficheiro errado
        open('/tmp/mau.json','w').write('{"x":1}'); pg.set_input_files('#copia-ficheiro','/tmp/mau.json'); pg.wait_for_timeout(300)
        print('ficheiro errado:', pg.locator('.toast').last.inner_text() if pg.locator('.toast').count() else '?')
        # lembrete mensal
        pg.evaluate("Store.definir('ultimaCopia', Date.now()-40*864e5)"); pg.click('.menu [data-tab=inicio]'); pg.wait_for_timeout(300)
        print('lembrete', pg.locator('.lembra-copia').count()); pg.click('#copia-depois'); pg.wait_for_timeout(300); print('depois de adiar', pg.locator('.lembra-copia').count())
        print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
        ctx.close()
    b.close()
print('ERRORS', errs)
