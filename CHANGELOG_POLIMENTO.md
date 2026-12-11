# Polimento Final — Jungle Relic 2.5D

Registro completo das alterações, correções e melhorias aplicadas no projeto `jungle-relic-25d` mantendo a arquitetura original (Zustand `gameStore.ts`, `soundEngine.ts`, `chromaKeyMaterial.ts` e visual 2.5D com arte pintada).

---

## 1. Alinhamento Físico vs. Arte Visual

### Arquivos alterados
- `src/components/game/levelData.ts`
- `src/components/game/LevelWorld.tsx`
- `src/components/game/Player.tsx`
- `src/store/gameStore.ts`

### Mudanças aplicadas
- **Terreno e trilha de grama (`terrain-cave.png`):**
  - Centralização dos chunks em `TERRAIN_CHUNKS = [8, 46, 80, 118]` com `TERRAIN_PLANE_Y = 0.45` e `TERRAIN_PLANE_SIZE = [28, 15.63]`.
  - A trilha de grama/musgo da arte (`v ≈ 0.47`) passou a coincidir exatamente com `topY = 0.0` das plataformas de superfície (`s1..s4`).
  - O piso inferior das cavernas (`v ≈ 0.21`) passou a coincidir com `topY = -4.1` (`c1..c4`), com paredes laterais (`cave-wall`) alinhadas às rochas pintadas.
- **Sola da bota do explorador (`explorer-sheet.png`):**
  - Offset vertical do sprite ajustado para `pos.y + 0.87` para compensar o padding inferior da sprite sheet 2x2, mantendo os pés apoiados diretamente na grama e no chão das cavernas (sem flutuar nem afundar).
- **Escadas de corda (`LADDERS`):**
  - Coordenadas horizontais alinhadas exatamente sobre a escada desenhada em cada chunk (`u ≈ 0.755` → `cx + 7.14`): `x = 15.14, 53.14, 87.14, 125.14`, com `yBottom = -4.1` e `yTop = 0.15`.
- **Lago dos jacarés e vãos de água (`HAZARD_GAPS`, `CROCS`, `VINES`):**
  - Espaçamento real entre os chunks para formar o lago dos jacarés (`x = 21..33`, jacarés em `23.5, 27.0, 30.5`) e os vãos de cipó (`x = 59..67` e `x = 93..105`).
  - Adição de plano de água esmeralda ao fundo + camada animada de ondulação/espuma procedural na frente dos jacarés (`Z = +0.30`) para integrá-los naturalmente ao lago.
- **Plataforma de pedra elevada (`s2-high`):**
  - Altura ajustada (`y = 1.65, h = 0.45`, `topY = 1.875`) para ser confortavelmente alcançável pelo pulo do jogador, com malha visível texturizada de pedra com musgo.
- **Correções de jogabilidade e progressão:**
  - Corrigido o bug que causava morte ao pular dentro das cavernas: a queda letal agora verifica se o jogador caiu dentro de `HAZARD_GAPS` (`y < -0.82`) ou em queda profunda (`y < -6.5`).
  - Adicionados checkpoints seguros por trecho (`SAFE_CHECKPOINTS = [2, 36, 70, 108]`) ao perder uma vida, mantendo o reset completo em `startGame()`.
  - Os 8 tesouros em `INITIAL_TREASURES` foram reposicionados para ficarem 100% alcançáveis entre superfície, plataforma elevada e as 4 cavernas subterrâneas até a tela de Vitória.

---

## 2. Substituição e Upgrade Artístico dos Obstáculos

### Arquivo alterado
- `src/components/game/Obstacles.tsx`

### Mudanças aplicadas
- **Troncos rolantes (`ROLLING_LOGS`):**
  - Textura procedural (`CanvasTexture`) de casca de árvore com fissuras e musgo na lateral do cilindro.
  - Textura procedural de anéis concêntricos de madeira nas duas tampas laterais.
  - Rotação sincronizada com a velocidade linear de rolagem (`dt * (log.speed / 0.42)`).
- **Poços de piche (`TAR_PITS`):**
  - Superfície viscosa escura com textura oleosa procedural e 5 bolhas animadas emergindo, inflando e estourando continuamente no `useFrame`.
- **Escorpiões subterrâneos (`SCORPIONS`):**
  - Modelo articulado com carapaça segmentada, pinças frontais, pernas e cauda arqueada com ferrão brilhante pulsante.
  - Inversão automática da orientação (`scale.x`) conforme a direção da patrulha.
- **Morcegos (`BATS`):**
  - Corpo detalhado com orelhas, olhos amarelos brilhantes e asas esquerda/direita articuladas batendo continuamente no `useFrame`.
- **Jacarés (`CROCS`):**
  - Leve oscilação vertical simulando flutuação na água e emissão de respingos ao abrir a boca.

---

## 3. Camada de Primeiro Plano (Foreground 2.5D) e Game Juice

### Arquivos criados/alterados
- `src/components/game/LevelWorld.tsx`
- `src/utils/vfxBus.ts` *(novo)*
- `src/components/game/GameEffects.tsx` *(novo)*
- `src/components/game/Player.tsx`
- `src/components/game/Obstacles.tsx`
- `src/app/page.tsx`

### Mudanças aplicadas
- **Foreground 2.5D (`Z = +3.5`):**
  - Silhuetas escuras procedurais (`CanvasTexture` com transparência) de samambaias tropicais e galhos pendentes passando à frente da câmera com balanço suave de vento.
- **Barramento de VFX (`vfxBus.ts`) e renderizador 60fps (`GameEffects.tsx`):**
  - **Poeira:** `InstancedMesh` em pool para puffs de poeira ao correr e burst ao aterrissar ou saltar.
  - **Respingos d'água:** `InstancedMesh` em pool com gravidade para gotas ao redor dos jacarés (quando abrem a boca ou quando o jogador pisa/cai na água).
  - **Feedback visual flutuante:** sprites 3D com texto contornado (`+2000`, `+3000`, `+4000`, `+5000`, `-150`, `-250`, `-500`) subindo com fade-out suave no ponto da coleta de tesouro ou dano.

---

