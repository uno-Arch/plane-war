const ShipTypes = {
    falcon: {
        id: 'falcon',
        name: '千年隼',
        type: '传奇货船',
        description: '银河系最著名的飞船，改装过的YT-1300型货船。以其超空间引擎和超强护盾闻名，韩·索罗的标志性座驾。',
        color: '#c0c0c0',
        speed: 320,
        maxHp: 5,
        skillName: '超空间跃迁',
        skillCooldown: 15,
        weaponLevels: [
            { count: 2, spread: 15, damage: 1, speed: 500 },
            { count: 4, spread: 20, damage: 1, speed: 520 },
            { count: 6, spread: 25, damage: 1.2, speed: 540, homing: true },
            { count: 8, spread: 30, damage: 1.5, speed: 560, homing: true },
            { count: 10, spread: 35, damage: 1.8, speed: 580, homing: true, side: true }
        ]
    },
    xwing: {
        id: 'xwing',
        name: 'X翼战机',
        type: '攻击战斗机',
        description: '义军同盟的主力战机，标志性的X形机翼。装备有质子鱼雷和强大的护盾，速度与火力兼备。',
        color: '#ff6644',
        speed: 360,
        maxHp: 4,
        skillName: '质子鱼雷齐射',
        skillCooldown: 12,
        weaponLevels: [
            { count: 2, spread: 10, damage: 1, speed: 550 },
            { count: 4, spread: 15, damage: 1, speed: 570 },
            { count: 6, spread: 20, damage: 1.2, speed: 590 },
            { count: 8, spread: 30, damage: 1.3, speed: 610 },
            { count: 12, spread: 45, damage: 1.5, speed: 630 }
        ]
    },
    ywing: {
        id: 'ywing',
        name: 'Y翼轰炸机',
        type: '重型攻击机',
        description: '坚固耐用的攻击轰炸机，重装甲重火力。虽然机动性稍弱，但质子鱼雷和离子炮使其成为装甲目标的克星。',
        color: '#ffaa00',
        speed: 240,
        maxHp: 6,
        skillName: '离子炮轰击',
        skillCooldown: 20,
        weaponLevels: [
            { count: 1, spread: 0, damage: 2, speed: 420, pierce: 1 },
            { count: 2, spread: 12, damage: 2, speed: 440, pierce: 2 },
            { count: 2, spread: 15, damage: 3, speed: 460, pierce: 3, missile: true },
            { count: 3, spread: 20, damage: 3.5, speed: 480, pierce: 3, missile: true },
            { count: 5, spread: 25, damage: 4, speed: 500, pierce: 4, missile: true }
        ]
    },
    awing: {
        id: 'awing',
        name: 'A翼截击机',
        type: '高速截击机',
        description: '义军最快的战斗机，专门用于拦截任务。双引擎设计使其拥有惊人的速度，擅长高速掠袭。',
        color: '#44ff66',
        speed: 450,
        maxHp: 3,
        skillName: '加速冲刺',
        skillCooldown: 10,
        weaponLevels: [
            { count: 2, spread: 8, damage: 0.8, speed: 650 },
            { count: 4, spread: 15, damage: 0.8, speed: 680 },
            { count: 6, spread: 25, damage: 0.9, speed: 710 },
            { count: 8, spread: 40, damage: 1, speed: 740 },
            { count: 12, spread: 60, damage: 1.1, speed: 770 }
        ]
    },
    jedi: {
        id: 'jedi',
        name: '绝地星际战机',
        type: '绝地专用',
        description: '配备原力护盾的绝地战机，三角形设计极具辨识度。拥有强大的武器系统和卓越的机动性。',
        color: '#44aaff',
        speed: 380,
        maxHp: 5,
        skillName: '原力护盾',
        skillCooldown: 18,
        weaponLevels: [
            { count: 2, spread: 10, damage: 1.2, speed: 540, homing: true },
            { count: 3, spread: 15, damage: 1.3, speed: 560, homing: true, pierce: 1 },
            { count: 5, spread: 20, damage: 1.5, speed: 580, homing: true, pierce: 1 },
            { count: 7, spread: 28, damage: 1.7, speed: 600, homing: true, pierce: 2 },
            { count: 9, spread: 35, damage: 2, speed: 620, homing: true, pierce: 2, missile: true }
        ]
    }
};

class Wingman {
    constructor() {
        this.reset();
    }

