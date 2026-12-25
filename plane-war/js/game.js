const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAMEOVER: 'gameover',
    STAGECLEAR: 'stageclear'
};

const WaveTypes = {
    story: [
        [
            [
                { type: 'tieln', count: 5, formation: 'line', spacing: 60, x: null },
                { type: 'tieln', count: 3, formation: 'v', spacing: 40, y: -100 }
            ],
            [
                { type: 'tiefighter', count: 4, formation: 'line', spacing: 70 },
                { type: 'tieln', count: 6, formation: 'line', spacing: 50, y: -80 }
            ],
            [
                { type: 'tiebomber', count: 2, formation: 'line', spacing: 100 },
                { type: 'tiefighter', count: 5, formation: 'v', spacing: 50, y: -60 }
            ]
        ],
        [
            [
                { type: 'tiefighter', count: 6, formation: 'line', spacing: 55 },
                { type: 'tieln', count: 8, formation: 'line', spacing: 40, y: -100 }
            ],
            [
                { type: 'tieinterceptor', count: 3, formation: 'line', spacing: 80 },
                { type: 'tiefighter', count: 5, formation: 'v', spacing: 50, y: -80 }
            ],
            [
                { type: 'star_destroyer_small', count: 1, x: 0.5 },
                { type: 'tiebomber', count: 3, formation: 'line', spacing: 90, y: -120 },
                { type: 'tiefighter', count: 6, formation: 'line', spacing: 50, y: -180 }
            ]
        ],
        [
            [
                { type: 'tieinterceptor', count: 5, formation: 'line', spacing: 55 },
                { type: 'tiefighter', count: 6, formation: 'v', spacing: 45, y: -90 }
            ],
            [
                { type: 'elite_vader', count: 1 },
                { type: 'tiefighter', count: 4, formation: 'line', spacing: 60, y: -80 }
            ],
            [
                { type: 'star_destroyer_small', count: 2, formation: 'line', spacing: 150 },
                { type: 'elite_sniper', count: 1, y: -50 },
                { type: 'tieinterceptor', count: 4, formation: 'v', spacing: 50, y: -150 }
            ]
        ],
        [
            [
                { type: 'tiebomber', count: 4, formation: 'line', spacing: 70 },
                { type: 'tieinterceptor', count: 6, formation: 'v', spacing: 45, y: -100 }
            ],
            [
                { type: 'elite_summoner', count: 1 },
                { type: 'elite_vader', count: 1, y: -80 },
                { type: 'tiefighter', count: 6, formation: 'line', spacing: 50, y: -160 }
            ],
            [
                { type: 'star_destroyer_small', count: 3, formation: 'line', spacing: 120 },
                { type: 'elite_sniper', count: 2, formation: 'line', spacing: 200, y: -60 },
                { type: 'tiebomber', count: 4, formation: 'v', spacing: 50, y: -140 }
            ]
        ],
        [
            [
                { type: 'elite_vader', count: 2, formation: 'line', spacing: 100 },
                { type: 'tieinterceptor', count: 8, formation: 'v', spacing: 40, y: -80 }
            ],
            [
                { type: 'elite_summoner', count: 2, formation: 'line', spacing: 150 },
                { type: 'elite_sniper', count: 2, y: -70 },
                { type: 'tiebomber', count: 5, formation: 'line', spacing: 60, y: -150 }
            ],
            [
                { type: 'star_destroyer_small', count: 4, formation: 'line', spacing: 90 },
                { type: 'elite_vader', count: 3, formation: 'v', spacing: 70, y: -80 },
                { type: 'tieinterceptor', count: 8, formation: 'line', spacing: 40, y: -180 }
            ]
        ]
    ]
};

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;

        this.state = GameState.MENU;
        this.gameMode = 'story';
        this.currentStage = 1;
        this.currentWave = 0;
        this.maxWaves = 3;

        this.score = 0;
        this.kills = 0;
        this.maxCombo = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.gameTime = 0;

        this.selectedShip = 'falcon';
        this.scanlineEffect = false;
        this.vibrationEnabled = true;

        this.starfield = null;
        this.particles = null;
        this.bullets = null;
        this.powerups = null;
        this.enemies = null;
        this.bossManager = null;
        this.player = null;
        this.audio = null;
        this.ui = null;
        this.input = null;

        this.waveTimer = 0;
        this.waveDelay = 2;
        this.waveSpawned = false;
        this.bossSpawned = false;
        this.bossWarningTimer = 0;
        this.bossWarningDuration = 2;
        this.showingBossWarning = false;

        this.screenShake = 0;
        this.screenFlash = 0;
        this.flashColor = '#ffffff';
        this.slowMotion = false;
        this.slowMotionTimer = 0;

        this.saveData = this._loadSaveData();

        this._initSystems();
    }

    _initSystems() {
        try {
            console.log('初始化音频系统...');
            this.audio = new AudioManager();
            console.log('✅ 音频系统初始化成功');
        } catch (e) {
            console.error('音频系统初始化失败:', e);
            if (typeof debugLog === 'function') {
                debugLog('⚠️  音频系统初始化失败: ' + e.message);
            }
            this.audio = {
                playClick: () => {},
                playHover: () => {},
                playShoot: () => {},
                playHit: () => {},
                playExplosion: () => {},
                playBigExplosion: () => {},
                playPowerup: () => {},
                playUpgrade: () => {},
                playPlayerHit: () => {},
                playBomb: () => {},
                playBossWarning: () => {},
                playBossDefeat: () => {},
                playGameOver: () => {},
                playStageClear: () => {},
                playSkill: () => {},
                startBGM: () => {},
                stopBGM: () => {},
                setSFXEnabled: () => {},
                setBGMEnabled: () => {},
                ctx: null
            };
        }

        try {
            console.log('初始化输入系统...');
            this.input = new InputManager(this.canvas);
            console.log('✅ 输入系统初始化成功');
        } catch (e) {
            console.error('输入系统初始化失败:', e);
            if (typeof debugLog === 'function') {
                debugLog('⚠️  输入系统初始化失败: ' + e.message);
            }
            this.input = {
                getMoveDirection: () => ({ x: 0, y: 0 }),
                isShooting: () => false,
                consumeBomb: () => false,
                consumeSkill: () => false,
                getTargetPos: (x, y) => ({ x, y }),
                reset: () => {},
                setEnabled: () => {},
                mouse: { x: 0, y: 0, down: false },
                touch: { x: 0, y: 0, active: false },
                keys: {}
            };
        }

        try {
            console.log('初始化UI系统...');
            this.ui = new UIManager(this);
            console.log('✅ UI系统初始化成功');
        } catch (e) {
            console.error('UI系统初始化失败:', e);
            if (typeof debugLog === 'function') {
                debugLog('❌ UI系统初始化失败: ' + e.message);
            }
        }

        try {
            console.log('初始化游戏系统...');
            this.starfield = new Starfield(this.width, this.height);
            this.particles = new ParticleSystem(300);
            this.bullets = new BulletManager(500);
            this.powerups = new PowerupManager(30);
            this.enemies = new EnemyManager(100);
            this.bossManager = new BossManager();
            this.player = new Player(this.selectedShip);
            console.log('所有系统初始化完成');
            if (typeof debugLog === 'function') {
                debugLog('✅ 所有游戏系统初始化完成');
            }
        } catch (e) {
            console.error('游戏系统初始化失败:', e);
        }
    }

    _loadSaveData() {
        try {
            const data = localStorage.getItem('planewar_save');
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load save data');
        }
        return {
            highScore: 0,
            unlockedShips: ['falcon'],
            unlockedStages: 1,
            unlockedBosses: 1,
            stageRanks: {},
            scores: {
                endless: [],
                boss: []
            }
        };
    }

    _saveSaveData() {
        try {
            localStorage.setItem('planewar_save', JSON.stringify(this.saveData));
        } catch (e) {
            console.warn('Failed to save data');
        }
    }

    setGameMode(mode) {
        this.gameMode = mode;
    }

    startGame(mode, stage = 1) {
        this.gameMode = mode;
        this.currentStage = stage;
        this.currentWave = 0;
        this.score = 0;
        this.kills = 0;
        this.maxCombo = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.gameTime = 0;
        this.waveTimer = 0;
        this.waveSpawned = false;
        this.bossSpawned = false;
        this.showingBossWarning = false;
        this.bossWarningTimer = 0;
        this.screenShake = 0;
        this.screenFlash = 0;
        this.slowMotion = false;

        this.player = new Player(this.selectedShip);
        this.player.reset(this.width, this.height);

        this.bullets.clear();
        this.enemies.clear();
        this.powerups.clear();
        this.particles.clear();
        this.bossManager.clear();

        this.input.reset();
        this.state = GameState.PLAYING;
        this.ui.showHUD();
        this.ui.hideAllScreens();

        if (this.gameMode === 'boss') {
            this._spawnBoss();
        } else {
            this._nextWave();
        }

        this.audio.startBGM('stage');
    }

    _nextWave() {
        if (this.gameMode === 'endless') {
            this.currentWave++;
            this.waveSpawned = false;
            this.waveTimer = 0;
            setTimeout(() => {
                if (this.state !== GameState.PLAYING) return;
                this._spawnEndlessWave();
                this.waveSpawned = true;
            }, 1000);
            return;
        }

        if (this.currentWave >= this.maxWaves) {
            if (!this.bossSpawned) {
                this._showBossWarning();
            }
            return;
        }

        this.currentWave++;
        this.waveSpawned = false;
        this.waveTimer = 0;

        const stageIndex = Math.min(this.currentStage - 1, WaveTypes.story.length - 1);
        const waveIndex = Math.min(this.currentWave - 1, WaveTypes.story[stageIndex].length - 1);
        const waveConfig = WaveTypes.story[stageIndex][waveIndex];

        setTimeout(() => {
            if (this.state !== GameState.PLAYING) return;
            this._spawnWave(waveConfig);
            this.waveSpawned = true;
        }, 1000);
    }

    _spawnWave(waveConfig) {
        for (const spawn of waveConfig) {
            let x = spawn.x;
            if (x === null || x === undefined) {
                x = this.width / 2;
            } else if (typeof x === 'number' && x <= 1) {
                x = this.width * x;
            }

            const y = spawn.y !== undefined ? spawn.y : -30;
            const count = spawn.count || 1;
            const type = spawn.type || 'scout';
            const spacing = spawn.spacing || 50;
            const formation = spawn.formation || 'single';

            for (let i = 0; i < count; i++) {
                let ex = x;
                let ey = y;

                if (formation === 'line') {
                    ex = x + (i - (count - 1) / 2) * spacing;
                } else if (formation === 'v') {
                    const mid = (count - 1) / 2;
                    ex = x + (i - mid) * spacing * 0.8;
                    ey = y - Math.abs(i - mid) * spacing * 0.5;
                } else if (count > 1) {
                    ey = y - i * spacing;
                }

                this.enemies.spawn(ex, ey, type);
            }
        }
    }

    _spawnEndlessWave() {
        const wave = this.currentWave;
        const difficulty = Math.min(wave / 20, 1);
        const types = ['scout', 'fighter', 'bomber', 'interceptor'];
        if (wave > 5) types.push('frigate');
        if (wave > 8) types.push('supply');
        if (wave > 10) types.push('elite_assault', 'elite_sniper');
        if (wave > 15) types.push('elite_summoner');

        const enemyCount = Math.floor(5 + wave * 1.5);
        const waveConfig = [];

        const formations = ['line', 'v', 'single'];
        const type = Utils.randChoice(types);
        const formation = Utils.randChoice(formations);
        const count = Math.min(enemyCount, 10);

        waveConfig.push({
            type,
            count,
            formation,
            spacing: 45 + Utils.rand(0, 20),
            x: Utils.rand(0.2, 0.8),
            y: -30
        });

        if (enemyCount > count) {
            waveConfig.push({
                type: Utils.randChoice(types),
                count: Math.min(enemyCount - count, 8),
                formation: 'line',
                spacing: 50,
                x: Utils.rand(0.3, 0.7),
                y: -100
            });
        }

        this._spawnWave(waveConfig);

        if (wave % 10 === 0 && wave > 0) {
            setTimeout(() => {
                if (this.state === GameState.PLAYING) {
                    this._showBossWarning();
                }
            }, 3000);
        }
    }

    _showBossWarning() {
        this.showingBossWarning = true;
        this.bossWarningTimer = this.bossWarningDuration;
        this.ui.showBossWarning(true);
        this.audio.playBossWarning();
        this.screenShake = 5;
    }

    _spawnBoss() {
        let bossType;
        if (this.gameMode === 'boss') {
            bossType = 'boss' + this.currentStage;
        } else {
            bossType = 'boss' + Math.min(this.currentStage, 5);
        }

        this.bossManager.spawn(bossType, this.width);
        this.bossSpawned = true;
        this.audio.startBGM('boss');
    }

    update(dt) {
        if (this.state !== GameState.PLAYING) {
            this.starfield.update(dt * 0.5);
            this.particles.update(dt * 0.5);
            return;
        }

        let actualDt = dt;
        if (this.slowMotion) {
            this.slowMotionTimer -= dt;
            if (this.slowMotionTimer <= 0) {
                this.slowMotion = false;
            }
            actualDt = dt * 0.5;
        }

        if (this.player.slowTime) {
            actualDt *= 0.5;
        }

        this.gameTime += dt;
        this.starfield.update(actualDt);

        if (this.combo > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) {
                this.combo = 0;
            }
        }

        if (this.screenShake > 0) this.screenShake -= dt * 20;
        if (this.screenFlash > 0) this.screenFlash -= dt * 3;

        if (this.showingBossWarning) {
            this.bossWarningTimer -= dt;
            if (this.bossWarningTimer <= 0) {
                this.showingBossWarning = false;
                this.ui.showBossWarning(false);
                this._spawnBoss();
            }
        }

        this.player.update(actualDt, this.width, this.height, this.input, this.bullets, this.particles, this.audio);

        if (this.input.consumeBomb()) {
            this._useBomb();
        }

        if (this.input.consumeSkill()) {
            this.useSkill();
        }

        this.enemies.update(actualDt, this.width, this.height, this.player, this.bullets, (x, y, type) => {
            this.enemies.spawn(x, y, type);
        });

        this.bossManager.update(actualDt, this.width, this.height, this.player, this.bullets);

        this.bullets.update(actualDt, this.width, this.height, this.enemies.enemies);

        this.powerups.update(actualDt, this.width, this.height, this.player);

        this.particles.update(actualDt);

        this._checkCollisions();

        this._checkWaveComplete(dt);

        this.ui.updateHUD(this);

        if (this.player.dead) {
            this._gameOver();
        }
    }

    _checkCollisions() {
        const playerBullets = this.bullets.playerBullets.active;

        for (let i = playerBullets.length - 1; i >= 0; i--) {
            const bullet = playerBullets[i];
            if (bullet.dead) continue;

            for (const enemy of this.enemies.enemies) {
                if (enemy.dead) continue;
                if (Utils.circleCollide(bullet.x, bullet.y, bullet.size, enemy.x, enemy.y, enemy.size)) {
                    const killed = enemy.takeDamage(bullet.damage);
                    this.particles.hit(bullet.x, bullet.y, bullet.color);
                    this.audio.playHit();
                    bullet.hit();
                    if (killed) {
                        this._onEnemyKilled(enemy);
                    }
                    break;
                }
            }

            if (this.bossManager.active && !bullet.dead) {
                const boss = this.bossManager.boss;
                if (Utils.circleCollide(bullet.x, bullet.y, bullet.size, boss.x, boss.y, boss.size)) {
                    const killed = boss.takeDamage(bullet.damage);
                    this.particles.hit(bullet.x, bullet.y, bullet.color);
                    this.audio.playHit();
                    bullet.hit();
                    if (killed) {
                        this._onBossKilled(boss);
                    }
                }
            }
        }

        const enemyBullets = this.bullets.enemyBullets.active;
        for (let i = enemyBullets.length - 1; i >= 0; i--) {
            const bullet = enemyBullets[i];
            if (bullet.dead) continue;
            if (Utils.circleCollide(bullet.x, bullet.y, bullet.size, this.player.x, this.player.y, this.player.size * 0.6)) {
                const result = this.player.takeDamage();
                if (result) {
                    bullet.dead = true;
                    if (result === 'shield') {
                        this.particles.shieldHit(this.player.x, this.player.y);
                        this.audio.playHit();
                    } else {
                        this._onPlayerHit();
                    }
                }
            }
        }

        for (const enemy of this.enemies.enemies) {
            if (enemy.dead) continue;
            if (Utils.circleCollide(this.player.x, this.player.y, this.player.size * 0.7, enemy.x, enemy.y, enemy.size * 0.8)) {
                const result = this.player.takeDamage();
                if (result) {
                    enemy.takeDamage(999);
                    if (result !== 'shield') {
                        this._onPlayerHit();
                    }
                }
            }
        }

        if (this.bossManager.active) {
            const boss = this.bossManager.boss;
            if (Utils.circleCollide(this.player.x, this.player.y, this.player.size * 0.7, boss.x, boss.y, boss.size * 0.8)) {
                const result = this.player.takeDamage();
                if (result && result !== 'shield') {
                    this._onPlayerHit();
                }
            }
        }

        const powerups = this.powerups.pool.active;
        for (let i = powerups.length - 1; i >= 0; i--) {
            const p = powerups[i];
            if (p.dead) continue;
            if (Utils.circleCollide(this.player.x, this.player.y, this.player.size + 10, p.x, p.y, p.size)) {
                this._collectPowerup(p);
            }
        }
    }

    _onEnemyKilled(enemy) {
        this.particles.explosion(enemy.x, enemy.y, enemy.size > 25 ? 'large' : 'medium');
        this.audio.playExplosion();
        this.screenShake = Math.max(this.screenShake, enemy.size > 25 ? 5 : 2);

        this.combo++;
        this.comboTimer = 2;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;

        const comboMultiplier = Math.min(this.combo, 10);
        const scoreGain = Math.floor(enemy.score * (1 + comboMultiplier * 0.1));
        this.score += scoreGain;
        this.kills++;

        if (enemy.dropPowerup) {
            this.powerups.spawnRandom(enemy.x, enemy.y, 2, 0.8);
        } else if (Math.random() < 0.15) {
            this.powerups.spawn(enemy.x, enemy.y);
        } else if (Math.random() < 0.05) {
            this.powerups.spawn(enemy.x, enemy.y, Utils.randChoice(['shield', 'bomb', 'heal']));
        }
    }

    _onBossKilled(boss) {
        this.particles.explosion(boss.x, boss.y, 'huge');
        this.audio.playBigExplosion();
        this.audio.playBossDefeat();
        this.screenShake = 15;
        this.screenFlash = 1;
        this.flashColor = '#ffffff';

        this.score += boss.score;

        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                if (this.state === GameState.PLAYING) {
                    this.particles.explosion(
                        boss.x + Utils.rand(-boss.size, boss.size),
                        boss.y + Utils.rand(-boss.size, boss.size),
                        'large'
                    );
                    this.audio.playExplosion();
                }
            }, i * 100);
        }

        this.powerups.spawnRandom(boss.x, boss.y, 5, 0.7);

        setTimeout(() => {
            if (this.state === GameState.PLAYING) {
                this.bossManager.clear();
                this._stageClear();
            }
        }, 2000);
    }

    _onPlayerHit() {
        this.audio.playPlayerHit();
        this.screenShake = 8;
        this.screenFlash = 0.5;
        this.flashColor = '#ff3366';
        this.combo = 0;
        this.particles.explosion(this.player.x, this.player.y, 'small');

        if (this.vibrationEnabled && navigator.vibrate) {
            navigator.vibrate(200);
        }
    }

    _collectPowerup(powerup) {
        powerup.collect();
        this.particles.powerupPickup(powerup.x, powerup.y, powerup.typeData.color);
        this.audio.playPowerup();

        switch (powerup.type) {
            case 'power':
                if (!this.player.upgradeWeapon()) {
                    this.score += 1000;
                } else {
                    this.audio.playUpgrade();
                }
                break;
            case 'shield':
                this.player.activateShield();
                break;
            case 'bomb':
                this.player.addBomb();
                break;
            case 'heal':
                this.player.heal();
                break;
            case 'wing':
                this.player.activateWingmen(30);
                break;
            case 'time':
                this.slowMotion = true;
                this.slowMotionTimer = 10;
                break;
            case 'energy':
                this.player.skillCooldown = 0;
                break;
            case 'coin':
                this.score += 500;
                break;
            case 'fire':
            case 'ice':
            case 'thunder':
                break;
        }
    }

    _useBomb() {
        if (!this.player.useBomb()) return;

        this.audio.playBomb();
        this.screenShake = 10;
        this.screenFlash = 1;
        this.flashColor = '#ffaa00';

        this.bullets.clearEnemyBullets();

        for (const enemy of this.enemies.enemies) {
            if (enemy.dead) continue;
            const killed = enemy.takeDamage(5);
            if (killed) {
                this._onEnemyKilled(enemy);
            } else {
                this.particles.hit(enemy.x, enemy.y, '#ffaa00');
            }
        }

        if (this.bossManager.active) {
            this.bossManager.boss.takeDamage(20);
        }

        for (let i = 0; i < 30; i++) {
            this.particles.emit(
                this.player.x + Utils.rand(-this.width / 2, this.width / 2),
                this.player.y + Utils.rand(-this.height / 2, this.height / 2),
                {
                    count: 3,
                    speed: 200,
                    speedVar: 100,
                    colors: ['#ffaa00', '#ff6600', '#ffffff'],
                    size: 5,
                    life: 0.5
                }
            );
        }
    }

    useSkill() {
        if (!this.player.useSkill()) return;

        this.audio.playSkill();
        this.screenShake = 5;

        switch (this.selectedShip) {
            case 'dawn':
                this.bullets.clearEnemyBullets();
                this.screenFlash = 0.5;
                this.flashColor = '#00f0ff';
                break;
            case 'wind':
                this.screenFlash = 0.3;
                this.flashColor = '#a855f7';
                break;
            case 'heavy':
                if (this.bossManager.active) {
                    this.bossManager.boss.takeDamage(50);
                }
                for (const enemy of this.enemies.enemies) {
                    if (!enemy.dead) {
                        enemy.takeDamage(10);
                    }
                }
                this.bullets.clearEnemyBullets();
                this.screenFlash = 0.8;
                this.flashColor = '#ff8800';
                this.screenShake = 15;
                this.audio.playBigExplosion();
                break;
            case 'phantom':
                this.screenFlash = 0.3;
                this.flashColor = '#44ffaa';
                break;
            case 'void':
                this.screenFlash = 0.4;
                this.flashColor = '#ff3366';
                break;
        }
    }

    _checkWaveComplete(dt) {
        if (this.showingBossWarning) return;
        if (this.bossManager.boss && !this.bossManager.boss.dead) return;
        if (this.bossSpawned && !this.bossManager.boss) return;

        if (this.enemies.count === 0 && this.waveSpawned) {
            this.waveTimer += dt;
            if (this.waveTimer >= this.waveDelay) {
                this._nextWave();
            }
        }
    }

    _stageClear() {
        this.state = GameState.STAGECLEAR;
        this.audio.playStageClear();
        this.audio.stopBGM();

        let rank = 'C';
        if (this.player.hp >= this.player.maxHp) rank = 'S';
        else if (this.player.hp >= this.player.maxHp * 0.7) rank = 'A';
        else if (this.player.hp >= this.player.maxHp * 0.4) rank = 'B';

        if (this.gameMode === 'story') {
            if (this.currentStage >= this.saveData.unlockedStages) {
                this.saveData.unlockedStages = Math.min(this.currentStage + 1, 5);
            }
            const currentRank = this.saveData.stageRanks[this.currentStage];
            if (!currentRank || this._rankBetter(rank, currentRank)) {
                this.saveData.stageRanks[this.currentStage] = rank;
            }
            if (this.currentStage >= this.saveData.unlockedBosses) {
                this.saveData.unlockedBosses = Math.min(this.currentStage, 5);
            }
            if (this.currentStage >= 2 && !this.saveData.unlockedShips.includes('xwing')) {
                this.saveData.unlockedShips.push('xwing');
            }
            if (this.currentStage >= 4 && !this.saveData.unlockedShips.includes('ywing')) {
                this.saveData.unlockedShips.push('ywing');
            }
        } else if (this.gameMode === 'boss') {
            if (this.currentStage >= this.saveData.unlockedBosses) {
                this.saveData.unlockedBosses = Math.min(this.currentStage + 1, 5);
            }
            this._addScore('boss', this.score);
            if (!this.saveData.unlockedShips.includes('awing')) {
                this.saveData.unlockedShips.push('awing');
            }
        }

        this._saveSaveData();
        this.ui.showStageClear(this.score, this.kills, this.maxCombo, rank);
    }

    _rankBetter(newRank, oldRank) {
        const ranks = { S: 4, A: 3, B: 2, C: 1 };
        return (ranks[newRank] || 0) > (ranks[oldRank] || 0);
    }

    _gameOver() {
        this.state = GameState.GAMEOVER;
        this.audio.playGameOver();
        this.audio.stopBGM();

        let isNewRecord = false;
        if (this.gameMode === 'endless') {
            this._addScore('endless', this.score);
            if (this.score > this.saveData.highScore) {
                this.saveData.highScore = this.score;
                isNewRecord = true;
            }
            if (this.score >= 50000 && !this.saveData.unlockedShips.includes('jedi')) {
                this.saveData.unlockedShips.push('jedi');
            }
        }

        this._saveSaveData();
        this.ui.showGameOver(this.score, this.kills, this.maxCombo, this.gameTime, isNewRecord);
    }

    _addScore(type, score) {
        if (!this.saveData.scores[type]) {
            this.saveData.scores[type] = [];
        }
        this.saveData.scores[type].push(score);
        this.saveData.scores[type].sort((a, b) => b - a);
        this.saveData.scores[type] = this.saveData.scores[type].slice(0, 10);
    }

    nextStage() {
        if (this.gameMode === 'story') {
            if (this.currentStage < 5) {
                this.startGame('story', this.currentStage + 1);
            } else {
                this.quitToMenu();
            }
        } else {
            this.quitToMenu();
        }
    }

    restart() {
        this.startGame(this.gameMode, this.currentStage);
    }

    togglePause() {
        if (this.state === GameState.PLAYING) {
            this.state = GameState.PAUSED;
            this.ui.showScreen('pause');
            this.audio.stopBGM();
        } else if (this.state === GameState.PAUSED) {
            this.state = GameState.PLAYING;
            this.ui.hideAllScreens();
            this.audio.startBGM(this.bossManager.active ? 'boss' : 'stage');
        }
    }

    quitToMenu() {
        this.state = GameState.MENU;
        this.ui.hideHUD();
        this.ui.showScreen('menu');
        this.audio.stopBGM();
        this.audio.startBGM('menu');
        this.bullets.clear();
        this.enemies.clear();
        this.powerups.clear();
        this.bossManager.clear();
    }

    draw() {
        const ctx = this.ctx;

        ctx.save();

        if (this.screenShake > 0) {
            ctx.translate(
                Utils.rand(-this.screenShake, this.screenShake),
                Utils.rand(-this.screenShake, this.screenShake)
            );
        }

        ctx.fillStyle = '#050510';
        ctx.fillRect(0, 0, this.width, this.height);

        this.starfield.draw(ctx);

        if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
            this.powerups.draw(ctx);
            this.enemies.draw(ctx);
            this.bossManager.draw(ctx);
            this.player.draw(ctx);
            this.bullets.draw(ctx);
            this.particles.draw(ctx);
        } else {
            this.particles.draw(ctx);
        }

        if (this.slowMotion || (this.player && this.player.slowTime)) {
            ctx.fillStyle = 'rgba(168, 85, 247, 0.05)';
            ctx.fillRect(0, 0, this.width, this.height);
        }

        if (this.scanlineEffect) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
            for (let i = 0; i < this.height; i += 4) {
                ctx.fillRect(0, i, this.width, 2);
            }
        }

        if (this.screenFlash > 0) {
            ctx.fillStyle = this.flashColor;
            ctx.globalAlpha = this.screenFlash * 0.5;
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.globalAlpha = 1;
        }

        ctx.restore();
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.canvas.width = width;
        this.canvas.height = height;
        this.starfield.resize(width, height);
    }
}
