<div align="center">

# Alcavo · Apresentação

**Versão da landing da Alcavo feita para mensagens de primeiro contato: mostra os sites prontos e tira dúvidas, sem valores.**

[![Ver o site](https://img.shields.io/badge/ver_o_site-alcavo--apresentacao.vercel.app-D98E04?style=for-the-badge)](https://alcavo-apresentacao.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=fff)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=greensock&logoColor=000)
![Lenis](https://img.shields.io/badge/Lenis-smooth_scroll-111)
![Docker](https://img.shields.io/badge/Docker-nginx-2496ED?logo=docker&logoColor=fff)
![Testes](https://img.shields.io/badge/testes-Node_+_Playwright-2EAD33?logo=playwright&logoColor=fff)

<img src="public/share.jpg" alt="Capa da página de apresentação da Alcavo" width="820">

</div>

## O que é

Uma cópia da [landing da Alcavo](https://github.com/Defalt004/alcavo00) adaptada para outro momento da venda. O link vai em mensagens para donos de negócios locais: a pessoa abre, rola, vê os exemplos e volta para conversar. Por isso a página precisa impressionar e responder dúvidas rápidas, sem falar de preço logo de cara.

Ela mantém o conceito **"a porta se abre"**: o arco do topo cresce com a rolagem até virar a tela inteira e revela as demonstrações.

## O que muda em relação à landing

- A seção de planos vira **"Três tamanhos de site"**, com uma tabela do que cada tamanho inclui e exemplos que levam à demonstração correspondente.
- **Demonstrações em moldura de PC com o celular sobreposto**: as duas capturas descem juntas ao passar o mouse; no celular, o aparelho desce quando aparece na tela.
- **Dúvidas frequentes** começando por "Quanto custa?" e "Isso serve para o meu tipo de negócio?".
- **Fora do Google de propósito:** `noindex, nofollow` no HTML e no cabeçalho, `robots.txt` com `Disallow: /`, sem sitemap e sem Pixel da Meta.

## Como rodar

No Windows, dê dois cliques em `Abrir Site06.cmd`. Ou, pelo terminal (Node 22):

```bash
npm install
npm run fresh      # compila e sobe em http://127.0.0.1:4181
```

## Como abrir no Windows

Dê dois cliques em `Abrir Site06.cmd`. Na primeira vez ele instala as dependências (precisa de internet); depois compila o site e abre a prévia no navegador, em `http://127.0.0.1:4181`. É preciso ter o Node.js 22 instalado.

## Como encerrar

Feche a janela do prompt que o `Abrir Site06.cmd` abriu, ou clique nela e pressione `Ctrl+C`. O servidor para e a porta 4181 fica livre. Fechar só a aba do navegador não encerra o servidor.

## CI

O workflow `.github/workflows/ci.yml` roda no GitHub Actions a cada push na `main` e em todo pull request: `npm ci`, `npm run build` e `npm test`, com Node 22 e cache do npm. O build vem antes dos testes porque parte deles confere os arquivos gerados pelo prebuild e o `dist/`. As ações estão fixadas por SHA de commit, o workflow só tem permissão de leitura (`contents: read`) e não usa segredos nem faz deploy. Os testes de navegador (Playwright) não rodam no CI; rode-os localmente.

## Testes

```bash
npm test                              # lógica (node:test)
python -P tests-browser/run_all.py    # navegador (Playwright), 1440 px e 390 px
```

`?tier=completo|leve|estatico` força o nível de animação.

## Estrutura

```
src/sections/   seções (Door, Demos, Precos, Duvidas...)
src/lib/        porta, encaixe do arco, nível de animação, movimento
src/content.js  textos, tamanhos e demonstrações
scripts/        capturas das demonstrações e geração de vercel.json
docs/           documento de design e plano
```

## Licença

O código está sob a [licença MIT](LICENSE). A marca Alcavo, os textos e as imagens pertencem ao autor.
