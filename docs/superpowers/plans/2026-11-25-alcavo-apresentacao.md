# Alcavo, versão de apresentação (Site06): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar `Site06/`, cópia do Site05 sem nenhum valor, para mandar a donos de negócios em primeiro contato, fora do Google e sem Pixel.

**Architecture:** Cópia independente do Site05 (Next.js exportação estática). Mudanças só em conteúdo (`src/content.js`), uma seção (`Precos.jsx` e CSS), mensagens do WhatsApp, metadados e geradores de SEO e Vercel. Um teste-guarda varre texto e HTML gerado atrás de qualquer valor.

**Tech Stack:** Next.js 16 (Pages Router), React 19, GSAP, Lenis, `node --test`, Playwright (Python, `python -P`), Docker Desktop (nginx).

**Spec:** `docs/superpowers/specs/2026-11-25-alcavo-apresentacao-design.md`

## Global Constraints

- Responder e escrever em português do Brasil, com acentuação correta.
- Nenhum `R$`, `parcela`, `sem juros`, `a partir de`, `12x`-style (`\d+x`) em texto, HTML gerado, `aria`/`sr-only` ou imagem de compartilhamento.
- Sem números, clientes ou depoimentos inventados. Demonstrações levam o rótulo "Demonstração".
- Cores: Tinta `#10262E`, Âmbar `#E3A02F`, Creme `#F7F1E5`, Linho `#ECE3D0`. Âmbar nunca como texto sobre Creme ou Linho.
- Animar só `transform` e `opacity` (exceção registrada: `border-radius` do arco). Conteúdo visível com `prefers-reduced-motion` e sem JS.
- `vercel.json`, `public/robots.txt` e `public/sitemap.xml` são gerados por `npm run build`: não editar à mão.
- `SITE_URL` provisório: `https://alcavo-apresentacao.vercel.app`.
- Porta local do Site06: `4181`. Node 22.x.
- Nunca `git push`, nunca criar projeto na Vercel nem publicar: só a pedido explícito de Nicolas. Commit local pode. `git add` com caminhos explícitos.
- Testes de navegador: `python -P`, esperar condições com `wait_for_function(() => ...)` (função, nunca texto), nunca tempo fixo. Depois de alterar código, `npm run fresh` (nunca reutilizar servidor antigo).
- Não mexer em nada dentro de `d:\Claude Projetos\ProjetoSite\Site05\`.

## Review Focus

1. Valor escondido fora do texto óbvio: `dist/index.html` inteiro, `aria-label`/`sr-only`, `og:description`, `README.md`, `share.jpg` (conferir a imagem olhando-a). Esperado: nenhum.
2. Prévia do WhatsApp: `og:url`, `og:image` e `twitter:image` absolutos com o `SITE_URL` do Site06 (não `alcav.vercel.app`); descrição ≤ 155 caracteres.
3. Indexação: `noindex, nofollow` no HTML **e** no cabeçalho `X-Robots-Tag`; `robots.txt` com `Disallow: /`; sem `sitemap.xml` em `public/` nem em `dist/`.
4. Pixel desligado de verdade: nenhum `fbq`, `connect.facebook.net` nem `facebook.com` no `dist/` e na CSP gerada; cliques no WhatsApp não quebram sem `fbq`.
5. Cartões de plano sem a linha de preço: botões alinhados e legíveis em 1440 e 390 px, e conteúdo visível sem JS e com movimento reduzido.

---

### Task 1: Esqueleto do Site06 (cópia, renomeação, porta 4181, base verde)

**Files:**
- Create: `Site06/` (cópia de `Site05/` sem `.git`, `node_modules`, `dist`, `.next`, `docs`, `.superpowers`; `docs/` do Site06 já existe com spec e plano e não deve ser sobrescrito)
- Modify: `package.json` (nome `alcavo-apresentacao`), `src/config/site.js` (`SITE_URL`), `scripts/serve.mjs`, `scripts/fresh.ps1`, `tests-browser/helpers.py` e demais arquivos onde aparece `4180` (use grep), `Dockerfile`/`docker/nginx.conf` só se citarem Site05
- Rename: `Abrir Site05.cmd` → `Abrir Site06.cmd` (ajustar o texto interno)
- Delete: `CONTINUIDADE.md`, `AGENTS.md`, `CLAUDE.md` copiados do Site05 (serão reescritos na Task 5)

**Interfaces:**
- Produces: repositório Git novo em `Site06/` com um commit inicial; `npm test` e `npm run build` funcionando; servidor em `http://127.0.0.1:4181`. Tarefas seguintes assumem estes caminhos e a porta.

