# Custos: escala €/€€/€€€, custo por refeição/dia/plano, orçamento, custo escrito à mão.
from playwright.sync_api import sync_playwright
import os
U=os.environ.get('URL','http://localhost:8765/index.html?guia=0&perfil=0')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    for w,h,pre in [(390,844,'c_m'),(1440,900,'c_d')]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(U); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400); pg.evaluate("Store.definir('avancado', true)"); pg.wait_for_timeout(100)
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        print('total:', pg.locator('.custo-total').inner_text(), '| nums:', pg.locator('.custos-num').inner_text().replace('\n',' '))
        print('dias c/ custo:', pg.locator('.dia-custo').count(), '| linhas c/ custo:', pg.locator('.custo-l').count(), '| exemplo:', pg.locator('.custo-l').first.inner_text())
        C=pg.evaluate('(()=>{const s=Store.get();const c=Plano.custos(s.pratos,s.pessoas,s.plano,s.restaurantes);const l=Plano.lista(s.pratos,s.pessoas,s.plano).reduce((a,i)=>a+i.custo,0);return [c.compras,l,Object.values(c.porDia).reduce((a,b)=>a+b,0),c.total]})()')
        print('compras==lista:', abs(C[0]-C[1])<0.01, '| soma dias==total:', abs(C[2]-C[3])<0.01)
        pg.screenshot(path=pre+'1_plano.png', full_page=True)
        # orçamento baixo → passa
        pg.fill('#orc','40'); pg.click('#f-orc button'); pg.wait_for_timeout(300)
        print('orc:', pg.locator('.orc').inner_text().replace('\n',' '), '| barra passa:', pg.locator('.barra-orc.passa').count())
        pg.locator('#custos').screenshot(path=pre+'2_orcamento.png')
        # trocar mostra escala e opção mais em conta
        caro=pg.evaluate("(()=>{const s=Store.get();const r=s.plano.refeicoes.find(r=>r.estado==='cozinhar'&&Plano.escalao(s.pratos.find(p=>p.id===r.pratoId))>=2);return r&&r.id})()")
        pg.click(f'[data-trocar="{caro}"]'); pg.wait_for_timeout(300)
        print('alts:', pg.locator('.alts .rot').all_inner_texts())
        pg.screenshot(path=pre+'3_trocar.png')
        pg.locator('dialog [data-acao=fechar]').last.click(); pg.wait_for_timeout(200)
        # pratos: filtro em conta e etiqueta
        pg.click('.menu [data-tab=pratos]'); pg.wait_for_timeout(200)
        print('etiquetas eur:', pg.locator('.eur-tag').count())
        pg.click('[data-vista=todos]'); pg.click('[data-so=barato]'); pg.wait_for_timeout(200)
        print('em conta:', pg.locator('.grelha .prato').count())
        pg.screenshot(path=pre+'4_pratos.png')
        pg.click('#limpar-f'); pg.click('[data-vista=todos]'); pg.wait_for_timeout(100)
        pg.locator('[data-ver="polvo-lagareiro"]').click(); pg.wait_for_timeout(300)
        print('detalhe:', pg.locator('.et-eur').inner_text())
        pg.screenshot(path=pre+'5_detalhe.png')
        pg.click('dialog [data-acao=editar]'); pg.wait_for_timeout(200)
        pg.fill('#p-custo','2'); pg.click('dialog button[type=submit]'); pg.wait_for_timeout(300)
        print('custo manual escalao:', pg.evaluate("Plano.escalao(Store.get().pratos.find(p=>p.id==='polvo-lagareiro'))"))
        if pg.locator('dialog[open]').count(): pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
        pg.close()
    b.close()
print('ERRORS', errs)
