# Plano Mestre V7 — Hitboxes Justas, Piche/Areia Movediça Reais, Troncos 360°, Cipó Limpo & Joystick Mobile (`jungle-relic-25d`)

> **Instrução para qualquer IA que for executar este plano:**
> Este documento é **100% autossuficiente**. Siga as Fases 27 a 30 na ordem abaixo, respeitando as invariantes de performance do projeto e validando tudo antes de empacotar e enviar ao GitHub (`https://github.com/welloliver1974/jungle-relic-25d.git`, branch `main`). Ao finalizar tudo, atualize o status abaixo para `✅ CONCLUÍDA` e adicione a Seção 17 em `CHANGELOG_POLIMENTO.md`.
>
> **Status Geral:** Fases 27 a 30 `✅ CONCLUÍDA`

---

## 0. Arquitetura, Stack e Regras Obrigatórias do Projeto

- **Stack:** Next.js `14.2.15` (`output: 'export'` gerando `out/`), React Three Fiber (`@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`), Three.js, Zustand (`src/store/gameStore.ts`), Tailwind CSS, Capacitor 8 (`android/`), Tauri v2 (`src-tauri/`).
- **Regras de 60 FPS e UI Mobile (não quebrar):**
  1. Máximo de **3 `pointLight`s dinâmicas** no cenário (`LevelWorld.tsx`).
  2. **Zero chamadas `set()` do Zustand a 60 Hz** para posição/VFX — usar apenas `vfxBus` mutável (`src/utils/vfxBus.ts`) e `requestAnimationFrame` direto no DOM quando aplicável.
  3. Sempre fazer `.dispose()` de qualquer `CanvasTexture` ou `ShaderMaterial` criado em `useMemo`.
  4. Manter responsividade mobile landscape (`[@media(max-height:520px)]`, `[@media(pointer:coarse)]:flex`, `100dvh`, `safe-area-inset-*`).
- **Diretório dos binários offline:** `dist-builds/Jungle-Relic-25D.apk` e `dist-builds/Jungle-Relic-25D.exe` (pasta gitignored).

---

## 🔍 Diagnóstico Comprovado (Testes Reais no Celular)

1. **Parte em branco ao pegar o cipó:**
   - Na célula inferior esquerda (`offset [0.0, 0.0]`) de `public/assets/explorer-sheet.png` há **3.950 pixels brancos opacos** (`A > 200`, `R/G/B > 235`) presos em bolsões fechados entre braços, rosto, pernas e o cipó desenhado. O *flood-fill* anterior partiu só das bordas da célula e não alcançou essas ilhas internas; como `chromaKeyMaterial.ts` passou a usar `useNativeAlpha = true`, esses bolsões brancos aparecem sobre a selva ao agarrar cipós.
2. **Hitboxes imprecisas:**
   - `Player.tsx` usa apenas `playerCenterY = pos.current.y + (isCrouching ? 0.45 : 0.75)` com tolerâncias largas contra sprites com margem vazia.
   - Em `level.crocs`, `Math.abs(pos.current.x - croc.x) < 1.15` com `jawOpen = true` mata o jogador instantaneamente mesmo quando ele pisa apenas na **cauda** (a boca fica somente na metade frontal direita!).
   - Em `level.hazardGaps`, não há perdão de borda quando só o calcanhar passa da margem.
3. **Poço de Piche (`tarPits`) e Areia Movediça (`quicksands`) não afundam o personagem:**
   - **Causa exata no `Player.tsx`:** no bloco do piche/areia movediça, o código faz `pos.current.y -= dt * 0.65` (ou `0.72`), mas **logo abaixo, no mesmo frame**, o loop de `level.platforms` detecta `p.type === 'grass'` (`topY = 0.0`, com `prevY >= topY - 0.18` e `ledge vault`) e **reposiciona `pos.current.y = 0.0` instantaneamente**! Por isso o boneco nunca afunda de verdade.
   - **Visual da Areia Movediça:** `createQuicksandTexture()` em `src/utils/proceduralTextures.ts` hoje desenha 6 anéis concêntricos lisos (parece alvo). Deve ganhar bordas orgânicas irregulares misturadas ao solo, granulação de areia dourada e redemoinho natural.
4. **Troncos rolantes artificiais:**
   - `Obstacles.tsx` usa o tronco em perspectiva 3/4 de `obstacles-sheet.png` nos `rollingLogs` e faz apenas `sp.rotation.z = Math.sin(t * 14 + i) * 0.14` (só trepida `±8°` sem girar).
