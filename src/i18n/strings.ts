/**
 * i18n — inglês como fonte de verdade, português tipado contra ele.
 *
 * Mesmo padrão do Canyon Strike (`src/i18n/strings.ts`): o objeto `en` define
 * as chaves, `pt` é `Record<StringKey, string>` e o TypeScript acusa qualquer
 * chave faltando. Sem dependência externa, sem JSON, sem carregamento assíncrono
 * — o jogo é estático e o bundle já carrega as duas línguas.
 *
 * Escopo: só o que o jogador lê. Nomes de tesouro não entram porque não são
 * exibidos (o HUD mostra apenas ícones e contagens).
 */

export type Language = 'en' | 'pt';

export const en = {
  // ===== Menu principal =====
  gameTitle: 'JUNGLE RELIC 2.5D',
  menuBlurb: (treasures: number) =>
    `Explore the caves to find the Mayan Idol and ${treasures} treasures to open the Portal.`,
  modeCampaign: 'Campaign',
  modeCampaignSub: 'Classic',
  modeStorm: 'Storm',
  modeStormSub: '+20% speed · +25% pts',
  modeEndless: 'Endless',
  modeEndlessSub: 'No finish',
  levelLabel: (id: number, name: string) => `F${id}. ${name}`,
  stageLine: (id: number, total: number) => `F${id} · 1/${total}`,
  stageLineBiome: (id: number, total: number) => `F${id} · 1/${total} · Jungle`,
  stageHeader: (id: number) => `Stage ${id} of 4`,
  endlessBiomeLabel: '0m · Jungle',
  biomeJungle: 'Jungle',
  biomeCave: 'Cave',
  endlessMode: 'Endless Mode',
  startRun: 'Start Expedition',

  // ===== Controles (teclado) =====
  ctrlRun: 'Run',
  ctrlJump: 'Jump',
  ctrlLadders: 'Ladders',
  ctrlSlide: 'Slide',
  keyRun: '←/→ A/D:',
  keyJump: 'Space / W:',
  keyLadders: 'W / S:',
  keySlide: 'Run + ↓:',
  hintKeyboard: 'Run + ↓: Slide · Space: Jump/Balloon · Caves: Cracked Walls',

  // ===== Controles (toque) =====
  ctrlJoystick: 'Joystick:',
  ctrlDragToMove: 'Drag to move',
  ctrlBtnUp: 'Button ↑:',
  ctrlJumpLadder: 'Jump / Ladder',
  ctrlBtnDown: 'Button ↓:',
  ctrlBtnRight: 'Button ▶:',
  ctrlSlideShort: 'Slide',
  ctrlRunShort: 'Run',
  hintTouch: '↓: Slide · ↑: Jump/Balloon · Caves: Cracked Walls',

  // ===== HUD =====
  hudRecord: 'REC',
  hudIdol: 'Idol',
  hudIdolFound: 'Mayan Idol collected',
  hudIdolMissing: 'Search the cave for the Mayan Idol',
  hudTreasureCount: (got: number, total: number) => `${got}/${total}`,
  hudShield: 'Shield',
  hudLog: 'Log!',
  hudJumpOver: 'Jump over it!',
  hudGraphicsHigh: 'Gfx: High',
  hudGraphicsLight: 'Gfx: Light',
  hudConfig: 'Config',
  hudDistance: (m: number, treasures: number) => `Distance: ${m}m · Treasures: ${treasures}`,
  hudMusicOn: 'Enable tribal music',
  hudMusicOff: 'Mute tribal music',
  hudSoundOn: 'Enable audio',
  hudSoundOff: 'Mute all',

  // ===== Pausa =====
  pauseTitle: 'GAME PAUSED',
  pauseContinue: 'Continue',
  pauseRestart: 'Restart',
  pauseMenu: 'Menu',

  // ===== Fim de fase / campanha =====
  campaignComplete: 'CAMPAIGN COMPLETE!',
  stageComplete: (id: number) => `STAGE ${id} COMPLETE!`,
  rankTitle: 'Stage Rank',
  rankLegend: 'Jungle Legend',
  scoreLabel: 'SCORE',
  recordLabel: 'BEST',
  top5: 'Top 5 Expeditions',
  nextStage: 'Next Stage',
  playAgain: 'Play Again',
  modeLabel: (mode: string) => `Mode: ${mode}`,
  modeStormNight: 'Stormy Night',
  modeClassic: 'Classic',
  modeStormShort: 'Storm',
  modeClassicShort: 'Class.',
  endlessDistanceLine: (m: number, best: number) =>
    `Distance travelled: ${m}m (Best: ${best}m)`,

  // ===== Skins =====
  skins: 'Skins:',
  skinClassic: 'Classic',
  skinNight: 'Night',
  skinGold: 'Gold',
  skinLocked: (n: number) => `${n} achievements`,
  skinLabel: (name: string) => `${name} Skin`,
  skinSummary: 'Classic (0) · Night (2) · Gold (4 achievements)',

  // ===== Configurações =====
  settingsTitle: 'Audio & Control Settings',
  settingsMaster: 'Master Volume',
  settingsMusic: 'Music Volume',
  settingsInGame: 'In-Game Volume',
  settingsTouchType: 'Touch Control Type',
  settingsTouchLook: 'Touch Appearance & Position',
  settingsOpacity: 'Opacity',
  settingsSize: 'Size',
  settingsPosition: 'Position on Screen (Drag)',
  settingsReset: 'Restore Defaults',
  settingsSave: 'Save',
  settingsDefault: 'Default',
  settingsDragButtons: 'Drag the buttons',
  settingsDirectional: 'D-Pad',
  ctrlArrows: 'Arrows',
  settingsLow: 'Down',
  settingsJump: 'Jump',
  achievementsTitle: 'Achievements',

  // ===== Conquistas =====
  achRelicHunter: 'Relic Hunter',
  achRelicHunterDesc: 'Find the Mayan Idol hidden in any cave.',
  achGiantSlayer: 'Giant Slayer',
  achGiantSlayerDesc: 'Defeat any Guardian by jumping on its head.',
  achMaxCombo: 'Max Combo x2.0',
  achMaxComboDesc: 'Collect 4 treasures in a row (x2.0).',
  achEndless500: '500m Endless',
  achEndless500Desc: 'Reach 500 meters in Endless Mode.',
  achRankS: 'Rank S Legend',
  achRankSDesc: 'Finish a stage with a Rank S score or performance.',
  achCampaignDone: 'Campaign Complete',
  achCampaignDoneDesc: 'Complete Stage 4 (Storm Night) and finish the campaign.',

  // ===== Mensagens flutuantes =====
  msgCheckpoint: 'CHECKPOINT!',
  msgSafePoint: 'SAFE POINT!',
  msgShield: 'SHIELD!',
  msgRun: 'RUN!',
  msgNewLap: 'NEW LAP!',
  msgSank: 'SUNK!',
  msgSecret: 'SECRET!',
  msgIdol: 'MAYAN IDOL! +5000',
  msgBossDown: 'GUARDIAN DEFEATED! +5000',
  msgMagnet: 'MAGNET!',
  msgBalloon: 'BALLOON!',
  msgMinusHp: '-1 HP!',
  msgNeedIdol: 'The Idol is still in the cave!',
  msgDefeatGuardian: 'Defeat the Guardian!',
  msgPortalHint: 'Find the Idol in the cave!',

  // ===== Placas de madeira no cenario =====
  signRun: 'RUN →',
  signLadder: '↓ LADDER',
  signVine: '↑ VINE',

  // ===== Nomes de fase =====
  level1: 'Emerald Jungle',
  level2: 'Dark Swamp',
  level3: 'Temple Ruins',
  level4: 'Storm Night',
  levelEndless: 'Endless Jungle',
  subtitle1: '14 screens · Classic intro',
  subtitle2: '20 screens · Double vines & thick fog',
  subtitle3: '24 screens · Traps & Giant Boulder',
  subtitle4: '28 screens · Extreme final challenge',
  subtitleEndless: 'Endless run · Distance record',

  // ===== Nomes de chefe =====
  bossCroc: 'Croc King',
  bossSerpent: 'Guardian Serpent',
  bossTotem: 'Storm Totem',
} as const;