- [ ] **Step 1: Copiar com `robocopy`** (PowerShell) de `Site05` para `Site06`, excluindo as pastas listadas e `*.log`; não excluir `public/`, `scripts/`, `tests*`, `pages/`, `src/`.
- [ ] **Step 2: Renomear e trocar a porta.** `Grep` por `4180`, `Site05` e `alcav.vercel.app` em `Site06/` (fora de `docs/`); trocar `4180`→`4181`, `Site05`→`Site06` onde for nome de arquivo ou comando, e `SITE_URL` para o valor provisório. Remover `AGENTS.md`, `CLAUDE.md`, `CONTINUIDADE.md` copiados.
- [ ] **Step 3: `git init -b main`, `npm ci`, `npm test`.**
  Run: `npm test` em `Site06/`. Expected: passa (testes ainda esperam preços; é a base).
- [ ] **Step 4: Commit** `chore: cópia do Site05 como base da versão de apresentação` (`git add` com caminhos explícitos, sem `node_modules` e `dist`; conferir o `.gitignore`).

---

### Task 2: Planos, selos e FAQ sem valores (com teste-guarda)

**Files:**
- Create: `tests/semPrecos.test.mjs`
- Modify: `src/content.js`, `src/sections/Precos.jsx`, `src/styles/conteudo.css`, `tests/content.test.mjs`
- Test: `tests/semPrecos.test.mjs`, `tests/content.test.mjs`

**Interfaces:**
- Produces: `planos[i]` com os campos `{ id, nome, resumo, itens, exemplos, destaque, placement }` (sem `preco`, `precoTexto`, `parcela`); `confianca` com o ícone `'aprova'` no lugar de `'parcelas'`; `faq` com 9 itens. Task 3 e 4 não dependem dos campos removidos.

- [ ] **Step 1: Escrever `tests/semPrecos.test.mjs` (falha primeiro).** Exporta a função local `acharValores(texto) -> string[]` com a regex `/R\$|parcel|sem juros|a partir de|\b\d{1,2}x\b/i`. Testes:
  - `'src/content.js não tem valores'`: `acharValores(JSON.stringify({hero, planos, confianca, faq, precos, chamadaFinal}))` deve ser `[]`.
  - `'dist/index.html não tem valores'` (`skip` se `dist/` ausente, como em `tests/seo.test.mjs`): remove `<script>`/`<style>` não é necessário; varrer o HTML inteiro e esperar `[]`.
  - `'planos não têm campos de preço'`: nenhum plano tem as chaves `preco`, `precoTexto`, `parcela`; todo plano tem `resumo` string não vazia.
- [ ] **Step 2: Rodar e ver falhar.** Run: `node --test tests/semPrecos.test.mjs`. Expected: FAIL (valores presentes).
- [ ] **Step 3: Alterar `src/content.js`** com estes valores exatos:
  - `hero.botao = 'Tirar uma dúvida'`.
  - `precos.titulo = 'Três tamanhos de site, do simples ao sob medida'`; `precos.texto = 'Cada tamanho tem exemplos para você ver. O valor a gente passa na conversa, sem compromisso.'`
  - `planos`: remover `preco`, `precoTexto`, `parcela`; adicionar `resumo` (a cargo do implementador, uma frase por plano, só afirmações já presentes no site: Essencial = "Uma página bem feita para o seu negócio aparecer e receber chamadas."; Profissional = "Para quem quer interações próprias e um visual pensado para o seu tipo de negócio."; Sob medida = "Para quem quer um momento marcante, com cena animada e elementos em 3D.").
  - `confianca`: o item de ícone `'parcelas'` vira `{ icone: 'aprova', titulo: 'Você aprova antes de ir ao ar', texto: 'Você vê o site pronto e pede os ajustes pelo WhatsApp. Nada vai ao ar sem a sua aprovação.' }`.
  - `faq`: inserir no início, nesta ordem, `{ pergunta: 'Quanto custa?', resposta: 'Depende do tamanho do site. A gente passa o valor na conversa pelo WhatsApp, sem compromisso.' }` e `{ pergunta: 'Isso serve para o meu tipo de negócio?', resposta: 'Se os seus clientes procuram você na sua cidade, sim. Os exemplos acima mostram jeitos diferentes de contar a história de um negócio, de clínica a buffet.' }`. Na pergunta "Quanto tempo leva?", trocar "do plano" por "do tamanho do site".