## 4. Limpeza e Validação

- Removido o arquivo residual `src/components/game/gemini-code-1795994160183.ts` (cópia antiga contendo JSX em arquivo `.ts`).
- `npm run build`: compilação de produção e checagem de tipos TypeScript aprovadas sem erros.
- `next dev`: servidor validado respondendo `HTTP 200` normalmente.

---

## 5. Fase 1 do Remaster — Sprites HD Pintados, Corrida Real e Sombras de Contato

### Arquivos criados/alterados
- `public/assets/obstacles-sheet.png` *(novo)*
- `public/assets/treasures-sheet.png` *(novo)*
- `public/assets/explorer-run-sheet.png` *(novo)*
- `src/utils/shadowTexture.ts` *(novo)*
- `src/components/game/Obstacles.tsx`
- `src/components/game/Player.tsx`
- `PLAN_REMASTER_JUNGLE_RELIC_25D.md` *(atualizado com status da Fase 1)*

### Mudanças aplicadas
- **Unificação da direção de arte (eliminação das primitivas 3D):**
  - Gerada `obstacles-sheet.png` (grid `2×2` pintado à mão) com tronco rolante com musgo/anéis, escorpião com ferrão rubro brilhante e morcego em 2 quadros de animação de asas (abertas/fechadas).
  - Gerada `treasures-sheet.png` (grid `2×2` pintado à mão) com os 4 tesouros clássicos do os tesouros clássicos do Atari: Saco de Dinheiro (`$`), Barras de Prata, Barras de Ouro e Anel de Diamante.
  - `Obstacles.tsx` migrado para sprites recortados via `createChromaSpriteMaterial`, com animação de asas dos morcegos, flip horizontal de escorpiões/morcegos e balanço orgânico nos troncos rolantes.
- **Ciclo real de corrida do explorador (`explorer-run-sheet.png`):**
  - Gerada sprite sheet de corrida em 4 quadros no mesmo estilo exato de `explorer-sheet.png` e normalizada via script para mesma altura e linha exata das botas (eliminando variação de escala entre quadros).
  - `Player.tsx` atualizado para alternar os 4 quadros de corrida proporcionalmente a `Math.abs(vel.x)`, pose firme com respiração sutil quando parado (idle), passadas alternadas na escada e rotação acompanhando o ângulo do cipó.
- **Sombras de contato no chão (`shadowTexture.ts`):**
  - Sombra elíptica suave projetada dinamicamente no piso abaixo do explorador (encolhe e suaviza conforme a altura do salto) e sob os troncos e escorpiões.
- **Correção do controle e movimentação nas escadas (`Player.tsx`):**
  - Corrigido o bug que impedia o jogador de se mover lateralmente ou sair da escada ao descer para a caverna (`onLadder` centralizava com `lerp` sem somar `vel.x` em `pos.x`).
  - Implementada saída automática na base (`y <= yBottom + 0.12`) e no topo (`y >= yTop - 0.22`) ao pressionar Esquerda/Direita, pulo lateral com `Espaço`, deslocamento lateral livre quando não estiver subindo/descendo e prevenção de re-agarramento acidental ao agachar no chão da caverna ou pular no topo.
- **Validação:** `npx tsc --noEmit` executado sem erros e mudanças ativas no servidor dev (`http://localhost:3002`).

---

## 6. Fase 2 do Remaster — Mapa Modular de 14 Telas e Subterrâneo Contínuo

### Arquivos criados/alterados
- `public/assets/tiles-surface.png` *(novo — trilha de selva plana e seamless)*
- `public/assets/tiles-cave.png` *(novo — túnel subterrâneo contínuo com estalactites, tochas e cogumelos)*
- `public/assets/obstacles-extra-sheet.png` *(novo — escada de corda, pilar de tijolos antigos, cobra e fogueira)*
- `src/components/game/levelData.ts`
- `src/components/game/LevelWorld.tsx`
- `src/components/game/Obstacles.tsx`
- `src/components/game/Player.tsx`
- `src/store/gameStore.ts`
- `PLAN_REMASTER_JUNGLE_RELIC_25D.md` *(atualizado com status da Fase 2)*

### Mudanças aplicadas
- **Superfície modular e contínua (`14 telas`, `x = 0..308`):**
  - Substituída a repetição fixa de `terrain-cave.png` por segmentos modulares de `tiles-surface.png` com `RepeatWrapping`, deixando a trilha de grama contínua e abrindo apenas os vãos reais de lagos, abismos e alçapões.
- **Subterrâneo contínuo com atalhos estratégicos:**
  - Criados 3 grandes corredores subterrâneos (`CAVE_SEGMENTS`) ligados por 6 escadas de corda e bloqueados por paredes de tijolo antigo (`cave-wall`) no estilo clássico do os tesouros clássicos do Atari.
  - Cair pelo alçapão de uma escada leva diretamente ao piso da caverna (`Y = -4.1`) sem dano.
- **Novos obstáculos clássicos e 10 tesouros:**
  - Adicionadas cobras e fogueiras estáticas (`STATIC_TRAPS`) em arte pintada HD (`obstacles-extra-sheet.png`) com colisão (`-200` pts) e luz dinâmica nas fogueiras.
  - Ampliados os lagos de jacarés (3 lagos, 9 jacarés), troncos múltiplos, poços de piche, cipós e 10 tesouros distribuídos entre superfície, plataformas elevadas e túneis subterrâneos.
- **Validação:** `npx tsc --noEmit` e `npm run build` concluídos com sucesso (zero erros).

---

## 7. Fase 3 do Remaster — Escadas Ajustadas, Corrida 8 Frames, Novas Poses e Game Feel

### Arquivos criados/alterados
- `public/assets/explorer-run-sheet.png` *(atualizado — grid `4×2` com 8 quadros biomecânicos normalizados)*
- `public/assets/explorer-action-sheet.png` *(novo — grid `2×2` com escalada de costas 2x, queda e dano)*
- `src/components/game/LevelWorld.tsx`
- `src/components/game/Obstacles.tsx`
- `src/components/game/Player.tsx`
- `PLAN_REMASTER_JUNGLE_RELIC_25D.md` *(atualizado com status da Fase 3)*

