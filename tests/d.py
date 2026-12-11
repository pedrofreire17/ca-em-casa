# Versão publicada: service worker, offline (abrir sem rede, com e sem ?guia), cabeçalhos de segurança, assetlinks.
from playwright.sync_api import sync_playwright
import os
B=os.environ.get('BASE','https://ca-em-casa-psi.vercel.app/')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in [(390,844),(1440,900)]:
        ctx=b.new_context(viewport={'width':w,'height':h})
        pg=ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        r=pg.goto(B+'?guia=0&perfil=0'); pg.wait_for_timeout(2500)
        hd=r.headers; print(w,'CSP:', 'content-security-policy' in hd, '| nosniff:', hd.get('x-content-type-options'))
        sw=pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))")
        print('sw ativo:', sw, '| fonte Inter carregada:', pg.evaluate("document.fonts.check('700 16px Inter')"))
        pg.click('#p1-seguir'); pg.click('#p2-nada'); pg.wait_for_timeout(400)
        print('plano:', pg.locator('.ref').count())
        pg.reload(); pg.wait_for_timeout(1500)
        ctx.set_offline(True)
        pg.reload(); pg.wait_for_timeout(1500); print('offline (mesmo endereço):', pg.locator('.ref').count())
        pg.goto(B); pg.wait_for_timeout(1500); print('offline (endereço do ícone):', pg.title(), pg.locator('.menu').count())
        pg.goto(B+'?visual=pro'); pg.wait_for_timeout(1500); print('offline (outro parâmetro):', pg.title())
        print('fonte offline:', pg.evaluate("document.fonts.check('700 16px Inter')"))
        ctx.set_offline(False)
        print('sync responde:', pg.evaluate("Sync.ligado()"))
        pg.screenshot(path=f'dep_{w}.png')
        ctx.close()
    b.close()
import subprocess
al=subprocess.run(['curl','-s','-i',B+'.well-known/assetlinks.json'],capture_output=True,text=True).stdout
print('assetlinks', al.split()[1], 'application/json' in al, 'pt.caemcasa.app' in al)
print('ERRORS', errs)
