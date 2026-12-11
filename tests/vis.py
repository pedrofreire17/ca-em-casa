from playwright.sync_api import sync_playwright
U='http://localhost:8765/index.html'
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h,dev in [(390,844,'m'),(1440,900,'d')]:
        c=b.new_context(viewport={'width':w,'height':h}, device_scale_factor=2); pg=c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        state=pg.evaluate("localStorage.getItem('refeicoes.v1')")
        for v in ['antigo','pro']:
            pg.goto(U+'?visual='+v); pg.wait_for_timeout(500)
            pg.screenshot(path=f'vis_{dev}_{v}_plano.png')
            pg.click('#p3-seguir'); pg.wait_for_timeout(200); pg.click('[data-loja=continente]'); pg.wait_for_timeout(300); pg.click('#p5-fim'); pg.wait_for_timeout(400)
            pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(200)
            pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())")
            pg.screenshot(path=f'vis_{dev}_{v}_inicio.png')
            pg.click('.menu [data-tab=pratos]'); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())")
            pg.screenshot(path=f'vis_{dev}_{v}_pratos.png')
            pg.evaluate("s=>{localStorage.setItem('refeicoes.v1',s)}", state)
        c.close()
    b.close()
print('ERRORS', errs)