### Mudanças aplicadas
- **Escadas alinhadas ao alçapão (`LevelWorld.tsx`):**
  - Reposicionadas exatamente de `Y = -4.10` até `Y = -0.02` (`height = 4.08`, `width = 1.52`, `Z = -0.08`) com sombra sutil na abertura da grama, eliminando o vazamento acima da superfície.
- **Corrida fluida em 8 quadros e ações dedicadas (`Player.tsx`):**
  - Ciclo de corrida expandido de 4 para **8 quadros normalizados** (`Contact → Down → Passing → Push-off`), mantendo escala e linha das botas consistentes.
  - Integradas animações dedicadas de **escalada de costas** (2 quadros simétricos alternando mãos/pés), **queda (`fall`)** separada da subida do pulo e **dano (`hurt`)** com knockback leve.
- **Game Feel, Cipós, Hitboxes e Câmera (`Player.tsx`, `Obstacles.tsx`):**
  - Corner correction suave ao sair pelo topo da escada.
  - Janela de agarre dos cipós ampliada (`1.15 → 1.38`), lançamento previsível e brilho pulsante sutil na ponta de agarre.
  - Hitboxes ~15% mais justas em troncos, cobras, fogueiras, escorpiões e morcegos.
  - Câmera cinematográfica com transição contínua (`caveBlend`) entre superfície e caverna e limites horizontais respeitando início/fim do mapa.
- **Validação:** `npx tsc --noEmit` e `npm run build` concluídos com sucesso (zero erros).

---

## 8. Fase 4 do Remaster — Parallax em 4 Camadas, Iluminação Dinâmica e VFX de Selva

### Arquivos criados/alterados
- `public/assets/jungle-midground.png` *(novo — árvores tropicais e cipós intermediários para parallax)*
- `src/components/game/LevelWorld.tsx`
- `src/utils/vfxBus.ts`
- `src/components/game/GameEffects.tsx`
- `src/components/game/Player.tsx`
- `PLAN_REMASTER_JUNGLE_RELIC_25D.md` *(atualizado com status da Fase 4)*

### Mudanças aplicadas
- **4 camadas de profundidade 2.5D (`LevelWorld.tsx`):**
  - Fundo distante `jungle-bg.jpg` movido para `Z = -12.0` (parallax `0.78`).
  - Adicionada camada intermediária `jungle-midground.png` em `Z = -5.0` (parallax `0.45`, planos alternando espelhamento horizontal).
  - Mantidos o plano principal em `Z = 0` e as folhagens em primeiro plano em `Z = +3.5`.
- **Transição climática Superfície ↔ Caverna e flicker de tochas (`LevelWorld.tsx`):**
  - Interpolação suave em `useFrame` baseada em `caveFactor`: luz ambiente (`#b8e0c6 → #3c587a`), intensidade direcional (`1.8 → 0.32`), densidade/cor de `fogExp2` e cor de fundo ao descer para o subterrâneo.
  - Tochas das cavernas com flicker orgânico de chama em tempo real.
- **Faíscas de tesouro e folhas caindo (`vfxBus.ts`, `GameEffects.tsx`, `Player.tsx`):**
  - Pool `InstancedMesh` de faíscas octaédricas brilhantes disparadas na cor do tesouro coletado.
  - Pool `InstancedMesh` de 36 folhas tropicais caindo com balanço pendular na superfície da selva.
- **Validação:** `npx tsc --noEmit` e `npm run build` concluídos com sucesso (zero erros).

---

## 9. Fases 5 e 6 do Remaster — Áudio Ambiente, HUD com Minimapa e QA Final

### Arquivos alterados
- `src/utils/soundEngine.ts`
- `src/utils/vfxBus.ts`
- `src/components/game/Player.tsx`
- `src/store/gameStore.ts`
- `src/components/game/HUD.tsx`
- `PLAN_REMASTER_JUNGLE_RELIC_25D.md` *(todas as 6 fases marcadas como concluídas)*

### Mudanças aplicadas
- **Áudio ambiente contínuo e novos SFX (`soundEngine.ts`, `Player.tsx`):**
  - Canais contínuos procedurais com crossfade automático entre brisa da selva e ressonância/gotejamento da caverna, respeitando o botão de mute e estados de pausa/menu.
  - Novos efeitos sonoros: `playFootstep` (grama vs. pedra), `playLadderStep`, `playSplash`, `playVictory` e `playGameOver`.
- **HUD Remasterizado (`HUD.tsx`, `gameStore.ts`, `vfxBus.ts`):**
  - Painéis de expedição com contagem e ícones SVG dos 4 tipos de tesouro (`money`, `silver`, `gold`, `diamond`).
  - Minimapa linear ao vivo das 14 telas indicando superfície/caverna, marcadores dos 10 tesouros e posição em tempo real do explorador via `requestAnimationFrame`.
  - Carregamento seguro do recorde salvo no `localStorage` (`loadHighScore` no cliente) e tela inicial com guia de controles.
- **Validação Final:** `npx tsc --noEmit`, `npm run build` e servidor dev em `http://localhost:3005` validados (`HTTP 200`, zero erros).

---

## 10. Fase 7 (Expansão V2) — Unificação Visual 100% Pintada & Limpeza Técnica

### Arquivos criados/alterados/removidos
- `public/assets/props-v2-sheet.png` *(novo — grid `2×2` pintado HD: borda de barranco, cipó com folhas, poça orgânica de piche, plataforma de ruína maia)*
- `public/assets/terrain-cave.png` *(removido — asset legado não utilizado desde a Fase 2)*
- `src/components/game/LevelWorld.tsx`
- `src/components/game/Obstacles.tsx`
- `PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md` *(Fase 7 marcada como concluída)*

### Mudanças aplicadas
- **Bordas orgânicas nos lagos e abismos (`LevelWorld.tsx`):**
  - Adicionados sprites de barranco com terra, pedras e raízes penduradas nas margens esquerda/direita de cada vão de `HAZARD_GAPS`, eliminando os cortes retos da trilha de superfície.
