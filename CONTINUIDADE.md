# Continuidade: Site06 (Alcavo, versão de apresentação)

Última atualização: 25/11/2026.

## Estado atual

Construído localmente na branch `main` do repositório próprio do Site06. **Não publicado**: não há push, repositório remoto nem projeto na Vercel. Verificado na prévia local (porta 4181) e no Docker Desktop (veja o fim deste arquivo).

## Por que existe

Nicolas vai mandar o link em mensagens de primeiro contato a donos de negócios locais que achar no Google e pessoalmente. A pessoa analisa e provavelmente volta para responder, já com interesse ou não. A página precisa causar impressão e responder dúvidas rápidas, sem valores. Spec: `docs/superpowers/specs/2026-11-25-alcavo-apresentacao-design.md`. Plano: `docs/superpowers/plans/2026-11-25-alcavo-apresentacao.md`.

## O que mudou em relação ao Site05

- Seção de planos vira "Três tamanhos de site", com resumo no lugar do preço e botão "Conversar sobre este". Selo "Parcelado sem juros" trocado por "Você aprova antes de ir ao ar".
- FAQ com 9 perguntas: entram "Quanto custa?" e "Isso serve para o meu tipo de negócio?" no começo. **O texto das respostas é proposta minha; Nicolas revisa.**
- Botão do topo: "Tirar uma dúvida". Mensagens do WhatsApp: "Vi o site de apresentação da Alcavo...".
- `noindex, nofollow` (HTML e cabeçalho), `robots.txt` com `Disallow: /`, sem sitemap. Pixel da Meta desligado. Sem redirecionamento do domínio antigo.
- Descrição da prévia do link: "Veja exemplos de sites que a Alcavo cria para negócios locais. Role a página, conheça os tamanhos e tire suas dúvidas pelo WhatsApp." A imagem `share.jpg` é a mesma do Site05 (sem valores).

## Pendências

1. Publicar só a pedido de Nicolas: criar o projeto na Vercel e o repositório privado no GitHub, **atualizar `SITE_URL`** em `src/config/site.js` para a URL real (og:url, og:image e canonical dependem dela), rodar `npm run build`, repetir a prévia no Docker e conferir a URL pública (prévia do link no WhatsApp inclusive).
2. Nicolas revisar os textos novos (resumos dos tamanhos, FAQ, selo).
3. Quando o site01 reformado tiver URL própria, decidir se entra aqui também (hoje o Essencial lista só a Véspera).
4. Os placements `preco-*` mantêm o nome por compatibilidade; renomear exige ajustar `src/lib/whatsapp.js`, `tests/` e `tests-browser/`.
