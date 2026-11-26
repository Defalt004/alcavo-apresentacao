# Ideias da Flash no Site06: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Demonstrações mescladas (PC + celular), tabela "O que cada tamanho inclui" sem valores e seção "Quem faz o seu site" no Site06.

**Architecture:** Capturas longas de cada demonstração (PC e celular) geradas por script e servidas como WebP estático; a descida das telas é `transform` calculado por funções puras (`src/lib/deviceScroll.js`) e ligado por um hook. Comparativo e "Quem faz" são dados em `content.js` renderizados por componentes simples, seguindo o padrão das seções atuais.

**Tech Stack:** Next.js 16 (exportação estática), React 19, CSS puro em `src/styles/`, `node:test`, Playwright Python (`python -P`), Pillow, Docker Desktop (nginx).

**Spec:** `docs/superpowers/specs/2026-11-26-ideias-flash-design.md`

## Global Constraints

- Nenhum valor: sem `R$`, parcela, "sem juros", "a partir de" nem `\d+x` (guardas: `tests/semPrecos.test.mjs`, `tests-browser/test_sections.py`).
- Cores: Tinta `#10262E`, Âmbar `#E3A02F`, Creme `#F7F1E5`, Linho `#ECE3D0`; Âmbar nunca como texto sobre Creme ou Linho.
- Animar só `transform` e `opacity`. Com `prefers-reduced-motion`, nível `estatico` ou sem JS, todo o conteúdo fica visível e as telas ficam paradas no topo.
- Demonstrações levam o rótulo "Demonstração"; nada de clientes, números ou depoimentos inventados.
- Testes de navegador esperam condições (`wait_for_function(() => ...)` como função), nunca tempo fixo.
- Ordem das demonstrações: Véspera, Confete, Ana & Lucas, LUSTRO.
- Texto de "Quem faz" exatamente como na spec (seção 3).
- Arquivos longos com a ferramenta de escrita; `git add` com caminhos explícitos (há `AGENTS.md` não rastreado de outra sessão: não commitar); sem push nem deploy.
- Porta local 4181 (`npm run fresh`).

## Review Focus

- A porta (`Door.jsx`) mede `.demos-inner` e escala `.door-inside` no `completo`/`leve`: a seção mais alta não pode quebrar a costura com o Potencial (`test_costura_depois_da_porta`) nem a abertura (`test_motion.py`). Rodar esses testes depois da Task 4.
- Hover enquanto a imagem ainda não carregou: a distância deve ser medida na hora da descida, e uma imagem com altura 0 não pode gerar `translateY` positivo. Coberto em `deviceScroll.test.mjs` (Task 2).
- Redimensionar a janela no meio da descida (PC → largura de celular): sem rolagem horizontal e a tela não pode ficar parada no meio mostrando fundo preto. Teste em `test_demos.py` (Task 4).
- Toque no celular com `leve`: a descida acontece uma vez ao entrar na tela e não prende a rolagem da página. Teste em `test_demos.py` (Task 4).
- Tabela no celular: rolagem horizontal só dentro do bloco, nunca na página. Teste em `test_sections.py` (Task 5).

---

### Task 1: Capturas longas de PC e celular

**Files:**
- Modify: `scripts/capture-demos.py` (reescrever `main`; manter `pronta`; remover o quadro pendente e o `site01-pendente.webp`, que não é mais usado)
- Create: `public/demos/{vespera,confete,ana-lucas,lustro}-pc.webp`, `public/demos/{...}-cel.webp`
- Delete: `public/demos/{lustro,vespera,confete,ana-lucas}.webp`, `public/demos/site01-pendente.webp` (só depois da Task 3 trocar as referências; confirmar com `grep -rn "demos/" src pages scripts`)

**Interfaces:**
- Produces: arquivos `/demos/<id>-pc.webp` (largura 1200) e `/demos/<id>-cel.webp` (largura 390), usados pela Task 3.