- **Substituição dos últimos elementos geométricos 3D (`LevelWorld.tsx`, `Obstacles.tsx`):**
  - Cipós substituídos por sprite pintado HD de cipó trançado com folhas e brilho sutil na ponta de agarre.
  - Poços de piche substituídos por poça orgânica pintada HD mantendo a animação de contração/expansão e as 5 bolhas.
  - Plataformas elevadas substituídas por ruína maia pintada HD com glifos e musgo no topo.
- **Gerenciamento de memória & Validação:**
  - Adicionado cleanup `dispose()` para texturas procedurais e materiais em `LevelWorld.tsx` e `Obstacles.tsx`.
  - Validado com `npx tsc --noEmit`, `npm run build` e servidor ativo em `http://localhost:3005` (`HTTP 200`).

---

## 11. Fases 8, 9 e 10 (Expansão V2) — Checkpoints, Gamepad, Cura, Trilha Tribal, Ranking & Tempestade

### Arquivos alterados
- `src/utils/vfxBus.ts`
- `src/store/gameStore.ts`
- `src/utils/soundEngine.ts`
- `src/components/game/MobileControls.tsx`
- `src/components/game/Player.tsx`
- `src/components/game/Obstacles.tsx`
- `src/components/game/LevelWorld.tsx`
- `src/components/game/GameEffects.tsx`
- `src/components/game/HUD.tsx`
- `PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md` *(todas as Fases 7–10 marcadas como concluídas)*

### Mudanças aplicadas
- **Escada & Alçapão (`LevelWorld.tsx`):** teto do túnel `tiles-cave.png` ajustado para `Y = -0.545` e escada encaixada de `Y = -4.10` até `-0.46` (`Z = -0.22`), eliminando o bloco preto acima do caminho.
- **Fase 8 — Checkpoints Visíveis, Touch Blindado & Gamepad:**
  - Totens maias em cada `SAFE_CHECKPOINTS.slice(1)` acendendo com chama, faíscas, `playCheckpoint()` e popup `"CHECKPOINT!"`.
  - `MobileControls.tsx` blindado com Pointer Events (`setPointerCapture`, `onPointerCancel`, `onLostPointerCapture`, `touch-none`).
  - Suporte nativo a Gamepad (analógico, D-pad, `A` pulo, `B` agachar/descer, `Start` pausa) em `Player.tsx`.
- **Fase 9 — Itens de Cura, Aviso de Tronco & Trilha Tribal:**
  - 3 itens de cura nas cavernas (`INITIAL_HEAL_ITEMS`) recuperando `+1 ♥` (ou `+500` pts se vida cheia).
  - Aviso visual discreto (`Tronco!`) na borda direita via `requestAnimationFrame`.
  - Trilha rítmica tribal procedural (tambores, congas, marimba) acelerando perto do fim, com botão independente de Música no HUD.
- **Fase 10 — Rank, Top 5 Local & Modo Tempestade Noturna:**
  - Cálculo de Rank (`S / A / B / C`) na Vitória + ranking Top 5 persistido no `localStorage`.
  - Seletor **Clássica vs. Tempestade Noturna** no Menu: chuva inclinada em `InstancedMesh`, relâmpagos com som de trovão, +20% velocidade nos perigos e +25% pontuação.
- **Validação Final:** `npx tsc --noEmit`, `npm run build` e servidor dev em `http://localhost:3005` validados (`HTTP 200`, zero erros).

---

## 12. Export Estático e Empacotamento Offline (Windows `.exe` e Android `.apk`)

### Arquivos criados/alterados
- `next.config.mjs` *(atualizado com `output: 'export'` e `images: { unoptimized: true }`)*
- `package.json` / `package-lock.json` *(adicionados `@tauri-apps/cli`, `@capacitor/core@8.4.3`, `@capacitor/cli@8.4.3` e `@capacitor/android@8.4.3`)*
- `src-tauri/` *(projeto Tauri v2 configurado com `com.pitfall25d.hd`, janela `1280×720`, apontando para `../out`)*
- `capacitor.config.json` *(configuração do app Capacitor apontando para `webDir: "out"` e fundo `#06100a`)*
- `android/` *(projeto nativo Android Gradle gerado com `android:screenOrientation="sensorLandscape"` em `AndroidManifest.xml`)*
- `out/` *(build estático pronto para deploy na VPS ou empacotamento offline)*
- `dist-builds/Jungle-Relic-25D.exe` *(executável portátil Windows via Tauri v2 — **23,11 MB**)*
- `dist-builds/Jungle-Relic-25D.apk` *(APK offline Android via Capacitor 8 + Gradle — **18,74 MB**)*
- `DEPLOY_E_TESTE_MOBILE.md` *(novo — guia de teste Wi-Fi, Cloudflare Tunnel, deploy estático/PM2 na VPS e regeneração dos builds)*

### Mudanças aplicadas
- **Export estático do Next.js (`next.config.mjs`, `out/`):**
  - Configurado `output: 'export'` com `images: { unoptimized: true }` e gerado o pacote estático completo em `out/` (HTML, JS e `out/assets/`).
- **Build Windows portátil (`src-tauri/`, `dist-builds/Jungle-Relic-25D.exe`):**
  - Inicializado Tauri v2 (`npx tauri init --ci`), ajustado `src-tauri/tauri.conf.json` e compilado em release com `npx tauri build --no-bundle`, gerando um `.exe` único com os assets embutidos (`24.228.864` bytes).
- **Build Android offline (`capacitor.config.json`, `android/`, `dist-builds/Jungle-Relic-25D.apk`):**
  - Configurado Capacitor `8.4.3`, sincronizados os assets em `android/`, travada a orientação horizontal (`sensorLandscape`) no `AndroidManifest.xml` e compilado `assembleDebug` com Gradle + JBR 21 (`19.646.080` bytes).

---

## 13. Expansão V3 (Fases 11–14) — Campanha em 4 Biomas, Portal + Ídolo, Armadilhas & Modo Infinito

