# Plano Mestre V3 — Campanha em 4 Biomas, Exploração Obrigatória, Novas Armadilhas & Modo Infinito (`jungle-relic-25d`)

> **Objetivo deste documento:** Especificação auto-contida e executável para que **qualquer IA ou desenvolvedor** evolua o jogo após a conclusão das Fases 1–6 ([PLAN_REMASTER_JUNGLE_RELIC_25D.md](./PLAN_REMASTER_JUNGLE_RELIC_25D.md)) e Fases 7–10 ([PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md](./PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md)), resolvendo o fato de a campanha atual terminar rápido em ~1–2 minutos na superfície.
>
> **Status Geral:** Fases 11 a 14 `✅ CONCLUÍDA` (todas implementadas e validadas)

---

## 1. Contexto Atual & Invariantes Técnicas Obrigatórias

O projeto já possui:
- **Base concluída (Fases 1–10):** 1 fase de 14 telas (`x = 0..307`), arte 100% pintada HD (`props-v2-sheet.png`, `obstacles-sheet.png`, `obstacles-extra-sheet.png`, `treasures-sheet.png`, `tiles-surface.png`, `tiles-cave.png`, `explorer-run-sheet.png`, `explorer-action-sheet.png`), áudio procedural completo (`soundEngine.ts`), Modo Clássica vs. Tempestade Noturna, Rank `S/A/B/C` + Top 5 local e responsividade mobile landscape + builds offline em [dist-builds](./dist-builds) (`Jungle-Relic-25D.exe` e `Jungle-Relic-25D.apk`).

### Invariantes que NÃO podem ser quebradas em nenhuma fase:
1. **Performance 60 FPS (Mobile & Notebook):**
   - Máximo de **3 `pointLight`s dinâmicas** ativas na cena (seguindo a câmera, nunca uma luz por objeto).
   - Zero `set()` por frame no Zustand (`tickTimer` em `1 Hz`, `decayTimers` no-op quando zerado).
   - Partículas e efeitos em **`InstancedMesh` com pool fixo** em `GameEffects.tsx` via `vfxBus.ts`.
2. **Responsividade Mobile Landscape (`max-height: 520px`):**
   - Toda nova UI no `HUD.tsx` (seletor de fase, indicador de chave/portal, combo, pontuação infinita) precisa respeitar o modo compacto `[@media(max-height:520px)]` e áreas seguras (`env(safe-area-inset-*)`) para não estourar no celular.
3. **Compatibilidade Export Estático + `.exe` + `.apk`:**
   - Manter `output: 'export'` em `next.config.mjs` (100% client-side, sem API routes ou SSR dinâmico).
   - Após cada marco concluído, validar `npx tsc --noEmit` + `npm run build` e ao final da Fase 14 regerar os dois binários conforme [DEPLOY_E_TESTE_MOBILE.md](./DEPLOY_E_TESTE_MOBILE.md).

---

## 2. Roadmap de Expansão (Fases 11 a 14)

### ✅ Fase 11 — Arquitetura Multi-Fase & Campanha com 4 Biomas Progressivos *(CONCLUÍDA)*
**Objetivo:** Transformar o jogo de "1 fase única de 14 telas" em uma **campanha progressiva de 4 fases** com identidade visual, duração crescente e desbloqueio salvo no `localStorage`.

- [ ] **Refatorar `levelData.ts` para `LevelDefinition` parametrizado:**
  - Extrair um catálogo `LEVELS: LevelDefinition[]` contendo `id`, `name`, `subtitle`, `totalSections`, `worldMaxX`, `biomePalette` (cores de luz ambiente, fog, céu/fundo, água/lama), `rainEnabled`, `lightningEnabled`, `speedMultiplier`, `requiredTreasures`, `platforms`, `caveSegments`, `ladders`, `hazardGaps`, `vines`, `crocs`, `rollingLogs`, `tarPits`, `scorpions`, `bats`, `staticTraps`, `safeCheckpoints`, `treasures`, `healItems` e `idolPosition`.
  - Criar `getLevelDefinition(levelId)` mantendo exportações compatíveis ou centralizadas no nível ativo.
