class Particle {
    constructor() {
        this.reset();
    }

    reset(x = 0, y = 0, vx = 0, vy = 0, color = '#fff', size = 3, life = 1, gravity = 0) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.gravity = gravity;
        this.dead = false;
        this.alpha = 1;
    }

    update(dt) {
        if (this.dead) return;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vy += this.gravity * dt;
        this.life -= dt;
        if (this.life <= 0) {
            this.dead = true;
        } else {
            this.alpha = this.life / this.maxLife;
        }
    }

    draw(ctx) {
        if (this.dead) return;
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.size * 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * this.alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }
}

class ParticleSystem {
    constructor(maxParticles = 300) {
        this.pool = new ObjectPool(
            () => new Particle(),
            (p, x, y, vx, vy, color, size, life, gravity) => {
                p.reset(x, y, vx, vy, color, size, life, gravity);
            },
            maxParticles
        );
        this.enabled = true;
    }

    emit(x, y, options = {}) {
        if (!this.enabled) return;
        const {
            count = 10,
            speed = 100,
            speedVar = 50,
            color = '#fff',
            colors = null,
            size = 3,
            sizeVar = 1,
            life = 0.5,
            lifeVar = 0.3,
            gravity = 0,
            angle = null,
            angleSpread = Math.PI * 2
        } = options;

        for (let i = 0; i < count; i++) {
            let a;
            if (angle !== null) {
                a = angle + Utils.rand(-angleSpread / 2, angleSpread / 2);
            } else {
                a = Utils.rand(0, Math.PI * 2);
            }
            const s = speed + Utils.rand(-speedVar, speedVar);
            const vx = Math.cos(a) * s;
            const vy = Math.sin(a) * s;
            const c = colors ? Utils.randChoice(colors) : color;
            const sz = size + Utils.rand(-sizeVar, sizeVar);
            const l = life + Utils.rand(-lifeVar, lifeVar);

            this.pool.get(x, y, vx, vy, c, Math.max(1, sz), Math.max(0.1, l), gravity);
        }
    }

    explosion(x, y, size = 'medium') {
        const configs = {
            small: { count: 15, speed: 120, size: 3, life: 0.4 },
            medium: { count: 25, speed: 180, size: 4, life: 0.6 },
            large: { count: 50, speed: 250, size: 6, life: 0.8 },
            huge: { count: 80, speed: 350, size: 8, life: 1.2 }
        };
        const cfg = configs[size] || configs.medium;
        this.emit(x, y, {
            count: cfg.count,
            speed: cfg.speed,
            speedVar: cfg.speed * 0.5,
            colors: ['#ffcc00', '#ff8800', '#ff3300', '#ffffff'],
            size: cfg.size,
            sizeVar: cfg.size * 0.5,
            life: cfg.life,
            lifeVar: cfg.life * 0.4
        });
        this.emit(x, y, {
            count: Math.floor(cfg.count * 0.6),
            speed: cfg.speed * 0.4,
            speedVar: cfg.speed * 0.2,
            colors: ['#553300', '#332200'],
            size: cfg.size * 1.5,
            sizeVar: cfg.size * 0.5,
            life: cfg.life * 1.5,
            lifeVar: cfg.life * 0.3,
            gravity: 50
        });
    }

    hit(x, y, color = '#00f0ff') {
        this.emit(x, y, {
            count: 5,
            speed: 150,
            speedVar: 80,
            colors: [color, '#ffffff'],
            size: 2,
            sizeVar: 1,
            life: 0.2,
            lifeVar: 0.1
        });
    }

    engineTrail(x, y, color = '#00f0ff') {
        if (!this.enabled) return;
        this.pool.get(
            x + Utils.rand(-3, 3),
            y,
            Utils.rand(-20, 20),
            Utils.rand(50, 100),
            color,
            Utils.rand(1.5, 3),
            Utils.rand(0.15, 0.3),
            0
        );
    }

    powerupPickup(x, y, color = '#00ff88') {
        this.emit(x, y, {
            count: 20,
            speed: 100,
            speedVar: 50,
            colors: [color, '#ffffff'],
            size: 3,
            sizeVar: 1,
            life: 0.5,
            lifeVar: 0.2
        });
    }

    shieldHit(x, y) {
        this.emit(x, y, {
            count: 20,
            speed: 120,
            speedVar: 60,
            colors: ['#00f0ff', '#88f0ff', '#ffffff'],
            size: 3,
            sizeVar: 1.5,
            life: 0.4,
            lifeVar: 0.2,
            angle: -Math.PI / 2,
            angleSpread: Math.PI
        });
    }

    update(dt) {
        this.pool.update(dt, (p, dt) => {
            p.update(dt);
        });
    }

    draw(ctx) {
        this.pool.draw(ctx, (ctx, p) => {
            p.draw(ctx);
        });
    }

    clear() {
        this.pool.releaseAll();
    }
}

class Star {
    constructor() {
        this.reset();
    }

    reset(canvasWidth, canvasHeight, layer) {
        this.x = Utils.rand(0, canvasWidth);
        this.y = Utils.rand(-canvasHeight, 0);
        this.layer = layer;
        this.size = layer === 0 ? 1 : layer === 1 ? 1.5 : 2.5;
        this.speed = layer === 0 ? 30 : layer === 1 ? 80 : 150;
        this.brightness = layer === 0 ? 0.3 : layer === 1 ? 0.6 : 1;
        this.twinkleSpeed = Utils.rand(0.5, 2);
        this.twinklePhase = Utils.rand(0, Math.PI * 2);
    }

    update(dt, canvasWidth, canvasHeight) {
        this.y += this.speed * dt;
        this.twinklePhase += this.twinkleSpeed * dt;
        if (this.y > canvasHeight) {
            this.x = Utils.rand(0, canvasWidth);
            this.y = -10;
        }
    }

    draw(ctx, time) {
        const twinkle = 0.5 + 0.5 * Math.sin(this.twinklePhase);
        ctx.globalAlpha = this.brightness * (0.6 + 0.4 * twinkle);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

class Starfield {
    constructor(canvasWidth, canvasHeight) {
        this.stars = [];
        this.width = canvasWidth;
        this.height = canvasHeight;
        this.time = 0;

        const counts = [80, 50, 30];
        for (let layer = 0; layer < 3; layer++) {
            for (let i = 0; i < counts[layer]; i++) {
                const star = new Star();
                star.reset(canvasWidth, canvasHeight, layer);
                star.y = Utils.rand(0, canvasHeight);
                this.stars.push(star);
            }
        }
    }

    update(dt) {
        this.time += dt;
        for (const star of this.stars) {
            star.update(dt, this.width, this.height);
        }
    }

    draw(ctx) {
        for (const star of this.stars) {
            star.draw(ctx, this.time);
        }
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }
}