### Arquivos alterados
- `src/components/game/levelData.ts`
- `src/store/gameStore.ts`
- `src/utils/vfxBus.ts`
- `src/utils/soundEngine.ts`
- `src/components/game/LevelWorld.tsx`
- `src/components/game/Obstacles.tsx`
- `src/components/game/GameEffects.tsx`
- `src/components/game/Player.tsx`
- `src/components/game/HUD.tsx`
- `PLAN_V3_CAMPANHA_JUNGLE_RELIC_25D.md` *(todas as Fases 11–14 marcadas como concluídas)*

### Mudanças aplicadas
- **Fase 11 — Campanha em 4 Biomas (`86 telas` no total):**
  - `levelData.ts` refatorado em `CAMPAIGN_LEVELS` (`getLevelData`) com paletas, neblina, água e dificuldade crescentes: **Selva Esmeralda (14 telas)**, **Pântano Sombrio (20 telas)**, **Ruínas do Templo (24 telas)** e **Noite da Tempestade (28 telas)**.
  - Progressão de desbloqueio persistida em `pitfall_campaign_v3` + seletor de fases e botão **"Próxima Fase →"** no HUD.
- **Fase 12 — Exploração Obrigatória (Ídolo + Portal Maia):**
  - Adicionado **Ídolo Maia** escondido no subterrâneo de cada fase + meta mínima de tesouros (`6`, `9`, `11`, `13`) para desbloquear o **Portal Maia** ao final.
  - Indicadores de Ídolo e Portal integrados ao HUD superior e ao minimapa, com áudios `playIdolPickup()` e `playPortalOpen()`.
- **Fase 13 — Novas Mecânicas & Fuga Final:**
  - **Cipós em cadeia:** abismos largos com 2 ou 3 cipós sequenciais (`lastVineId` permite agarrar o próximo cipó no ar).
  - **Plataformas de pedra quebradiças:** vibram por `0,72s`, desabam com `playCrumble()` e reaparecem após `3,2s` evitando softlock.
  - **Estalactites rítmicas:** armadilhas nas cavernas com tremor de aviso prévio antes da queda.
  - **Fuga da Pedra Gigante:** perseguição nas retas finais das Fases 3 e 4 com poeira, tremor de câmera e `playBoulderRumble()`.
- **Fase 14 — Modo Infinito (*Endless Run*), Combos & Responsividade Mobile:**
  - Novo modo **Infinito** (`ENDLESS_LEVEL` em loop contínuo de 60 telas, recorde salvo em `pitfall_endless_best_v3`) + multiplicador de combo (`x1.5` / `x2.0`) na janela de 12s.
  - Correções prévias de responsividade em landscape curto (`viewportFit: 'cover'`, `100dvh`, `[@media(max-height:520px)]`, `[@media(pointer:coarse)]:flex` e modo imersivo em `MainActivity.java`) mantidas e testadas em conjunto.
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 14. Expansão V4 (Fases 15–18) — Ícone Oficial, Splash, Power-ups, Chefes, Conquistas & Skins

### Arquivos criados/alterados
- `public/assets/app-icon.png` / `public/assets/splash-master.png` *(novos — arte oficial 1024×1024 e splash 1920×1080)*
- `src/app/favicon.ico` / `src-tauri/icons/*` *(ícones Windows/Web atualizados via `npx tauri icon`)*
- `android/app/src/main/res/mipmap-*/` e `drawable-*/splash.png` *(ícones adaptativos, redondos, foreground e splash screen do Android substituindo o padrão do Capacitor)*
- `src/utils/chromaKeyMaterial.ts` *(uniform `uTint` para skins do explorador)*
- `src/components/game/levelData.ts`
- `src/store/gameStore.ts`
- `src/utils/vfxBus.ts`
- `src/utils/soundEngine.ts`
- `src/components/game/Obstacles.tsx`
- `src/components/game/Player.tsx`
- `src/components/game/HUD.tsx`
- `PLAN_V4_BOSSES_ICONE_JUNGLE_RELIC_25D.md` *(novo — Fases 15–18 marcadas como concluídas)*