- [ ] **Step 1: Reescrever a captura tela a tela.** Para cada site de `SITES` (mesmas URLs e query atuais), em dois perfis: PC `1440x900` e celular `390x844` (`is_mobile`, `has_touch`), ambos com `reduced_motion="reduce"`. Rolar de `innerHeight` em `innerHeight` até `min(scrollHeight, LIMITE)` (PC 5400, celular 3400), esperar a condição `pronta(page)` em cada parada, colar cada screenshot na posição real `scrollY` (Pillow) e, depois da primeira tela, esconder cabeçalhos fixos/sticky com `add_style_tag` (`[style*="position: fixed"], header{visibility:hidden}` ou equivalente medido por `getComputedStyle(el).position in ('fixed','sticky')`). Salvar WebP qualidade 80: PC redimensionado para 1200 de largura, celular em 390.
- [ ] **Step 2: Rodar.** `python -P scripts/capture-demos.py` → imprime 8 linhas `<id>-pc.webp: 1200xH` / `<id>-cel.webp: 390xH`, sem `ERRO`.
- [ ] **Step 3: Olhar as 8 imagens** (ferramenta de leitura de imagem): nenhuma faixa vazia de seção esticada, sem cabeçalho repetido no meio, conteúdo visível (a Ana & Lucas é o caso que falhava). Refazer o que estiver errado.
- [ ] **Step 4: Commit** `git add scripts/capture-demos.py public/demos/*-pc.webp public/demos/*-cel.webp` — `feat: capturas longas das demonstrações em PC e celular`.

### Task 2: Lógica pura da descida

**Files:**
- Create: `src/lib/deviceScroll.js`
- Test: `tests/deviceScroll.test.mjs`

**Interfaces:**
- Produces:
  - `scrollDistance(imgHeight: number, windowHeight: number) => number` — quanto subir a imagem (≥ 0, arredondado).
  - `scrollDuration(distance: number) => number` — milissegundos, `clamp(distance / 0.9, 2500, 7000)` (≈ 900 px/s).
  - `scrollMode(tier: 'completo'|'leve'|'estatico'|null, env: { reduceMotion: boolean, touch: boolean }) => 'hover' | 'entrada' | 'parado'` — `parado` se `tier` é `estatico` ou `null` ou `reduceMotion`; `entrada` se `touch` ou `tier === 'leve'`; senão `hover`.

- [ ] **Step 1: Testes que falham**

```js
test('distância nunca negativa e arredondada', () => {
  assert.equal(scrollDistance(3400, 446), 2954);
  assert.equal(scrollDistance(0, 446), 0);       // imagem ainda sem altura
  assert.equal(scrollDistance(300, 446), 0);
  assert.equal(scrollDistance(1000.6, 400.2), 600);
});
test('duração entre 2,5 s e 7 s', () => {
  assert.equal(scrollDuration(0), 2500);
  assert.equal(scrollDuration(4500), 5000);
  assert.equal(scrollDuration(20000), 7000);
});
test('modo por nível e ambiente', () => {
  const pc = { reduceMotion: false, touch: false }, cel = { reduceMotion: false, touch: true };
  assert.equal(scrollMode('completo', pc), 'hover');
  assert.equal(scrollMode('leve', cel), 'entrada');
  assert.equal(scrollMode('completo', cel), 'entrada');
  assert.equal(scrollMode('estatico', pc), 'parado');
  assert.equal(scrollMode(null, pc), 'parado');
  assert.equal(scrollMode('completo', { reduceMotion: true, touch: false }), 'parado');
});
```

- [ ] **Step 2:** `node --test tests/deviceScroll.test.mjs` → FAIL (módulo não existe).
- [ ] **Step 3:** Implementar as três funções em `src/lib/deviceScroll.js`.
- [ ] **Step 4:** `npm test` → todos PASS.
- [ ] **Step 5: Commit** `git add src/lib/deviceScroll.js tests/deviceScroll.test.mjs` — `feat: lógica da descida das telas das demonstrações`.

