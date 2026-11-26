# Continuidade: Site06 (Alcavo, versão de apresentação)

Última atualização: 26/11/2026.

## Ideias da Flash Sites (26/11/2026, publicado na `main` e na Vercel)

Depois de analisar flashsitesdigital.com, Nicolas escolheu nos mockups (`.superpowers/brainstorm/`): demonstrações mescladas PC + celular, tabela do que cada tamanho inclui (sem o LUSTRO como exemplo do Sob medida) e "Quem faz o seu site" sem foto. Ficaram de fora o campo que vira mensagem, o "Copiar número" e os selos de contrato/nota fiscal. Spec: `docs/superpowers/specs/2026-11-26-ideias-flash-design.md`. Plano: `docs/superpowers/plans/2026-11-26-ideias-flash.md`. **Nicolas pretende levar essas peças ao site oficial com preços**: o `Comparativo` já mostra uma linha "Investimento" se todo plano tiver `precoTexto`.

- Demonstrações: ordem Véspera, Confete, Ana & Lucas, LUSTRO. No PC, moldura de navegador com o celular sobreposto, as duas capturas descem juntas no hover; no celular só o aparelho, que desce uma vez quando aparece **e a porta já abriu**. Capturas por `python -P scripts/capture-demos.py` (tela a tela; o LUSTRO no PC para antes da seção de pacotes). Ao recapturar, atualizar `alturaPc`/`alturaCel` em `src/content.js`.
- Tabela no celular: primeira coluna fixa, rolagem lateral só dentro do bloco e dica "Arraste a tabela para o lado".
- Verificado em 26/11/2026: `npm test` 89/89; suíte de navegador completa (564 PASS) no servidor 4181 e no Docker Desktop (porta 8081, build de produção); conferência manual no contêiner em 1440 px (hover) e 390 px (porta pela rolagem), sem erro de console e com layout de 390 px.
- Pendências menores da revisão: imagem de PC do primeiro card baixa no celular mesmo escondida (~120 KB); depois de girar o celular as telas não descem de novo; célula "–" de exemplos sem texto para leitor de tela.
- Exemplos da tabela (Véspera, Confete, Ana & Lucas) levam à demonstração correspondente, com rolagem suave pelo Lenis. Os cartões dos tamanhos estão desativados (`MOSTRAR_CARTOES = false` em `src/sections/Precos.jsx`), código mantido.
- Capturas `full_page` do Playwright sem GPU mostram as molduras escuras; na janela normal aparecem certas (limite do ambiente).

## Estado atual

Publicado em 25/11/2026: repositório privado `Defalt004/alcavo-apresentacao` no GitHub e projeto `alcavo-apresentacao` na Vercel (time Nicolas), produção em `https://alcavo-apresentacao.vercel.app`. Deploy automático a cada push na `main`. Conferido no endereço público: 200, `X-Robots-Tag: noindex, nofollow`, `meta robots`, `og:url` e `og:image` absolutos, `robots.txt` com `Disallow: /`, sem sitemap e sem valores. Verificado também no Docker Desktop (porta 8096) com a suíte de navegador completa.

## Por que existe

Nicolas vai mandar o link em mensagens de primeiro contato a donos de negócios locais que achar no Google e pessoalmente. A pessoa analisa e provavelmente volta para responder, já com interesse ou não. A página precisa causar impressão e responder dúvidas rápidas, sem valores. Spec: `docs/superpowers/specs/2026-11-25-alcavo-apresentacao-design.md`. Plano: `docs/superpowers/plans/2026-11-25-alcavo-apresentacao.md`.

## O que mudou em relação ao Site05

- Seção de planos vira "Três tamanhos de site", com resumo no lugar do preço e botão "Conversar sobre este". Selo "Parcelado sem juros" trocado por "Você aprova antes de ir ao ar".
- FAQ com 9 perguntas: entram "Quanto custa?" e "Isso serve para o meu tipo de negócio?" no começo. **O texto das respostas é proposta minha; Nicolas revisa.**
- Botão do topo: "Tirar uma dúvida". Mensagens do WhatsApp: "Vi o site de apresentação da Alcavo...".
- `noindex, nofollow` (HTML e cabeçalho), `robots.txt` com `Disallow: /`, sem sitemap. Pixel da Meta desligado. Sem redirecionamento do domínio antigo.
- Descrição da prévia do link: "Veja exemplos de sites que a Alcavo cria para negócios locais. Role a página, conheça os tamanhos e tire suas dúvidas pelo WhatsApp." A imagem `share.jpg` é a mesma do Site05 (sem valores).

## Pendências

1. ~~Publicar~~ **Feito em 25/11/2026.** `SITE_URL` já aponta para `https://alcavo-apresentacao.vercel.app` (domínio atribuído ao projeto). Falta só testar a prévia do link no WhatsApp.
2. Nicolas revisar os textos novos (resumos dos tamanhos, FAQ, selo).
3. Quando o site01 reformado tiver URL própria, decidir se entra aqui também (hoje o Essencial lista só a Véspera).
4. Os placements `preco-*` mantêm o nome por compatibilidade; renomear exige ajustar `src/lib/whatsapp.js`, `tests/` e `tests-browser/`.