- [ ] **Step 4: Alterar `src/sections/Precos.jsx`:** remover o parágrafo `plano-preco` e o `plano-parcela`; renderizar `<p className="plano-resumo">{p.resumo}</p>` logo após o `h3`; texto do botão `Conversar sobre este` e `sr-only` ` (tamanho {p.nome}, abre o WhatsApp)`; em `ICONES` trocar `parcelas` por `aprova` com `<circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" />`. Em `conteudo.css` dar a `.plano-resumo` o espaçamento e o tamanho que `.plano-parcela` tinha, remover as regras órfãs de `.plano-preco`, `.plano-valor`, `.plano-de`, `.plano-parcela`, `.plano-valor-texto` (inclusive nos blocos `@media`) e conferir que `.plano-itens:last-of-type + .plano-cta` continua alinhando os botões.
- [ ] **Step 5: Atualizar `tests/content.test.mjs`:** o teste dos planos passa a verificar `planos.map(p => [p.id, p.destaque])` igual a `[['essencial', false], ['profissional', true], ['sob-medida', false]]`; o teste do FAQ espera `faq.length === 9`, acha "Quanto custa?" com resposta `/valor/` e acha "Quanto tempo" com `/2 a 4 dias/`; o teste de voz usa `faq.find(f => /domínio e hospedagem/.test(f.pergunta)).resposta` com `/a gente ajuda/`; `chamadaFinal`/`hero` seguem.
- [ ] **Step 6: Rodar.** Run: `npm run build && npm test`. Expected: PASS (inclui o teste do `dist/`). Se algum teste de `seo.test.mjs` falhar por motivo de Task 4, deixe para a Task 4 e registre.
- [ ] **Step 7: Commit** `feat: planos, selos e FAQ sem valores` (adicionar só os arquivos desta tarefa).

---

### Task 3: Mensagens do WhatsApp de quem veio da apresentação

**Files:**
- Modify: `src/lib/whatsapp.js`, `tests/whatsapp.test.mjs`
- Test: `tests/whatsapp.test.mjs`

**Interfaces:**
- Consumes: `PLACEMENTS` e `contactHref(placement: string): string` (assinaturas inalteradas; os nomes dos placements não mudam).
- Produces: textos novos em `MENSAGENS`, todos começando com `Olá! Vi o site de apresentação da Alcavo`.

