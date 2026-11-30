# Pitfall! 2.5D HD Art Edition

Versão 2.5D com camadas de arte pintada à mão em alta definição (Parallax de selva com God Rays, explorador ilustrado, jacarés detalhados, cavernas com tochas e cogumelos bioluminescentes).

## Como instalar os assets gerados
1. Baixe as 4 imagens de sprite/cenário geradas no chat e salve na pasta `public/assets/`:
   - `public/assets/jungle-bg.jpg` (Fundo da selva com raios de sol)
   - `public/assets/explorer-sheet.png` (Folha 2x2 do explorador)
   - `public/assets/croc-sheet.png` (Folha 2 linhas do jacaré)
   - `public/assets/terrain-cave.png` (Barranco e caverna iluminada)
   *(Nota: O shader Chroma-Key embutido no jogo remove automaticamente o fundo branco `#FFFFFF` das folhas de sprites em tempo real com anti-aliasing!)*

2. Rode no terminal:
   ```bash
   npm install
   npm run dev
   ```
