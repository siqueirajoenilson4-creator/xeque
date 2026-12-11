# Xeque

Xadrez contra o Stockfish. Roda inteiro no navegador, sem servidor e sem custo.

## Jogar

Abra https://siqueirajoenilson4-creator.github.io/xeque/ no celular ou no PC.

Para instalar no celular, abra esse endereço e use **Adicionar à tela inicial**
(no iPhone, pelo botão Compartilhar do Safari; no Android, pelo menu do Chrome).
Depois de aberto uma vez, funciona sem internet.

## Abrir no PC sem o site

Dê dois cliques em **Abrir Xeque.bat**. O navegador abre em http://localhost:4173.
Deixe a janela preta aberta enquanto joga. Para encerrar, feche essa janela.

## Abrir no celular sem o site (mesmo Wi-Fi)

1. Abra o jogo no PC com o **Abrir Xeque.bat**.
2. Na janela preta, procure a linha **Network**, por exemplo `http://192.168.0.10:4173/`.
3. Digite esse endereço no navegador do celular.

Se o Windows perguntar sobre o firewall, marque **Redes privadas** e clique em **Permitir acesso**.

## Para quem programa

- `npm run dev`: modo de desenvolvimento
- `npm run build`: gera a pasta `dist`
- Níveis do robô: `src/levels.ts`. Regras: `src/rules.ts`. Motor: `src/engine.ts`.
- Motor: [Stockfish.js 19](https://github.com/nmrugg/stockfish.js), versão "lite" de uma thread, licença GPLv3
  (texto em `public/engine/LICENSE.txt`).
- O site fica no GitHub Pages: o conteúdo da pasta `dist` é enviado para o ramo `gh-pages`.