- [ ] **Step 1: Atualizar `tests/whatsapp.test.mjs` (falha primeiro):** para cada placement de `PLACEMENTS`, `decodeURIComponent(new URL(contactHref(p)).searchParams.get('text'))` começa com `'Olá! Vi o site de apresentação da Alcavo'`; para os três `preco-*`, o texto termina com `o tamanho Essencial.`, `o tamanho Profissional.` e `o tamanho Sob medida.` respectivamente, e nenhum texto casa `/plano/i`.
- [ ] **Step 2: Rodar e ver falhar.** Run: `node --test tests/whatsapp.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Trocar as mensagens em `src/lib/whatsapp.js`:** `cabecalho`/`final`/`rodape`/`topo`/`flutuante` com a frase de abertura e o pedido natural de cada um (cabeçalho: "...e quero conversar sobre o site do meu negócio."; topo: "...e tenho uma dúvida."; final: "...e quero conversar sobre o meu negócio."; flutuante: "...e tenho uma dúvida."; rodape: "...e quero saber mais sobre os sites da Alcavo."); `preco-*`: "Olá! Vi o site de apresentação da Alcavo e quero saber mais sobre o tamanho <Nome>."
- [ ] **Step 4: Rodar.** Run: `npm test`. Expected: PASS (ajustar outros testes de `tests/track.test.mjs` só se citarem texto de mensagem).
- [ ] **Step 5: Commit** `feat: mensagens do WhatsApp dizem que vieram da apresentação`.

---

### Task 4: Fora do Google, sem Pixel, prévia do link

**Files:**
- Modify: `pages/index.jsx`, `scripts/gen-seo.mjs`, `scripts/gen-vercel.mjs`, `src/config/tracking.js`, `tests/seo.test.mjs`, `tests/vercel.test.mjs`, `tests/track.test.mjs` (só o que depender do ID ligado), `README.md` (remover valores se houver)
- Delete: `public/sitemap.xml` (e a escrita dele em `gen-seo.mjs`)
- Test: `tests/seo.test.mjs`, `tests/vercel.test.mjs`

**Interfaces:**
- Produces: `buildRobots(siteUrl: string): string` → `'User-agent: *\nDisallow: /\n'` (o argumento deixa de ser usado, assinatura mantida); `buildSitemap` removida; `buildVercelConfig(cfg)` sem a chave `redirects` e com `{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }` entre os cabeçalhos de `/(.*)`.

- [ ] **Step 1: Atualizar os testes (falham primeiro).**
  - `tests/seo.test.mjs`: `robots.txt` igual a `buildRobots(SITE_URL)` e casa `/Disallow:\s*\//`, sem `Sitemap:`; remover o teste do sitemap e afirmar que `existsSync(public/sitemap.xml)` é `false`; no teste de `dist/index.html`, trocar `assert.ok(!/noindex/i.test(html))` por `assert.match(html, /<meta name="robots" content="noindex, nofollow"/)`; novo título esperado `Alcavo · Sites para negócios locais` (mantido); descrição ≤ 155 e igual ao og:description (já existente).
  - `tests/vercel.test.mjs`: `buildVercelConfig(...)` não tem `redirects`; os cabeçalhos de `/(.*)` incluem `X-Robots-Tag` com `'noindex, nofollow'`; a CSP gerada (`Content-Security-Policy`) não contém `facebook`.
  - `tests/track.test.mjs`: ajustar só o que assumir `metaPixelId` preenchido em `src/config/tracking.js`; os testes de lógica com configuração explícita não mudam.
- [ ] **Step 2: Rodar e ver falhar.** Run: `node --test tests/seo.test.mjs tests/vercel.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implementar.**
  - `pages/index.jsx`: adicionar `<meta name="robots" content="noindex, nofollow" />` no `Head`; `descricao = 'Veja exemplos de sites que a Alcavo cria para negócios locais. Role a página, conheça os tamanhos e tire suas dúvidas pelo WhatsApp.'`; manter `titulo`, `og:*` e `twitter:*` com `SITE_URL`.
  - `scripts/gen-seo.mjs`: `buildRobots` como acima; remover `buildSitemap` e a gravação do sitemap; o script grava só `robots.txt`.
  - `scripts/gen-vercel.mjs`: remover `dominioAnterior` e `redirects`; adicionar o cabeçalho `X-Robots-Tag`.
  - `src/config/tracking.js`: `metaPixelId: ''` (manter `googleTagId` e `googleConversionLabel` vazios) e atualizar o comentário: "Versão de apresentação: medição desligada de propósito."
  - Apagar `public/sitemap.xml`; conferir `package.json` (`prebuild`) para não recriá-lo.
- [ ] **Step 4: Rodar.** Run: `npm run build && npm test`. Expected: PASS. Conferir `dist/` sem `sitemap.xml`, `dist/robots.txt` com `Disallow: /`, `dist/404.html` ainda com `noindex`, e `Grep` por `facebook|fbq` em `dist/` sem resultados.
- [ ] **Step 5: Commit** `feat: fora do Google, sem Pixel e prévia do link da apresentação`.

---

### Task 5: Testes de navegador, olhar a imagem, documentação e Docker

**Files:**
- Modify: `tests-browser/test_sections.py`, `tests-browser/test_seo.py`, `tests-browser/test_tracking.py`, `tests-browser/test_csp.py`, `tests-browser/test_motion.py` e `tests-browser/test_demos.py` (só o que citar preço, Pixel, indexação, "Quero este" ou `4180`)
- Create: `CLAUDE.md`, `CONTINUIDADE.md` (curtos, sobre o Site06), linha do Site06 em `d:\Claude Projetos\ProjetoSite\CLAUDE.md` (lista de sites)
- Test: suíte `python -P tests-browser/run_all.py`

**Interfaces:**
- Consumes: servidor em `http://127.0.0.1:4181` (`npm run fresh`); `ALCAVO_TEST_URL` para apontar a suíte ao contêiner Docker.
- Produces: suíte de navegador verde; capturas em `scratchpad` conferidas; registro do que foi verificado.