    reset(side = 0) {
        this.x = 0;
        this.y = 0;
        this.side = side;
        this.active = false;
        this.timer = 0;
        this.fireTimer = 0;
        this.fireRate = 0.25;
        this.duration = 30;
    }

    update(dt, playerX, playerY, bulletManager) {
        if (!this.active) return;

        this.timer += dt;
        if (this.timer >= this.duration) {
            this.active = false;
            return;
        }

        const offsetX = this.side * 35;
        const offsetY = 10;
        this.x += (playerX + offsetX - this.x) * 10 * dt;
        this.y += (playerY + offsetY - this.y) * 10 * dt;

        this.fireTimer += dt;
        if (this.fireTimer >= this.fireRate) {
            this.fireTimer = 0;
            bulletManager.firePlayer(this.x, this.y - 10, 0, -500, 1, '#a855f7', 3);
        }
    }

    draw(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#cc88ff';
        ctx.lineWidth = 1;
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 8;

        const s = 10;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(-s * 0.7, s * 0.5);
        ctx.lineTo(0, s * 0.2);
        ctx.lineTo(s * 0.7, s * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.restore();
    }

    activate() {
        this.active = true;
        this.timer = 0;
    }
}

class Player {
    constructor(shipType = 'falcon') {
        this.shipType = shipType;
        this.shipData = ShipTypes[shipType] || ShipTypes.falcon;
        this.x = 240;
        this.y = 600;
        this.size = 16;
        this.speed = this.shipData.speed;
        this.maxHp = this.shipData.maxHp;
        this.hp = this.maxHp;
        this.dead = false;

        this.weaponLevel = 0;
        this.maxWeaponLevel = 5;
        this.bombCount = 3;
        this.maxBombs = 9;

        this.shield = false;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.hitFlash = 0;

        this.skillCooldown = 0;
        this.skillMaxCooldown = this.shipData.skillCooldown;
        this.skillActive = false;
        this.skillTimer = 0;
        this.skillDuration = 0;

        this.fireTimer = 0;
        this.fireRate = 0.12;

        this.wingmen = [new Wingman(), new Wingman()];
        this.wingmen[0].side = -1;
        this.wingmen[1].side = 1;

        this.slowTime = false;
        this.slowTimer = 0;

        this.dashActive = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;

        this.secondaryWeapon = null;
        this.secondaryAmmo = 0;

        this.engineTrailTimer = 0;
    }

    reset(canvasWidth, canvasHeight) {
        this.x = canvasWidth / 2;
        this.y = canvasHeight - 100;
        this.hp = this.maxHp;
        this.dead = false;
        this.weaponLevel = 0;
        this.bombCount = 3;
        this.shield = false;
        this.invincible = true;
        this.invincibleTimer = 2;
        this.skillCooldown = 0;
        this.skillActive = false;
        this.wingmen.forEach(w => w.active = false);
        this.slowTime = false;
        this.dashActive = false;
        this.secondaryWeapon = null;
        this.secondaryAmmo = 0;
    }

    setShip(shipType) {
        this.shipType = shipType;
        this.shipData = ShipTypes[shipType] || ShipTypes.dawn;
        this.speed = this.shipData.speed;
        this.maxHp = this.shipData.maxHp;
        this.hp = this.maxHp;
        this.skillMaxCooldown = this.shipData.skillCooldown;
    }

    get currentWeapon() {
        const level = Math.min(this.weaponLevel, this.maxWeaponLevel - 1);
        return this.shipData.weaponLevels[level];
    }

    upgradeWeapon() {
        if (this.weaponLevel < this.maxWeaponLevel - 1) {
            this.weaponLevel++;
            return true;
        }
        return false;
    }

    downgradeWeapon() {
        if (this.weaponLevel > 0) {
            this.weaponLevel--;
        }
    }

    addBomb() {
        if (this.bombCount < this.maxBombs) {
            this.bombCount++;
            return true;
        }
        return false;
    }

    useBomb() {
        if (this.bombCount > 0) {
            this.bombCount--;
            return true;
        }
        return false;
    }

    activateShield() {
        this.shield = true;
    }

    heal() {
        if (this.hp < this.maxHp) {
            this.hp++;
            return true;
        }
        return false;
    }

    activateWingmen(duration = 30) {
        this.wingmen.forEach(w => {
            w.duration = duration;
            w.activate();
        });
    }

    activateSlowTime(duration = 10) {
        this.slowTime = true;
        this.slowTimer = duration;
    }