5. **Personagem "voltando para trás" ao jogar rápido no celular + Controle Analógico Virtual (*Joystick*):**
   - `MobileControls.tsx` envia `{ jump: true, up: true }` no botão de Pulo. Em `Player.tsx`, passar rápido perto de uma escada apertando Pulo dispara `canGrabUp` e puxa o jogador para trás via `pos.current.x = THREE.MathUtils.lerp(pos.current.x, nearLadder.x, dt * 8)`.
   - `checkpointX` só atualizava quando `grounded.current && pos.current.y >= -0.05 && !landedOnCroc` — quem atravessava telas pulando, no cipó ou por plataformas elevadas perdia checkpoints e voltava muito ao morrer.
   - Faltavam rastreamento multi-touch por `pointerId`, *substepping* físico para oscilações de FPS no celular e o **Analógico Virtual (*Joystick*)** no lado esquerdo pedido para jogar no celular.

---

## 📋 Etapas de Implementação

### ✅ Fase 27 — Limpeza Total de Ilhas Brancas no Explorador (`public/assets/`)
- **Arquivos alvo:** `public/assets/explorer-sheet.png` (`2×2`), `public/assets/explorer-run-sheet.png` (`4×2`), `public/assets/explorer-action-sheet.png` (`2×2`).
- **O que fazer:**
  - Escrever e rodar um script C# temporário (via `Add-Type -TypeDefinition` em PowerShell, armazenado na pasta de scratch fora do repo) que faça **análise de componentes conexos 4-direções por célula** em todas as regiões brancas neutras (`min(R,G,B) >= 216 && (max - min) <= 36`):
    - Tornar transparentes (`RGBA = 0,0,0,0`) todas as ilhas brancas fechadas entre braços, pernas, dedos e o cipó desenhado, **protegendo apenas** os pixels da camiseta branca (dentro da caixa do torso envolvida por camisa bege/colete/pele) e da esclera dos olhos.
    - Na célula `[0,0]` (inferior esquerda) de `explorer-sheet.png`, além de limpar as ilhas internas entre o corpo e o cipó pintado, opcionalmente remover o segmento excedente de cipó abaixo da bota/mão se estiver cortando na borda, mantendo o agarre natural com o cipó do cenário.
    - Aplicar 2 passadas de descontaminação RGB de borda (como na V5/V6) nos pixels vizinhos a `A == 0`.
  - **Validação obrigatória:**
    - Medir por PowerShell que o número de pixels brancos opacos (`A > 200, R/G/B > 235`) fora da camiseta na célula `[0,0]` de `explorer-sheet.png` caiu de `3950` para perto de `0`.
    - Abrir `public/assets/explorer-sheet.png` via `read_file` e conferir visualmente antes de prosseguir.

---

### ✅ Fase 28 — Hitboxes Justas ("Player-Forgiving") & Afundamento Real no Piche e Areia Movediça (`src/components/game/Player.tsx`)
1. **Substituir checagem pontual por AABB justa do explorador:**
   - Criar helper local dentro de `useFrame`:
     ```ts
     const playerHalfW = 0.22;
     const playerMinY = pos.current.y + 0.08;
     const playerMaxY = pos.current.y + (isCrouching.current ? 0.84 : 1.36);
     const hitsPlayer = (hx: number, hy: number, hw: number, hh: number) =>
       Math.abs(pos.current.x - hx) < playerHalfW + hw &&
       playerMaxY > hy - hh &&
       playerMinY < hy + hh;
     ```
   - Calibrar os obstáculos existentes com `hitsPlayer`:
     - `rollingLogs` e `staticLogs`: `hitsPlayer(logX, log.y - 0.04, 0.28, 0.26)`
     - `staticTraps` (cobra/fogo): `hitsPlayer(trap.x, trap.y - 0.04, 0.26, 0.28)`
     - `scorpions`: `hitsPlayer(scX, sc.y, 0.30, 0.26)`
     - `bats` (apenas se `!isCrouching.current`): `hitsPlayer(batX, batY, 0.30, 0.24)`
     - `dartTraps`: `hitsPlayer(dtTrap.x, trapY, 0.26, 0.52)`
2. **Jacarés (`level.crocs`) justos:**
   - Apoio seguro nas costas quando `!jawOpen`: `Math.abs(pos.current.x - croc.x) < 1.05`.
   - Mordida letal (`jawOpen`) **exclusiva da boca/cabeça** (frente direita do jacaré):
     `pos.current.x >= croc.x + 0.05 && pos.current.x <= croc.x + 1.02` (nunca mata se o pé estiver atrás na cauda!).