### Mudanças aplicadas
- **Fase 15 — Ícone Oficial & Splash:** substituído o ícone padrão em `Jungle-Relic-25D.apk` e `Jungle-Relic-25D.exe` por arte exclusiva do explorador com diamante e banner dourado o nome do jogo, além de splash screen temática.
- **Fase 16 — 4 Power-ups:** Escudo Protetor (absorve 1 golpe mantendo combo), Velocidade (`+34%`), Ímã de Tesouros (`4.6u` de raio) e Pulo Duplo aéreo.
- **Fase 17 — Chefes de Fase:** adicionados **Jacaré-Rei** (Fase 2), **Serpente Guardiã** (Fase 3) e **Totem da Tempestade** (Fase 4) com barra de vida no HUD e dano ao pular sobre o topo.
- **Fase 18 — Conquistas & Skins:** 6 conquistas salvas em `pitfall_v4_meta` com toast no HUD e 3 skins desbloqueáveis (**Clássico**, **Noturno**, **Dourado**).
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` recompilados.

---

## 15. Refino V5 (Fases 19–22) — Zero Halo nos Sprites, God Rays, Movimentação Fluida, Trilha 32-Step & Clássicos do Atari

### Arquivos criados/alterados
- `bake_explorer_alpha.ps1` *(novo — script de flood-fill RGBA externo + descontaminação de borda em C# para remover 100% da linha branca sem alterar camiseta/olhos)*
- `public/assets/explorer-sheet.png`, `public/assets/explorer-run-sheet.png`, `public/assets/explorer-action-sheet.png` *(convertidos para RGBA nativo transparente)*
- `src/utils/chromaKeyMaterial.ts` *(suporte a `useNativeAlpha`, amostragem 8-vizinhos e descontaminação de halo branco)*
- `src/components/game/LevelWorld.tsx` *(feixes diagonais de luz solar / God Rays com `AdditiveBlending` na superfície)*
- `src/utils/vfxBus.ts` *(`brokenSecretWalls`, `screenFlashColor`, `screenFlashIntensity`, `emitScreenFlash`)*
- `src/utils/soundEngine.ts` *(sequenciador 32-step dinâmico para `jungle`/`cave`/`intense`, jingle clássico Atari de 4 notas ao agarrar cipós, `playStartFanfare()` e `playSecretWallBreak()`)*
- `src/components/game/levelData.ts` & `src/store/gameStore.ts` *(`staticLogs`, `quicksands` pulsantes, `secretWalls` e `collectSecretBonus`)*
- `src/components/game/Obstacles.tsx` *(renderização e animação de troncos parados, areia movediça pulsante e paredes secretas rachadas)*
- `src/components/game/Player.tsx` *(ciclo de corrida fluido com 6 quadros, squash & stretch, skid dust, ledge vault de `0,30u`, troca de tema musical e colisões dos clássicos Atari)*
- `src/components/game/HUD.tsx` *(overlay `screenFlashRef` via `requestAnimationFrame` sem re-renders + fanfarra de início)*
- `PLAN_V5_REFINO_ATARI_JUNGLE_RELIC_25D.md` *(novo — Fases 19–22 marcadas como concluídas)*

### Mudanças aplicadas
- **Fase 19 — Visual & Halo Zero:** removida a borda branca ao redor do explorador com alfa RGBA real + descontaminação RGB, somado a *God Rays* na selva e vinheta sutil de impacto/coleta no HUD.
- **Fase 20 — Game Feel & Movimento:** corrida suavizada em 6 quadros coerentes, squash/stretch ao pular e aterrissar, poeira na inversão rápida e subida automática em bordas até `0,30u` (*ledge vault*).
- **Fase 21 — Áudio Clássico 0 MB:** música procedural de 32 passos adaptada para Selva, Caverna e Perseguição/Chefe, jingle retrô ao agarrar cipó e fanfarra de abertura de expedição.
- **Fase 22 — Clássicos do Atari:** poços pulsantes de areia movediça, troncos parados além dos rolantes e parede secreta rachada em cada caverna escondendo `+5000` pontos (`SEGREDO!`).
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 16. Otimização V6 (Fases 23–26) — Sprites RGBA Nativos, Refatoração Procedural, Redução de Assets & UX Mobile

### Arquivos criados/alterados
- `public/assets/*.png` (`croc-sheet`, `obstacles-sheet`, `obstacles-extra-sheet`, `treasures-sheet`, `props-v2-sheet`, `jungle-midground`, `tiles-surface`) + `explorer-sheet.png` e `jungle-bg.jpg` *(convertidos para transparência RGBA real por flood-fill + descontaminação de contorno, com redução de VRAM)*
- `src/utils/chromaKeyMaterial.ts` *(padrão `useNativeAlpha = true` sem 8 leituras extras de textura na GPU)*
- `src/utils/proceduralTextures.ts` *(novo — centraliza todas as 15 fábricas de `CanvasTexture` procedurais)*
- `src/components/game/LevelWorld.tsx` & `src/components/game/Obstacles.tsx` *(importam de `@/utils/proceduralTextures` e condicionam God Rays à qualidade gráfica)*
- `android/app/src/main/res/drawable*/splash.jpg` *(substituíram os `splash.png` pesados reduzindo `res/` de `16,55 MB` para `1,36 MB`)*
- `src/store/gameStore.ts`, `src/components/game/HUD.tsx`, `src/components/game/GameEffects.tsx` e `src/app/page.tsx` *(auto-pausa em segundo plano, overlay `LoadingOverlay` via `useProgress` e seletor gráfico `Alta / Leve` persistido em `localStorage`)*
- `PLAN_V6_OTIMIZACAO_IMAGENS_CODIGO.md` *(novo — Fases 23–26 marcadas como concluídas)*

### Mudanças aplicadas
- **Fase 23 — Sprites RGBA & Shader Leve:** todas as 7 planilhas restantes receberam alfa real por célula + descontaminação de contorno branco, protegendo brilhos internos de prata/diamante e liberando a GPU móvel das 8 leituras extras do chroma-key.
- **Fase 24 — Refatoração Limpa:** extraídas ~750 linhas de desenho `CanvasTexture` para `src/utils/proceduralTextures.ts`, mantendo 100% dos `dispose()`.
- **Fase 25 — Assets & Splashes Otimizados:** `res/` Android enxugado de `16,55 MB` para `1,36 MB`, além de redução de `jungle-bg.jpg`, `explorer-sheet.png` e `croc-sheet.png`.
- **Fase 26 — UX & Performance Mobile:** auto-pausa ao minimizar/trocar de aba (`visibilitychange` / `blur`), barra de carregamento real e modo gráfico **Alta / Leve** desativando pós-processamento (*Bloom*/*Vignette*), *God Rays* e metade das partículas ambientais em aparelhos modestos.
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 17. Refino V7 (Fases 27–30) — Cipó Sem Branco, Hitboxes Justas, Afundamento Real, Troncos 360° & Joystick Virtual

### Arquivos alterados
- `public/assets/explorer-sheet.png` & `public/assets/explorer-run-sheet.png` *(limpeza de ilhas brancas internas — de `3.950` para `4` subpixels na célula do cipó e `203` px entre as pernas na corrida, preservando camiseta e olhos)*
- `src/utils/proceduralTextures.ts` *(novo `createRollingLogTexture()` cilíndrico 256×256 e `createQuicksandTexture()` orgânico com bordas terrosas, granulação e redemoinho)*
- `src/components/game/Obstacles.tsx` *(rotação real contínua de 360° em `rollingLogs` sincronizada com `speed / radius` e emissão de poeira)*
- `src/store/gameStore.ts` & `src/components/game/HUD.tsx` *(`mobileControlStyle: 'joystick' | 'arrows'` com botão alternador no menu persistido em `localStorage`)*
- `src/components/game/MobileControls.tsx` *(Analógico Virtual circular no lado esquerdo com `knob` em tempo real via `setPointerCapture`, botão de Pulo puro na direita e rastreamento multi-touch por `pointerId` + reset em `blur`/`visibilitychange`)*
- `src/components/game/Player.tsx` *(hurtbox AABB justa `hitsPlayer`, mordida do jacaré restrita à metade frontal/boca, perdão de borda em `hazardGaps`, coleta `1.35u`, afundamento real no piche e areia movediça ignorando grama sólida abaixo de `y = 0`, substepping físico em `dt > 0.025`, anti-puxão de escada em corrida, checkpoints em qualquer altura e knockback suave)*
- `PLAN_V7_GAMEPLAY_HITBOX_JOYSTICK.md` *(marcado como `✅ CONCLUÍDA`)*

### Mudanças aplicadas
- **Fase 27 — Zero Parte Branca no Cipó:** removidos os bolsões brancos fechados entre braços/pernas/rosto e cipó em `explorer-sheet.png` e `explorer-run-sheet.png`.
- **Fase 28 — Hitboxes & Afundamento Real:** piche e areia movediça agora afundam continuamente sem o chão de grama empurrar o personagem de volta no mesmo frame (`AFUNDOU!`, com fuga ao pular); mordida dos jacarés restrita à boca frontal.
- **Fase 29 — Visual de Troncos & Areia Movediça:** troncos rolantes ganharam textura cilíndrica girando 360° reais e a areia movediça ganhou borda terrosa orgânica.
- **Fase 30 — Controle Mobile & Anti-Volta:** adicionado Analógico Virtual (*Joystick*) no lado esquerdo como padrão, botão de Pulo puro sem disparo acidental de escada e checkpoints atualizados em qualquer altura.
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 18. Auditoria Geral V8 (Fases 31–34) — Spritesheets 100% Limpas, GPU/Áudio, Câmera Suave & Troncos Distintos

### Arquivos alterados
- `public/assets/obstacles-extra-sheet.png`, `public/assets/treasures-sheet.png`, `public/assets/props-v2-sheet.png` e `public/assets/tiles-surface.png` *(limpeza de ilhas brancas fechadas entre degraus da escada, cobra, furo do anel de diamante, raízes e moitas)*
- `src/utils/proceduralTextures.ts` *(novo `createStaticLogMossTexture()` e contraste reforçado no musgo de `createRollingLogTexture()`)*
- `src/components/game/Obstacles.tsx` *(troncos rolantes em `1.22×1.22` com giro 360° mais visível, troncos parados diferenciados com mato/raízes na base e ponta do cipó suavizada)*
- `src/components/game/MobileControls.tsx` *(unificação por `commitMobileInput()` com OR lógico entre analógico esquerdo e botões da direita)*
- `src/utils/chromaKeyMaterial.ts` *(removido `texture.clone()` eliminando clones órfãos de textura na VRAM)*
- `src/utils/soundEngine.ts` & `src/components/game/HUD.tsx` *(adicionados `suspend()` e `resume()` no `AudioContext` ligados a `visibilitychange`)*
- `src/components/game/Player.tsx` *(dispose dos materiais do explorador, `camLookAhead` suave ao virar, salto garantido no cipó e sombra oculta ao afundar)*
- `PLAN_V8_AUDITORIA_GERAL.md` *(novo — marcado como `✅ CONCLUÍDA`)*

### Mudanças aplicadas
- **Fase 31 — Sprites & Distinção de Troncos:** todas as 10 planilhas do jogo sem bolsões brancos fechados; troncos rolantes `360°` maiores (`1.22×1.22`) distintos dos troncos caídos parados com mato na base.
- **Fase 32 — Câmera, Cipó & Multi-touch:** câmera antecipa o olhar suavemente sem tranco, salto do cipó garante impulso mínimo na direção escolhida, e Joystick + botões da direita não se anulam.
- **Fase 33 — VRAM & Bateria Mobile:** sem clonagem extra de texturas nos shaders e suspensão imediata do `AudioContext` em segundo plano.
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 19. Remake Moderno V9 (Fases 35–38) — Tronco 3D Compacto, Haptics, Deslizamento, Balão o balão clássico & Banners

### Arquivos criados/alterados
- `src/utils/haptics.ts` *(novo — wrapper `triggerHaptic()` com `navigator.vibrate` respeitando o estado de mudo)*
- `src/utils/proceduralTextures.ts` *(novas fábricas `createLogBarkTexture()`, `createBalloonTexture()` e `createWoodSignTexture()`)*
- `src/utils/vfxBus.ts` *(`BalloonState` e `balloonStates` para sincronizar elevação e coleta dos balões sem render extra)*
- `src/utils/soundEngine.ts` *(novo `playClockTick()` para os últimos 30 segundos do relógio)*
- `src/components/game/levelData.ts` *(`BalloonConfig` / `balloons` com 1 balão secreto por fase da campanha elevando até bônus `+3000`)*
- `src/components/game/Obstacles.tsx` *(troncos rolantes convertidos em cilindros 3D compactos em perspectiva 2.5D girando 360° no eixo local, balão vermelho + orbe bônus e 3 placas de madeira na Fase 1 com `dispose()` completo)*
- `src/components/game/Player.tsx` *(deslizamento rápido ao apertar Baixo em corrida com hitbox baixa e poeira, agarre/elevação no balão vermelho estilo o balão clássico e pulsos táteis em coletas, danos, chefes e paredes secretas)*
- `src/components/game/HUD.tsx` *(banner animado de entrada de fase e relógio pulsante vermelho/âmbar com tique-taque nos últimos 30s)*
- `PLAN_V9_REMAKE_MODERNO.md` *(novo — marcado como `✅ CONCLUÍDA`)*

### Mudanças aplicadas
- **Fase 35 — Tronco Rolante 3D Compacto:** substituído o sprite grande e chapado por cilindro 3D compacto (`radius 0.31`, `length 1.15`) inclinado em 2.5D, com casca nas laterais, anéis de corte nas pontas e giro 360° contínuo no eixo próprio.
- **Fase 36 — Haptics & Slide:** feedback tátil em ações importantes no mobile (desativado quando mutado) e deslizamento rápido de `0,34s` para passar sob perigos ou ganhar ritmo.
- **Fase 37 — Balão Vermelho (o balão clássico):** 1 balão secreto por fase de campanha que eleva o jogador até um bônus aéreo de `+3000` pontos, podendo soltar a qualquer momento com Pulo.
- **Fase 38 — Banners, Placas & Tensão Final:** faixa cinematográfica de abertura de fase, 3 placas discretas no início da Fase 1 (`CORRER →`, `↓ ESCADA`, `↑ CIPÓ`) e alerta sonoro/visual nos últimos 30 segundos.
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 20. Polimento Final V10 (Fases 39–41) — Menu Mobile Sem Cortes, Gráfico Leve Claro, D-Pad & Acabamento V1.0

### Arquivos criados/alterados
- `src/app/page.tsx` *(`flat` no `<Canvas>` ativando `THREE.NoToneMapping` para manter luminosidade idêntica entre modos `Alta` e `Leve`)*
- `src/store/gameStore.ts` *(`MobileControlStyle` expandido para `'joystick' | 'dpad' | 'arrows'`, ciclo em `toggleMobileControlStyle()` e `ACHIEVEMENT_DESCRIPTIONS`)*
- `src/components/game/MobileControls.tsx` *(modo `Setas` convertido em faixa contínua deslizável, `Joystick` com zona morta/diagonal inferior ajustada e nova 3ª opção `D-Pad` em Cruz Clássica 4-vias contínua)*
- `src/components/game/HUD.tsx` *(menu mobile organizado em 2 grades `grid-cols-3` sem cortes nem scroll, botão `🏆 X/6` abrindo modal de Conquistas & Trajes, ajustes rápidos + cola na tela de Pausa e selo **Lenda da Selva** ao zerar a Campanha)*
- `PLAN_V10_POLIMENTO_FINAL.md` *(novo — marcado como `✅ CONCLUÍDA`)*

### Mudanças aplicadas
- **Fase 39 — Menu Mobile & Brilho Leve:** o modo `Leve` não escurece mais a cena ao desligar o pós-processamento (`flat`), e todos os botões de Trajes, Controle, Gráficos e Conquistas cabem 100% no menu paisagem do celular.
- **Fase 40 — Controles Mobile + D-Pad:** `Setas` deslizáveis entre esquerda/direita sem tirar o dedo, `Joystick` mais fluido para slide/escadas e nova 3ª opção **D-Pad** em cruz clássica 4-vias.
- **Fase 41 — Acabamento V1.0:** modal explicativo de Conquistas/Trajes, alternância de controle e gráfico direto no Pausa e celebração especial ao concluir a Fase 4 com atalhos para Infinito e Tempestade.
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.

---

## 21. Rebranding Oficial — **Jungle Relic 2.5D** (`com.junglerelic.hd`)

### Arquivos criados/alterados
- `package.json`, `src/app/layout.tsx`, `src/app/page.tsx` e `src/components/game/HUD.tsx` *(título e identidade visual atualizados para **Jungle Relic 2.5D**)*
- `capacitor.config.json`, `android/app/build.gradle`, `android/app/src/main/res/values/strings.xml` e `android/app/src/main/java/com/junglerelic/hd/MainActivity.java` *(pacote/applicationId migrado para `com.junglerelic.hd` removendo `com.pitfall25d.hd`)*
- `src-tauri/tauri.conf.json` *(`productName`, `identifier` `com.junglerelic.hd` e título da janela atualizados)*
- `public/assets/app-icon.png` & `public/assets/splash-master.png` *(novo ícone oficial limpo sem texto + splash cinematográfico **JUNGLE RELIC 2.5D**, com regeneração dos ícones Web/Tauri/Android e splashes Android)*
- `dist-builds/Jungle-Relic-25D.apk` & `dist-builds/Jungle-Relic-25D.exe` *(novos builds portáteis substituindo os antigos `Jungle-Relic-25D.*`)*

### Mudanças aplicadas
- **Identidade Própria de Publicação:** eliminadas referências à marca original para viabilizar publicação futura em lojas móveis e PC com marca própria (**Jungle Relic 2.5D**).
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` gerados.