    useSkill() {
        if (this.skillCooldown > 0) return false;

        this.skillCooldown = this.skillMaxCooldown;
        this.skillActive = true;

        switch (this.shipType) {
            case 'dawn':
                this.skillDuration = 0.5;
                break;
            case 'wind':
                this.dashActive = true;
                this.dashTimer = 1.5;
                this.invincible = true;
                this.skillDuration = 1.5;
                break;
            case 'heavy':
                this.skillDuration = 0.5;
                break;
            case 'phantom':
                this.activateWingmen(20);
                this.skillDuration = 0.1;
                break;
            case 'void':
                this.activateSlowTime(8);
                this.skillDuration = 0.1;
                break;
        }

        this.skillTimer = this.skillDuration;
        return true;
    }

    takeDamage() {
        if (this.invincible || this.dead) return false;

        if (this.shield) {
            this.shield = false;
            this.invincible = true;
            this.invincibleTimer = 0.5;
            this.hitFlash = 0.2;
            return 'shield';
        }

        this.hp--;
        this.hitFlash = 0.3;
        this.invincible = true;
        this.invincibleTimer = 2;
        this.downgradeWeapon();

        if (this.hp <= 0) {
            this.hp = 0;
            this.dead = true;
        }

        return true;
    }

    update(dt, canvasWidth, canvasHeight, input, bulletManager, particles, audio) {
        if (this.dead) return;

        if (this.hitFlash > 0) this.hitFlash -= dt;
        if (this.skillCooldown > 0) this.skillCooldown -= dt;

        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }

        if (this.skillActive) {
            this.skillTimer -= dt;
            if (this.skillTimer <= 0) {
                this.skillActive = false;
                if (this.shipType === 'wind') {
                    this.dashActive = false;
                }
            }
        }

        if (this.slowTime) {
            this.slowTimer -= dt;
            if (this.slowTimer <= 0) {
                this.slowTime = false;
            }
        }

        if (this.dashActive) {
            this.invincible = true;
        }

        const dir = input.getMoveDirection();
        let moveSpeed = this.speed;
        if (this.dashActive) moveSpeed *= 2.5;

        if (dir.x !== 0 || dir.y !== 0) {
            this.x += dir.x * moveSpeed * dt;
            this.y += dir.y * moveSpeed * dt;
        } else {
            const target = input.getTargetPos(this.x, this.y);
            if (input.mouse.down || input.touch.active) {
                const dx = target.x - this.x;
                const dy = target.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist > 5) {
                    const moveDist = Math.min(dist, moveSpeed * dt);
                    this.x += (dx / dist) * moveDist;
                    this.y += (dy / dist) * moveDist;
                }
            }
        }

        this.x = Utils.clamp(this.x, this.size, canvasWidth - this.size);
        this.y = Utils.clamp(this.y, this.size, canvasHeight - this.size);

        if (input.isShooting()) {
            this.fireTimer += dt;
            if (this.fireTimer >= this.fireRate) {
                this.fireTimer = 0;
                this._fire(bulletManager, particles);
                audio.playShoot();
            }
        } else {
            this.fireTimer = this.fireRate * 0.5;
        }

        this.engineTrailTimer += dt;
        if (this.engineTrailTimer >= 0.02) {
            this.engineTrailTimer = 0;
            particles.engineTrail(this.x - 6, this.y + this.size * 0.7, this.shipData.color);
            particles.engineTrail(this.x + 6, this.y + this.size * 0.7, this.shipData.color);
        }