### Task 3: Conteúdo (ordem, imagens, comparativo, quem faz)

**Files:**
- Modify: `src/content.js`
- Modify: `tests/content.test.mjs`, `tests/semPrecos.test.mjs` (incluir `comparativo` e `quemFaz` no texto varrido)

**Interfaces:**
- Produces (em `content.js`):
  - `demos[i]`: troca `imagem` e `alturaImagem` por `imagemPc`, `alturaPc`, `imagemCel`, `alturaCel` (alturas reais das WebP da Task 1, em px). Ordem `['vespera','confete','ana-lucas','lustro']`.
  - `comparativo = { titulo: 'O que cada tamanho inclui', linhas: [{ recurso: string, tem: [boolean, boolean, boolean] }] }` — `tem` na ordem de `planos`. Linhas: "Página bem feita para o seu negócio" `[1,1,1]`; "Fotos do seu negócio" `[1,1,1]`; "Botão de WhatsApp" `[1,1,1]`; "Animação leve" `[1,1,1]`; "Interações próprias, como o orçamento montável" `[0,1,1]`; "Visual pensado para o seu tipo de negócio" `[0,1,1]`; "Cena animada pela rolagem" `[0,0,1]`; "Elementos em 3D" `[0,0,1]` (como booleanos).
  - `quemFaz = { rotulo: 'Quem faz o seu site', nome: 'Nicolas', cargo: 'Alcavo', texto: 'Sou eu quem conversa com você no WhatsApp e quem cria o seu site. Você não fala com atendente nem com robô.', itens: ['Você aprova tudo antes de ir ao ar', 'Domínio e hospedagem ficam no seu nome', 'Tudo combinado direto comigo, pelo WhatsApp'] }`.

- [ ] **Step 1: Ajustar testes.** Em `content.test.mjs`: ordem de URLs/ids nova; `planos.exemplos` inalterado; novo teste `comparativo: 8 linhas com 3 booleanos`, que confere `linhas.length === 8`, `linhas.every(l => l.tem.length === 3 && l.tem.every(v => typeof v === 'boolean'))` e que a linha "Elementos em 3D" é `[false, false, true]`; novo teste `quemFaz com o texto aprovado` (`deepEqual` com o objeto acima). Em `semPrecos.test.mjs`, incluir `comparativo, quemFaz` no `JSON.stringify`. O teste de jargão inclui `comparativo` e `quemFaz`.
- [ ] **Step 2:** `npm test` → FAIL nos novos testes.
- [ ] **Step 3:** Editar `content.js` (edição mínima, sem reformatar o resto).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `git add src/content.js tests/content.test.mjs tests/semPrecos.test.mjs` — `feat: conteúdo do comparativo, quem faz e nova ordem das demonstrações`. (Depois da Task 4 compilar, apagar os WebP antigos da Task 1 e commitar a remoção junto com a Task 4.)

### Task 4: Demonstrações mescladas (PC + celular)

**Files:**
- Create: `src/components/PhoneFrame.jsx`, `src/lib/useDeviceScroll.js`
- Modify: `src/components/BrowserFrame.jsx` (aceitar `className` extra; nada mais muda), `src/sections/Demos.jsx`, `src/Alcavo.jsx` (`<Demos tier={tier} />`), `src/styles/sections.css` (bloco das demonstrações), `src/styles/motion.css` (tirar `.demo` do hover que sobe o card)
- Test: `tests-browser/test_demos.py`

