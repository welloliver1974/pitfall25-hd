# Plano Mestre — Jungle Relic 2.5D (Remaster Estilo Atari)

> **Objetivo deste documento:** Servir como especificação completa, auto-contida e executável para que **qualquer IA ou desenvolvedor** entenda exatamente a visão do jogo, a arquitetura atual do repositório (`jungle-relic-25d`) e o passo a passo técnico para transformar o protótipo atual em um jogo coeso, fluido e fiel ao espírito do os tesouros clássicos clássico do Atari em formato **2.5D HD ilustrado**.

---

## 1. Visão do Produto & Direção de Arte

- **Referência de gameplay:** os tesouros clássicos (Atari 2600) — travessia horizontal de selva com cronômetro, telas variadas de obstáculos clássicos (troncos rolantes, poços de piche que abrem e fecham, lagos com 3 jacarés, cipós sobre abismos, escadas, escorpiões, morcegos, cobras/fogueiras), tesouros clássicos e **subterrâneo contínuo usado como atalho estratégico** (com paredes de tijolo que obrigam o jogador a subir para a superfície).
- **Referência visual:** 2.5D ilustrado à mão em alta definição (estilo *Rayman Legends* / *Jungle Relic: The Mayan Adventure*):
  - **Regra de ouro visual:** Eliminar o contraste entre arte pintada 2D e primitivas 3D ("caixinhas/cilindros"). Todos os personagens, inimigos, obstáculos, tesouros e módulos de terreno devem compartilhar **100% a mesma linguagem de arte pintada HD**.
  - A profundidade **2.5D** vem da composição em camadas no eixo `Z` (parallax de selva ao fundo, árvores intermediárias, terreno + caverna, plano de gameplay com sombras de contato no chão, água translúcida, luzes dinâmicas de tochas/cogumelos, partículas e silhuetas de folhagem em primeiro plano).

---

## 2. Stack e Arquitetura Atual (Preservar)

