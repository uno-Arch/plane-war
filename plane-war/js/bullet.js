class Bullet {
    constructor() {
        this.reset();
    }

    reset(x = 0, y = 0, vx = 0, vy = 0, damage = 1, type = 'player', color = '#00f0ff', size = 4) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.type = type;
        this.color = color;
        this.size = size;
        this.dead = false;
        this.pierce = 0;
        this.homing = false;
        this.target = null;
        this.homingStrength = 200;
        this.trail = [];
        this.maxTrail = 5;
    }

    update(dt, canvasWidth, canvasHeight, enemies = null) {
        if (this.dead) return;

        if (this.homing && enemies && enemies.length > 0) {
            if (!this.target || this.target.dead) {
                let minDist = Infinity;
                for (const e of enemies) {
                    if (e.dead) continue;
                    const d = Utils.distSq(this.x, this.y, e.x, e.y);
                    if (d < minDist) {
                        minDist = d;
                        this.target = e;
                    }
                }
            }
            if (this.target && !this.target.dead) {
                const angle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
                const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
                const currentAngle = Math.atan2(this.vy, this.vx);
                let diff = angle - currentAngle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                const turn = Utils.clamp(diff, -this.homingStrength * dt / speed, this.homingStrength * dt / speed);
                const newAngle = currentAngle + turn;
                this.vx = Math.cos(newAngle) * speed;
                this.vy = Math.sin(newAngle) * speed;
            }
        }

        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrail) {
            this.trail.shift();
        }

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        if (this.x < -50 || this.x > canvasWidth + 50 ||
            this.y < -50 || this.y > canvasHeight + 50) {
            this.dead = true;
        }
    }

    draw(ctx) {
        if (this.dead) return;

        if (this.trail.length > 1) {
            for (let i = 0; i < this.trail.length - 1; i++) {
                const alpha = (i + 1) / this.trail.length * 0.5;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.trail[i].x, this.trail[i].y, this.size * (i + 1) / this.trail.length * 0.6, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.size * 3;
        ctx.beginPath();
        if (Math.abs(this.vx) < 10) {
            ctx.ellipse(this.x, this.y, this.size * 0.6, this.size * 1.5, 0, 0, Math.PI * 2);
        } else {
            const angle = Math.atan2(this.vy, this.vx);
            ctx.ellipse(this.x, this.y, this.size * 1.5, this.size * 0.6, angle, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }

    hit() {
        if (this.pierce > 0) {
            this.pierce--;
            return false;
        }
        this.dead = true;
        return true;
    }
}

class BulletManager {
    constructor(maxBullets = 500) {
        this.playerBullets = new ObjectPool(
            () => new Bullet(),
            (b, x, y, vx, vy, damage, color, size) => {
                b.reset(x, y, vx, vy, damage, 'player', color, size);
            },
            Math.floor(maxBullets * 0.6)
        );
        this.enemyBullets = new ObjectPool(
            () => new Bullet(),
            (b, x, y, vx, vy, damage, color, size) => {
                b.reset(x, y, vx, vy, damage, 'enemy', color, size);
            },
            Math.floor(maxBullets * 0.4)
        );
    }

    firePlayer(x, y, vx, vy, damage = 1, color = '#00f0ff', size = 4, options = {}) {
        const bullet = this.playerBullets.get(x, y, vx, vy, damage, color, size);
        if (options.pierce) bullet.pierce = options.pierce;
        if (options.homing) {
            bullet.homing = true;
            bullet.homingStrength = options.homingStrength || 200;
        }
        if (options.trailLength) bullet.maxTrail = options.trailLength;
        return bullet;
    }

    fireEnemy(x, y, vx, vy, damage = 1, color = '#ff3366', size = 5) {
        return this.enemyBullets.get(x, y, vx, vy, damage, color, size);
    }

    fireEnemyAngle(x, y, angle, speed, damage = 1, color = '#ff3366', size = 5) {
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        return this.fireEnemy(x, y, vx, vy, damage, color, size);
    }

    fireEnemyAimed(x, y, targetX, targetY, speed, damage = 1, color = '#ff3366', size = 5) {
        const angle = Math.atan2(targetY - y, targetX - x);
        return this.fireEnemyAngle(x, y, angle, speed, damage, color, size);
    }

    fireEnemyRing(x, y, count, speed, damage = 1, color = '#ff3366', size = 5, startAngle = 0) {
        for (let i = 0; i < count; i++) {
            const angle = startAngle + (Math.PI * 2 / count) * i;
            this.fireEnemyAngle(x, y, angle, speed, damage, color, size);
        }
    }

    fireEnemySpread(x, y, count, angle, spread, speed, damage = 1, color = '#ff3366', size = 5) {
        const startAngle = angle - spread / 2;
        const step = spread / (count - 1);
        for (let i = 0; i < count; i++) {
            this.fireEnemyAngle(x, y, startAngle + step * i, speed, damage, color, size);
        }
    }

    update(dt, canvasWidth, canvasHeight, enemies = null) {
        this.playerBullets.update(dt, (b, dt) => {
            b.update(dt, canvasWidth, canvasHeight, enemies);
        });
        this.enemyBullets.update(dt, (b, dt) => {
            b.update(dt, canvasWidth, canvasHeight);
        });
    }

    draw(ctx) {
        this.playerBullets.draw(ctx, (ctx, b) => b.draw(ctx));
        this.enemyBullets.draw(ctx, (ctx, b) => b.draw(ctx));
    }

    clear() {
        this.playerBullets.releaseAll();
        this.enemyBullets.releaseAll();
    }

    get playerBulletCount() {
        return this.playerBullets.count;
    }

    get enemyBulletCount() {
        return this.enemyBullets.count;
    }

    clearEnemyBullets() {
        const bullets = this.enemyBullets.active;
        for (let i = bullets.length - 1; i >= 0; i--) {
            this.enemyBullets.release(bullets[i]);
        }
    }
}