---

## 22. Melhorias V12 (Fases 42–44) — Volume Interno, Controles Touch Personalizáveis & Galhos nos Cipós

### Arquivos alterados
- `src/utils/soundEngine.ts` *(barramentos `masterGain` e `musicGain` com `setMasterVolume()` e `setMusicVolume()` controlando efeitos, ambiente e trilha dentro do jogo)*
- `src/store/gameStore.ts` *(novos estados persistidos `masterVolume`, `musicVolume` e `mobileControlsConfig`: opacidade, tamanho, altura, margem lateral e inversão de lados)*
- `src/components/game/MobileControls.tsx` *(aplicação dinâmica de opacidade, escala compensada no knob, altura da base, margem lateral e inversão canhoto/destro em tempo real)*
- `src/components/game/HUD.tsx` *(botão `Config` no Menu e na Pausa abrindo modal responsivo com sliders de Volume Geral/Música e personalização dos controles touch)*
- `src/utils/proceduralTextures.ts` & `src/components/game/Obstacles.tsx` *(novo `createVineBranchTexture()` com casca, musgo, folhas de copa e nó de fixação posicionado no `anchor` fixo de cada cipó, com `dispose()` completo)*

### Mudanças aplicadas
- **Fase 42 — Volume Interno do Jogo:** controle independente de Volume Geral (`0%–100%`) e Volume da Música (`0%–100%`) salvo no `localStorage`, sem depender do volume físico do celular/PC.
- **Fase 43 — Controles Touch Sob Medida + Editor Arrastável (V12.1):** ajustes ao vivo de Opacidade (`30%–100%`) e Tamanho (`75%–130%`), **Editor Visual Interativo** (`Posicionar na Tela (Arrastar)`) para arrastar individualmente Direcional, `↓` e `↑ Pulo` com o dedo/mouse para qualquer ponto da tela, botão **Restaurar Padrão** e alinhamento do botão `Config` no cabeçalho esquerdo do Menu (eliminando sobreposição com `F2. Pântano Sombrio`).
- **Fase 44 — Cipós Presos em Galhos Reais:** cada cipó agora sai de um nó amarrado em um galho espesso com copa e folhas no topo (alternando lado esquerdo/direito para naturalidade).
- **Validação & Builds Offline:** `npx tsc --noEmit`, `npm run build` (`out/`), `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` atualizados.
