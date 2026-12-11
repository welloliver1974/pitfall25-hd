# Plano Mestre V5 — Refino Visual, Movimentação AAA, Trilha 32-Step & Homenagens Clássicas ao Atari (`jungle-relic-25d`)

> **Objetivo deste documento:** Elevar o acabamento visual, sonoro e tátil de `jungle-relic-25d` após as Fases 1–18, removendo por completo a linha branca ao redor do explorador, aprimorando o game feel de plataforma, criando uma trilha sonora dinâmica de 32 passos sem peso extra e adicionando mecânicas icônicas do os tesouros clássicos clássico do Atari.
>
> **Status Geral:** Fases 19 a 22 `✅ CONCLUÍDA`

---

### ✅ Fase 19 — Zero Linha Branca no Personagem, Raios de Sol (*God Rays*) & Feedback de Tela
- [x] **Transparência RGBA real + descontaminação de contorno (`public/assets/explorer-sheet.png`, `explorer-run-sheet.png`, `explorer-action-sheet.png`):** flood-fill externo por célula preservando 100% da camiseta branca e olhos, removendo o halo branco nas bordas contra a selva escura.
- [x] **Shader aprimorado (`chromaKeyMaterial.ts`):** suporte a `useNativeAlpha?: boolean` e descontaminação de fundo branco com amostragem em 8 direções nos demais sprites.
- [x] **Raios de Sol (*God Rays*) (`LevelWorld.tsx`):** feixes diagonais translúcidos na superfície com `AdditiveBlending`.

### ✅ Fase 20 — Movimentação & Game Feel Premium (`Player.tsx`)
- [x] **Squash & Stretch orgânico** no salto e aterrissagem proporcional à queda.
- [x] **Ledge Vault (perdão de borda):** subida suave quando os pés ficam até `0,30u` abaixo da beira de plataformas ou margens.
- [x] **Derrapagem (*Skid*) e corrida mais fluida:** puff de poeira na troca rápida de direção e ciclo com os 6 quadros de sprint mais coesos.

### ✅ Fase 21 — Trilha Sonora Dinâmica 32-Step & Clássicos do Atari (`soundEngine.ts`)
- [x] **Sequenciador 32-step (0 MB, Web Audio API)** com 3 temas dinâmicos: **Selva**, **Caverna** e **Chefe / Pedra Gigante**.
- [x] **Jingle clássico do Cipó (4 notas Atari tribute)** ao agarrar cipós + fanfarra de início (`playStartFanfare`) e som de parede secreta (`playSecretWallBreak`).

### ✅ Fase 22 — Homenagens Fiéis ao Jungle Relic Clássico (`levelData.ts`, `Obstacles.tsx`, `Player.tsx`, `HUD.tsx`)
- [x] **Areia Movediça / Poço Pulsante:** abre e fecha ritmicamente (seguro quando fechado, armadilha quando aberto).
- [x] **Paredes Secretas Rachadas nas Cavernas:** 1 parede quebrável por fase revelando bônus `+5000` (`SEGREDO!`).
- [x] **Troncos Estáticos + Rolantes:** mistura clássica do Atari na superfície + vinheta rápida de feedback no HUD.
- [x] Validação (`npx tsc --noEmit`, `npm run build`), rebuild de `Jungle-Relic-25D.apk` / `Jungle-Relic-25D.exe` e push para o GitHub.