3. **Perdão de borda em lagos/abismos e coleta confortável:**
   - `hazardGaps`: só considerar queda quando `Math.abs(pos.current.x - g.x) < g.width / 2 - 0.22`.
   - Coleta de `healItems` e `powerUps`: raio `1.35` (em vez de `1.1`/`1.2`); `treasures` mínimo `1.35`.
   - **Cipós:** testar distância até o segmento entre `55%` e `96%` do comprimento da corda (melhorando a precisão do agarre sem depender de 1 único ponto), ignorando agarre se `moveDown` estiver ativo.
4. **Correção definitiva de Afundamento no Poço de Piche e Areia Movediça:**
   - Definir `const inSlowHazard = inTar || inQuicksand;`.
   - Quando `inSlowHazard` for `true`:
     - Afundar suavemente (`pos.current.y -= dt * (inTar ? 0.85 : 0.95)`), emitindo respingo escuro/poeira ocasional (`dustTimer`) e limitando velocidade horizontal a `2.4`.
     - No loop de `level.platforms`, **ignorar plataformas com `p.type === 'grass'` (e desabilitar `ledge vault` de grama) enquanto `inSlowHazard === true`**, evitando que o chão sólido em `y = 0` anule o afundamento!
     - Permitir escape ao apertar Pulo (`vel.current.y = 8.6`) enquanto ainda não atingiu o fundo letal.
     - Se `pos.current.y < -0.78`: tocar `soundEngine.playDamage()`, flash vermelho (`#ef4444`), emitir floating text `'AFUNDOU!'` e chamar `store.damagePlayer(500, true)`.

---

### ✅ Fase 29 — Troncos Rolantes Naturais (360° Reais) & Areia Movediça Orgânica
1. **`src/utils/proceduralTextures.ts`:**
   - Adicionar `createRollingLogTexture()`: `256×256` RGBA em vista **cilíndrica frontal/lateral redonda** (casca rugosa sombreada em volta, anéis concêntricos de madeira ligeiramente excêntricos, rachaduras radiais escuras bem visíveis para o olho acompanhar o giro e pequeno tufo de musgo).
   - Refinar `createQuicksandTexture()`: bordas orgânicas irregulares (esfumaçadas para integrar à grama), granulação fina de areia dourada/ocre com sombras internas de funil e estrias de redemoinho naturais no lugar dos anéis lisos atuais.
2. **`src/components/game/Obstacles.tsx`:**
   - Memoizar `rollingLogTex = useMemo(() => createRollingLogTexture(), [])` (fazendo `rollingLogTex.dispose()` no `useEffect` de cleanup!).
   - Usar `rollingLogTex` (`<meshBasicMaterial map={rollingLogTex} transparent />`) nos `rollingLogs`, mantendo `logMaterial` (`obstacles-sheet.png`) apenas para os `staticLogs`.
   - Animar `rollingLogs` em `useFrame` com rotação contínua real de 360°:
     ```ts
     const radius = 0.42;
     const omega = (log.speed * speedMult) / radius;
     sp.rotation.z = t * omega + i; // positivo = giro anti-horário condizente com movimento para a esquerda
     sp.position.y = Math.abs(Math.sin(t * omega * 1.5 + i)) * 0.035;
     ```
   - Opcionalmente emitir micro-poeira periódica (`vfxBus.emitDust(g.position.x + 0.15, log.y - 0.34, 1, false)`) quando próximo ao jogador (`Math.abs(g.position.x - vfxBus.playerX) < 12` em intervalo espaçado) para dar peso ao tronco rolando.

---

### ✅ Fase 30 — Analógico Virtual (*Joystick*) no Lado Esquerdo, Anti-Volta Mobile & Substepping
1. **`src/store/gameStore.ts`:**
   - Exportar `export type MobileControlStyle = 'joystick' | 'arrows';`
   - Adicionar `mobileControlStyle: MobileControlStyle;` (padrão `'joystick'`) + `toggleMobileControlStyle: () => void;`.
   - Carregar em `loadHighScore()` via `localStorage.getItem('pitfall_mobile_control_style')` e persistir ao alternar.
2. **`src/components/game/HUD.tsx`:**
   - Adicionar botão compacto no menu principal (`Joystick` / `Setas`) ao lado do seletor gráfico `Alta / Leve`, preservando o layout responsivo em `[@media(max-height:520px)]`.
