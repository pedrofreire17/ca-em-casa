# Cá em casa — guia rápido para quem altera o código

PWA em HTML/CSS/JS simples (sem compilação) para planear refeições e listas de compras. Fala-se português (pt-PT) com o Pedro. Os ficheiros estão na raiz do repositório e o Vercel publica a partir do `main`: https://ca-em-casa-psi.vercel.app

## Regra de ouro (poupar tokens)
Ler só o ficheiro da funcionalidade a mudar (mapa abaixo). Não ler `styles.css` nem `js/dishes.js` inteiros: usar `grep -n`.

## Mapa de ficheiros (`js/`, carregados por esta ordem em `index.html`)
Dados e lógica:
- `dishes.js` catálogo de pratos/sopas · `receitas.js` receitas · `casas.js` perfis e casas · `store.js` dados e localStorage · `plano.js` gerar plano, lista de compras, custos · `sync.js` partilha Supabase · `avisos.js` lembretes.

Ecrãs (todos partilham o mesmo espaço global, são scripts clássicos, sem import/export):
- `ui-base.js` ajudantes (`esc`, `eur`, `toast`, ícones, `arte`)
- `navegacao.js` separadores, `render()`, botão «voltar», rascunho do plano
- `planear-passos.js` passos 1–2 (quem come, ter em conta), gerar plano, custos
- `planear-compras.js` passos 3–5: plano, supermercado, lista, modo loja
- `hoje-refeicoes.js` ecrã Hoje, folha da refeição, restaurantes, preferidos, rotinas
- `voz.js` pedidos por voz (desligado: `VOZ = false` em `arranque.js`)
- `trocas-eventos.js` marcar feito, trocar prato, cliques do fluxo
- `legumes.js` legumes por prato, acompanhamentos, legumes da época, contador semanal
- `novidades.js` cartão «Continuar», 👍/👎, filas de pratos, semanas anteriores, alergias, versão de testes (`TESTES`, `Store.teste('id')`)
- `pratos.js` ecrã Pratos, detalhe e edição de pratos
- `copia-casas.js` cópia de segurança, «Quem está a usar?», perfis/casas
- `familia-mais.js` partilha/convites, avisos, ajuda, guia, separador Mais
- `arranque.js` eventos globais e arranque (**tem de ser o último**)
- `registo.js` service worker.

## Convenções
- Ficheiros de ecrãs: sem `import`; funções e `const` ficam globais. Evitar nomes repetidos entre ficheiros (usar `grep -n "function nome"` antes de criar).
- Novo ficheiro JS: acrescentar em `index.html` (antes de `arranque.js`) **e** na lista `FICHEIROS` de `sw.js`, e subir `CACHE` (ex.: `v12` → `v13`) sempre que mudar ficheiros guardados.
- Textos da app em pt-PT. Cores/tema em variáveis CSS no topo de `styles.css`.
- Pedro prefere interface limpa, simples e acessível (pais usam Android; tem de funcionar no iPhone e computador).

## Testar
- Servidor: `python3 -m http.server 8765` e abrir `http://localhost:8765/index.html?guia=0&perfil=0`.
- Alteração pequena: testar só o que mudou. Lote grande: um teste rápido em telemóvel (390 px) e computador (1440 px) sem erros na consola. Scripts Python em `tests/` (precisam de `pip install playwright`).

## Publicar
Fazer commit na branch de trabalho, abrir PR para `main`; ao fazer merge o Vercel publica sozinho. Não pôr chaves (Supabase, Anthropic) no código; vão como variáveis de ambiente no Vercel.

## APK Android
`android/` é uma app simples com WebView que abre o site (sem TWA, sem dependências; a versão TWA falhava ao abrir no Samsung A15). Versão oficial: 1.3, testada em telemóvel real. Compilar: `KS_PASS=… ./gradlew assembleRelease` com `ca-em-casa.jks` (fora do git). O APK também está em `/ca-em-casa.apk` no site. Não há emulador neste ambiente: testar sempre num telemóvel real.