- [ ] **Criar os 4 Biomas da Campanha (`86 telas no total`):**
  1. **Fase 1 — Selva Esmeralda (14 telas, ~307u):** layout clássico aprimorado servindo de introdução.
  2. **Fase 2 — Pântano Sombrio (20 telas, ~440u):** iluminação verde-turva com neblina mais baixa, pântanos largos com 4 jacarés, poços de piche maiores, mais escadas curtas e cipós seguidos.
  3. **Fase 3 — Ruínas do Templo Maia (24 telas, ~528u):** tons dourados/pedra envelhecida, túneis subterrâneos mais longos e interconectados, maior densidade de cobras, escorpiões rápidos e plataformas elevadas obrigatórias.
  4. **Fase 4 — Noite da Tempestade (28 telas, ~616u):** céu noturno escuro, chuva inclinada e relâmpagos ativos naturalmente (mantendo bônus extra se o jogador escolher dificuldade Tempestade), velocidade elevada e fuga final intensa.
- [ ] **Estado de Campanha no `gameStore.ts`:**
  - Adicionar `currentLevelId` (1..4), `unlockedLevel` (persistido em `pitfall_campaign_v3`), `nextLevel()`, `selectLevel(id)`.
  - Ao vencer a Fase 1–3, mostrar botão **"Próxima Fase"** (carregando o próximo bioma mantendo ou bonificando vidas/score); ao vencer a Fase 4, exibir **Vitória Final da Campanha** + Rank + Leaderboard.
- [ ] **Paleta dinâmica em `LevelWorld.tsx` e seletor no `HUD.tsx`:**
  - Aplicar as cores do bioma ativo (`ambientLight`, `fogExp2`, tint da água e fundo) durante `useFrame`.
  - No Menu (`HUD.tsx`), adicionar seletor compacto das 4 fases (mostrando cadeado nas ainda não desbloqueadas, compatível com 2 colunas em landscape curto).
- [ ] **Validação:** `npx tsc --noEmit` + `npm run build` sem erros; transição entre Fase 1 → Fase 2 funcionando com reset limpo de `Player.tsx` e `Obstacles.tsx`.

---

### ✅ Fase 12 — Portal Maia Trancado & Exploração Obrigatória *(CONCLUÍDA)*
**Objetivo:** Impedir que o jogador vença correndo apenas em linha reta pela superfície — obrigando-o a descer nas cavernas e usar plataformas altas antes de cruzar a linha de chegada.

- [ ] **Relíquia / Ídolo Dourado escondido no subterrâneo (`gameStore.ts`, `levelData.ts`, `Obstacles.tsx`):**
  - Cada fase possui **1 Ídolo Maia (`hasIdol`)** posicionado em uma câmara subterrânea protegida por escorpiões/morcegos/paredes.
  - Sprite pintado ou `CanvasTexture` brilhante em pedestal com halo pulsante, som `playIdolPickup()` em `soundEngine.ts` e popup `"ÍDOLO MAIA!"`.
- [ ] **Meta mínima de tesouros + Portal do Templo (`Obstacles.tsx`, `Player.tsx`, `levelData.ts`):**
  - Substituir a vitória automática por `pos.x >= WORLD_MAX_X - 4` por um **Portal Maia** visível ao final da fase (`x = WORLD_MAX_X - 5`).
  - **Condição de abertura:** `hasIdol === true` **E** `collectedCount >= level.requiredTreasures` (ex.: 6/10 na Fase 1, 9/14 na Fase 2, 12/16 na Fase 3, 14/18 na Fase 4).
  - Enquanto trancado: portal exibe runas vermelhas/apagadas e barreira translúcida; ao encostar sem cumprir os requisitos, exibe texto flutuante no mundo (`"Falta o Ídolo"` ou `"Faltam X tesouros"`) sem travar o jogador.
  - Ao cumprir ambos os requisitos: o portal acende em dourado/turquesa com burst de faíscas, som de desbloqueio e passa a concluir a fase ao atravessar.
- [ ] **Feedback claro no HUD e Minimapa (`HUD.tsx`):**
  - Badge compacto no HUD superior mostrando o status do Ídolo (cadeado → dourado) + contador `Tesouros X/Min`.
  - Marcador roxo/dourado do **Ídolo Maia** no minimapa para orientar o jogador onde descer.
- [ ] **Validação:** Testar tentativa de corrida direta até o fim (portal bloqueia e avisa o que falta) e coleta do Ídolo + mínimo de tesouros (portal abre e conclui a fase).

---

### ✅ Fase 13 — Novas Mecânicas & Armadilhas Clássicas *(CONCLUÍDA)*
**Objetivo:** Aumentar a variedade de desafios entre as fases para exigir timing real de pulo, balanço e fuga.