**Interfaces:**
- Consumes: `scrollDistance`, `scrollDuration`, `scrollMode` (Task 2); `demos` (Task 3); `detectEnv` de `src/lib/useTier.js`.
- Produces:
  - `PhoneFrame({ children })` — `<div className="phone-frame"><div className="phone-tela">{children}</div></div>`, entalhe por `::before`, `aria-hidden` não (as imagens têm `alt`).
  - `useDeviceScroll(ref, tier)` — hook que, conforme `scrollMode(tier, detectEnv())`: `hover` → em `pointerenter`/`focusin` do `article` desce cada `img.device-rola` dentro dele por `scrollDistance(img.offsetHeight, img.parentElement.clientHeight)` com `transition-duration` de `scrollDuration`, e volta em `pointerleave`/`focusout`; `entrada` → IntersectionObserver (`threshold: 0.6`) desce uma vez e para de observar; `parado` → nada. Em `resize`, zera o `transform`. Limpa ouvintes e observer no retorno.
- Estrutura de cada `article.demo` (classes que os testes usam): `.demo-aparelhos > .browser-frame.demo-pc` (com `img.device-rola` de `imagemPc`) + `.phone-frame` (com `img.device-rola` de `imagemCel`), e `.demo-corpo` igual ao atual (rótulo "Demonstração", nome, segmento, destaque, `a.demo-link`).

- [ ] **Step 1: Atualizar `test_demos.py`** (testes que falham):
  - `test_quatro_cards_com_rotulo`: cada card tem 2 imagens com `alt` (PC e celular); ordem dos `h3`: `["Véspera Skin Lab","Confete","Ana & Lucas Odontologia","LUSTRO"]`.
  - `test_imagens_carregam_e_sem_rolagem_horizontal`: 8 imagens carregadas; em 1440 `.demo-pc` visível e cards em **uma** coluna, alternando o lado (o `left` de `.demo-aparelhos` difere entre card 0 e card 1); em 390 `.demo-pc` com `display: none` e `.phone-frame` visível.
  - `test_descida_hover_pc`: `?tier=completo` em 1440 (sem toque), abrir a porta como em `test_motion.py`, `hover` no card 0 → `wait_for_function` até o `transform` de cada `img.device-rola` virar `matrix(...)` com `ty < 0`; `mouse.move` para fora → volta a `ty == 0`.
  - `test_descida_entrada_celular`: `?tier=leve` em 390 com toque, rolar até o card 2 → `wait_for_function` até a imagem do `.phone-frame` desse card ter `ty < 0`; a rolagem da página continua avançando (`scrollY` aumenta com `mouse.wheel`/`touchscreen` simulado por `window.scrollBy`).
  - `test_parado`: `?tier=estatico` e `reduced_motion="reduce"` (em 1440 e 390): `hover` não muda o `transform` (continua `none`).
  - `test_resize_no_meio`: em 1440 completo, hover no card 0, `set_viewport_size(390x844)` → sem rolagem horizontal e `transform` das imagens volta a `none`/`ty == 0`.
- [ ] **Step 2:** `npm run fresh` e `python -P tests-browser/test_demos.py` → FAIL.
- [ ] **Step 3: Implementar** `PhoneFrame.jsx`, `useDeviceScroll.js`, `Demos.jsx` (recebe `tier`, usa o hook num `ref` da `.demos-grid`), `Alcavo.jsx`. CSS (valores aprovados no mockup `demos-mescla.html`): `.demos-grid` uma coluna, `gap: 96px`; `.demo` vira grade `1fr 300px` (pares: `300px 1fr`, aparelhos à direita), sem fundo/borda de card; `.demo-aparelhos{position:relative;padding:0 70px 40px 0}`; `.demo-pc .device-janela{aspect-ratio:16/10;overflow:hidden}`; `.phone-frame{position:absolute;right:0;bottom:0;width:150px;aspect-ratio:9/19;border-radius:26px;padding:7px;background:var(--tinta)}`; `img.device-rola{display:block;width:100%;height:auto;transition-property:transform;transition-timing-function:cubic-bezier(.45,0,.25,1);will-change:transform}`. Abaixo de 760 px: `.demo` uma coluna centralizada, `.demo-pc{display:none}`, `.phone-frame{position:relative;width:min(240px,70vw)}`. `@media (prefers-reduced-motion: reduce)`: `img.device-rola{transform:none!important;transition:none}`. As imagens usam `width`/`height` reais (`alturaPc`/`alturaCel`) e `loading="lazy"` a partir do segundo card.
- [ ] **Step 4:** Apagar os WebP antigos (Task 1, "Delete") se `grep -rn "demos/" src pages` não os citar mais.
- [ ] **Step 5:** `npm run fresh`; `python -P tests-browser/test_demos.py`, `test_motion.py`, `test_door.py`, `test_door_flow.py`, `test_sections.py` → todos PASS (ajustar em `test_sections.py` só o que dependia da ordem antiga das demos ou de `.demo` como card).
- [ ] **Step 6: Olhar** capturas de `tests-browser/shot.py` em 1440 e 390 nos três níveis (porta aberta e seção das demonstrações) e comparar com o mockup.
- [ ] **Step 7: Commit** os arquivos acima e a remoção dos WebP antigos — `feat: demonstrações mescladas em PC e celular`.

