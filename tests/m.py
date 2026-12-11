# Perfis e casas ("Quem está a usar?").
from playwright.sync_api import sync_playwright
import os
B=os.environ.get('URL','http://localhost:8765/index.html?guia=0')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    for w,h,pre in [(390,844,'m_m'),(1440,900,'m_d')]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(B); pg.evaluate('localStorage.clear(); sessionStorage.clear()'); pg.reload(); pg.wait_for_timeout(500)
        nomes=pg.locator('.perfil-b b').all_inner_texts(); print('perfis:', nomes, '| menu escondido', pg.locator('.menu').is_hidden())
        assert nomes==['Dino','Fátima','Pedro','Filipa']
        print('casas por perfil:', pg.locator('.perfil-b small').all_inner_texts())
        pg.screenshot(path=pre+'1_quem.png')
        pg.click('[data-perfil=dino]'); pg.wait_for_timeout(500)
        print('Dino ->', pg.locator('#mudar-casa').inner_text(), '| pessoas', pg.evaluate("Store.get().pessoas.filter(p=>p.porDefeito).map(p=>p.nome)"))
        # plano na Casa Casal
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        n_casal=pg.locator('.ref').count()
        # reabrir a app (nova sessão) -> pergunta outra vez
        pg.evaluate('sessionStorage.clear()'); pg.reload(); pg.wait_for_timeout(500); print('ao reabrir entra logo como', pg.evaluate("Casas.perfil().nome"), '| pergunta?', pg.locator('.perfil-b').count()>0)
        assert pg.locator('.perfil-b').count()==0
        print('barra em Pratos/Compras/Mais:', [ (pg.click(f'.menu [data-tab={t}]'), pg.wait_for_timeout(200), pg.locator('#perfil-barra #mudar-casa').count())[2] for t in ['pratos','compras','mais']])
        pg.screenshot(path=pre+'1b_barra.png')
        pg.click('#mudar-casa'); pg.wait_for_timeout(300)
        pg.click('[data-perfil=pedro]'); pg.wait_for_timeout(400)
        print('Pedro escolhe casa:', pg.locator('.escolher-casa h1').inner_text(), pg.locator('[data-casa] b').all_inner_texts())
        pg.screenshot(path=pre+'2_casa.png')
        pg.click('[data-casa=zurich]'); pg.wait_for_timeout(800)
        print('Zurich ->', pg.locator('#mudar-casa').inner_text(), '| pessoas', pg.evaluate("Store.get().pessoas.map(p=>p.nome)"), '| plano', pg.evaluate("!!Store.get().plano"), '| pergunta outra vez?', pg.locator('.perfil-b').count())
        pg.click('#p1-seguir'); pg.wait_for_timeout(200); pg.click('#p2-seguir'); pg.wait_for_timeout(300)
        quem=pg.evaluate("[...new Set(Store.get().plano.refeicoes.flatMap(r=>r.pessoas))]"); print('plano Zurich pessoas', quem)
        pg.screenshot(path=pre+'3_zurich.png')
        # voltar à casa casal pelo chip
        pg.click('.menu [data-tab=mais]'); pg.wait_for_timeout(300); pg.click('[data-mudar-perfil]'); pg.wait_for_timeout(300); pg.click('[data-perfil=fatima]'); pg.wait_for_timeout(800)
        print('Fátima ->', pg.evaluate("Casas.perfil().nome+' · '+Casas.casa().nome"), '| plano casal intacto', pg.locator('.ref').count()==n_casal)
        # novo perfil Edgar com Casa Zurich
        pg.click('.menu [data-tab=mais]'); pg.wait_for_timeout(300); pg.click('[data-mudar-perfil]'); pg.wait_for_timeout(300); pg.click('#perfil-novo'); pg.wait_for_timeout(300)
        pg.fill('#perfil-nome','Edgar'); pg.check('[data-perfil-casa=zurich]'); pg.click('#f-perfil .btn.pri'); pg.wait_for_timeout(300)
        print('perfis agora:', pg.locator('.perfil-b b').all_inner_texts())
        # perfil sem casa escolhida -> aviso
        pg.click('#perfil-novo'); pg.wait_for_timeout(300); pg.fill('#perfil-nome','Xana'); pg.click('#f-perfil .btn.pri'); pg.wait_for_timeout(300)
        print('sem casa não guarda:', pg.locator('dialog[open]').count()==1); pg.fill('#perfil-casa-nova','Casa do Pedro'); pg.click('#f-perfil .btn.pri'); pg.wait_for_timeout(300)
        print('Xana com casa nova:', pg.locator('.perfil-b b').all_inner_texts(), pg.evaluate("Casas.lista().map(c=>c.nome)"))
        pg.click('[data-perfil="' + pg.evaluate("Casas.perfis().find(p=>p.nome==='Xana').id") + '"]'); pg.wait_for_timeout(800)
        print('Xana ->', pg.evaluate("Casas.perfil().nome+' · '+Casas.casa().nome"), pg.evaluate("Store.get().pessoas.map(p=>p.nome)"))
        # Mais: perfis e casas, mudar nome, tirar casa
        pg.click('.menu [data-tab=mais]'); pg.wait_for_timeout(300)
        pg.fill('#nome-casa','Casa Pedro e Xana'); pg.click('#f-nome-casa button'); pg.wait_for_timeout(300)
        print('nome:', pg.evaluate("Casas.casa().nome"), '| perfis em Mais', pg.locator('[data-editar-perfil]').count())
        pg.screenshot(path=pre+'4_mais.png', full_page=True)
        zid='zurich'
        pg.click(f'[data-rm-casa={zid}]'); pg.wait_for_timeout(300); pg.click('[data-cf="1"]'); pg.wait_for_timeout(400)
        print('casas depois de tirar Zurich:', pg.evaluate("Casas.lista().map(c=>c.nome)"), '| Filipa fica sem casa:', pg.evaluate("Casas.perfis().find(p=>p.id==='filipa').casas"))
        # convite inválido numa casa com dados -> cria casa temporária e volta
        n0=pg.evaluate("Casas.lista().length")
        pg.goto(B.split('?')[0]+'?guia=0#casa=abcdefghjkmnpqrstuvw'); pg.wait_for_timeout(4500)
        print('convite inválido: casas', n0, '->', pg.evaluate("Casas.lista().length"), '| casa atual', pg.evaluate("Casas.casa().nome"))
        print('hscroll', pg.evaluate('document.documentElement.scrollWidth'), w)
        pg.close()
    b.close()
print('ERRORS', [e for e in errs if 'Failed to load resource' not in e])
