export type AsteroidType = 'standard' | 'crystal' | 'plasma' | 'metallic';
export type AsteroidTier = 3 | 2 | 1; // 3 = Large, 2 = Medium, 1 = Small

export interface AsteroidCrater {
  xRatio: number;
  yRatio: number;
  radiusRatio: number;
  depth: number;
}

export interface AsteroidVein {
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
}

export interface AsteroidVertex {
  angle: number;
  radius: number;
}

export interface Asteroid {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  rotSpeed: number;
  radius: number;
  tier: AsteroidTier;
  vertices: AsteroidVertex[];
  type: AsteroidType;
  points: number;
  color: string;
  secondaryColor: string;
  fillBaseColor: string;
  craters: AsteroidCrater[];
  veins: AsteroidVein[];
  roughness: number;
}

export interface Bullet {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lifespan: number;
  maxLife: number;
  isAlien: boolean;
  color: string;
  radius: number;
}

export interface Ship {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number; // in radians, 0 pointing straight up (-PI/2)
  rotSpeed: number;
  radius: number;
  isThrusting: boolean;
  isBraking: boolean;
  isRotatingLeft: boolean;
  isRotatingRight: boolean;
  invulnerableTimer: number;
  hyperspaceCooldown: number;
  shieldTimer: number;
  weaponType: 'single' | 'triple' | 'rapid';
  weaponTimer: number;
  fireCooldown: number;
}

export interface UFO {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isSmall: boolean;
  shootCooldown: number;
  directionChangeTimer: number;
  points: number;
}

export type PowerUpType = 'shield' | 'triple' | 'rapid' | 'nuke' | 'life';

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: PowerUpType;
  lifespan: number;
  radius: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  shape: 'dot' | 'spark' | 'ring';
  maxSize?: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
  scale: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  baseBrightness: number;
  twinkleSpeed: number;
  layer: number; // 0: distant, 1: mid, 2: close
}

export interface HighScoreEntry {
  id: string;
  name: string;
  score: number;
  wave: number;
  date: string;
  accuracy: number;
}

export interface GameStats {
  shotsFired: number;
  shotsHit: number;
  asteroidsDestroyed: number;
  ufosDestroyed: number;
  timeSurvived: number;
}

export interface KeyState {
  rotateLeft: boolean;
  rotateRight: boolean;
  thrust: boolean;
  reverse: boolean;
  fire: boolean;
  hyperspace: boolean;
}
