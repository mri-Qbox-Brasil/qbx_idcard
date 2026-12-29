# mri/

O que é nosso neste fork fica aqui, para o original continuar atualizável.

- `server.lua`: embrulha `cards.payload` (modelo, logo, estado) e registra a aba no mri_Qadmin. Guarda em KVP `mri:settings`.
- `models.lua`: textos de cada modelo.
- `card/`: desenho dos modelos Brasil e Portugal. Carrega antes do `web/card.js` e só assume quando o documento traz `model`.
- `web/`: fonte do painel (`pnpm install && pnpm build` gera `html/`, que vai no repositório).

Fora daqui, só mudam: linhas no `fxmanifest.lua` e duas no `web/card.html`.
