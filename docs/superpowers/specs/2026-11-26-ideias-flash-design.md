# Ideias da Flash Sites no Site06: desenho curto

Data: 26/11/2026. Origem: análise de flashsitesdigital.com (bio, home, serviços, portfólio, sobre) e mockups vistos por Nicolas em `.superpowers/brainstorm/`.

## Intenção

Reforçar a **prova** do Site06 (link de primeiro contato a donos de negócio), que era o ponto forte da Flash: ver os sites de verdade no aparelho em que a pessoa abre o link, entender o que cada tamanho inclui e saber quem está do outro lado. Depois, Nicolas pretende levar as mesmas peças ao site oficial **com preços** e alguns ajustes; por isso os componentes devem aceitar dados novos sem reescrita.

## Decisões de Nicolas

1. **Demonstrações mescladas (PC + celular)** na seção "Veja o que dá para fazer no seu negócio", aprovadas no mockup `demos-mescla.html`. No computador: moldura de navegador com a captura longa da versão de PC e um celular sobreposto no canto, os dois descendo juntos; blocos alternando de lado. No celular: só o aparelho. **Ordem: LUSTRO por último** (Véspera, Confete, Ana & Lucas, LUSTRO).
2. **Tabela comparativa** dos três tamanhos, sem valores e **sem o LUSTRO** como exemplo do Sob medida (a linha de exemplos fica como está nos cartões).
3. **"Quem faz o seu site" sem foto.**
4. Ficam de fora (não marcados): campo de texto que vira mensagem, botão "Copiar número" e selos novos (contrato, nota fiscal, pagamento).

## Abordagens consideradas

- **Celular com captura longa estática que rola por `transform` (escolhida).** Leve, funciona nos três níveis (`completo`, `leve`, `estatico`) e não depende dos sites externos estarem no ar.
- Iframe do site real dentro do celular: descartado; pesado, quebra a CSP e pode mostrar animações 3D sem GPU.
- Vídeo gravado da rolagem: descartado; mais peso, e a captura estática mostra o mesmo.

## Como fica

**1. Demonstrações (`src/sections/Demos.jsx`)**
- Novo componente `PhoneFrame`; o `BrowserFrame` atual passa a mostrar a captura longa de PC. Os dois ficam num conjunto (`DeviceDuo` ou similar); abaixo de ~760 px a moldura de PC some.
- Imagens novas `public/demos/<id>-cel.webp` (390 px, até ~3400 px de altura) e `<id>-pc.webp` (1440 px reduzida para ~1200 px, até ~5400 px), geradas por um script de captura em `scripts/`. **A captura deve ser feita tela a tela, rolando e juntando as partes** (escondendo cabeçalho fixo depois da primeira), porque esticar a janela deforma sites com seções da altura da tela (aconteceu com a Ana & Lucas no mockup).
- Movimento: no desktop, as duas telas descem juntas ao passar o mouse ou focar, cada uma até o próprio fim (distância medida em JS); no celular, desce uma vez quando o aparelho entra na tela (IntersectionObserver). Só `transform`. Com `prefers-reduced-motion`, nível `estatico` ou sem JS, fica parada no topo.
- Ordem em `content.js`: Véspera, Confete, Ana & Lucas, LUSTRO.
- Mantém o rótulo "Demonstração", nome, segmento, destaque e o link "Ver demonstração".

**2. Comparativo (`src/sections/Precos.jsx` + `content.js`)**
- Abaixo dos cartões, tabela "O que cada tamanho inclui", com dados em `content.js` (linhas de recurso × três tamanhos; ✓ ou –), tirados só do que os cartões já dizem.
- Coluna do Profissional destacada com o mesmo selo dos cartões ("Recomendado").
- Botão por coluna que reusa `contactHref(placement)` dos planos.
- No celular: rolagem horizontal da tabela dentro do próprio bloco, sem rolagem lateral da página.
- Preparado para o site oficial: uma linha opcional de valor que só aparece se o dado existir (no Site06 não existe; o teste `semPrecos` continua valendo).

**3. Quem faz o seu site (nova seção, antes de "Como funciona")**
- Sem foto. Texto aprovado por Nicolas (26/11/2026), em `content.js`:
  - Rótulo: "Quem faz o seu site"
  - Nome: "Nicolas", cargo: "Alcavo"
  - Texto: "Sou eu quem conversa com você no WhatsApp e quem cria o seu site. Você não fala com atendente nem com robô."
  - Itens: "Você aprova tudo antes de ir ao ar"; "Domínio e hospedagem ficam no seu nome"; "Tudo combinado direto comigo, pelo WhatsApp".

## Restrições

- Nenhum valor (regra do Site06), cores e fontes atuais, Âmbar nunca como texto sobre Creme ou Linho, conteúdo visível sem JS e com movimento reduzido.
- Testes: `npm test` e `python -P tests-browser/run_all.py` em 1440 e 390 px, incluindo os três níveis.
- **Antes de aplicar** (commit final e qualquer publicação): build de produção servido no Docker Desktop (`Dockerfile` + `docker/nginx.conf`), com teste em desktop e celular, interações e console, usando `ALCAVO_TEST_URL` apontando para o contêiner.
- Nada de push ou deploy sem pedido explícito.

## Fica para quem constrói

Nomes de classes, a altura exata da tela do celular, o tempo da descida (até ~6 s, com curva suave) e a ordem das linhas da tabela.
