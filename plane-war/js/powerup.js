const PowerupTypes = {
    POWER: { id: 'power', name: '武器升级', icon: 'P', color: '#ff3366', glow: '#ff6699' },
    SHIELD: { id: 'shield', name: '护盾', icon: 'S', color: '#00f0ff', glow: '#88f0ff' },
    BOMB: { id: 'bomb', name: '炸弹', icon: 'B', color: '#ffcc00', glow: '#ffee88' },
    HEAL: { id: 'heal', name: '回血', icon: 'H', color: '#00ff88', glow: '#88ffbb' },
    WING: { id: 'wing', name: '僚机', icon: 'O', color: '#a855f7', glow: '#cc88ff' },
    TIME: { id: 'time', name: '时间减速', icon: 'T', color: '#ff8800', glow: '#ffbb66' },
    ENERGY: { id: 'energy', name: '能量充能', icon: 'E', color: '#00ccff', glow: '#66ddff' },
    COIN: { id: 'coin', name: '金币', icon: '$', color: '#ffdd00', glow: '#ffee88' },
    FIRE: { id: 'fire', name: '火焰弹', icon: '🔥', color: '#ff4400', glow: '#ff8844' },
    ICE: { id: 'ice', name: '冰冻弹', icon: '❄', color: '#88ddff', glow: '#bbeeff' },
    THUNDER: { id: 'thunder', name: '电击弹', icon: '⚡', color: '#ffff00', glow: '#ffff88' }
};

class Powerup {
    constructor() {
        this.reset();
    }

    reset(x = 0, y = 0, type = 'power') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.typeData = PowerupTypes[type.toUpperCase()] || PowerupTypes.POWER;
        this.dead = false;
        this.size = 14;
        this.speed = 80;
        this.angle = 0;
        this.bobPhase = Utils.rand(0, Math.PI * 2);
        this.magnetized = false;
        this.magnetSpeed = 300;
    }

    update(dt, canvasHeight, playerX = null, playerY = null) {
        if (this.dead) return;

        this.angle += dt * 2;
        this.bobPhase += dt * 3;

        if (this.magnetized && playerX !== null && playerY !== null) {
            const dx = playerX - this.x;
            const dy = playerY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 1) {
                this.x += (dx / dist) * this.magnetSpeed * dt;
                this.y += (dy / dist) * this.magnetSpeed * dt;
            }
        } else {
            this.y += this.speed * dt;
            this.x += Math.sin(this.bobPhase) * 20 * dt;
        }

        if (this.y > canvasHeight + 30) {
            this.dead = true;
        }
    }

    draw(ctx) {
        if (this.dead) return;

        const color = this.typeData.color;
        const glow = this.typeData.glow;
        const bobOffset = Math.sin(this.bobPhase) * 3;

        ctx.save();
        ctx.translate(this.x, this.y + bobOffset);
        ctx.rotate(this.angle * 0.3);

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 2);
        gradient.addColorStop(0, glow + '88');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI * 2 / 6) * i - Math.PI / 2;
            const r = this.size;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = color + '33';
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.rotate(-this.angle * 0.3);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Courier New, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.typeData.icon, 0, 0);

        ctx.restore();
    }

    collect() {
        this.dead = true;
    }
}

class PowerupManager {
    constructor(maxPowerups = 30) {
        this.pool = new ObjectPool(
            () => new Powerup(),
            (p, x, y, type) => p.reset(x, y, type),
            maxPowerups
        );
    }

    spawn(x, y, type = null) {
        if (!type) {
            type = this._randomType();
        }
        return this.pool.get(x, y, type);
    }

    spawnRandom(x, y, count = 1, bonusChance = 0.3) {
        for (let i = 0; i < count; i++) {
            const offsetX = Utils.rand(-20, 20);
            const offsetY = Utils.rand(-20, 20);
            if (Math.random() < bonusChance) {
                this.spawn(x + offsetX, y + offsetY, this._randomRareType());
            } else {
                this.spawn(x + offsetX, y + offsetY, 'power');
            }
        }
    }

    _randomType() {
        const types = ['power', 'power', 'power', 'shield', 'bomb', 'coin', 'coin'];
        return Utils.randChoice(types);
    }

    _randomRareType() {
        const types = ['shield', 'bomb', 'heal', 'wing', 'time', 'energy', 'fire', 'ice', 'thunder'];
        return Utils.randChoice(types);
    }

    update(dt, canvasWidth, canvasHeight, player) {
        this.pool.update(dt, (p, dt) => {
            if (player) {
                const dist = Utils.dist(p.x, p.y, player.x, player.y);
                if (dist < 100) {
                    p.magnetized = true;
                }
            }
            p.update(dt, canvasHeight, player ? player.x : null, player ? player.y : null);
        });
    }

    draw(ctx) {
        this.pool.draw(ctx, (ctx, p) => p.draw(ctx));
    }

    clear() {
        this.pool.releaseAll();
    }

    get count() {
        return this.pool.count;
    }
}