- [ ] **Cipós em Cadeia (`levelData.ts`, `Player.tsx`):**
  - Abismos longos nas Fases 2–4 com **2 ou 3 cipós em sequência** (`phaseOffset` defasado), permitindo pular diretamente de um cipó para agarrar o próximo no ar sem tocar o chão.
  - Garantir `vineCooldown` curto o bastante (`~0.16s`) ao soltar para não impedir o agarre do próximo cipó, bloqueando apenas re-agarrar o *mesmo* cipó imediatamente (`lastVineId`).
- [ ] **Plataformas de Pedra Quebradiças (`levelData.ts`, `Obstacles.tsx`, `Player.tsx`):**
  - Novo tipo opcional em `PlatformBox` (`crumbling?: boolean`, `collapseDelay = 0.75s`, `respawnDelay = 3.5s`).
  - Ao jogador pisar: a pedra vibra visualmente, solta poeira no `vfxBus` e cai; após `respawnDelay`, reaparece suavemente para não gerar softlock.
- [ ] **Armadilhas Rítmicas Subterrâneas — Estalactites / Dardos (`levelData.ts`, `Obstacles.tsx`, `Player.tsx`):**
  - Armadilhas em pontos específicos dos túneis (Fases 2–4) com **aviso visual de 0,6s** (brilho/tremor ou som sutil) antes de disparar/cair, punindo quem passa correndo sem observar o ritmo.
- [ ] **Fuga da Pedra Gigante (*Boulder Chase*, Fases 3 e 4):**
  - Ao pegar o Ídolo ou entrar nas últimas 4 telas da Fase 4, ativa uma **Pedra Gigante rolante** perseguindo o jogador por um trecho com poeira pesada e leve tremor de câmera (`shakeIntensity`), forçando corrida contínua com pulos precisos sobre troncos e vãos até cruzar o Portal.
- [ ] **Validação:** Verificar que nenhuma plataforma quebradiça causa softlock, que cipós em cadeia respondem bem tanto no teclado quanto no toque mobile e que o FPS permanece estável.

---

### ✅ Fase 14 — Modo Infinito (*Endless Jungle Run*), Combos & Regeração dos Builds *(CONCLUÍDA)*
**Objetivo:** Dar rejogabilidade infinita após terminar a campanha e entregar os binários finais atualizados.

- [ ] **Modo Infinito — *Endless Run* (`levelData.ts`, `gameStore.ts`, `LevelWorld.tsx`, `Obstacles.tsx`, `Player.tsx`):**
  - Terceira opção no seletor do Menu: **Campanha** / **Tempestade** / **Infinito**.
  - Gerador determinístico ou por chunks pré-moldados (8–10 templates balanceados de 1 tela cada: lago com jacarés, abismo de cipó duplo, seção com caverna + tesouro, ponte quebradiça, sequência de troncos) reciclados à frente da câmera (`window` deslizante de chunks ativos para manter memória e draw calls constantes em 60 FPS mesmo após 100+ telas!).
  - Velocidade dos perigos e frequência aumentam gradualmente a cada 250m percorridos.
  - Placar dedicado no `localStorage` (`pitfall_endless_best_v3`) medindo **Distância (metros) + Pontuação**.
- [ ] **Sistema de Combo & Bônus de Velocidade (`gameStore.ts`, `vfxBus.ts`):**
  - Coletar tesouros em sequência dentro de uma janela (ex.: 12s) sobe multiplicador (`x1.5`, `x2.0`) com texto flutuante no `vfxBus`.
- [ ] **Atualização de Documentação & Regeração dos Builds:**
  - Validar `npx tsc --noEmit` e `npm run build` (`out/`).
  - Recompilar `dist-builds/Jungle-Relic-25D.apk` (Capacitor + Gradle) e `dist-builds/Jungle-Relic-25D.exe` (Tauri v2).
  - Atualizar `CHANGELOG_POLIMENTO.md` com as Fases 11–14.

---

## 3. Guia Rápido de Execução para Próxima Sessão

Se for continuar a implementação em uma nova conversa, basta pedir:
- *"Executa a Fase 11 do `PLAN_V3_CAMPANHA_JUNGLE_RELIC_25D.md`"* (ou *"segue o plano V3 fase por fase"*).
- Ordem recomendada: **Fase 11 → Fase 12 → Fase 13 → Fase 14** (rebuildando `.apk` e `.exe` ao final da Fase 14, ou antes se quiser testar no celular no meio do caminho).
