# Plano Mestre V2 — Polimento Visual Final, Gameplay & Rejogabilidade (`jungle-relic-25d`)

> **Objetivo deste documento:** Especificação auto-contida e executável para que **qualquer IA ou desenvolvedor** dê continuidade ao projeto após a conclusão das Fases 1–6 ([PLAN_REMASTER_JUNGLE_RELIC_25D.md](./PLAN_REMASTER_JUNGLE_RELIC_25D.md)), elevando o acabamento visual para **100% arte pintada HD**, adicionando suporte a Gamepad/mobile sólido e expandindo o gameplay com checkpoints visíveis, cura, trilha sonora procedural, ranking e modo extra.

---

## 1. Contexto Atual (Base V1 Concluída)

O jogo já conta com:
- **Mapa modular de 14 telas (`x = 0..308`):** superfície contínua (`tiles-surface.png`), 3 corredores subterrâneos contínuos (`tiles-cave.png`), 6 escadas de corda, paredes de tijolo antigo, cobras e fogueiras (`obstacles-extra-sheet.png`), 3 lagos com 9 jacarés, abismos com cipós, poços de piche, troncos rolantes, escorpiões, morcegos e 10 tesouros clássicos.
- **Personagem:** corrida biomecânica normalizada em 8 quadros (`explorer-run-sheet.png`), poses dedicadas de escalada de costas, queda e dano (`explorer-action-sheet.png`), além de pulo, agachamento e cipó (`explorer-sheet.png`), com sombras de contato no chão (`shadowTexture.ts`).
- **Profundidade 2.5D & Performance:** 4 camadas de parallax (`jungle-bg.jpg`, `jungle-midground.png`, plano principal, folhagens em foreground), transição climática superfície ↔ caverna com apenas 3 `pointLight`s dinâmicas, pós-processamento otimizado (`multisampling={0}`, `dpr={[1, 1.5]}`) e VFX em `InstancedMesh` (`vfxBus.ts` / `GameEffects.tsx`).
- **Áudio & HUD:** ambiente contínuo selva ↔ caverna com crossfade, SFX completos (`soundEngine.ts`), HUD com ícones dos 4 tipos de tesouro, minimapa linear ao vivo via `requestAnimationFrame` e recorde no `localStorage`.

---

## 2. Pacote 1 — Acabamento Visual 100% Pintado & Controles

### ✅ Fase 7 — Unificação Visual Final e Limpeza Técnica *(CONCLUÍDA)*
**Objetivo:** Eliminar os últimos cortes retos e primitivas geométricas 3D do cenário e obstáculos, além de higienizar assets e memória GPU.

- [x] **Gerada sprite sheet `public/assets/props-v2-sheet.png` (`2×2`):** borda orgânica de barranco com raízes, cipó tropical trançado com folhas, poça orgânica de piche e plataforma de ruína maia com musgo.
- [x] **Bordas orgânicas nos lagos e abismos (`LevelWorld.tsx`):** adicionadas extremidades esquerda/direita (`edgeLeftMaterial` / `edgeRightMaterial`) em cada `HAZARD_GAPS`, eliminando os cortes verticais retos de `tiles-surface.png`.
- [x] **Substituição dos últimos elementos 3D geométricos (`Obstacles.tsx`, `LevelWorld.tsx`):** cipós agora usam sprite pintado HD com folhas + halo sutil na ponta; poços de piche usam poça orgânica pintada HD mantendo as bolhas animadas; plataformas elevadas usam ruína maia pintada HD.
- [x] **Limpeza técnica e memória:** removido o asset legado `public/assets/terrain-cave.png` e adicionados `useEffect` cleanups com `.dispose()` para texturas procedurais e `ShaderMaterial`s em `LevelWorld.tsx` e `Obstacles.tsx`.
- [x] Validado com `npx tsc --noEmit`, `npm run build` e servidor dev na porta `3005` (`HTTP 200`).

---

### ✅ Fase 8 — Totens de Checkpoint, Mobile Blindado & Suporte a Gamepad *(CONCLUÍDA)*
**Objetivo:** Dar feedback visual claro de progresso na selva e garantir controles perfeitos em qualquer dispositivo.