### Task 5: Tabela "O que cada tamanho inclui"

**Files:**
- Create: `src/components/Comparativo.jsx`
- Modify: `src/sections/Precos.jsx` (render `<Comparativo />` entre `.planos` e `.confianca`), `src/styles/conteudo.css`
- Test: `tests-browser/test_sections.py` (novo `test_comparativo`)

**Interfaces:**
- Consumes: `comparativo`, `planos`, `demos` (Task 3); `contactHref` de `src/lib/whatsapp.js`; `Seta`.
- Produces: `<div className="comparativo" data-reveal>` com `<h3>` do título e `.comparativo-rolagem > table.comparativo-tabela`: `thead` com uma `th scope="col"` por plano (nome; o `destaque` ganha `data-destaque` e o selo "Recomendado"); `tbody` com uma linha por `linhas` (`th scope="row"` + `td` com ✓ visível e texto `sr-only` "Inclui" / "–" e "Não inclui"); linha "Exemplos para ver" com os nomes de `planos[i].exemplos` (vazio → "–"); linha de botões `a.comparativo-cta` com `href={contactHref(p.placement)}`, `data-contact={p.placement}`, `target="_blank" rel="noopener noreferrer"`, texto "Conversar" + `sr-only` " sobre o tamanho {nome}". Linha de valor **só** se todo plano tiver `precoTexto` (no Site06 nunca aparece; o teste `semPrecos` continua proibindo a chave).

- [ ] **Step 1: Teste que falha** em `test_sections.py`, `test_comparativo` (1440 e 390, `?tier=estatico`): existe `#precos table.comparativo-tabela`; 3 `thead th` com `Essencial`, `Profissional`, `Sob medida`; 8 linhas de recurso + exemplos + botões; coluna Profissional com `data-destaque`; os 3 `a.comparativo-cta` têm `href` igual ao do `a.plano-cta` do mesmo plano; célula de exemplos do Sob medida é "–" e não contém "LUSTRO"; em 390, `document.documentElement.scrollWidth <= innerWidth` e `.comparativo-rolagem` tem `scrollWidth > clientWidth` ou cabe.
- [ ] **Step 2:** `npm run fresh`; `python -P tests-browser/test_sections.py` → FAIL em `test_comparativo`.
- [ ] **Step 3: Implementar** componente e CSS: fundo Creme, borda `--borda-card`, raio 16; coluna destacada com fundo `rgba(227,160,47,.13)`; ✓ em círculo Tinta com texto Creme; botão do destaque `btn-primario`, os outros `btn-tinta` (classes que já existem); `.comparativo-rolagem{overflow-x:auto}` e `table{min-width:620px}`.
- [ ] **Step 4:** `npm run fresh`; `python -P tests-browser/test_sections.py` e `test_tracking.py` → PASS (os placements continuam 8 distintos).
- [ ] **Step 5: Commit** `git add src/components/Comparativo.jsx src/sections/Precos.jsx src/styles/conteudo.css tests-browser/test_sections.py` — `feat: tabela do que cada tamanho inclui`.

