# Cá em casa

App (PWA) para os pais do Pedro, a Fátima e o Dino, planearem as refeições da família: quem come em cada refeição, sopa e prato, plano da semana com trocas que aprendem com os gostos, lista de compras por supermercado com produtos preferidos, rotinas, cozinhar a dobrar e marmitas.

- Funciona no telemóvel (Android e iPhone) e no computador, sem instalar nada. Pode ser posta no ecrã inicial.
- HTML, CSS e JavaScript simples, sem passo de compilação. Os dados ficam no próprio aparelho (localStorage) até à fase de sincronização.

## Correr localmente

```
python3 -m http.server 8765
# abrir http://localhost:8765
```

## Testes

Testes de ponta a ponta com Playwright (Chrome), no telemóvel (390 px) e no computador (1440 px), com o servidor acima a correr:

```
pip install playwright
python3 tests/f.py   # fluxo completo de planeamento
python3 tests/s.py   # sopa + prato
python3 tests/r.py   # rotinas, a dobrar, marmitas, preferidos, repetir
python3 tests/t.py   # pratos, pessoas e definições
python3 tests/u.py   # voltar atrás e desfazer
python3 tests/v.py   # take away e pedidos por voz/escrita
python3 tests/p.py   # quem come por pessoa e escolher os dias
```

## Estrutura

- `js/dishes.js`: catálogo de pratos e sopas, preços médios.
- `js/store.js`: dados (pessoas, pratos, plano, rotinas, preferidos, opiniões).
- `js/plano.js`: gerar o plano, alternativas, sopas, lista de compras, lembretes.
- `js/app.js`: ecrãs.
- `styles.css`: desenho (variáveis no topo, modo escuro opcional).
