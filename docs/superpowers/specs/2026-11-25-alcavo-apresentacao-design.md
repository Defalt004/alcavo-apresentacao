# Alcavo, versão de apresentação (Site06): design

Aprovado por Nicolas em 25/11/2026.

## Intenção e o porquê

Nicolas vai procurar donos de negócios locais no Google e pessoalmente e mandar uma **mensagem de primeiro contato com o link do site**. A pessoa analisa, provavelmente volta para responder, e ali já tem interesse ou não. A página precisa **causar impressão** e **responder dúvidas rápidas**, sem nenhum valor. O site da Alcavo no ar (Site05, alcav.vercel.app) continua como está.

## Objetivos

- Mesma experiência do Site05: porta animada, demonstrações, benefícios, como funciona, dúvidas, WhatsApp.
- Nenhum valor, parcela ou "a partir de" em lugar nenhum (texto, HTML gerado, imagem de compartilhamento, rótulos de acessibilidade).
- Boa prévia do link no WhatsApp (og:title, og:description e og:image com URL absoluta).
- Respostas rápidas no FAQ para quem acabou de conhecer a Alcavo.
- Mensagens pré-preenchidas do WhatsApp que dizem que a pessoa veio do site de apresentação.

## Não objetivos e anti-objetivos

- Não mexer no Site05 nem publicar sem pedido explícito de Nicolas.
- Não inventar números, clientes, depoimentos, prazos novos ou condições de pagamento.
- Anti-objetivo: a versão de apresentação aparecer no Google (competiria com a página principal) ou carregar o Pixel da Meta.

## Restrições

Herdadas do Site05: Next.js 16 (Pages Router, exportação estática), animar só `transform` e `opacity` (exceção do arco), conteúdo visível com `prefers-reduced-motion` e sem JS, cores Tinta `#10262E`, Âmbar `#E3A02F`, Creme `#F7F1E5`, Linho `#ECE3D0` (Âmbar nunca como texto sobre Creme ou Linho), demonstrações com o rótulo "Demonstração". Regras de publicação do `ProjetoSite/CLAUDE.md`: Docker Desktop antes de publicar, `git add` com caminhos explícitos, sem `push --force`.

## Abordagens consideradas

1. **Cópia independente em `Site06/` (escolhida).** Pasta, repositório Git e projeto Vercel próprios. Custo: dois códigos parecidos. Vantagem: o site no ar não corre risco.
2. Interruptor de modo no Site05 (variável de ambiente que esconde preços). Descartada: um erro no interruptor mostra ou esconde preço no site no ar, e as duas páginas dividiriam o mesmo endereço e a mesma indexação.

## Decisões

- Pasta `Site06/`, copiada do Site05 sem `.git`, `node_modules`, `dist`, `.next`, `docs` e `.superpowers`.
- **Planos sem preço:** a seção continua com os três (Essencial, Profissional, Sob medida), vira "tamanhos de site", cada cartão ganha uma linha de resumo no lugar do preço (decisão do implementador, texto abaixo) e o botão passa a "Conversar sobre este".
- **Selo "Parcelado sem juros"** sai. Entra "Você aprova antes de ir ao ar", que repete o que o FAQ do site já afirma.
- **FAQ:** duas perguntas novas no começo, "Quanto custa?" e "Isso serve para o meu tipo de negócio?". O texto das respostas é proposta minha; Nicolas revisa na prévia.
- **Fora do Google:** `<meta name="robots" content="noindex, nofollow">`, cabeçalho `X-Robots-Tag: noindex, nofollow`, `robots.txt` com `Disallow: /`, sem `sitemap.xml`. Decisão explícita de Nicolas ao aprovar o desenho.
- **Pixel da Meta desligado** (`metaPixelId: ''`).
- Redirecionamento do domínio antigo `alcavo00` sai do `vercel.json`.
- `SITE_URL` provisório `https://alcavo-apresentacao.vercel.app`. A URL real só existe depois de criar o projeto na Vercel; atualizar antes de publicar.
- Porta local 4181 (a 4180 é do Site05), para os dois servidores coexistirem.
- Os nomes dos placements (`preco-essencial` etc.) não mudam, para não espalhar a mudança pelos testes; só os textos das mensagens mudam.

## A cargo de quem constrói

Textos de resumo dos planos (uma frase cada, sem inventar fatos), ajustes finos de espaçamento do cartão sem a linha de preço, nome do projeto na Vercel.