        for (const w of this.wingmen) {
            w.update(dt, this.x, this.y, bulletManager);
        }
    }

    _fire(bulletManager, particles) {
        const weapon = this.currentWeapon;
        const count = weapon.count;
        const spread = weapon.spread * Math.PI / 180;
        const speed = weapon.speed;
        const damage = weapon.damage;
        const color = this.shipData.color;

        const startAngle = -Math.PI / 2 - spread / 2;
        const angleStep = count > 1 ? spread / (count - 1) : 0;

        for (let i = 0; i < count; i++) {
            const angle = startAngle + angleStep * i;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;

            const options = {};
            if (weapon.pierce) options.pierce = weapon.pierce;
            if (weapon.homing) {
                options.homing = true;
                options.homingStrength = weapon.homingStrength || 200;
            }
            if (weapon.laser) {
                options.trailLength = 15;
            }

            let bulletSize = 4;
            if (weapon.laser) bulletSize = 6;
            if (weapon.missile) {
                if (i % 3 === 0) {
                    bulletSize = 5;
                    options.homing = true;
                    options.homingStrength = 250;
                }
            }

            bulletManager.firePlayer(this.x, this.y - this.size, vx, vy, damage, color, bulletSize, options);
        }

        if (weapon.side) {
            const sideOffset = 25;
            bulletManager.firePlayer(this.x - sideOffset, this.y - this.size * 0.5, 0, -speed, damage * 0.8, color, 3, { homing: weapon.homing });
            bulletManager.firePlayer(this.x + sideOffset, this.y - this.size * 0.5, 0, -speed, damage * 0.8, color, 3, { homing: weapon.homing });
        }
    }

    draw(ctx) {
        if (this.dead) return;

        for (const w of this.wingmen) {
            w.draw(ctx);
        }

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.invincible && !this.dashActive) {
            ctx.globalAlpha = 0.4 + Math.sin(Date.now() * 0.02) * 0.3;
        }

        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(this.hitFlash * 100) * 0.3;
        }

        if (this.dashActive) {
            ctx.globalAlpha = 0.3;
            for (let i = 1; i <= 3; i++) {
                this._drawShip(ctx, this.shipData.color, i * 8);
            }
            ctx.globalAlpha = 1;
        }

        this._drawShip(ctx, this.shipData.color, 0);

        if (this.shield) {
            const pulse = Math.sin(Date.now() * 0.005) * 0.2 + 0.8;
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.5 * pulse;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(0, 0, this.size + 10, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = 0.2 * pulse;
            ctx.fillStyle = '#00f0ff';
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        if (this.slowTime) {
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.01) * 0.2;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(0, 0, this.size + 15 + i * 8, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        ctx.globalAlpha = 1;
        ctx.restore();
    }

    _drawShip(ctx, color, yOffset) {
        const s = this.size;
        const type = this.shipData.id;
        ctx.fillStyle = color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;

        switch (type) {
            case 'falcon':
                this._drawFalcon(ctx, s, yOffset);
                break;
            case 'xwing':
                this._drawXWing(ctx, s, yOffset);
                break;
            case 'ywing':
                this._drawYWing(ctx, s, yOffset);
                break;
            case 'awing':
                this._drawAWing(ctx, s, yOffset);
                break;
            case 'jedi':
                this._drawJedi(ctx, s, yOffset);
                break;
            default:
                this._drawDefaultShip(ctx, s, yOffset);
        }

        ctx.shadowBlur = 0;
    }

    _drawFalcon(ctx, s, yOffset) {
        const cy = yOffset * 0.3;

        ctx.fillStyle = '#b8b8b8';
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.ellipse(0, cy, s * 0.85, s * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#a8a8a8';
        ctx.beginPath();
        ctx.ellipse(0, cy + s * 0.05, s * 0.65, s * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#777777';
        ctx.stroke();

        ctx.fillStyle = '#c0c0c0';
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(-s * 0.35, -s * 0.5 + cy);
        ctx.lineTo(-s * 0.5, -s * 0.85 + cy);
        ctx.lineTo(-s * 0.35, -s * 0.85 + cy);
        ctx.lineTo(-s * 0.25, -s * 0.55 + cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.35, -s * 0.5 + cy);
        ctx.lineTo(s * 0.5, -s * 0.85 + cy);
        ctx.lineTo(s * 0.35, -s * 0.85 + cy);
        ctx.lineTo(s * 0.25, -s * 0.55 + cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#d0d0d0';
        ctx.beginPath();
        ctx.ellipse(s * 0.55, -s * 0.15 + cy, s * 0.22, s * 0.3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#777777';
        ctx.stroke();

        ctx.fillStyle = '#4466aa';
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.ellipse(s * 0.55, -s * 0.25 + cy, s * 0.12, s * 0.18, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#888888';
        ctx.strokeStyle = '#555555';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(-s * 0.1, -s * 0.35 + cy, s * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#aaaaaa';
        ctx.beginPath();
        ctx.arc(-s * 0.1, -s * 0.35 + cy, s * 0.13, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-s * 0.1, -s * 0.53 + cy);
        ctx.lineTo(-s * 0.1, -s * 0.7 + cy);
        ctx.stroke();

        ctx.fillStyle = '#999999';
        ctx.beginPath();
        ctx.arc(-s * 0.1, -s * 0.72 + cy, s * 0.08, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#555555';
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(-s * 0.5, s * 0.35 + cy);
        ctx.lineTo(-s * 0.6, s * 0.6 + cy);
        ctx.lineTo(-s * 0.3, s * 0.6 + cy);
        ctx.lineTo(-s * 0.25, s * 0.4 + cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.35 + cy);
        ctx.lineTo(s * 0.6, s * 0.6 + cy);
        ctx.lineTo(s * 0.3, s * 0.6 + cy);
        ctx.lineTo(s * 0.25, s * 0.4 + cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ff6600';
        ctx.shadowColor = '#ff6600';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.ellipse(-s * 0.45, s * 0.62 + cy, s * 0.1, s * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(s * 0.45, s * 0.62 + cy, s * 0.1, s * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;

        ctx.fillStyle = '#444444';
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + 0.4;
            const rx = Math.cos(angle) * s * 0.55;
            const ry = Math.sin(angle) * s * 0.42 + cy;
            ctx.beginPath();
            ctx.arc(rx, ry, s * 0.06, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, cy, s * 0.35, 0.3, Math.PI - 0.3);
        ctx.stroke();
    }

    _drawXWing(ctx, s, yOffset) {
        ctx.fillStyle = '#dddddd';
        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(0, -s - yOffset);
        ctx.lineTo(-s * 0.2, -s * 0.3 - yOffset);
        ctx.lineTo(-s * 0.2, s * 0.5 - yOffset);
        ctx.lineTo(0, s * 0.7 - yOffset);
        ctx.lineTo(s * 0.2, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.2, -s * 0.3 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6699cc';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.5 - yOffset, s * 0.12, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        const wingSpread = s * 0.8;
        const wingTilt = 0.3;

        ctx.fillStyle = '#cc3333';
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, -s * 0.2 - yOffset);
        ctx.lineTo(-wingSpread, -s * 0.9 - yOffset - wingSpread * wingTilt);
        ctx.lineTo(-wingSpread, -s * 0.7 - yOffset - wingSpread * wingTilt);
        ctx.lineTo(-s * 0.2, -yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.2, -s * 0.2 - yOffset);
        ctx.lineTo(wingSpread, -s * 0.9 - yOffset - wingSpread * wingTilt);
        ctx.lineTo(wingSpread, -s * 0.7 - yOffset - wingSpread * wingTilt);
        ctx.lineTo(s * 0.2, -yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-s * 0.2, s * 0.1 - yOffset);
        ctx.lineTo(-wingSpread, s * 0.8 - yOffset + wingSpread * wingTilt);
        ctx.lineTo(-wingSpread, s * 0.6 - yOffset + wingSpread * wingTilt);
        ctx.lineTo(-s * 0.2, s * 0.3 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.2, s * 0.1 - yOffset);
        ctx.lineTo(wingSpread, s * 0.8 - yOffset + wingSpread * wingTilt);
        ctx.lineTo(wingSpread, s * 0.6 - yOffset + wingSpread * wingTilt);
        ctx.lineTo(s * 0.2, s * 0.3 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#666666';
        ctx.fillRect(-wingSpread - 3, -s * 0.85 - yOffset - wingSpread * wingTilt, 6, s * 0.3);
        ctx.fillRect(wingSpread - 3, -s * 0.85 - yOffset - wingSpread * wingTilt, 6, s * 0.3);
        ctx.fillRect(-wingSpread - 3, s * 0.55 - yOffset + wingSpread * wingTilt, 6, s * 0.3);
        ctx.fillRect(wingSpread - 3, s * 0.55 - yOffset + wingSpread * wingTilt, 6, s * 0.3);

        ctx.fillStyle = '#66bbff';
        ctx.shadowColor = '#66bbff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(0, s * 0.7 - yOffset, s * 0.1, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    _drawYWing(ctx, s, yOffset) {
        ctx.fillStyle = '#cc9944';
        ctx.strokeStyle = '#886633';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(0, -s * 0.8 - yOffset);
        ctx.lineTo(-s * 0.3, -s * 0.4 - yOffset);
        ctx.lineTo(-s * 0.3, s * 0.3 - yOffset);
        ctx.lineTo(-s * 0.15, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.15, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.3, s * 0.3 - yOffset);
        ctx.lineTo(s * 0.3, -s * 0.4 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#aa7733';
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, -s * 0.2 - yOffset);
        ctx.lineTo(-s * 0.9, -s * 0.4 - yOffset);
        ctx.lineTo(-s * 0.9, s * 0.2 - yOffset);
        ctx.lineTo(-s * 0.3, -yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.3, -s * 0.2 - yOffset);
        ctx.lineTo(s * 0.9, -s * 0.4 - yOffset);
        ctx.lineTo(s * 0.9, s * 0.2 - yOffset);
        ctx.lineTo(s * 0.3, -yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#555555';
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, s * 0.5 - yOffset);
        ctx.lineTo(-s * 0.5, s * 0.9 - yOffset);
        ctx.lineTo(-s * 0.1, s * 0.7 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.2, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.5, s * 0.9 - yOffset);
        ctx.lineTo(s * 0.1, s * 0.7 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6699cc';
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.5 - yOffset, s * 0.15, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#ff8800';
        ctx.shadowColor = '#ff8800';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.ellipse(-s * 0.9, -s * 0.1 - yOffset, s * 0.08, s * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(s * 0.9, -s * 0.1 - yOffset, s * 0.08, s * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    _drawAWing(ctx, s, yOffset) {
        ctx.fillStyle = '#44aa55';
        ctx.strokeStyle = '#227733';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(0, -s - yOffset);
        ctx.lineTo(-s * 0.15, -s * 0.4 - yOffset);
        ctx.lineTo(-s * 0.15, s * 0.4 - yOffset);
        ctx.lineTo(0, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.15, s * 0.4 - yOffset);
        ctx.lineTo(s * 0.15, -s * 0.4 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#338844';
        ctx.beginPath();
        ctx.moveTo(-s * 0.15, -s * 0.5 - yOffset);
        ctx.lineTo(-s * 0.9, -s * 0.2 - yOffset);
        ctx.lineTo(-s * 0.7, s * 0.5 - yOffset);
        ctx.lineTo(-s * 0.15, s * 0.3 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.15, -s * 0.5 - yOffset);
        ctx.lineTo(s * 0.9, -s * 0.2 - yOffset);
        ctx.lineTo(s * 0.7, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.15, s * 0.3 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6699cc';
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.6 - yOffset, s * 0.1, s * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#44ddff';
        ctx.shadowColor = '#44ddff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(-s * 0.8, s * 0.35 - yOffset, s * 0.1, s * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(s * 0.8, s * 0.35 - yOffset, s * 0.1, s * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ff4444';
        ctx.fillRect(-s * 0.9, -s * 0.25 - yOffset, s * 0.2, s * 0.1);
        ctx.fillRect(s * 0.7, -s * 0.25 - yOffset, s * 0.2, s * 0.1);
    }

    _drawJedi(ctx, s, yOffset) {
        ctx.fillStyle = '#888899';
        ctx.strokeStyle = '#555566';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(0, -s - yOffset);
        ctx.lineTo(-s * 0.8, s * 0.5 - yOffset);
        ctx.lineTo(-s * 0.3, s * 0.7 - yOffset);
        ctx.lineTo(0, s * 0.5 - yOffset);
        ctx.lineTo(s * 0.3, s * 0.7 - yOffset);
        ctx.lineTo(s * 0.8, s * 0.5 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#666677';
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.7 - yOffset);
        ctx.lineTo(-s * 0.5, s * 0.3 - yOffset);
        ctx.lineTo(s * 0.5, s * 0.3 - yOffset);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#66aaff';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.3 - yOffset, s * 0.15, s * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#55ddff';
        ctx.shadowColor = '#55ddff';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.ellipse(0, s * 0.6 - yOffset, s * 0.12, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#4488cc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, s * 0.65 - yOffset);
        ctx.lineTo(0, s * 0.45 - yOffset);
        ctx.lineTo(s * 0.3, s * 0.65 - yOffset);
        ctx.stroke();
    }

    _drawDefaultShip(ctx, s, yOffset) {
        ctx.beginPath();
        ctx.moveTo(0, -s - yOffset);
        ctx.lineTo(-s * 0.3, -s * 0.2 - yOffset);
        ctx.lineTo(-s * 0.9, s * 0.2 - yOffset);
        ctx.lineTo(-s * 0.5, s * 0.6 - yOffset);
        ctx.lineTo(0, s * 0.4 - yOffset);
        ctx.lineTo(s * 0.5, s * 0.6 - yOffset);
        ctx.lineTo(s * 0.9, s * 0.2 - yOffset);
        ctx.lineTo(s * 0.3, -s * 0.2 - yOffset);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.3 - yOffset, s * 0.2, s * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    get skillReady() {
        return this.skillCooldown <= 0;
    }

    get skillCooldownRatio() {
        return Math.max(0, this.skillCooldown / this.skillMaxCooldown);
    }
}