- [ ] **Step 1: Rodar a suíte e listar as falhas.** Run: `npm run fresh` e depois `python -P tests-browser/run_all.py` em `Site06/`. Expected: falhas só em testes que esperam preço, Pixel, indexação ou textos antigos.
- [ ] **Step 2: Adaptar cada teste ao novo comportamento,** sem enfraquecê-lo: seção de planos sem `.plano-preco` e com `.plano-resumo`; botões "Conversar sobre este" com `href` do WhatsApp e a mensagem nova; selo "Você aprova antes de ir ao ar"; FAQ com 9 itens e a pergunta "Quanto custa?" funcionando sem JS; `test_seo.py` espera `noindex, nofollow` no HTML e `X-Robots-Tag` no `vercel.json`, sem sitemap; `test_tracking.py` espera nenhuma requisição ao Facebook e cliques no WhatsApp sem erro de console; `test_csp.py` sem violações com a CSP sem Facebook. Acrescentar em `test_sections.py` uma varredura de `document.body.innerText` e dos `aria-label` com a mesma regex do teste-guarda (`R\$|parcel|sem juros|a partir de|\b\d{1,2}x\b`), esperando zero achados, nos três níveis (`?tier=completo|leve|estatico`) em 1440 e 390 px.
- [ ] **Step 3: Rodar de novo até ficar verde.** Run: `python -P tests-browser/run_all.py`. Expected: todas as verificações passam.
- [ ] **Step 4: Olhar a imagem.** `python -P tests-browser/shot.py <saida.png> 1440 900 <rolagem até a seção de tamanhos> "" --full` e em 390 px; abrir as capturas com a ferramenta de leitura de imagens e conferir: cartões alinhados, nenhum valor visível, selo e FAQ legíveis. Abrir também `public/share.jpg` e conferir que não tem valor (se tiver, regerar com `scripts/gen-share.py` e `scripts/share.html`). Capturas no diretório de rascunho da sessão.
- [ ] **Step 5: Documentar.** `CLAUDE.md` do Site06 (propósito, comandos `npm run fresh`/`npm test`/`python -P tests-browser/run_all.py`/`npm run build`, regras: sem valores, noindex, Pixel desligado, porta 4181, publicar só a pedido) e `CONTINUIDADE.md` (estado, decisões do spec, `SITE_URL` provisório a atualizar na publicação, placements `preco-*` mantidos por compatibilidade). Em `ProjetoSite/CLAUDE.md`, acrescentar um item de lista para o Site06 com o estado "construído localmente, não publicado".
- [ ] **Step 6: Docker Desktop.** Compilar a imagem com o `Dockerfile` do Site06 (nginx servindo `dist/`), subir o contêiner numa porta livre (usar 8091; a 8080 já foi ocupada pelo Steam), `ALCAVO_TEST_URL=http://127.0.0.1:8091 python -P tests-browser/run_all.py`, e abrir a URL em 1440 e 390 px conferindo console sem erros. Se o Docker Desktop estiver indisponível, parar e informar Nicolas.
- [ ] **Step 7: Commit** `test: navegador, documentação e prévia no Docker da apresentação`. **Não** fazer push nem criar projeto na Vercel. Registrar no vault (skill `ler-cerebro`): projeto novo `Site06` com hub, decisões e pendências (publicar com pedido de Nicolas, definir a URL real e atualizar `SITE_URL`, revisar os textos novos do FAQ), linha no `Mapa.md` e grupo de cor em `.obsidian/graph.json`.

---

## Auto-revisão

- Cobertura do spec: cópia independente (T1), planos sem preço, selo e FAQ (T2), mensagens de WhatsApp (T3), noindex, robots, sem sitemap, `X-Robots-Tag`, Pixel, redirecionamento e `SITE_URL` (T1 e T4), prévia do link (T4), porta 4181 (T1), Docker, imagem e documentação (T5). Sem lacunas.
- Tipos: `planos[i].resumo`, ícone `'aprova'`, `buildRobots(siteUrl)` e `buildVercelConfig(cfg)` com as mesmas assinaturas entre tarefas.
- Proporção: plano menor que a soma dos arquivos que altera; corpos de código ficam com o implementador.
