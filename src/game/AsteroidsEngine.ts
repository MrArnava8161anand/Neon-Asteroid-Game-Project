import { soundEngine } from './audio';
import {
  Asteroid,
  AsteroidCrater,
  AsteroidTier,
  AsteroidType,
  AsteroidVein,
  Bullet,
  FloatingText,
  GameStats,
  KeyState,
  Particle,
  PowerUp,
  PowerUpType,
  Ship,
  Star,
  UFO,
} from './types';

export interface EngineCallbacks {
  onScoreChange: (score: number, multiplier: number) => void;
  onLivesChange: (lives: number) => void;
  onWaveChange: (wave: number) => void;
  onGameOver: (stats: GameStats, finalScore: number, finalWave: number) => void;
  onHyperdriveReady: (ready: boolean) => void;
}

export class AsteroidsEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private width: number = 800;
  private height: number = 600;
  private dpr: number = 1;

  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private isRunning: boolean = false;
  private isPaused: boolean = false;

  // Game State
  public score: number = 0;
  public lives: number = 3;
  public wave: number = 1;
  public multiplier: number = 1;
  public multiplierTimer: number = 0;
  private nextExtraLifeScore: number = 10000;

  // Screen shake & FX timers
  private screenShake: number = 0;
  private muzzleFlashTimer: number = 0;
  private isAttractMode: boolean = true;
  private showRadar: boolean = true;
  private killStreak: number = 0;
  private killStreakTimer: number = 0;

  // Entities
  private ship!: Ship;
  private asteroids: Asteroid[] = [];
  private bullets: Bullet[] = [];
  private ufos: UFO[] = [];
  private powerUps: PowerUp[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private stars: Star[] = [];

  // UFO spawning
  private ufoTimer: number = 18;

  // Wave transition
  private waveTransitionTimer: number = 0;
  private waveAnnounceText: string = '';

  // Input states
  private keys: KeyState = {
    rotateLeft: false,
    rotateRight: false,
    thrust: false,
    reverse: false,
    fire: false,
    hyperspace: false,
  };

  // Stats
  public stats: GameStats = {
    shotsFired: 0,
    shotsHit: 0,
    asteroidsDestroyed: 0,
    ufosDestroyed: 0,
    timeSurvived: 0,
  };

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
    this.callbacks = callbacks;

    this.initStars();
    this.resetShip();
    this.setupEventListeners();
    this.startAttractMode();
  }

  public setShowRadar(show: boolean) {
    this.showRadar = show;
  }

  public startAttractMode() {
    this.isAttractMode = true;
    this.isRunning = false;
    this.isPaused = false;
    this.asteroids = [];
    for (let i = 0; i < 8; i++) {
      const x = Math.random() * this.width;
      const y = Math.random() * this.height;
      const tier: AsteroidTier = i % 3 === 0 ? 3 : i % 3 === 1 ? 2 : 1;
      const types: AsteroidType[] = ['standard', 'metallic', 'crystal', 'plasma'];
      this.asteroids.push(this.createAsteroid(x, y, tier, types[i % types.length]));
    }
    this.lastTime = performance.now();
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  public resize(w: number, h: number) {
    this.width = Math.max(320, w);
    this.height = Math.max(320, h);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.resetTransform?.();
    this.ctx.scale(this.dpr, this.dpr);
    this.initStars();
  }

  private initStars() {
    this.stars = [];
    const count = Math.floor((this.width * this.height) / 4500);
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() < 0.7 ? 1 : Math.random() < 0.9 ? 1.8 : 2.5,
        brightness: 0.3 + Math.random() * 0.7,
        baseBrightness: 0.3 + Math.random() * 0.7,
        twinkleSpeed: 0.8 + Math.random() * 2.5,
        layer: Math.floor(Math.random() * 3),
      });
    }
  }

  public start() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.isAttractMode = false;
    this.score = 0;
    this.lives = 3;
    this.wave = 1;
    this.multiplier = 1;
    this.multiplierTimer = 0;
    this.nextExtraLifeScore = 10000;
    this.screenShake = 0;
    this.muzzleFlashTimer = 0;
    this.killStreak = 0;
    this.killStreakTimer = 0;
    this.waveTransitionTimer = 0;

    this.keys = {
      rotateLeft: false,
      rotateRight: false,
      thrust: false,
      reverse: false,
      fire: false,
      hyperspace: false,
    };

    this.stats = {
      shotsFired: 0,
      shotsHit: 0,
      asteroidsDestroyed: 0,
      ufosDestroyed: 0,
      timeSurvived: 0,
    };

    this.asteroids = [];
    this.bullets = [];
    this.ufos = [];
    this.powerUps = [];
    this.particles = [];
    this.floatingTexts = [];
    this.ufoTimer = 22;

    this.callbacks.onScoreChange(this.score, this.multiplier);
    this.callbacks.onLivesChange(this.lives);
    this.callbacks.onWaveChange(this.wave);
    this.callbacks.onHyperdriveReady(true);

    this.resetShip(true);
    this.spawnWave(this.wave);

    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();
    soundEngine.resume();
    soundEngine.setThreatLevel(1.0);

    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
    if (paused) {
      soundEngine.setThrust(false);
      soundEngine.setUFOSound(false);
    }
  }

  public isGamePaused(): boolean {
    return this.isPaused;
  }

  public stop() {
    this.isRunning = false;
    this.isAttractMode = false;
    soundEngine.setThrust(false);
    soundEngine.setUFOSound(false);
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private resetShip(initial: boolean = false) {
    this.ship = {
      x: this.width / 2,
      y: this.height / 2,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2, // Facing straight UP
      rotSpeed: 0,
      radius: 14,
      isThrusting: false,
      isBraking: false,
      isRotatingLeft: false,
      isRotatingRight: false,
      invulnerableTimer: initial ? 3.0 : 2.5,
      hyperspaceCooldown: 0,
      shieldTimer: 0,
      weaponType: 'single',
      weaponTimer: 0,
      fireCooldown: 0,
    };
  }

  private spawnWave(waveNum: number) {
    this.waveAnnounceText = `SECTOR ${waveNum}`;
    this.waveTransitionTimer = 2.4;

    // Progressive difficulty: more asteroids & higher speeds
    const baseCount = 3 + waveNum;
    const asteroidCount = Math.min(baseCount, 12);
    this.asteroids = [];

    for (let i = 0; i < asteroidCount; i++) {
      let x = Math.random() * this.width;
      let y = Math.random() * this.height;

      // Ensure asteroids don't spawn right on top of the ship
      const distToShip = Math.hypot(x - this.width / 2, y - this.height / 2);
      if (distToShip < 180) {
        if (Math.random() < 0.5) {
          x = (x + 300) % this.width;
        } else {
          y = (y + 300) % this.height;
        }
      }

      // Random realistic asteroid composition
      const typeRoll = Math.random();
      let type: AsteroidType = 'standard';
      if (waveNum >= 2 && typeRoll > 0.84) {
        type = 'crystal'; // Aether gold geode
      } else if (waveNum >= 3 && typeRoll > 0.68) {
        type = 'plasma'; // Volcanic magma core
      } else if (typeRoll > 0.44) {
        type = 'metallic'; // Titanium-nickel asteroid
      }

      this.asteroids.push(this.createAsteroid(x, y, 3, type));
    }

    this.callbacks.onWaveChange(waveNum);
    soundEngine.setThreatLevel(1.0);
  }

  private createAsteroid(
    x: number,
    y: number,
    tier: AsteroidTier,
    type: AsteroidType = 'standard'
  ): Asteroid {
    const baseRadius = tier === 3 ? 48 : tier === 2 ? 27 : 15;
    const radius = baseRadius + (Math.random() * 7 - 3.5);

    // Speed scales with tier and wave
    const speedMult = 1 + (this.wave - 1) * 0.08 + (type === 'plasma' ? 0.32 : 0);
    const speed = (tier === 3 ? 0.95 : tier === 2 ? 1.65 : 2.45) * (0.8 + Math.random() * 0.5) * speedMult;
    const moveAngle = Math.random() * Math.PI * 2;

    const rotSpeed = (Math.random() * 0.036 - 0.018) * (tier === 1 ? 1.9 : 1);

    // Create natural, unique craggy rock silhouette with multi-octave variation
    const vertexCount = tier === 3 ? 16 : tier === 2 ? 13 : 9;
    const vertices = [];
    const phase1 = Math.random() * Math.PI * 2;
    const phase2 = Math.random() * Math.PI * 2;
    const roughness = 0.2 + Math.random() * 0.16;

    for (let i = 0; i < vertexCount; i++) {
      const angle = (i / vertexCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const harmonic =
        Math.sin(angle * 2 + phase1) * 0.12 +
        Math.cos(angle * 3 + phase2) * 0.09 +
        (Math.random() - 0.5) * roughness;
      const rRatio = Math.max(0.66, Math.min(1.24, 0.94 + harmonic));
      vertices.push({
        angle,
        radius: radius * rRatio,
      });
    }

    // Procedural impact craters inside rock bounds
    const craters: AsteroidCrater[] = [];
    const craterCount = tier === 3 ? 4 + Math.floor(Math.random() * 3) : tier === 2 ? 2 + Math.floor(Math.random() * 2) : 1;
    for (let i = 0; i < craterCount; i++) {
      const cAngle = Math.random() * Math.PI * 2;
      const cDist = 0.15 + Math.random() * 0.42;
      craters.push({
        xRatio: Math.cos(cAngle) * cDist,
        yRatio: Math.sin(cAngle) * cDist,
        radiusRatio: 0.11 + Math.random() * 0.14,
        depth: 0.4 + Math.random() * 0.45,
      });
    }

    // Procedural mineral veins & geological fractures
    const veins: AsteroidVein[] = [];
    const veinCount = tier === 3 ? 3 + Math.floor(Math.random() * 2) : tier === 2 ? 2 : 1;
    for (let i = 0; i < veinCount; i++) {
      const a1 = Math.random() * Math.PI * 2;
      const a2 = a1 + (Math.random() * 1.6 + 0.8);
      const r1 = 0.2 + Math.random() * 0.48;
      const r2 = 0.25 + Math.random() * 0.48;
      veins.push({
        startX: Math.cos(a1) * r1,
        startY: Math.sin(a1) * r1,
        midX: (Math.random() - 0.5) * 0.35,
        midY: (Math.random() - 0.5) * 0.35,
        endX: Math.cos(a2) * r2,
        endY: Math.sin(a2) * r2,
      });
    }

    let color = '#38bdf8'; // Basalt rim glow
    let secondaryColor = '#64748b';
    let fillBaseColor = '#1e293b';
    let points = tier === 3 ? 25 : tier === 2 ? 60 : 110;

    if (type === 'metallic') {
      color = '#94a3b8';
      secondaryColor = '#38bdf8';
      fillBaseColor = '#334155';
      points = Math.round(points * 1.3);
    } else if (type === 'crystal') {
      color = '#fbbf24'; // Aether gold
      secondaryColor = '#fef08a';
      fillBaseColor = '#3b2606';
      points = Math.round(points * 2.5);
    } else if (type === 'plasma') {
      color = '#f43f5e'; // Volcanic plasma
      secondaryColor = '#ff007f';
      fillBaseColor = '#310b19';
      points = Math.round(points * 1.6);
    }

    return {
      id: Math.random().toString(36).substring(2, 9),
      x,
      y,
      vx: Math.cos(moveAngle) * speed,
      vy: Math.sin(moveAngle) * speed,
      angle: Math.random() * Math.PI * 2,
      rotSpeed,
      radius,
      tier,
      vertices,
      type,
      points,
      color,
      secondaryColor,
      fillBaseColor,
      craters,
      veins,
      roughness,
    };
  }

  // --- CONTROLS ---

  private setupEventListeners() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  public destroy() {
    this.stop();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    // Only capture keys if not typing in an input
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

    if (!this.isRunning || this.isPaused) return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.keys.rotateLeft = true;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.keys.rotateRight = true;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.keys.thrust = true;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.keys.reverse = true;
        break;
      case 'Space':
        this.keys.fire = true;
        this.fireBullet();
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
      case 'KeyH':
      case 'KeyE':
        this.triggerHyperspace();
        break;
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.keys.rotateLeft = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.keys.rotateRight = false;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.keys.thrust = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.keys.reverse = false;
        break;
      case 'Space':
        this.keys.fire = false;
        break;
    }
  };

  // Touch / Virtual Button Helpers
  public setVirtualKey(key: keyof KeyState, pressed: boolean) {
    this.keys[key] = pressed;
    if (pressed && key === 'fire') {
      this.fireBullet();
    }
    if (pressed && key === 'hyperspace') {
      this.triggerHyperspace();
    }
  }

  public triggerHyperspace() {
    if (!this.isRunning || this.isPaused || this.ship.hyperspaceCooldown > 0) return;

    // Create warp exit particles
    this.createExplosion(this.ship.x, this.ship.y, '#00f0ff', 24);
    soundEngine.playHyperspace();

    // Teleport to random coordinate away from current position
    let newX = Math.random() * (this.width - 100) + 50;
    let newY = Math.random() * (this.height - 100) + 50;

    this.ship.x = newX;
    this.ship.y = newY;
    this.ship.vx *= 0.2;
    this.ship.vy *= 0.2;
    this.ship.hyperspaceCooldown = 5.0; // 5s cooldown
    this.ship.invulnerableTimer = Math.max(this.ship.invulnerableTimer, 1.2);

    this.addFloatingText('HYPERDRIVE ENGAGED!', this.ship.x, this.ship.y - 25, '#00f0ff');
    this.createExplosion(this.ship.x, this.ship.y, '#00f0ff', 24);
    this.callbacks.onHyperdriveReady(false);
  }

  private fireBullet() {
    if (this.ship.fireCooldown > 0) return;

    const weapon = this.ship.weaponType;
    const cooldown = weapon === 'rapid' ? 0.11 : 0.18;
    this.ship.fireCooldown = cooldown;

    const noseX = this.ship.x + Math.cos(this.ship.angle) * (this.ship.radius + 6);
    const noseY = this.ship.y + Math.sin(this.ship.angle) * (this.ship.radius + 6);
    this.muzzleFlashTimer = 0.075;

    const speed = 11.0;

    if (weapon === 'triple') {
      // 3 Spread shots
      const angles = [-0.18, 0, 0.18];
      angles.forEach((offset) => {
        const fireAngle = this.ship.angle + offset;
        this.bullets.push({
          id: Math.random().toString(),
          x: noseX,
          y: noseY,
          vx: Math.cos(fireAngle) * speed + this.ship.vx * 0.3,
          vy: Math.sin(fireAngle) * speed + this.ship.vy * 0.3,
          lifespan: 1.15,
          maxLife: 1.15,
          isAlien: false,
          color: '#ff007f', // Pink plasma
          radius: 2.8,
        });
      });
      soundEngine.playLaser('spread');
      this.stats.shotsFired += 3;
    } else {
      // Single or Rapid shot
      this.bullets.push({
        id: Math.random().toString(),
        x: noseX,
        y: noseY,
        vx: Math.cos(this.ship.angle) * speed + this.ship.vx * 0.3,
        vy: Math.sin(this.ship.angle) * speed + this.ship.vy * 0.3,
        lifespan: 1.3,
        maxLife: 1.3,
        isAlien: false,
        color: weapon === 'rapid' ? '#ffd700' : '#00f0ff',
        radius: weapon === 'rapid' ? 2.6 : 2.3,
      });
      soundEngine.playLaser(weapon === 'rapid' ? 'rapid' : 'normal');
      this.stats.shotsFired += 1;
    }
  }

  // --- GAME LOOP ---

  private loop = (timestamp: number) => {
    if (!this.isRunning && !this.isAttractMode) {
      this.animationFrameId = null;
      return;
    }

    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    if (this.isAttractMode) {
      this.updateAsteroids(dt);
      this.renderAttract();
    } else {
      if (!this.isPaused) {
        this.update(dt);
      }
      this.render();
    }

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  // --- UPDATE ---

  private update(dt: number) {
    this.stats.timeSurvived += dt;

    // Multiplier countdown
    if (this.multiplierTimer > 0) {
      this.multiplierTimer -= dt;
      if (this.multiplierTimer <= 0) {
        this.multiplier = 1;
        this.callbacks.onScoreChange(this.score, this.multiplier);
      }
    }

    // Wave transition countdown
    if (this.waveTransitionTimer > 0) {
      this.waveTransitionTimer -= dt;
    }

    // Screen shake & FX decay
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 25);
    }
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
    }
    if (this.killStreakTimer > 0) {
      this.killStreakTimer -= dt;
      if (this.killStreakTimer <= 0) {
        this.killStreak = 0;
      }
    }

    // 1. Update Ship
    this.updateShip(dt);

    // 2. Update Asteroids
    this.updateAsteroids(dt);

    // 3. Update Bullets
    this.updateBullets(dt);

    // 4. Update UFOs
    this.updateUFOs(dt);

    // 5. Update Power-ups
    this.updatePowerUps(dt);

    // 6. Update Particles
    this.updateParticles(dt);

    // 7. Update Floating Texts
    this.updateFloatingTexts(dt);

    // 8. Check Collisions
    this.checkCollisions();

    // 9. Threat level dynamic audio tempo
    const totalAsteroids = this.asteroids.length;
    if (totalAsteroids > 0) {
      // More tension as asteroids diminish
      const ratio = 1 - Math.min(totalAsteroids / 8, 1);
      soundEngine.setThreatLevel(ratio);
    }

    // 10. Check Next Wave
    if (this.asteroids.length === 0 && this.ufos.length === 0 && this.waveTransitionTimer <= 0) {
      this.wave++;
      this.spawnWave(this.wave);
    }
  }

  private updateShip(dt: number) {
    const rotSpeed = 4.6; // radians/sec
    if (this.keys.rotateLeft) {
      this.ship.angle -= rotSpeed * dt;
    }
    if (this.keys.rotateRight) {
      this.ship.angle += rotSpeed * dt;
    }

    // Thrust acceleration
    const thrustPower = 7.8;
    this.ship.isThrusting = this.keys.thrust;
    this.ship.isBraking = this.keys.reverse;

    if (this.keys.thrust) {
      this.ship.vx += Math.cos(this.ship.angle) * thrustPower * dt;
      this.ship.vy += Math.sin(this.ship.angle) * thrustPower * dt;

      // Exhaust particles
      this.emitThrustParticles();
      soundEngine.setThrust(true);
    } else {
      soundEngine.setThrust(false);
    }

    // Reverse thrusters / braking
    if (this.keys.reverse) {
      this.ship.vx *= Math.pow(0.1, dt);
      this.ship.vy *= Math.pow(0.1, dt);
    }

    // Cosmic drag (space friction)
    const friction = 0.988;
    this.ship.vx *= Math.pow(friction, dt * 60);
    this.ship.vy *= Math.pow(friction, dt * 60);

    // Max speed cap
    const speed = Math.hypot(this.ship.vx, this.ship.vy);
    const maxSpeed = 10;
    if (speed > maxSpeed) {
      this.ship.vx = (this.ship.vx / speed) * maxSpeed;
      this.ship.vy = (this.ship.vy / speed) * maxSpeed;
    }

    // Position integration
    this.ship.x += this.ship.vx * 60 * dt;
    this.ship.y += this.ship.vy * 60 * dt;

    // Continuous Screen Wrap
    this.wrapCoordinates(this.ship);

    // Timers
    if (this.ship.invulnerableTimer > 0) {
      this.ship.invulnerableTimer -= dt;
    }
    if (this.ship.shieldTimer > 0) {
      this.ship.shieldTimer -= dt;
    }
    if (this.ship.fireCooldown > 0) {
      this.ship.fireCooldown -= dt;
    }
    if (this.ship.hyperspaceCooldown > 0) {
      this.ship.hyperspaceCooldown -= dt;
      if (this.ship.hyperspaceCooldown <= 0) {
        this.callbacks.onHyperdriveReady(true);
      }
    }
    if (this.ship.weaponTimer > 0) {
      this.ship.weaponTimer -= dt;
      if (this.ship.weaponTimer <= 0) {
        this.ship.weaponType = 'single';
      }
    }
  }

  private emitThrustParticles() {
    // 2-3 neon flame sparks from the ship's tail
    const tailX = this.ship.x - Math.cos(this.ship.angle) * (this.ship.radius + 2);
    const tailY = this.ship.y - Math.sin(this.ship.angle) * (this.ship.radius + 2);

    for (let i = 0; i < 2; i++) {
      const spread = (Math.random() - 0.5) * 0.6;
      const pAngle = this.ship.angle + Math.PI + spread;
      const speed = 2.5 + Math.random() * 3.5;
      const colors = ['#00f0ff', '#39ff14', '#ffffff'];

      this.particles.push({
        x: tailX,
        y: tailY,
        vx: Math.cos(pAngle) * speed + this.ship.vx * 0.4,
        vy: Math.sin(pAngle) * speed + this.ship.vy * 0.4,
        alpha: 0.9,
        decay: 3.5 + Math.random() * 2.0,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2.2 + Math.random() * 1.5,
        shape: 'spark',
      });
    }
  }

  private updateAsteroids(dt: number) {
    for (const ast of this.asteroids) {
      ast.x += ast.vx * 60 * dt;
      ast.y += ast.vy * 60 * dt;
      ast.angle += ast.rotSpeed * 60 * dt;
      this.wrapCoordinates(ast);
    }
  }

  private updateBullets(dt: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * 60 * dt;
      b.y += b.vy * 60 * dt;
      b.lifespan -= dt;

      // Bullets wrap around screen continuously!
      this.wrapCoordinates(b);

      if (b.lifespan <= 0) {
        this.bullets.splice(i, 1);
      }
    }
  }

  private updateUFOs(dt: number) {
    // Spawn timer
    if (this.wave >= 2 && this.ufos.length === 0) {
      this.ufoTimer -= dt;
      if (this.ufoTimer <= 0) {
        this.spawnUFO();
        this.ufoTimer = 25 + Math.random() * 20;
      }
    }

    if (this.ufos.length > 0) {
      soundEngine.setUFOSound(true, this.ufos[0].isSmall);
    } else {
      soundEngine.setUFOSound(false);
    }

    for (let i = this.ufos.length - 1; i >= 0; i--) {
      const ufo = this.ufos[i];
      ufo.x += ufo.vx * 60 * dt;
      ufo.y += ufo.vy * 60 * dt;

      // Vertical sinusoidal bobbing
      ufo.directionChangeTimer -= dt;
      if (ufo.directionChangeTimer <= 0) {
        ufo.directionChangeTimer = 1.2 + Math.random() * 1.5;
        ufo.vy = (Math.random() - 0.5) * 2.2;
      }

      // UFO shooting
      ufo.shootCooldown -= dt;
      if (ufo.shootCooldown <= 0) {
        ufo.shootCooldown = ufo.isSmall ? 1.6 : 2.4;
        this.ufoFire(ufo);
      }

      // Check if exited boundary entirely
      if (ufo.x < -60 || ufo.x > this.width + 60) {
        this.ufos.splice(i, 1);
      } else {
        // Vertical wrap
        if (ufo.y < -30) ufo.y = this.height + 20;
        if (ufo.y > this.height + 30) ufo.y = -20;
      }
    }
  }

  private spawnUFO() {
    const isSmall = this.wave >= 3 && Math.random() < 0.5;
    const startFromLeft = Math.random() < 0.5;
    const x = startFromLeft ? -30 : this.width + 30;
    const y = 80 + Math.random() * (this.height - 160);
    const speed = isSmall ? 2.5 : 1.6;

    this.ufos.push({
      id: Math.random().toString(),
      x,
      y,
      vx: startFromLeft ? speed : -speed,
      vy: 0,
      radius: isSmall ? 12 : 20,
      isSmall,
      shootCooldown: 1.2,
      directionChangeTimer: 1.0,
      points: isSmall ? 1000 : 200,
    });

    this.addFloatingText(isSmall ? 'HOSTILE INTERCEPTOR DETECTED!' : 'ALIEN SAUCER INCOMING!', this.width / 2, 70, '#ff007f');
  }

  private ufoFire(ufo: UFO) {
    let fireAngle = Math.random() * Math.PI * 2;

    if (ufo.isSmall) {
      // Small UFO snipes towards player with slight inaccuracy
      const dx = this.ship.x - ufo.x;
      const dy = this.ship.y - ufo.y;
      fireAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.35;
    }

    const speed = 4.8;
    this.bullets.push({
      id: Math.random().toString(),
      x: ufo.x,
      y: ufo.y,
      vx: Math.cos(fireAngle) * speed,
      vy: Math.sin(fireAngle) * speed,
      lifespan: 2.2,
      maxLife: 2.2,
      isAlien: true,
      color: '#ff3366',
      radius: 3.0,
    });

    soundEngine.playUFOShoot();
  }

  private updatePowerUps(dt: number) {
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const p = this.powerUps[i];
      p.x += p.vx * 60 * dt;
      p.y += p.vy * 60 * dt;
      p.lifespan -= dt;

      this.wrapCoordinates(p);

      if (p.lifespan <= 0) {
        this.powerUps.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * 60 * dt;
      p.y += p.vy * 60 * dt;
      p.alpha -= p.decay * dt;

      if (p.shape === 'ring') {
        p.size += 45 * dt;
      }

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private updateFloatingTexts(dt: number) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy * 60 * dt;
      t.alpha -= 0.8 * dt;

      if (t.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  // --- CONTINUOUS SCREEN WRAP BOUNDARIES ---

  private wrapCoordinates(entity: { x: number; y: number; radius?: number }) {
    const r = entity.radius || 4;
    if (entity.x < -r) {
      entity.x = this.width + r;
    } else if (entity.x > this.width + r) {
      entity.x = -r;
    }

    if (entity.y < -r) {
      entity.y = this.height + r;
    } else if (entity.y > this.height + r) {
      entity.y = -r;
    }
  }

  // --- COLLISION DETECTION & RESOLUTION ---

  private checkCollisions() {
    // 1. Bullets vs Asteroids
    for (let bIdx = this.bullets.length - 1; bIdx >= 0; bIdx--) {
      const b = this.bullets[bIdx];
      if (b.isAlien) continue; // Alien bullets don't damage asteroids in classic mode

      for (let aIdx = this.asteroids.length - 1; aIdx >= 0; aIdx--) {
        const ast = this.asteroids[aIdx];
        const dist = Math.hypot(b.x - ast.x, b.y - ast.y);

        if (dist < ast.radius + b.radius) {
          // HIT!
          this.stats.shotsHit++;
          this.destroyAsteroid(aIdx, b.vx, b.vy);
          this.bullets.splice(bIdx, 1);
          break;
        }
      }
    }

    // 2. Bullets vs UFOs
    for (let bIdx = this.bullets.length - 1; bIdx >= 0; bIdx--) {
      const b = this.bullets[bIdx];
      if (b.isAlien) continue;

      for (let uIdx = this.ufos.length - 1; uIdx >= 0; uIdx--) {
        const ufo = this.ufos[uIdx];
        const dist = Math.hypot(b.x - ufo.x, b.y - ufo.y);

        if (dist < ufo.radius + b.radius) {
          this.stats.shotsHit++;
          this.stats.ufosDestroyed++;
          this.addScore(ufo.points, ufo.x, ufo.y);
          this.createExplosion(ufo.x, ufo.y, '#ff007f', 36);
          soundEngine.playExplosion('large');
          this.screenShake = 12;

          this.ufos.splice(uIdx, 1);
          this.bullets.splice(bIdx, 1);
          break;
        }
      }
    }

    // 3. Bullets vs Ship
    for (let bIdx = this.bullets.length - 1; bIdx >= 0; bIdx--) {
      const b = this.bullets[bIdx];
      if (!b.isAlien) continue;

      const dist = Math.hypot(b.x - this.ship.x, b.y - this.ship.y);
      if (dist < this.ship.radius + b.radius) {
        this.bullets.splice(bIdx, 1);
        this.handleShipHit();
        break;
      }
    }

    // 4. Ship vs Asteroids
    for (const ast of this.asteroids) {
      const dist = Math.hypot(this.ship.x - ast.x, this.ship.y - ast.y);
      if (dist < this.ship.radius + ast.radius * 0.82) {
        this.handleShipHit();
        break;
      }
    }

    // 5. Ship vs UFO
    for (const ufo of this.ufos) {
      const dist = Math.hypot(this.ship.x - ufo.x, this.ship.y - ufo.y);
      if (dist < this.ship.radius + ufo.radius) {
        this.handleShipHit();
        break;
      }
    }

    // 6. Ship vs PowerUps
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const p = this.powerUps[i];
      const dist = Math.hypot(this.ship.x - p.x, this.ship.y - p.y);
      if (dist < this.ship.radius + p.radius) {
        this.collectPowerUp(p);
        this.powerUps.splice(i, 1);
      }
    }
  }

  private destroyAsteroid(index: number, hitVx: number, hitVy: number) {
    const ast = this.asteroids[index];
    this.asteroids.splice(index, 1);
    this.stats.asteroidsDestroyed++;

    // Increment combo multiplier & killstreak
    this.multiplier = Math.min(4, this.multiplier + 1);
    this.multiplierTimer = 3.5;
    this.killStreak++;
    this.killStreakTimer = 2.6;

    // Score
    const pts = ast.points;
    this.addScore(pts, ast.x, ast.y);
    if (this.killStreak === 5) {
      this.addFloatingText('APEX STREAK +250', ast.x, ast.y - 26, '#fbbf24');
      this.score += 250;
      this.callbacks.onScoreChange(this.score, this.multiplier);
    } else if (this.killStreak === 10) {
      this.addFloatingText('EAGLE OVERDRIVE +750', ast.x, ast.y - 26, '#00f0ff');
      this.score += 750;
      this.callbacks.onScoreChange(this.score, this.multiplier);
    }

    // Audio & Screen shake
    const sizeStr = ast.tier === 3 ? 'large' : ast.tier === 2 ? 'medium' : 'small';
    soundEngine.playExplosion(sizeStr);
    this.screenShake = ast.tier === 3 ? 9 : ast.tier === 2 ? 6 : 3;

    // Explosion particles
    this.createExplosion(ast.x, ast.y, ast.color, ast.tier === 3 ? 32 : ast.tier === 2 ? 20 : 12);

    // Chance to drop power-up (10% from Tier 2, 18% from Tier 1)
    const dropRoll = Math.random();
    const dropChance = ast.tier === 1 ? 0.16 : ast.tier === 2 ? 0.10 : 0.04;
    if (dropRoll < dropChance) {
      this.spawnPowerUp(ast.x, ast.y);
    }

    // Split into smaller asteroids
    if (ast.tier === 3) {
      // Large -> 2 Medium
      const splitAngle = Math.atan2(hitVy, hitVx) || Math.random() * Math.PI * 2;
      this.asteroids.push(
        this.createSplitAsteroid(ast.x, ast.y, 2, ast.type, splitAngle + Math.PI / 3),
        this.createSplitAsteroid(ast.x, ast.y, 2, ast.type, splitAngle - Math.PI / 3)
      );
    } else if (ast.tier === 2) {
      // Medium -> 2 or 3 Small
      const count = ast.type === 'plasma' ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const offsetAngle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        this.asteroids.push(this.createSplitAsteroid(ast.x, ast.y, 1, ast.type, offsetAngle));
      }
    }
  }

  private createSplitAsteroid(
    x: number,
    y: number,
    tier: AsteroidTier,
    type: AsteroidType,
    angle: number
  ): Asteroid {
    const ast = this.createAsteroid(x, y, tier, type);
    const speed = (tier === 2 ? 2.0 : 3.0) * (0.8 + Math.random() * 0.4);
    ast.vx = Math.cos(angle) * speed;
    ast.vy = Math.sin(angle) * speed;
    return ast;
  }

  private spawnPowerUp(x: number, y: number) {
    const types: PowerUpType[] = ['shield', 'triple', 'rapid', 'nuke'];
    if (this.lives < 5 && Math.random() < 0.2) {
      types.push('life');
    }
    const selected = types[Math.floor(Math.random() * types.length)];

    this.powerUps.push({
      id: Math.random().toString(),
      x,
      y,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      type: selected,
      lifespan: 12.0, // 12 seconds
      radius: 12,
    });
  }

  private collectPowerUp(p: PowerUp) {
    soundEngine.playPowerUp();
    this.createExplosion(p.x, p.y, '#39ff14', 18);

    switch (p.type) {
      case 'shield':
        this.ship.shieldTimer = 12.0;
        this.addFloatingText('SHIELD OVERLOAD ACTIVE!', p.x, p.y - 15, '#00f0ff');
        break;
      case 'triple':
        this.ship.weaponType = 'triple';
        this.ship.weaponTimer = 14.0;
        this.addFloatingText('TRIPLE SPREAD CANNON!', p.x, p.y - 15, '#ff007f');
        break;
      case 'rapid':
        this.ship.weaponType = 'rapid';
        this.ship.weaponTimer = 14.0;
        this.addFloatingText('RAPID LASER BURST!', p.x, p.y - 15, '#ffd700');
        break;
      case 'nuke':
        this.triggerNuke();
        this.addFloatingText('EMP DETONATION!', p.x, p.y - 15, '#ffffff');
        break;
      case 'life':
        this.lives++;
        this.callbacks.onLivesChange(this.lives);
        soundEngine.playExtraLife();
        this.addFloatingText('+1 SHIP RESERVE!', p.x, p.y - 15, '#39ff14');
        break;
    }
  }

  private triggerNuke() {
    this.screenShake = 22;
    soundEngine.playExplosion('large');

    // Expanding shockwave particle
    this.particles.push({
      x: this.width / 2,
      y: this.height / 2,
      vx: 0,
      vy: 0,
      alpha: 1,
      decay: 0.9,
      color: '#ffffff',
      size: 10,
      shape: 'ring',
    });

    // Destroy all small asteroids, damage/split larger ones
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      this.destroyAsteroid(i, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
    }

    // Destroy UFOs
    for (let i = this.ufos.length - 1; i >= 0; i--) {
      const u = this.ufos[i];
      this.createExplosion(u.x, u.y, '#ff007f', 30);
      this.ufos.splice(i, 1);
    }
  }

  private handleShipHit() {
    if (this.ship.invulnerableTimer > 0) return;

    if (this.ship.shieldTimer > 0) {
      // Shield absorbs hit
      this.ship.shieldTimer = 0;
      this.ship.invulnerableTimer = 1.0;
      soundEngine.playShieldHit();
      this.screenShake = 8;
      this.createExplosion(this.ship.x, this.ship.y, '#00f0ff', 24);
      this.addFloatingText('SHIELD DEPLETED!', this.ship.x, this.ship.y - 20, '#00f0ff');
      return;
    }

    // Ship destroyed
    this.lives--;
    this.multiplier = 1;
    this.screenShake = 20;
    soundEngine.playExplosion('large');
    this.createExplosion(this.ship.x, this.ship.y, '#ff007f', 40);

    this.callbacks.onLivesChange(this.lives);
    this.callbacks.onScoreChange(this.score, this.multiplier);

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      // Respawn in center with invulnerability
      this.resetShip(false);
    }
  }

  private triggerGameOver() {
    this.isRunning = false;
    this.keys = {
      rotateLeft: false,
      rotateRight: false,
      thrust: false,
      reverse: false,
      fire: false,
      hyperspace: false,
    };
    soundEngine.setThrust(false);
    soundEngine.setUFOSound(false);
    this.callbacks.onGameOver(this.stats, this.score, this.wave);
  }

  private addScore(points: number, x: number, y: number) {
    const finalPoints = points * this.multiplier;
    this.score += finalPoints;

    // Check Extra life threshold
    if (this.score >= this.nextExtraLifeScore) {
      this.lives++;
      this.nextExtraLifeScore += 10000;
      soundEngine.playExtraLife();
      this.callbacks.onLivesChange(this.lives);
      this.addFloatingText('BONUS LIFE AWARDED!', this.width / 2, this.height / 3, '#39ff14');
    }

    this.callbacks.onScoreChange(this.score, this.multiplier);

    const txt = this.multiplier > 1 ? `+${finalPoints} (x${this.multiplier})` : `+${finalPoints}`;
    const color = this.multiplier >= 3 ? '#ff007f' : this.multiplier >= 2 ? '#ffd700' : '#00f0ff';
    this.addFloatingText(txt, x, y, color);
  }

  private addFloatingText(text: string, x: number, y: number, color: string) {
    this.floatingTexts.push({
      id: Math.random().toString(),
      x,
      y,
      text,
      color,
      alpha: 1.0,
      vy: -0.9,
      scale: 1.0,
    });
  }

  private createExplosion(x: number, y: number, color: string, count: number) {
    // Sparks
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.0 + Math.random() * 5.5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1.0,
        decay: 1.2 + Math.random() * 1.8,
        color,
        size: 1.5 + Math.random() * 2.2,
        shape: Math.random() < 0.6 ? 'spark' : 'dot',
      });
    }

    // Shockwave ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      alpha: 0.8,
      decay: 2.2,
      color,
      size: 4,
      shape: 'ring',
    });
  }

  // --- RENDERING ---

  private renderAttract() {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = '#03040b';
    ctx.fillRect(0, 0, this.width, this.height);
    this.renderNebula(ctx);
    this.renderStarfield(ctx);
    this.renderAsteroids(ctx);
    ctx.restore();
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();

    // Screen shake offset
    if (this.screenShake > 0) {
      const shakeX = (Math.random() - 0.5) * this.screenShake;
      const shakeY = (Math.random() - 0.5) * this.screenShake;
      ctx.translate(shakeX, shakeY);
    }

    // Deep luxury space background
    ctx.fillStyle = '#03040b';
    ctx.fillRect(0, 0, this.width, this.height);

    // 0. Deep Space Nebula Atmosphere
    this.renderNebula(ctx);

    // 1. Starfield with speed-streak warp effect
    this.renderStarfield(ctx);

    // 2. PowerUps
    this.renderPowerUps(ctx);

    // 3. Real Procedural Asteroids
    this.renderAsteroids(ctx);

    // 4. UFOs
    this.renderUFOs(ctx);

    // 5. Bullets
    this.renderBullets(ctx);

    // 6. Particles
    this.renderParticles(ctx);

    // 7. EAGLE Player Ship
    if (this.lives > 0) {
      this.renderShip(ctx);
    }

    // 8. Floating Texts
    this.renderFloatingTexts(ctx);

    // 9. Tactical Radar Minimap
    if (this.showRadar) {
      this.renderRadar(ctx);
    }

    // 10. Wave announcement banner
    if (this.waveTransitionTimer > 0) {
      this.renderWaveBanner(ctx);
    }

    ctx.restore();
  }

  private renderNebula(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const g1 = ctx.createRadialGradient(
      this.width * 0.22,
      this.height * 0.28,
      20,
      this.width * 0.22,
      this.height * 0.28,
      Math.max(this.width, this.height) * 0.48
    );
    g1.addColorStop(0, 'rgba(0, 140, 220, 0.08)');
    g1.addColorStop(0.5, 'rgba(15, 23, 62, 0.04)');
    g1.addColorStop(1, 'rgba(3, 4, 11, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, this.width, this.height);

    const g2 = ctx.createRadialGradient(
      this.width * 0.78,
      this.height * 0.72,
      20,
      this.width * 0.78,
      this.height * 0.72,
      Math.max(this.width, this.height) * 0.45
    );
    g2.addColorStop(0, 'rgba(180, 20, 110, 0.065)');
    g2.addColorStop(0.5, 'rgba(40, 10, 60, 0.03)');
    g2.addColorStop(1, 'rgba(3, 4, 11, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  private renderStarfield(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const now = performance.now();
    const speed = this.ship ? Math.hypot(this.ship.vx, this.ship.vy) : 0;
    const showStreaks = !this.isAttractMode && this.ship?.isThrusting && speed > 4.5;

    for (const s of this.stars) {
      const alpha = s.baseBrightness * (0.6 + 0.4 * Math.sin(now * 0.003 * s.twinkleSpeed));
      ctx.fillStyle = s.layer === 2 ? `rgba(220, 245, 255, ${alpha})` : `rgba(130, 160, 210, ${alpha * 0.7})`;

      if (showStreaks && s.layer === 2) {
        ctx.strokeStyle = `rgba(180, 235, 255, ${alpha * 0.65})`;
        ctx.lineWidth = s.size * 0.7;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - this.ship.vx * 1.4, s.y - this.ship.vy * 1.4);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private renderShip(ctx: CanvasRenderingContext2D) {
    // Invulnerability blinking
    if (this.ship.invulnerableTimer > 0) {
      if (Math.floor(performance.now() / 90) % 2 === 0) {
        return;
      }
    }

    const { x, y, angle, radius } = this.ship;
    const r = radius * 1.25; // Visual scale for Eagle silhouette

    this.renderWithWraps(x, y, r * 2.4, (drawX, drawY) => {
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(angle);

      // Thruster plumes (Twin wing-root + Main afterburner)
      if (this.ship.isThrusting) {
        const flicker = 0.85 + Math.random() * 0.5;
        const mainLen = r * (1.25 * flicker);
        const sideLen = r * (0.75 * flicker);

        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00f0ff';

        // Main central plasma plume
        const plumeGrad = ctx.createLinearGradient(-r * 0.7, 0, -r * 0.7 - mainLen, 0);
        plumeGrad.addColorStop(0, '#ffffff');
        plumeGrad.addColorStop(0.35, '#00f0ff');
        plumeGrad.addColorStop(0.75, '#f59e0b');
        plumeGrad.addColorStop(1, 'rgba(255, 0, 127, 0)');
        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.moveTo(-r * 0.65, -r * 0.2);
        ctx.lineTo(-r * 0.65 - mainLen, 0);
        ctx.lineTo(-r * 0.65, r * 0.2);
        ctx.closePath();
        ctx.fill();

        // Twin wing-root auxiliary thrusters
        ctx.fillStyle = 'rgba(0, 240, 255, 0.85)';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.62, side * r * 0.34);
          ctx.lineTo(-r * 0.62 - sideLen, side * r * 0.41);
          ctx.lineTo(-r * 0.62, side * r * 0.48);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Metallic Eagle hull gradient
      const hullGrad = ctx.createLinearGradient(r * 1.2, 0, -r, 0);
      hullGrad.addColorStop(0, '#164e63');
      hullGrad.addColorStop(0.45, '#0c2340');
      hullGrad.addColorStop(1, '#050b18');

      ctx.shadowBlur = 14;
      ctx.shadowColor = '#00f0ff';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.9;
      ctx.fillStyle = hullGrad;

      // EAGLE-CLASS INTERCEPTOR SILHOUETTE
      // Sharp predatory beak prow, swept-forward intake strakes, and notched swept-back eagle wings
      ctx.beginPath();
      ctx.moveTo(r * 1.32, 0); // Sharp Eagle beak nose
      ctx.lineTo(r * 0.55, r * 0.19); // Upper beak cheek
      ctx.lineTo(r * 0.25, r * 0.26); // Forward intake collar
      ctx.lineTo(r * 0.45, r * 0.58); // Forward-swept inner wing strake
      ctx.lineTo(-r * 0.28, r * 1.18); // Outer primary Eagle wingtip
      ctx.lineTo(-r * 0.62, r * 1.02); // Wingtip feather notch
      ctx.lineTo(-r * 0.42, r * 0.68); // Inner feather step
      ctx.lineTo(-r * 0.82, r * 0.52); // Outer stabilizer fin
      ctx.lineTo(-r * 0.65, r * 0.22); // Rear thruster housing
      ctx.lineTo(-r * 0.86, 0); // Tail spine center
      ctx.lineTo(-r * 0.65, -r * 0.22);
      ctx.lineTo(-r * 0.82, -r * 0.52);
      ctx.lineTo(-r * 0.42, -r * 0.68);
      ctx.lineTo(-r * 0.62, -r * 1.02);
      ctx.lineTo(-r * 0.28, -r * 1.18);
      ctx.lineTo(r * 0.45, -r * 0.58);
      ctx.lineTo(r * 0.25, -r * 0.26);
      ctx.lineTo(r * 0.55, -r * 0.19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold/Amber Royal Eagle Wing Crests
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#fbbf24';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(r * 0.22, side * r * 0.38);
        ctx.lineTo(-r * 0.25, side * r * 0.92);
        ctx.lineTo(-r * 0.44, side * r * 0.78);
        ctx.stroke();
      }

      // Twin Wing Laser Cannon Pods
      ctx.strokeStyle = this.ship.weaponType === 'triple' ? '#ff007f' : this.ship.weaponType === 'rapid' ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = 2.0;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(r * 0.35, side * r * 0.56);
        ctx.lineTo(r * 0.72, side * r * 0.56);
        ctx.stroke();
      }

      // Illuminated Glass Cockpit Canopy
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ffffff';
      const canopyGrad = ctx.createLinearGradient(r * 0.55, 0, -r * 0.25, 0);
      canopyGrad.addColorStop(0, '#e0f2fe');
      canopyGrad.addColorStop(0.5, '#0ea5e9');
      canopyGrad.addColorStop(1, '#0369a1');
      ctx.fillStyle = canopyGrad;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(r * 0.58, 0);
      ctx.lineTo(r * 0.08, r * 0.15);
      ctx.lineTo(-r * 0.3, 0);
      ctx.lineTo(r * 0.08, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Muzzle flash burst when firing
      if (this.muzzleFlashTimer > 0) {
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#00f0ff';
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r * 1.38, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Energy Shield Dome
      if (this.ship.shieldTimer > 0) {
        ctx.shadowBlur = 16;
        ctx.shadowColor = '#00f0ff';
        ctx.strokeStyle = `rgba(0, 240, 255, ${0.45 + 0.3 * Math.sin(performance.now() * 0.01)})`;
        ctx.fillStyle = 'rgba(0, 240, 255, 0.07)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  private renderAsteroids(ctx: CanvasRenderingContext2D) {
    for (const ast of this.asteroids) {
      this.renderWithWraps(ast.x, ast.y, ast.radius * 2.2, (drawX, drawY) => {
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(ast.angle);

        // Build rocky polygon path
        ctx.beginPath();
        ast.vertices.forEach((v, idx) => {
          const vx = Math.cos(v.angle) * v.radius;
          const vy = Math.sin(v.angle) * v.radius;
          if (idx === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        });
        ctx.closePath();

        // 3D directional rock gradient (sunlit top-left, deep shadow bottom-right)
        const rockGrad = ctx.createRadialGradient(
          -ast.radius * 0.35,
          -ast.radius * 0.35,
          ast.radius * 0.1,
          0,
          0,
          ast.radius * 1.15
        );
        rockGrad.addColorStop(0, ast.fillBaseColor);
        rockGrad.addColorStop(0.65, '#0b1120');
        rockGrad.addColorStop(1, '#03050c');

        ctx.shadowBlur = ast.type === 'crystal' || ast.type === 'plasma' ? 14 : 8;
        ctx.shadowColor = ast.color;
        ctx.fillStyle = rockGrad;
        ctx.fill();

        // Clip interior geological details (veins & craters) inside rock silhouette
        ctx.save();
        ctx.clip();
        ctx.shadowBlur = 0;

        // 1. Mineral / Magma Veins
        for (const vein of ast.veins) {
          ctx.beginPath();
          ctx.moveTo(vein.startX * ast.radius, vein.startY * ast.radius);
          ctx.quadraticCurveTo(
            vein.midX * ast.radius,
            vein.midY * ast.radius,
            vein.endX * ast.radius,
            vein.endY * ast.radius
          );
          ctx.strokeStyle =
            ast.type === 'crystal'
              ? 'rgba(251, 191, 36, 0.55)'
              : ast.type === 'plasma'
              ? 'rgba(255, 0, 127, 0.65)'
              : ast.type === 'metallic'
              ? 'rgba(148, 163, 184, 0.35)'
              : 'rgba(56, 189, 248, 0.25)';
          ctx.lineWidth = ast.tier === 3 ? 1.8 : 1.2;
          ctx.stroke();
        }

        // 2. Impact Craters with recessed shadow and sunlit rim
        for (const crater of ast.craters) {
          const cx = crater.xRatio * ast.radius;
          const cy = crater.yRatio * ast.radius;
          const cr = crater.radiusRatio * ast.radius;

          // Crater bowl shadow
          const craterGrad = ctx.createRadialGradient(
            cx + cr * 0.25,
            cy + cr * 0.25,
            cr * 0.1,
            cx,
            cy,
            cr
          );
          craterGrad.addColorStop(0, `rgba(2, 4, 10, ${0.75 * crater.depth})`);
          craterGrad.addColorStop(1, 'rgba(15, 23, 42, 0.35)');
          ctx.fillStyle = craterGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();

          // Sunlit crater lip highlight
          ctx.strokeStyle =
            ast.type === 'crystal'
              ? 'rgba(254, 240, 138, 0.45)'
              : ast.type === 'plasma'
              ? 'rgba(244, 63, 94, 0.45)'
              : 'rgba(186, 230, 253, 0.32)';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, Math.PI * 0.85, Math.PI * 1.85);
          ctx.stroke();
        }

        ctx.restore();

        // Crisp exterior rocky rim highlight
        ctx.shadowBlur = 10;
        ctx.shadowColor = ast.color;
        ctx.strokeStyle = ast.color;
        ctx.lineWidth = ast.tier === 3 ? 2.2 : ast.tier === 2 ? 1.8 : 1.5;
        ctx.stroke();

        ctx.restore();
      });
    }
  }

  private renderBullets(ctx: CanvasRenderingContext2D) {
    for (const b of this.bullets) {
      this.renderWithWraps(b.x, b.y, 8, (drawX, drawY) => {
        ctx.save();
        ctx.shadowBlur = 12;
        ctx.shadowColor = b.color;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(drawX, drawY, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // Outer glow halo
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(drawX, drawY, b.radius + 1.2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
      });
    }
  }

  private renderUFOs(ctx: CanvasRenderingContext2D) {
    for (const ufo of this.ufos) {
      this.renderWithWraps(ufo.x, ufo.y, ufo.radius * 2, (drawX, drawY) => {
        ctx.save();
        ctx.translate(drawX, drawY);

        const r = ufo.radius;
        const color = ufo.isSmall ? '#ff007f' : '#ffb703';

        ctx.shadowBlur = 16;
        ctx.shadowColor = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.fillStyle = 'rgba(20, 5, 20, 0.85)';

        // Flying saucer body
        // 1. Center rim ellipse
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 2. Upper dome
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.25, r * 0.5, r * 0.35, 0, Math.PI, 0);
        ctx.stroke();

        // 3. Lower propulsion deck
        ctx.beginPath();
        ctx.ellipse(0, r * 0.2, r * 0.6, r * 0.25, 0, 0, Math.PI);
        ctx.stroke();

        // Flashing beacon lights
        const lights = 4;
        for (let i = 0; i < lights; i++) {
          const lx = -r * 0.6 + (i / (lights - 1)) * (r * 1.2);
          const active = (Math.floor(performance.now() / 150) + i) % 2 === 0;
          ctx.fillStyle = active ? '#ffffff' : color;
          ctx.beginPath();
          ctx.arc(lx, 0, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });
    }
  }

  private renderPowerUps(ctx: CanvasRenderingContext2D) {
    for (const p of this.powerUps) {
      this.renderWithWraps(p.x, p.y, p.radius * 2, (drawX, drawY) => {
        ctx.save();
        ctx.translate(drawX, drawY);

        // Pulsing scale
        const pulse = 1 + 0.12 * Math.sin(performance.now() * 0.008);
        ctx.scale(pulse, pulse);

        let color = '#00f0ff';
        let label = 'S';
        if (p.type === 'triple') {
          color = '#ff007f';
          label = '3';
        } else if (p.type === 'rapid') {
          color = '#ffd700';
          label = 'R';
        } else if (p.type === 'nuke') {
          color = '#ffffff';
          label = 'EMP';
        } else if (p.type === 'life') {
          color = '#39ff14';
          label = '1UP';
        }

        ctx.shadowBlur = 14;
        ctx.shadowColor = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.fillStyle = 'rgba(5, 5, 20, 0.8)';

        // Diamond container
        ctx.beginPath();
        ctx.moveTo(0, -p.radius);
        ctx.lineTo(p.radius, 0);
        ctx.lineTo(0, p.radius);
        ctx.lineTo(-p.radius, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Label
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${p.type === 'nuke' || p.type === 'life' ? 8 : 11}px 'Orbitron', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 1);

        ctx.restore();
      });
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'ring') {
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'spark') {
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D) {
    ctx.save();
    for (const t of this.floatingTexts) {
      ctx.globalAlpha = t.alpha;
      ctx.shadowBlur = 10;
      ctx.shadowColor = t.color;
      ctx.fillStyle = t.color;
      ctx.font = "700 13px 'Orbitron', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }

  private renderRadar(ctx: CanvasRenderingContext2D) {
    if (this.width < 640) return; // Keep mobile uncluttered for touch pads
    const radarR = 54;
    const cx = this.width - radarR - 20;
    const cy = this.height - radarR - 20;

    ctx.save();
    ctx.translate(cx, cy);

    // Circular glass radar disc
    ctx.fillStyle = 'rgba(4, 9, 24, 0.72)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radarR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner range ring & crosshairs
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radarR * 0.5, 0, Math.PI * 2);
    ctx.moveTo(-radarR, 0);
    ctx.lineTo(radarR, 0);
    ctx.moveTo(0, -radarR);
    ctx.lineTo(0, radarR);
    ctx.stroke();

    // Rotating sweep line
    const sweepAngle = (performance.now() * 0.0022) % (Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.38)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(sweepAngle) * radarR, Math.sin(sweepAngle) * radarR);
    ctx.stroke();

    const scaleX = (radarR * 1.8) / this.width;
    const scaleY = (radarR * 1.8) / this.height;

    const plotDot = (ex: number, ey: number, color: string, dotR: number) => {
      const dx = (ex - this.width / 2) * scaleX;
      const dy = (ey - this.height / 2) * scaleY;
      if (Math.hypot(dx, dy) <= radarR - 3) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    for (const ast of this.asteroids) {
      plotDot(ast.x, ast.y, ast.color, ast.tier === 3 ? 2.4 : 1.5);
    }
    for (const p of this.powerUps) {
      plotDot(p.x, p.y, '#39ff14', 2.4);
    }
    for (const ufo of this.ufos) {
      plotDot(ufo.x, ufo.y, '#ff007f', 3.2);
    }
    plotDot(this.ship.x, this.ship.y, '#ffffff', 2.8);

    ctx.restore();
  }

  private renderWaveBanner(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.shadowBlur = 24;
    ctx.shadowColor = '#00f0ff';
    ctx.fillStyle = '#ffffff';
    ctx.font = "800 30px 'Orbitron', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.waveAnnounceText, this.width / 2, this.height * 0.38);

    ctx.font = "600 13px 'Chakra Petch', sans-serif";
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('EAGLE INTERCEPTOR DEPLOYED · WRAP-AROUND SPACE ACTIVE', this.width / 2, this.height * 0.38 + 38);
    ctx.restore();
  }

  /**
   * Helper that executes drawing code with wrap offsets so entities crossing
   * screen boundaries appear seamlessly on opposite sides!
   */
  private renderWithWraps(
    x: number,
    y: number,
    padding: number,
    renderFn: (rx: number, ry: number) => void
  ) {
    renderFn(x, y);

    const checkLeft = x < padding;
    const checkRight = x > this.width - padding;
    const checkTop = y < padding;
    const checkBottom = y > this.height - padding;

    if (checkLeft) renderFn(x + this.width, y);
    if (checkRight) renderFn(x - this.width, y);
    if (checkTop) renderFn(x, y + this.height);
    if (checkBottom) renderFn(x, y - this.height);

    if (checkLeft && checkTop) renderFn(x + this.width, y + this.height);
    if (checkRight && checkTop) renderFn(x - this.width, y + this.height);
    if (checkLeft && checkBottom) renderFn(x + this.width, y - this.height);
    if (checkRight && checkBottom) renderFn(x - this.width, y - this.height);
  }
}