3. **`src/components/game/MobileControls.tsx`:**
   - **Modo `'joystick'` (padrão no lado esquerdo):**
     - Base circular translúcida (`h-28 w-28 sm:h-32 sm:w-32`, `[@media(max-height:520px)]:h-24 [@media(max-height:520px)]:w-24`) com borda sutil e *knob* dourado deslizável que acompanha o polegar (clamp no raio máximo `maxR = 40px`) usando `setPointerCapture(pointerId)` exclusivo do `stickPointerId`.
     - Mapear eixo horizontal (`|dx| / maxR > 0.20`) para `left` / `right`.
     - Mapear eixo vertical com zona morta firme (`|dy| / maxR > 0.52` e `Math.abs(dy) > Math.abs(dx) * 0.9`) para `up` / `down`, evitando ativar subida/agachamento acidental ao correr rápido horizontalmente.
     - No lado direito: manter botão grande de **Pulo puro** (`{ jump: true }` — **não** enviar `up: true`!) e botão secundário **Agachar/Descer** (`{ down: true }`).
   - **Modo `'arrows'` (opcional):**
     - Manter setas rastreando cada botão com `Map<number, keyof MobileInputState>` por `pointerId` (e botão direito **Pular/Subir** apenas no modo setas), impedindo sobrescrita em toques rápidos simultâneos.
   - **Blindagem de foco:** registrar listener em `window` (`blur`) e `document` (`visibilitychange`) zerando `activePointers` e resetando `mobileInput` para `{ left: false, right: false, up: false, down: false, jump: false }`.
4. **`src/components/game/Player.tsx`:**
   - **Substepping físico:** se `dt > 0.025`, executar o passo de integração (`vel`, `pos`, plataformas, jacarés) em 2 substeps (`subDt = dt / 2`) para impedir *tunneling* ou saltos bruscos em quedas de FPS no celular.
   - **Fim do puxão pela escada ao correr/pular:**
     - Só entrar em `onLadder.current = true` para cima (`moveUp`) quando `Math.abs(pos.current.x - nearLadder.x) < 0.45` **e** (`(Math.abs(vel.current.x) < 2.2 && inputX === 0)` **ou** `pos.current.y < -1.2` subindo do subsolo).
     - Limpar `keys.current = {}` em `window.blur` também no teclado.
   - **Checkpoint confiável em qualquer altura:**
     - Atualizar `if (pos.current.x >= cp && cp > checkpointX.current) checkpointX.current = cp;` independentemente de estar no ar, em plataforma ou no cipó (mantendo o efeito visual/sonoro do totem quando passar próximo ou tocar o solo).
   - **Respawn explícito e knockback suave:**
     - Em `triggerNonLethalHit`: `vel.current.x = -facing.current * 2.6; vel.current.y = 3.8; hurtTimer.current = 0.16;`.
     - No `useEffect([resetSignal, level])`, se `!isFreshStart` (respawn após perder vida), emitir `vfxBus.emitFloatingText('PONTO SEGURO!', '#fde047', checkpointX.current, 1.55)` para sinalizar claramente o retorno ao checkpoint.

---

## ✅ Checklist Final de Validação, Documentação e GitHub

1. **Verificação Web (sandbox):**
   - `npx tsc --noEmit` (zero erros).
   - `npm run build` (se ocorrer `EPERM: mkdir` transitório no Windows, repetir uma vez no sandbox).
2. **Documentação:**
   - Atualizar este arquivo `PLAN_V7_GAMEPLAY_HITBOX_JOYSTICK.md` para `✅ CONCLUÍDA` marcando as Fases 27–30.
   - Adicionar a Seção 17 em `CHANGELOG_POLIMENTO.md`.
3. **Empacotamento Offline (`dist-builds/`):**
   - `npx cap sync android` (sandbox).
   - Build APK (`BypassSandbox: true`): `$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"; $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"; Set-Location android; .\gradlew.bat assembleDebug` → copiar `android\app\build\outputs\apk\debug\app-debug.apk` para `dist-builds\Jungle-Relic-25D.apk`.
   - Build EXE (`BypassSandbox: true`): `npx tauri build --no-bundle` → copiar `src-tauri\target\release\app.exe` para `dist-builds\Jungle-Relic-25D.exe`.
4. **Git & GitHub:**
   - `git add .` + `git commit -m "fix: V7 fair hitboxes, real quicksand/tar sinking, 360 logs, clean vine sprite, and virtual joystick"` (`BypassSandbox: true` caso `.git/index.lock` exija) e `git push` (`BypassSandbox: true`).
