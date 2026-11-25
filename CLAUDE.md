# Site06: Alcavo, versão de apresentação

Responda em português do Brasil. Estado e decisões em `CONTINUIDADE.md`. Spec e plano em `docs/superpowers/`.

## O que é

Cópia do Site05 (landing da Alcavo) **sem nenhum valor**, para Nicolas mandar o link em **mensagens de primeiro contato** a donos de negócios (achados no Google e pessoalmente). A pessoa analisa e volta para responder pelo WhatsApp. O objetivo é causar impressão e responder dúvidas rápidas. O Site05 (alcav.vercel.app) continua sendo a página de venda; não mexa nele daqui.

## Regras próprias (diferem do Site05)

- **Nenhum valor:** sem `R$`, parcela, "sem juros", "a partir de" nem `\d+x` em texto, HTML ou imagem. O teste-guarda é `tests/semPrecos.test.mjs`, e `tests-browser/test_sections.py` varre a página nos três níveis.
- **Fora do Google:** `noindex, nofollow` no HTML (`pages/index.jsx`) e no cabeçalho `X-Robots-Tag` (`scripts/gen-vercel.mjs`), `robots.txt` com `Disallow: /`, sem `sitemap.xml`.
- **Sem Pixel:** `src/config/tracking.js` com `metaPixelId: ''`. Ligar só com decisão de Nicolas.
- **Mensagens do WhatsApp** dizem "Vi o site de apresentação da Alcavo" (`src/lib/whatsapp.js`). Os placements `preco-*` mantêm o nome por compatibilidade com os testes; os textos falam em "tamanho".
- Porta local **4181** (a 4180 é do Site05).
- Publicar (push, projeto na Vercel, deploy) só a pedido explícito de Nicolas. `SITE_URL` em `src/config/site.js` é provisório (`https://alcavo-apresentacao.vercel.app`): atualizar para a URL real antes de publicar.

## Comandos

- `npm run fresh`: compila e reinicia a prévia em `http://127.0.0.1:4181` (use depois de alterar código).
- `npm test`: testes de lógica. `python -P tests-browser/run_all.py`: testes de navegador (1440 e 390 px). `ALCAVO_TEST_URL` aponta a suíte para outro endereço (por exemplo, o contêiner Docker).
- `npm run build`: gera `vercel.json` e `public/robots.txt` (não edite à mão) e exporta para `dist/`.
- `?tier=completo|leve|estatico` força o nível de animação.
- Antes de publicar: sirva o `dist/` no Docker Desktop (`Dockerfile` e `docker/nginx.conf`) e teste desktop e celular.

## Demais regras

Herdadas do Site05: cores Tinta `#10262E`, Âmbar `#E3A02F`, Creme `#F7F1E5`, Linho `#ECE3D0` (Âmbar nunca como texto sobre Creme ou Linho); animar só `transform` e `opacity` (exceção: `border-radius` do arco da porta); com `prefers-reduced-motion` ou sem JS todo o conteúdo fica visível; testes de navegador esperam condições com `wait_for_function(() => ...)`, nunca tempo fixo; sem números, clientes ou depoimentos inventados; demonstrações levam o rótulo "Demonstração". Arquivos longos: escreva com a ferramenta de escrita, não com heredoc.
