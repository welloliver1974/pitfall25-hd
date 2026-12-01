export interface DustEvent {
  x: number;
  y: number;
  count: number;
  burst: boolean;
}

export interface SplashEvent {
  x: number;
  y: number;
  count: number;
}

export interface SparkleEvent {
  x: number;
  y: number;
  color: string;
  count: number;
}

export interface FloatingTextEvent {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
  z: number;
}

export interface CrumbleState {
  state: 'idle' | 'shaking' | 'fallen';
  timer: number;
}

export interface BalloonState {
  y: number;
  collected: boolean;
}

let nextTextId = 1;

class VfxBus {
  public playerX = 2;
  public playerY = 0;
  public playerDistance = 0;
  public incomingLogWarning = false;
  public activeCheckpoints = new Set<number>();
  public brokenSecretWalls = new Set<string>();
  public balloonStates = new Map<string, BalloonState>();
  public crumblingStates = new Map<string, CrumbleState>();
  public boulderActive = false;
  public boulderX = -100;
  public boulderY = 1.6;
  public boulderRot = 0;
  public bossX = -100;
  public bossY = 0.6;
  public bossFacing = -1;
  public bossHitFlash = 0;
  public screenFlashColor = '#ef4444';
  public screenFlashIntensity = 0;
  public dustQueue: DustEvent[] = [];

  public emitScreenFlash(color: string, intensity = 0.35) {
    this.screenFlashColor = color;
    this.screenFlashIntensity = Math.max(this.screenFlashIntensity, intensity);
  }
  public splashQueue: SplashEvent[] = [];
  public sparkleQueue: SparkleEvent[] = [];
  public textQueue: FloatingTextEvent[] = [];

  public emitDust(x: number, y: number, count = 2, burst = false) {
    this.dustQueue.push({ x, y, count, burst });
  }

  public emitSplash(x: number, y: number, count = 6) {
    this.splashQueue.push({ x, y, count });
  }

  public emitSparkle(x: number, y: number, color = '#fde047', count = 14) {
    this.sparkleQueue.push({ x, y, color, count });
  }

  public emitFloatingText(text: string, color: string, x: number, y: number, z = 0.85) {
    this.textQueue.push({
      id: nextTextId++,
      text,
      color,
      x,
      y,
      z,
    });
  }

  public clear() {
    this.playerDistance = 0;
    this.incomingLogWarning = false;
    this.activeCheckpoints.clear();
    this.brokenSecretWalls.clear();
    this.balloonStates.clear();
    this.crumblingStates.clear();
    this.screenFlashIntensity = 0;
    this.boulderActive = false;
    this.boulderX = -100;
    this.boulderY = 1.6;
    this.boulderRot = 0;
    this.bossX = -100;
    this.bossY = 0.6;
    this.bossFacing = -1;
    this.bossHitFlash = 0;
    this.dustQueue.length = 0;
    this.splashQueue.length = 0;
    this.sparkleQueue.length = 0;
    this.textQueue.length = 0;
  }
}

export const vfxBus = new VfxBus();
