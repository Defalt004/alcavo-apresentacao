# Alcavo, landing (Site06)

Landing de uma página da Alcavo: sites para negócios locais, com a conversa no WhatsApp.
Next.js (exportação estática), GSAP e Lenis. Endereço de produção: a definir.

## Rodar

No Windows, dê dois cliques em `Abrir Site06.cmd`. O arquivo prepara o site e abre a prévia no navegador.
Feche a janela do inicializador para encerrar a prévia.

Para trabalhar com o servidor de testes na porta 4181:

    npm install
    npm run fresh      # compila e sobe em http://127.0.0.1:4181

## Testar

    npm test                              # lógica (Node)
    python -P tests-browser/run_all.py    # navegador (Playwright), 1440 e 390 px

`?tier=completo|leve|estatico` força o nível de animação. Instruções do projeto em
`CLAUDE.md`; estado e pendências em `CONTINUIDADE.md`.