export type StringKey = keyof typeof en;

export const pt: Record<StringKey, any> = {
  // ===== Menu principal =====
  gameTitle: 'JUNGLE RELIC 2.5D',
  menuBlurb: (treasures: number) =>
    `Explore cavernas para pegar o Ídolo Maia e ${treasures} tesouros para abrir o Portal.`,
  modeCampaign: 'Campanha',
  modeCampaignSub: 'Clássica',
  modeStorm: 'Tempestade',
  modeStormSub: '+20% vel · +25% pts',
  modeEndless: 'Infinito',
  modeEndlessSub: 'Sem fim',
  levelLabel: (id: number, name: string) => `F${id}. ${name}`,
  stageLine: (id: number, total: number) => `F${id} · 1/${total}`,
  stageLineBiome: (id: number, total: number) => `F${id} · 1/${total} · Selva`,
  stageHeader: (id: number) => `Fase ${id} de 4`,
  endlessBiomeLabel: '0m · Selva',
  biomeJungle: 'Selva',
  biomeCave: 'Caverna',
  endlessMode: 'Modo Infinito',
  startRun: 'Iniciar Expedição',

  // ===== Controles (teclado) =====
  ctrlRun: 'Correr',
  ctrlJump: 'Pular',
  ctrlLadders: 'Escadas',
  ctrlSlide: 'Slide',
  keyRun: '←/→ A/D:',
  keyJump: 'Espaço / W:',
  keyLadders: 'W / S:',
  keySlide: 'Correr + ↓:',
  hintKeyboard: 'Correr + ↓: Deslizar · Espaço: Pular/Balão · Cavernas: Paredes Rachadas',

  // ===== Controles (toque) =====
  ctrlJoystick: 'Joystick:',
  ctrlDragToMove: 'Arraste para andar',
  ctrlBtnUp: 'Botão ↑:',
  ctrlJumpLadder: 'Pular / Escada',
  ctrlBtnDown: 'Botão ↓:',
  ctrlBtnRight: 'Botão ▶:',
  ctrlSlideShort: 'Deslizar',
  ctrlRunShort: 'Correr',
  hintTouch: '↓: Deslizar · ↑: Pular/Balão · Cavernas: Paredes Rachadas',

  // ===== HUD =====
  hudRecord: 'REC',
  hudIdol: 'Ídolo',
  hudIdolFound: 'Ídolo Maia coletado',
  hudIdolMissing: 'Busque o Ídolo Maia na caverna',
  hudTreasureCount: (got: number, total: number) => `${got}/${total}`,
  hudShield: 'Escudo',
  hudLog: 'Tronco!',
  hudJumpOver: 'Pule por cima!',
  hudGraphicsHigh: 'Gráf: Alta',
  hudGraphicsLight: 'Gráf: Leve',
  hudConfig: 'Config',
  hudDistance: (m: number, treasures: number) => `Distância: ${m}m · Tesouros: ${treasures}`,
  hudMusicOn: 'Ativar música tribal',
  hudMusicOff: 'Silenciar música tribal',
  hudSoundOn: 'Ativar áudio',
  hudSoundOff: 'Silenciar tudo',

  // ===== Pausa =====
  pauseTitle: 'JOGO PAUSADO',
  pauseContinue: 'Continuar',
  pauseRestart: 'Reiniciar',
  pauseMenu: 'Menu',

  // ===== Fim de fase / campanha =====
  campaignComplete: 'CAMPANHA CONCLUÍDA!',
  stageComplete: (id: number) => `FASE ${id} CONCLUÍDA!`,
  rankTitle: 'Rank da Fase',
  rankLegend: 'Lenda da Selva',
  scoreLabel: 'PONTUAÇÃO',
  recordLabel: 'RECORDE',
  top5: 'Top 5 Expedições',
  nextStage: 'Próxima Fase',
  playAgain: 'Jogar Novamente',
  modeLabel: (mode: string) => `Modo: ${mode}`,
  modeStormNight: 'Tempestade Noturna',
  modeClassic: 'Clássica',
  modeStormShort: 'Temp.',
  modeClassicShort: 'Cláss.',
  endlessDistanceLine: (m: number, best: number) =>
    `Distância percorrida: ${m}m (Recorde: ${best}m)`,

  // ===== Skins =====
  skins: 'Trajes:',
  skinClassic: 'Clássico',
  skinNight: 'Noturno',
  skinGold: 'Dourado',
  skinLocked: (n: number) => `${n} conquistas`,
  skinLabel: (name: string) => `Traje ${name}`,
  skinSummary: 'Clássico (0) · Noturno (2) · Dourado (4 conquistas)',

  // ===== Configurações =====
  settingsTitle: 'Configurações de Áudio e Controles',
  settingsMaster: 'Volume Geral',
  settingsMusic: 'Volume da Música',
  settingsInGame: 'Volume Interno do Jogo',
  settingsTouchType: 'Tipo de Controle Touch',
  settingsTouchLook: 'Aparência e Posição Touch',
  settingsOpacity: 'Opacidade',
  settingsSize: 'Tamanho',
  settingsPosition: 'Posicionar na Tela (Arrastar)',
  settingsReset: 'Restaurar Padrão',
  settingsSave: 'Salvar',
  settingsDefault: 'Padrão',
  settingsDragButtons: 'Arraste os botões',
  settingsDirectional: 'Direcional',
  ctrlArrows: 'Setas',
  settingsLow: 'Baixo',
  settingsJump: 'Pulo',
  achievementsTitle: 'Conquistas',

  // ===== Conquistas =====
  achRelicHunter: 'Caçador de Relíquias',
  achRelicHunterDesc: 'Encontre o Ídolo Maia escondido em qualquer caverna.',
  achGiantSlayer: 'Matador de Gigantes',
  achGiantSlayerDesc: 'Derrote qualquer Guardião pulando sobre o topo dele.',
  achMaxCombo: 'Combo Máximo x2.0',
  achMaxComboDesc: 'Colete 4 tesouros seguidos em sequência (x2.0).',
  achEndless500: '500m no Infinito',
  achEndless500Desc: 'Alcance 500 metros percorridos no Modo Infinito.',
  achRankS: 'Lenda Rank S',
  achRankSDesc: 'Conclua uma fase com pontuação ou desempenho Rank S.',
  achCampaignDone: 'Campanha Concluída',
  achCampaignDoneDesc: 'Complete a Fase 4 (Noite da Tempestade) e zere a campanha.',

  // ===== Mensagens flutuantes =====
  msgCheckpoint: 'CHECKPOINT!',
  msgSafePoint: 'PONTO SEGURO!',
  msgShield: 'ESCUDO!',
  msgRun: 'CORRA!',
  msgNewLap: 'NOVA VOLTA!',
  msgSank: 'AFUNDOU!',
  msgSecret: 'SEGREDO!',
  msgIdol: 'ÍDOLO MAIA! +5000',
  msgBossDown: 'CHEFE DERROTADO! +5000',
  msgMagnet: 'ÍMÃ!',
  msgBalloon: 'BALÃO!',
  msgMinusHp: '-1 HP!',
  msgNeedIdol: 'Falta o Ídolo na caverna!',
  msgDefeatGuardian: 'Derrote o Guardião!',
  msgPortalHint: 'Busque o Ídolo na caverna!',

  // ===== Placas de madeira no cenario =====
  signRun: 'CORRER →',
  signLadder: '↓ ESCADA',
  signVine: '↑ CIPÓ',

  // ===== Nomes de fase =====
  level1: 'Selva Esmeralda',
  level2: 'Pântano Sombrio',
  level3: 'Ruínas do Templo',
  level4: 'Noite da Tempestade',
  levelEndless: 'Selva Infinita',
  subtitle1: '14 telas · Introdução clássica',
  subtitle2: '20 telas · Cipós duplos & neblina densa',
  subtitle3: '24 telas · Armadilhas & Pedra Gigante',
  subtitle4: '28 telas · Desafio final extremo',
  subtitleEndless: 'Corrida sem fim · Recorde de distância',

  // ===== Nomes de chefe =====
  bossCroc: 'Jacaré-Rei',
  bossSerpent: 'Serpente Guardiã',
  bossTotem: 'Totem da Tempestade',
};

export type Strings = Record<StringKey, any>;
export const strings: Record<Language, Strings> = { en, pt };

/** Nome localizado da fase por id (1..4; 0/undefined = infinito). */
export function getLevelName(lang: Language, levelId: number): string {
  const t = strings[lang];
  switch (levelId) {
    case 1: return t.level1;
    case 2: return t.level2;
    case 3: return t.level3;
    case 4: return t.level4;
    default: return t.levelEndless;
  }
}

/** Nome localizado do chefe (chave crua do levelData -> texto). */
export function getBossName(lang: Language, key: string): string {
  const t = strings[lang] as Record<string, any>;
  return t[key] ?? key;
}

/** Subtítulo localizado da fase por id. */
export function getLevelSubtitle(lang: Language, levelId: number): string {
  const t = strings[lang];
  switch (levelId) {
    case 1: return t.subtitle1;
    case 2: return t.subtitle2;
    case 3: return t.subtitle3;
    case 4: return t.subtitle4;
    default: return t.subtitleEndless;
  }
}