- **Framework:** Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS
- **Engine 3D/2.5D:** `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (Bloom + Vignette), `three`
- **Estado:** Zustand (`src/store/gameStore.ts`)
- **Áudio:** Web Audio API procedural (`src/utils/soundEngine.ts`)
- **Shader de recorte:** `src/utils/chromaKeyMaterial.ts` (recorte anti-aliased de fundo branco `#FFFFFF`, compatível com sprite sheets em grid via `uRepeat`, `uOffset`, `uFlipX`, `uOpacity`; também suporta PNG com transparência alpha nativa).
- **VFX 60fps:** `src/utils/vfxBus.ts` + `src/components/game/GameEffects.tsx` (pools `InstancedMesh` para poeira, respingos d'água e textos flutuantes em 3D).

### Estrutura atual relevante
- `src/app/page.tsx` — Canvas R3F + HUD + MobileControls
- `src/components/game/levelData.ts` — Definições de plataformas, escadas, lagos, obstáculos e checkpoints
- `src/components/game/LevelWorld.tsx` — Camadas de fundo, terreno, água, luzes e foreground 2.5D
- `src/components/game/Player.tsx` — Física, controles, animações do sprite e câmera
- `src/components/game/Obstacles.tsx` — Renderização e animação de cipós, jacarés, troncos, piche, escorpiões, morcegos e tesouros
- `src/components/game/GameEffects.tsx` — Poeira, respingos e popups flutuantes (`+2000`, `-250`)
- `src/components/game/HUD.tsx` — Placar, tempo, vidas, tesouros, telas de Menu / Pausa / Vitória / Game Over
- `src/utils/shadowTexture.ts` — Textura radial de sombra de contato no chão
- `public/assets/` — `jungle-bg.jpg`, `jungle-midground.png`, `explorer-sheet.png`, `explorer-run-sheet.png`, `explorer-action-sheet.png`, `croc-sheet.png`, `obstacles-sheet.png`, `obstacles-extra-sheet.png`, `treasures-sheet.png`, `tiles-surface.png`, `tiles-cave.png`, `terrain-cave.png`

---

## 3. Especificação de Assets (`public/assets/`)

> **Nota para a IA executora:** Sempre manter paleta coesa (selva esmeralda úmida, terra/musgo quentes, ouro antigo, rocha escura com tochas alaranjadas e cogumelos ciano/magenta) e estilo pintado com contornos limpos. Preferir **PNG com fundo transparente real** (ou `#FFFFFF` puro para o shader chroma-key).

| Arquivo | Status | Tipo / Grid | Descrição |
| --- | --- | --- | --- |
| `explorer-run-sheet.png` | ✅ Concluído | Grid `4×2` (8 frames normalizados) | Ciclo biomecânico completo de corrida em 8 quadros (`Contact → Down → Passing → Push-off`) alinhados na mesma escala e linha da bota. |
| `obstacles-sheet.png` | ✅ Concluído | Grid `2×2` (4 quadros) | Tronco rolante com musgo e anéis, escorpião com ferrão rubro brilhante, morcego asas abertas e morcego asas fechadas. |
| `treasures-sheet.png` | ✅ Concluído | Grid `2×2` (4 quadros) | Os 4 tesouros icônicos do Atari em arte pintada HD: Saco de Dinheiro (`$`), Barras de Prata, Barras de Ouro, Anel de Diamante. |
| `explorer-action-sheet.png` | ✅ Concluído | Grid `2×2` (4 frames normalizados) | 2 quadros simétricos de costas escalando escada (mãos/pés alternados), 1 quadro de queda (`fall`) separado do pulo, e 1 quadro de dano (`hurt/knockback`). |
| `tiles-surface.png` | ✅ Concluído | Modular / horizontalmente tileável | Trilha contínua de grama/musgo sobre barranco de terra com raízes (sem caverna embutida), seamless horizontal. |
| `tiles-cave.png` | ✅ Concluído | Modular / horizontalmente tileável | Túnel subterrâneo contínuo de pedra escura, teto com estalactites, chão rochoso, tochas e cogumelos bioluminescentes. |
| `obstacles-extra-sheet.png` | ✅ Concluído | Grid `2×2` (4 quadros) | Escada de corda e madeira, pilar/parede de tijolo maia bloqueadora, cobra cascavel/naja e fogueira tribal. |
| `jungle-midground.png` | ✅ Concluído | Parallax intermediário | Troncos altos de árvores tropicais e cipós ao fundo (camada entre `jungle-bg.jpg` e o plano do jogador). |

---

## 4. Roadmap de Implementação por Fases

### ✅ Fase 1 — Unificação Visual e Animação Fluida do Explorador *(CONCLUÍDA)*
**Objetivo:** Acabar com o aspecto de "boneco deslizando" e eliminar primitivas 3D dos obstáculos/tesouros.

- [x] Gerado e normalizado `public/assets/explorer-run-sheet.png` (4 quadros de corrida na mesma altura e baseline da bota).
- [x] Implementada máquina de estados de animação em `Player.tsx` (corrida 4 frames sincronizada com `vel.x`, idle com respiração sutil, escada alternada, pulo/agachado/cipó com `explorer-sheet.png` e rotação acompanhando o ângulo do cipó).
- [x] Adicionada sombra de contato elíptica dinâmica no chão (`src/utils/shadowTexture.ts`) que encolhe e suaviza conforme a altura do pulo do jogador, além de sombras sob troncos e escorpiões.
- [x] Gerados `public/assets/obstacles-sheet.png` e `public/assets/treasures-sheet.png` e integrados em `Obstacles.tsx`, eliminando cubos/cilindros 3D dos troncos, escorpiões, morcegos (2 quadros de asas) e tesouros clássicos do Atari.
- [x] Corrigido o bug de travamento lateral nas escadas em `Player.tsx` (saída automática no topo/base, deslocamento lateral livre, pulo lateral da escada e prevenção de re-agarramento ao agachar/pular).
- [x] Validado com `npx tsc --noEmit` (zero erros).

---

### ✅ Fase 2 — Mapa Modular Contínuo Estilo Jungle Relic (14 Telas) *(CONCLUÍDA)*
**Objetivo:** Substituir os 4 chunks repetidos por uma expedição variada, longa e estratégica.

- [x] Gerados os assets modulares pintados HD: `tiles-surface.png` (trilha plana seamless), `tiles-cave.png` (túnel subterrâneo contínuo) e `obstacles-extra-sheet.png` (escada de corda, pilar/parede de tijolos antigos, cobra e fogueira).
- [x] Refatorado `levelData.ts` para **14 telas (`x = 0..308`)** com desafios variados: troncos simples/múltiplos, poços de piche, 3 lagos de jacarés, abismos com 1 ou 2 cipós, cobras e fogueiras estáticas (`STATIC_TRAPS`), 3 plataformas de pedra elevadas e checkpoints seguros.
- [x] Implementados **3 grandes corredores subterrâneos contínuos** ligados por 6 escadas de corda e bloqueados por paredes de tijolo antigo (`cave-wall`), permitindo usar o subterrâneo como atalho estratégico igual ao Jungle Relic do Atari (cair pelo alçapão da escada leva direto para a caverna sem morrer).
- [x] Atualizados `LevelWorld.tsx`, `Obstacles.tsx`, `Player.tsx` e `gameStore.ts` com **10 tesouros clássicos** distribuídos entre superfície e subterrâneo.
- [x] Validado com `npx tsc --noEmit` e `npm run build` (zero erros).

---

### ✅ Fase 3 — Física, Controles e "Game Feel" *(CONCLUÍDA)*
**Objetivo:** Tornar o controle responsivo, justo e prazeroso tanto no teclado quanto no mobile.

- [x] **Ajuste visual das escadas (`LevelWorld.tsx`):** reposicionadas exatamente entre `Y = -4.10` e `Y = -0.02` (`height = 4.08`, `centerY = -2.06`, `width = 1.52`, `Z = -0.08`) com sombra sutil de abertura do alçapão na grama, eliminando qualquer vazamento acima da superfície.
- [x] **Corrida realista em 8 quadros (`explorer-run-sheet.png`):** gerada e normalizada sprite sheet `4×2` com ciclo biomecânico contínuo (`Contact → Down → Passing → Push-off`), sincronizada à velocidade horizontal em `Player.tsx`.
- [x] **Novas poses dedicadas (`explorer-action-sheet.png`):** 2 quadros simétricos de costas escalando a escada, pose dedicada de queda (`fall` quando `vel.y < -1.2`) e pose de dano (`hurt`) com knockback leve.
- [x] **Corner correction & Cipós:** saída suave no topo da escada sem prender na borda; janela de captura dos cipós ampliada (`1.15 → 1.38`), lançamento previsível e brilho pulsante sutil na ponta de agarre em `Obstacles.tsx`.
- [x] **Hitboxes ~15% mais justas e Câmera inteligente:** hitboxes calibradas para troncos, cobras, fogueiras, escorpiões e morcegos; câmera com blend vertical contínuo entre superfície e caverna (`caveBlend`) e limites horizontais do mapa (`WORLD_MAX_X`).
- [x] Validado com `npx tsc --noEmit` e `npm run build` (zero erros).

---

### ✅ Fase 4 — Atmosfera 2.5D, Parallax e Iluminação Dinâmica *(CONCLUÍDA)*
**Objetivo:** Dar profundidade cinematográfica de selva viva vs. caverna misteriosa.

- [x] **4 camadas de profundidade em `LevelWorld.tsx`:** `jungle-bg.jpg` em `Z = -12.0` (parallax `0.78`), nova camada intermediária `public/assets/jungle-midground.png` em `Z = -5.0` (parallax `0.45` com espelhamento alternado), plano de gameplay em `Z = 0` e folhagens de foreground em `Z = +3.5`.
- [x] **Transição climática Superfície ↔ Caverna:** interpolação dinâmica (`caveFactor`) da luz ambiente (`0.88 → 0.36`, `#b8e0c6 → #3c587a`), direcional (`1.8 → 0.32`), névoa (`fogExp2`) e cor de fundo conforme a câmera desce para o subterrâneo, mais flicker orgânico nas tochas (`torchLightRefs`).
- [x] **VFX polidos (`vfxBus.ts` + `GameEffects.tsx` + `Player.tsx`):** adicionadas faíscas coloridas (`InstancedMesh` octaédrico) ao coletar tesouros e folhas tropicais caindo suavemente com balanço pendular na superfície.
- [x] Validado com `npx tsc --noEmit` e `npm run build` (zero erros).

---

### ✅ Fase 5 — Áudio Ambiente e HUD Remasterizado *(CONCLUÍDA)*
**Objetivo:** Eliminar o "silêncio seco" e dar acabamento comercial à interface.

- [x] **Áudio ambiente contínuo e novos efeitos (`soundEngine.ts` + `Player.tsx`):** brisa da selva com crossfade automático para ressonância e gotejamento grave da caverna, respeitando o mute/pausa; passos na grama/pedra, degraus da escada, respingos na água, fanfarra de Vitória e som de Game Over.
- [x] **HUD remasterizado (`HUD.tsx` + `gameStore.ts` + `vfxBus.ts`):** molduras de expedição em pedra/ouro, ícones vetoriais dos 4 tipos de tesouro com contagem por categoria, minimapa linear ao vivo das 14 telas (mostrando superfície/caverna, 10 tesouros e posição do explorador via `requestAnimationFrame` sem re-renders), legenda de controles e carregamento seguro do recorde via `localStorage` (`loadHighScore`).

---

### ✅ Fase 6 — Validação, Performance e QA Final *(CONCLUÍDA)*
**Objetivo:** Garantir estabilidade total antes de encerrar.

- [x] `npx tsc --noEmit` executado sem erros de TypeScript.
- [x] `npm run build` compilado com sucesso (0 erros de build/lint/SSR).
- [x] Servidor dev (`npx next dev -p 3005`) validado respondendo `HTTP 200`.

---

## 5. Diretrizes para Qualquer IA Executando Este Plano

1. **Executar uma fase por vez** e validar `npm run build` ao final de cada fase.
2. **Não misturar estilos visuais:** se um asset novo ainda não foi gerado, gerar o asset pintado (ou textura procedural de alta fidelidade coerente) antes de acoplar no nível — evitar deixar cubos/esferas simples como solução definitiva.
3. **Performance em R3F:** nunca chamar `setState` do React ou `set()` do Zustand para dados que mudam por frame de partículas/animações visuais; usar `useRef`, `InstancedMesh` e o `vfxBus.ts` dentro do `useFrame`.
4. **Manter a arquitetura limpa:** preservar a separação entre dados do nível (`levelData.ts`), estado global (`gameStore.ts`), áudio (`soundEngine.ts`), efeitos (`vfxBus.ts` / `GameEffects.tsx`) e renderização (`LevelWorld.tsx`, `Obstacles.tsx`, `Player.tsx`, `HUD.tsx`).
5. **Testar alcançabilidade matemática:** sempre verificar que `altura_da_plataforma < altura_max_pulo` (`v² / 2g`) e que todo vão tem cipó ou jacarés alcançáveis com folga.

---

## 6. Próxima Etapa (Expansão V2)

Todas as Fases 1 a 6 deste plano foram concluídas. A continuação oficial (Fases 7 a 10: acabamento visual 100% pintado, totens de checkpoint, gamepad/mobile, itens de cura, trilha tribal, ranking e Modo Tempestade Noturna) está detalhada em [PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md](./PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md).