- [x] **Totens de Checkpoint visíveis (`Obstacles.tsx`, `Player.tsx`, `vfxBus.ts`):** totens maias renderizados em cada `SAFE_CHECKPOINTS.slice(1)` que acendem chama verde-dourada no topo ao passar, disparando faíscas, `playCheckpoint()` e popup `"CHECKPOINT!"`.
- [x] **Touch mobile blindado (`MobileControls.tsx`):** migrado para Pointer Events com `setPointerCapture`, `onPointerCancel`, `onLostPointerCapture`, `touch-none` e `select-none`, evitando botões presos ao arrastar o dedo.
- [x] **Suporte nativo a Gamepad (`Player.tsx`):** leitura via `navigator.getGamepads()` com deadzone `0.22`, D-pad, `A` para pular, `B` para agachar/descer e `Start` com edge-trigger para pausar/retomar.

---

## 3. Pacote 2 — Conteúdo, Trilha e Rejogabilidade

### ✅ Fase 9 — Itens de Cura, Aviso de Tronco & Trilha Tribal Procedural *(CONCLUÍDA)*
**Objetivo:** Aumentar a profundidade tática da exploração subterrânea, eliminar danos surpresa e enriquecer o áudio.

- [x] **Itens de Cura nas cavernas (`gameStore.ts`, `Obstacles.tsx`, `Player.tsx`):** adicionados 3 itens `INITIAL_HEAL_ITEMS` nos corredores subterrâneos (`+1 ♥` até o limite 3 ou `+500` pts se vida cheia), com `playHeal()` e faíscas.
- [x] **Aviso visual de Tronco Rolante (`Player.tsx`, `vfxBus.ts`, `HUD.tsx`):** badge pulsante `"Tronco!"` na borda direita controlada por `requestAnimationFrame` sem re-renders React.
- [x] **Trilha tribal procedural + Toggle de Música (`soundEngine.ts`, `gameStore.ts`, `HUD.tsx`):** percussão grave, conga e marimba pentatônica tropical sincronizadas, acelerando perto do fim, com botão independente de Música no HUD.

---

### ✅ Fase 10 — Rank da Expedição, Top 5 Local & Modo Tempestade Noturna *(CONCLUÍDA)*
**Objetivo:** Dar fator replay forte após zerar as 14 telas.

- [x] **Rank (`S / A / B / C`) & Top 5 Local (`gameStore.ts`, `HUD.tsx`):** cálculo automático de Rank na Vitória e persistência do Top 5 no `localStorage` (`pitfall_leaderboard_v2`) carregado de forma segura no cliente.
- [x] **Modo Tempestade Noturna (`gameStore.ts`, `LevelWorld.tsx`, `GameEffects.tsx`, `Obstacles.tsx`, `Player.tsx`, `HUD.tsx`):** seletor no Menu Inicial, paleta noturna com relâmpagos e trovões (`playThunder`), chuva inclinada em `InstancedMesh` (`MAX_RAIN = 120`), +20% velocidade nos inimigos/troncos e +25% pontos nos tesouros.

---

## 4. Regras de Execução para Qualquer IA

1. **Performance em primeiro lugar (60 FPS em notebook):**
   - Nunca espalhar dezenas de `<pointLight>` estáticas pelo mapa; reutilizar no máximo 3 luzes dinâmicas próximas à câmera.
   - Nunca chamar `set()` do Zustand ou `setState` do React a 60Hz dentro do `useFrame`; usar `vfxBus.ts`, `useRef` e `requestAnimationFrame` para atualizações contínuas de UI/VFX.
   - Sempre criar partículas via `InstancedMesh` em pool pré-alocado.
2. **Unidade artística:** todos os novos sprites/elementos devem seguir o mesmo estilo pintado HD em 2.5D, recortados com `createChromaSpriteMaterial` (ou PNG transparente) e acompanhados de sombra de contato quando estiverem no solo.
3. **Ordem de validação a cada fase:**
   - Se o servidor `next dev` estiver rodando, lembrar de não deixar `npm run build` conflitar na pasta `.next` caso aconteça `EPERM`; parar o dev server antes do build final e religar na porta configurada (ex.: `3005`) ao terminar.
   - Confirmar `npx tsc --noEmit` = `0` erros e `npm run build` = `0` erros ao fim de cada fase, atualizando os checklists deste documento e do `CHANGELOG_POLIMENTO.md`.