### Task 6: Seção "Quem faz o seu site"

**Files:**
- Create: `src/sections/QuemFaz.jsx`
- Modify: `src/Alcavo.jsx` (entre `<Potencial />` e `<ComoFunciona />`), `src/styles/conteudo.css`
- Test: `tests-browser/test_sections.py` (novo `test_quem_faz`)

**Interfaces:**
- Consumes: `quemFaz` (Task 3); `Titulo`.
- Produces: `<section id="quem-faz" className="secao secao-tinta quem-faz" aria-labelledby="quem-faz-titulo">` com `p.secao-rotulo` (rótulo), `Titulo id="quem-faz-titulo"` com o nome, `p.quem-faz-cargo`, `p.quem-faz-texto` e `ul` dos itens com `data-reveal`. Sem imagem. Layout: duas colunas no PC (nome/cargo à esquerda, texto e itens à direita), uma no celular.

- [ ] **Step 1: Teste que falha** `test_quem_faz` (1440 e 390, `estatico`): `#quem-faz` existe entre `#potencial` e `#como-funciona` (ordem no DOM); `h2` = "Nicolas"; texto contém "Sou eu quem conversa com você no WhatsApp"; 3 `li`; nenhuma `img`; sem rolagem horizontal; com `reduced_motion="reduce"` todo o texto visível (`opacity` 1). Ajustar no teste de fundos/contraste (`test_sections.py`) a nova seção Tinta, se ele listar as seções.
- [ ] **Step 2:** `npm run fresh`; teste → FAIL.
- [ ] **Step 3:** Implementar seção e CSS (rótulo em `--cinza-claro`, itens com marcador Âmbar — Âmbar sobre Tinta é permitido).
- [ ] **Step 4:** `npm run fresh`; `python -P tests-browser/test_sections.py` → PASS.
- [ ] **Step 5: Commit** `git add src/sections/QuemFaz.jsx src/Alcavo.jsx src/styles/conteudo.css tests-browser/test_sections.py` — `feat: seção quem faz o seu site`.

### Task 7: Verificação completa, Docker e registro

**Files:**
- Modify: `CONTINUIDADE.md` (o que mudou, decisões de Nicolas de 26/11/2026, nota de que as peças vão depois para o site oficial com preços)

- [ ] **Step 1:** `npm test` → todos PASS. `npm run fresh`; `python -P tests-browser/run_all.py` → "Todos passaram.".
- [ ] **Step 2: Olhar** a página inteira em 1440 e 390 (folha de contato com `shot.py`), nos três níveis e com movimento reduzido.
- [ ] **Step 3: Revisão independente** do diff da branch (superpowers:requesting-code-review), corrigir o que for real e repetir o Step 1.
- [ ] **Step 4: Docker.** Com o Docker Desktop aberto: `npm run build`; `docker build -t alcavo-apresentacao:teste .`; `docker run -d --rm -p 8081:8080 --name alcavo-apresentacao-teste alcavo-apresentacao:teste`; `ALCAVO_TEST_URL=http://127.0.0.1:8081 python -P tests-browser/run_all.py` → "Todos passaram."; abrir `http://127.0.0.1:8081` em 1440 e 390, conferir hover/descida, tabela, "Quem faz" e console sem erros; `docker stop alcavo-apresentacao-teste`. Se o Docker estiver indisponível, parar e avisar Nicolas.
- [ ] **Step 5:** Registrar em `CONTINUIDADE.md` o que foi verificado (testes, Docker, larguras, níveis).
- [ ] **Step 6: Commit** `git add CONTINUIDADE.md` — `docs: registra demonstrações mescladas, comparativo e quem faz`. **Sem push.** Mostrar o resultado a Nicolas.
