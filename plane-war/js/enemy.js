const EnemyTypes = {
    tieln: {
        id: 'tieln',
        name: '标准钛战机',
        hp: 1,
        speed: 130,
        size: 16,
        score: 100,
        color: '#555566',
        fireRate: 0,
        pattern: 'straight'
    },
    tiefighter: {
        id: 'tiefighter',
        name: '钛战斗机',
        hp: 2,
        speed: 110,
        size: 20,
        score: 200,
        color: '#444455',
        fireRate: 1.5,
        pattern: 'zigzag'
    },
    tiebomber: {
        id: 'tiebomber',
        name: '钛轰炸机',
        hp: 5,
        speed: 65,
        size: 28,
        score: 350,
        color: '#555566',
        fireRate: 2,
        pattern: 'straight'
    },
    tieinterceptor: {
        id: 'tieinterceptor',
        name: '钛截击机',
        hp: 3,
        speed: 200,
        size: 18,
        score: 450,
        color: '#666677',
        fireRate: 0.7,
        pattern: 'dive'
    },
    star_destroyer_small: {
        id: 'star_destroyer_small',
        name: '帝国巡洋舰',
        hp: 10,
        speed: 40,
        size: 40,
        score: 1000,
        color: '#777788',
        fireRate: 1.2,
        pattern: 'patrol'
    },
    supply: {
        id: 'supply',
        name: '帝国运输舰',
        hp: 2,
        speed: 50,
        size: 24,
        score: 500,
        color: '#888899',
        fireRate: 0,
        pattern: 'straight',
        dropPowerup: true
    },
    elite_vader: {
        id: 'elite_vader',
        name: '达斯·维达卫队',
        hp: 18,
        speed: 140,
        size: 30,
        score: 1800,
        color: '#222222',
        fireRate: 0.8,
        pattern: 'chase',
        hasShield: true,
        shieldHp: 6
    },
    elite_sniper: {
        id: 'elite_sniper',
        name: '钛狙击机',
        hp: 12,
        speed: 70,
        size: 26,
        score: 1400,
        color: '#666655',
        fireRate: 3,
        pattern: 'sniper',
        chargeTime: 1.5
    },
    elite_summoner: {
        id: 'elite_summoner',
        name: '帝国指挥舰',
        hp: 15,
        speed: 55,
        size: 32,
        score: 2200,
        color: '#555544',
        fireRate: 0,
        pattern: 'summon',
        summonRate: 4
    }
};

class Enemy {
    constructor() {
        this.reset();
    }

    reset(x = 0, y = 0, type = 'tieln') {
        const data = EnemyTypes[type] || EnemyTypes.tieln;
        this.x = x;
        this.y = y;
        this.type = type;
        this.data = data;
        this.hp = data.hp;
        this.maxHp = data.hp;
        this.speed = data.speed;
        this.size = data.size;
        this.score = data.score;
        this.color = data.color;
        this.dead = false;
        this.fireTimer = Utils.rand(0, data.fireRate || 2);
        this.fireRate = data.fireRate || 0;
        this.pattern = data.pattern || 'straight';
        this.patternTimer = 0;
        this.startX = x;
        this.startY = y;
        this.angle = Math.PI / 2;
        this.hasShield = data.hasShield || false;
        this.shieldHp = data.shieldHp || 0;
        this.maxShieldHp = data.shieldHp || 0;
        this.summonTimer = 0;
        this.summonRate = data.summonRate || 0;
        this.chargeTimer = 0;
        this.charging = false;
        this.chargeTime = data.chargeTime || 1.5;
        this.frozen = false;
        this.frozenTimer = 0;
        this.burning = false;
        this.burnTimer = 0;
        this.burnDamage = 0;
        this.hitFlash = 0;
        this.dropPowerup = data.dropPowerup || false;
        this.slowFactor = 1;
    }

    takeDamage(damage, type = 'normal') {
        if (this.dead) return false;

        if (this.hasShield && this.shieldHp > 0) {
            this.shieldHp -= damage;
            if (this.shieldHp <= 0) {
                this.hasShield = false;
                this.shieldHp = 0;
            }
            this.hitFlash = 0.1;
            return false;
        }

        this.hp -= damage;
        this.hitFlash = 0.1;

        if (type === 'fire') {
            this.burning = true;
            this.burnTimer = 3;
            this.burnDamage = Math.max(this.burnDamage, damage * 0.3);
        } else if (type === 'ice') {
            this.frozen = true;
            this.frozenTimer = Math.max(this.frozenTimer, 2);
        }

        if (this.hp <= 0) {
            this.dead = true;
            return true;
        }
        return false;
    }

    update(dt, canvasWidth, canvasHeight, player, bulletManager) {
        if (this.dead) return;

        if (this.hitFlash > 0) this.hitFlash -= dt;

        if (this.frozen) {
            this.frozenTimer -= dt;
            if (this.frozenTimer <= 0) {
                this.frozen = false;
            }
            return;
        }

        if (this.burning) {
            this.burnTimer -= dt;
            this.hp -= this.burnDamage * dt;
            if (this.burnTimer <= 0) {
                this.burning = false;
                this.burnDamage = 0;
            }
            if (this.hp <= 0) {
                this.dead = true;
                return;
            }
        }

        this.patternTimer += dt;
        const speed = this.speed * this.slowFactor;

        switch (this.pattern) {
            case 'straight':
                this.y += speed * dt;
                break;
            case 'zigzag':
                this.y += speed * dt;
                this.x = this.startX + Math.sin(this.patternTimer * 3) * 60;
                break;
            case 'sine':
                this.y += speed * dt;
                this.x = this.startX + Math.sin(this.patternTimer * 2) * 80;
                break;
            case 'dive':
                if (this.patternTimer < 1) {
                    this.y += speed * 0.3 * dt;
                    this.x = this.startX + Math.sin(this.patternTimer * 5) * 40;
                } else {
                    this.y += speed * 1.5 * dt;
                }
                break;
            case 'patrol':
                if (this.y < 100) {
                    this.y += speed * dt;
                } else {
                    this.x += Math.sin(this.patternTimer * 1.5) * speed * dt;
                }
                break;
            case 'chase':
                if (player) {
                    const dx = player.x - this.x;
                    const moveX = Utils.clamp(dx, -speed * dt, speed * dt);
                    this.x += moveX;
                }
                this.y += speed * 0.5 * dt;
                break;
            case 'sniper':
                if (this.y < 120) {
                    this.y += speed * dt;
                } else {
                    if (!this.charging) {
                        this.chargeTimer += dt;
                        if (this.chargeTimer >= this.chargeTime) {
                            this.charging = true;
                            this.chargeTimer = 0;
                        }
                    }
                }
                break;
            case 'summon':
                if (this.y < 100) {
                    this.y += speed * dt;
                } else {
                    this.x = this.startX + Math.sin(this.patternTimer * 0.8) * 50;
                    this.summonTimer += dt;
                }
                break;
            default:
                this.y += speed * dt;
        }

        this.x = Utils.clamp(this.x, this.size, canvasWidth - this.size);

        if (this.fireRate > 0 && this.y > 0 && this.y < canvasHeight - 50) {
            this.fireTimer += dt;
            if (this.fireTimer >= this.fireRate) {
                this.fireTimer = 0;
                this._fire(bulletManager, player);
            }
        }

        if (this.charging) {
            this.charging = false;
            if (player) {
                bulletManager.fireEnemyAimed(this.x, this.y + this.size, player.x, player.y, 350, 2, '#ffaa00', 6);
            }
        }

        if (this.y > canvasHeight + 50) {
            this.dead = true;
        }
    }

    _fire(bulletManager, player) {
        if (!player) return;

        switch (this.type) {
            case 'fighter':
                bulletManager.fireEnemyAimed(this.x, this.y + this.size, player.x, player.y, 200, 1, '#ff6644', 4);
                break;
            case 'bomber':
                bulletManager.fireEnemySpread(this.x, this.y + this.size, 3, Math.PI / 2, 0.6, 180, 1, '#aa44aa', 5);
                break;
            case 'interceptor':
                bulletManager.fireEnemySpread(this.x, this.y + this.size, 5, Math.PI / 2, 1, 250, 1, '#44aaff', 4);
                break;
            case 'frigate':
                bulletManager.fireEnemyRing(this.x, this.y + this.size, 8, 150, 1, '#666688', 5);
                break;
            case 'elite_assault':
                bulletManager.fireEnemySpread(this.x, this.y + this.size, 5, Math.PI / 2, 0.8, 220, 1, '#ff4466', 5);
                break;
            default:
                bulletManager.fireEnemy(this.x, this.y + this.size, 0, 200, 1, this.color, 4);
        }
    }

    trySummon() {
        if (this.pattern !== 'summon') return null;
        if (this.summonTimer < this.summonRate) return null;
        this.summonTimer = 0;
        return { x: this.x + Utils.rand(-30, 30), y: this.y + this.size, type: 'scout' };
    }

    draw(ctx) {
        if (this.dead) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(this.hitFlash * 100) * 0.3;
        }

        const color = this.frozen ? '#88ddff' : this.color;
        ctx.fillStyle = color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        this._drawShape(ctx);

        ctx.shadowBlur = 0;

        if (this.hasShield && this.shieldHp > 0) {
            const shieldAlpha = 0.3 + 0.2 * Math.sin(this.patternTimer * 5);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2;
            ctx.globalAlpha = shieldAlpha;
            ctx.beginPath();
            ctx.arc(0, 0, this.size + 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        if (this.burning) {
            ctx.fillStyle = '#ff4400';
            ctx.globalAlpha = 0.5 + 0.3 * Math.sin(this.patternTimer * 10);
            ctx.beginPath();
            ctx.arc(0, -this.size * 0.5, this.size * 0.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        if (this.pattern === 'sniper' && !this.charging && this.chargeTimer > 0) {
            const chargeRatio = this.chargeTimer / this.chargeTime;
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.3 + chargeRatio * 0.7;
            ctx.beginPath();
            ctx.arc(0, 0, this.size + 5 + chargeRatio * 5, 0, Math.PI * 2 * chargeRatio);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        if (this.maxHp > 3) {
            const barWidth = this.size * 2;
            const barHeight = 3;
            const hpRatio = this.hp / this.maxHp;
            ctx.fillStyle = '#330000';
            ctx.fillRect(-barWidth / 2, -this.size - 10, barWidth, barHeight);
            ctx.fillStyle = hpRatio > 0.3 ? '#00ff88' : '#ff3366';
            ctx.fillRect(-barWidth / 2, -this.size - 10, barWidth * hpRatio, barHeight);
        }

        ctx.restore();
    }

    _drawShape(ctx) {
        const s = this.size;
        switch (this.type) {
            case 'tieln':
                this._drawTieFighter(ctx, s, false);
                break;
            case 'tiefighter':
                this._drawTieFighter(ctx, s, true);
                break;
            case 'tiebomber':
                this._drawTieBomber(ctx, s);
                break;
            case 'tieinterceptor':
                this._drawTieInterceptor(ctx, s);
                break;
            case 'star_destroyer_small':
                this._drawSmallDestroyer(ctx, s);
                break;
            case 'supply':
                this._drawSupplyShip(ctx, s);
                break;
            case 'elite_vader':
                this._drawVaderTie(ctx, s);
                break;
            case 'elite_sniper':
                this._drawTieSniper(ctx, s);
                break;
            case 'elite_summoner':
                this._drawCommandShip(ctx, s);
                break;
            default:
                ctx.beginPath();
                ctx.arc(0, 0, s, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
        }
    }

    _drawTieFighter(ctx, s, hasCannon) {
        ctx.fillStyle = '#555566';
        ctx.strokeStyle = '#333344';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.25, s * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#444455';
        ctx.beginPath();
        ctx.moveTo(-s * 0.25, -s * 0.15);
        ctx.lineTo(-s * 0.9, -s * 0.8);
        ctx.lineTo(-s * 0.9, s * 0.8);
        ctx.lineTo(-s * 0.25, s * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.25, -s * 0.15);
        ctx.lineTo(s * 0.9, -s * 0.8);
        ctx.lineTo(s * 0.9, s * 0.8);
        ctx.lineTo(s * 0.25, s * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#222233';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-s * 0.25, 0);
        ctx.lineTo(-s * 0.9, 0);
        ctx.moveTo(s * 0.25, 0);
        ctx.lineTo(s * 0.9, 0);
        ctx.stroke();

        if (hasCannon) {
            ctx.fillStyle = '#666677';
            ctx.fillRect(-s * 0.35, -s * 0.05, s * 0.1, s * 0.1);
            ctx.fillRect(s * 0.25, -s * 0.05, s * 0.1, s * 0.1);
        }

        ctx.fillStyle = '#ff3333';
        ctx.shadowColor = '#ff3333';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(-s * 0.15, 0, s * 0.06, 0, Math.PI * 2);
        ctx.arc(s * 0.15, 0, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    _drawTieBomber(ctx, s) {
        ctx.fillStyle = '#555566';
        ctx.strokeStyle = '#333344';
        ctx.lineWidth = 1;

        ctx.fillRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
        ctx.strokeRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);

        ctx.fillStyle = '#444455';
        ctx.beginPath();
        ctx.moveTo(-s * 0.4, -s * 0.3);
        ctx.lineTo(-s * 0.95, -s * 0.7);
        ctx.lineTo(-s * 0.95, s * 0.7);
        ctx.lineTo(-s * 0.4, s * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.4, -s * 0.3);
        ctx.lineTo(s * 0.95, -s * 0.7);
        ctx.lineTo(s * 0.95, s * 0.7);
        ctx.lineTo(s * 0.4, s * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#666677';
        ctx.fillRect(-s * 0.15, -s * 0.5, s * 0.3, s * 0.25);
        ctx.strokeRect(-s * 0.15, -s * 0.5, s * 0.3, s * 0.25);

        ctx.fillStyle = '#ff4400';
        ctx.shadowColor = '#ff4400';
        ctx.shadowBlur = 8;
        ctx.fillRect(-s * 0.3, s * 0.4, s * 0.2, s * 0.25);
        ctx.fillRect(s * 0.1, s * 0.4, s * 0.2, s * 0.25);
        ctx.shadowBlur = 0;
    }

    _drawTieInterceptor(ctx, s) {
        ctx.fillStyle = '#666677';
        ctx.strokeStyle = '#444455';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.2, s * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#555566';
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, -s * 0.1);
        ctx.lineTo(-s * 1.0, -s * 0.9);
        ctx.lineTo(-s * 0.85, -s * 0.7);
        ctx.lineTo(-s * 0.2, -s * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.2, -s * 0.1);
        ctx.lineTo(s * 1.0, -s * 0.9);
        ctx.lineTo(s * 0.85, -s * 0.7);
        ctx.lineTo(s * 0.2, -s * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-s * 0.2, s * 0.1);
        ctx.lineTo(-s * 1.0, s * 0.9);
        ctx.lineTo(-s * 0.85, s * 0.7);
        ctx.lineTo(-s * 0.2, s * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.2, s * 0.1);
        ctx.lineTo(s * 1.0, s * 0.9);
        ctx.lineTo(s * 0.85, s * 0.7);
        ctx.lineTo(s * 0.2, s * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ff6644';
        ctx.shadowColor = '#ff6644';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    _drawSmallDestroyer(ctx, s) {
        ctx.fillStyle = '#777788';
        ctx.strokeStyle = '#555566';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(-s * 0.25, -s * 0.6);
        ctx.lineTo(-s * 0.6, -s * 0.4);
        ctx.lineTo(-s * 0.8, 0);
        ctx.lineTo(-s * 0.6, s * 0.5);
        ctx.lineTo(-s * 0.3, s * 0.8);
        ctx.lineTo(s * 0.3, s * 0.8);
        ctx.lineTo(s * 0.6, s * 0.5);
        ctx.lineTo(s * 0.8, 0);
        ctx.lineTo(s * 0.6, -s * 0.4);
        ctx.lineTo(s * 0.25, -s * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#666677';
        ctx.fillRect(-s * 0.15, -s * 0.9, s * 0.3, s * 0.3);
        ctx.strokeRect(-s * 0.15, -s * 0.9, s * 0.3, s * 0.3);

        ctx.fillStyle = '#555566';
        for (let i = 0; i < 3; i++) {
            const y = -s * 0.3 + i * s * 0.3;
            ctx.fillRect(-s * 0.5, y, s * 0.15, s * 0.15);
            ctx.fillRect(s * 0.35, y, s * 0.15, s * 0.15);
        }

        ctx.fillStyle = '#ff2222';
        ctx.shadowColor = '#ff2222';
        ctx.shadowBlur = 6;
        ctx.fillRect(-s * 0.2, s * 0.8, s * 0.4, s * 0.15);
        ctx.shadowBlur = 0;
    }

    _drawSupplyShip(ctx, s) {
        ctx.fillStyle = '#888899';
        ctx.strokeStyle = '#666677';
        ctx.lineWidth = 1.5;

        ctx.fillRect(-s * 0.7, -s * 0.5, s * 1.4, s * 1.0);
        ctx.strokeRect(-s * 0.7, -s * 0.5, s * 1.4, s * 1.0);

        ctx.fillStyle = '#777788';
        ctx.fillRect(-s * 0.5, -s * 0.65, s * 1.0, s * 0.2);
        ctx.strokeRect(-s * 0.5, -s * 0.65, s * 1.0, s * 0.2);

        ctx.strokeStyle = '#aaaabb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.3);
        ctx.lineTo(0, s * 0.3);
        ctx.moveTo(-s * 0.3, 0);
        ctx.lineTo(s * 0.3, 0);
        ctx.stroke();

        ctx.fillStyle = '#44ddff';
        ctx.shadowColor = '#44ddff';
        ctx.shadowBlur = 5;
        ctx.fillRect(-s * 0.6, s * 0.5, s * 0.25, s * 0.15);
        ctx.fillRect(s * 0.35, s * 0.5, s * 0.25, s * 0.15);
        ctx.shadowBlur = 0;
    }

    _drawVaderTie(ctx, s) {
        ctx.fillStyle = '#222222';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.3, s * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, -s * 0.2);
        ctx.lineTo(-s * 0.95, -s * 0.85);
        ctx.lineTo(-s * 0.95, s * 0.85);
        ctx.lineTo(-s * 0.3, s * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.3, -s * 0.2);
        ctx.lineTo(s * 0.95, -s * 0.85);
        ctx.lineTo(s * 0.95, s * 0.85);
        ctx.lineTo(s * 0.3, s * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#333344';
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.1, s * 0.15, s * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff0000';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, -s * 0.1, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#ff3333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, 0);
        ctx.lineTo(-s * 0.95, 0);
        ctx.moveTo(s * 0.3, 0);
        ctx.lineTo(s * 0.95, 0);
        ctx.stroke();
    }

    _drawTieSniper(ctx, s) {
        ctx.fillStyle = '#666655';
        ctx.strokeStyle = '#444433';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.22, s * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#555544';
        ctx.beginPath();
        ctx.moveTo(-s * 0.22, -s * 0.12);
        ctx.lineTo(-s * 0.85, -s * 0.7);
        ctx.lineTo(-s * 0.85, s * 0.7);
        ctx.lineTo(-s * 0.22, s * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.22, -s * 0.12);
        ctx.lineTo(s * 0.85, -s * 0.7);
        ctx.lineTo(s * 0.85, s * 0.7);
        ctx.lineTo(s * 0.22, s * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#777766';
        ctx.fillRect(-s * 0.05, -s * 0.6, s * 0.1, s * 0.35);
        ctx.strokeRect(-s * 0.05, -s * 0.6, s * 0.1, s * 0.35);

        ctx.fillStyle = '#ffaa00';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, -s * 0.6, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    _drawCommandShip(ctx, s) {
        ctx.fillStyle = '#555544';
        ctx.strokeStyle = '#333322';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(0, -s * 0.8);
        ctx.lineTo(-s * 0.5, -s * 0.5);
        ctx.lineTo(-s * 0.8, 0);
        ctx.lineTo(-s * 0.6, s * 0.6);
        ctx.lineTo(s * 0.6, s * 0.6);
        ctx.lineTo(s * 0.8, 0);
        ctx.lineTo(s * 0.5, -s * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#444433';
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, -s * 0.6);
        ctx.lineTo(-s * 0.6, -s * 0.3);
        ctx.lineTo(-s * 0.6, s * 0.3);
        ctx.lineTo(-s * 0.3, s * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s * 0.3, -s * 0.6);
        ctx.lineTo(s * 0.6, -s * 0.3);
        ctx.lineTo(s * 0.6, s * 0.3);
        ctx.lineTo(s * 0.3, s * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#666655';
        ctx.fillRect(-s * 0.12, -s * 0.75, s * 0.24, s * 0.2);
        ctx.strokeRect(-s * 0.12, -s * 0.75, s * 0.24, s * 0.2);

        ctx.fillStyle = '#ff4400';
        ctx.shadowColor = '#ff4400';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#ff6633';
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.5;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, s * (0.2 + i * 0.15), 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }
}

class EnemyManager {
    constructor(maxEnemies = 100) {
        this.pool = new ObjectPool(
            () => new Enemy(),
            (e, x, y, type) => e.reset(x, y, type),
            maxEnemies
        );
    }

    spawn(x, y, type = 'scout') {
        return this.pool.get(x, y, type);
    }

    spawnWave(waveConfig, canvasWidth) {
        const enemies = [];
        for (const spawn of waveConfig) {
            const count = spawn.count || 1;
            const type = spawn.type || 'scout';
            const spacing = spawn.spacing || 40;
            const startX = spawn.x !== undefined ? spawn.x : canvasWidth / 2;
            const startY = spawn.y !== undefined ? spawn.y : -30;

            for (let i = 0; i < count; i++) {
                let x = startX;
                let y = startY - i * spacing;

                if (spawn.formation === 'line') {
                    x = startX + (i - (count - 1) / 2) * spacing;
                    y = startY;
                } else if (spawn.formation === 'v') {
                    const mid = (count - 1) / 2;
                    x = startX + (i - mid) * spacing * 0.8;
                    y = startY - Math.abs(i - mid) * spacing * 0.5;
                }

                const enemy = this.pool.get(x, y, type);
                enemies.push(enemy);
            }
        }
        return enemies;
    }

    update(dt, canvasWidth, canvasHeight, player, bulletManager, onSummon) {
        const summons = [];
        this.pool.update(dt, (e, dt) => {
            e.update(dt, canvasWidth, canvasHeight, player, bulletManager);
            if (e.pattern === 'summon' && !e.dead) {
                const summon = e.trySummon();
                if (summon) summons.push(summon);
            }
        });

        for (const s of summons) {
            if (onSummon) onSummon(s.x, s.y, s.type);
            else this.pool.get(s.x, s.y, s.type);
        }
    }

    draw(ctx) {
        this.pool.draw(ctx, (ctx, e) => e.draw(ctx));
    }

    clear() {
        this.pool.releaseAll();
    }

    get count() {
        return this.pool.count;
    }

    get enemies() {
        return this.pool.active;
    }

    applySlow(factor, duration) {
        for (const e of this.pool.active) {
            e.slowFactor = factor;
        }
        setTimeout(() => {
            for (const e of this.pool.active) {
                e.slowFactor = 1;
            }
        }, duration * 1000);
    }
}

const BossTypes = {
    boss1: {
        id: 'boss1',
        name: '帝国轻巡洋舰',
        hp: 200,
        size: 75,
        score: 10000,
        color: '#777788',
        phases: 2
    },
    boss2: {
        id: 'boss2',
        name: '帝国攻击舰',
        hp: 350,
        size: 85,
        score: 20000,
        color: '#666677',
        phases: 3
    },
    boss3: {
        id: 'boss3',
        name: '帝国驱逐舰',
        hp: 500,
        size: 90,
        score: 35000,
        color: '#555566',
        phases: 3
    },
    boss4: {
        id: 'boss4',
        name: '帝国战列舰',
        hp: 750,
        size: 100,
        score: 60000,
        color: '#444455',
        phases: 4
    },
    boss5: {
        id: 'boss5',
        name: '执行者级歼星舰',
        hp: 1200,
        size: 120,
        score: 120000,
        color: '#333344',
        phases: 5
    }
};

class Boss {
    constructor() {
        this.reset();
    }

    reset(type = 'boss1', canvasWidth = 480) {
        const data = BossTypes[type] || BossTypes.boss1;
        this.type = type;
        this.data = data;
        this.name = data.name;
        this.maxHp = data.hp;
        this.hp = data.hp;
        this.size = data.size;
        this.score = data.score;
        this.color = data.color;
        this.phases = data.phases;
        this.currentPhase = 1;

        this.x = canvasWidth / 2;
        this.y = -this.size;
        this.targetY = 120;
        this.dead = false;
        this.entering = true;
        this.rage = false;

        this.timer = 0;
        this.attackTimer = 0;
        this.moveTimer = 0;
        this.moveDir = 1;
        this.hitFlash = 0;

        this.specialTimer = 0;
        this.specialCooldown = 5;

        this.teleportTimer = 0;
        this.teleporting = false;
    }

    takeDamage(damage, type = 'normal') {
        if (this.dead || this.entering) return false;

        this.hp -= damage;
        this.hitFlash = 0.1;

        const phaseThreshold = this.maxHp * (1 - this.currentPhase / this.phases);
        if (this.hp <= phaseThreshold && this.currentPhase < this.phases) {
            this.currentPhase++;
            this._onPhaseChange();
        }

        if (this.hp <= this.maxHp * 0.2 && !this.rage) {
            this.rage = true;
        }

        if (this.hp <= 0) {
            this.hp = 0;
            this.dead = true;
            return true;
        }
        return false;
    }

    _onPhaseChange() {
        this.hitFlash = 0.5;
    }

    update(dt, canvasWidth, canvasHeight, player, bulletManager) {
        if (this.dead) return;

        if (this.hitFlash > 0) this.hitFlash -= dt;
        this.timer += dt;

        if (this.entering) {
            this.y += 60 * dt;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.entering = false;
                this.attackTimer = 1;
            }
            return;
        }

        this._updateMovement(dt, canvasWidth);
        this._updateAttacks(dt, player, bulletManager, canvasWidth, canvasHeight);

        if (this.type === 'boss3') {
            this.teleportTimer += dt;
            if (this.teleportTimer >= 4 && !this.teleporting) {
                this.teleportTimer = 0;
                this.teleporting = true;
                setTimeout(() => {
                    this.x = Utils.rand(this.size, canvasWidth - this.size);
                    this.teleporting = false;
                }, 300);
            }
        }
    }

    _updateMovement(dt, canvasWidth) {
        const speed = this.rage ? 120 : 80;

        if (this.type === 'boss1' || this.type === 'boss2') {
            this.moveTimer += dt;
            this.x += this.moveDir * speed * dt;
            if (this.x < this.size + 20) {
                this.x = this.size + 20;
                this.moveDir = 1;
            }
            if (this.x > canvasWidth - this.size - 20) {
                this.x = canvasWidth - this.size - 20;
                this.moveDir = -1;
            }
        } else {
            this.moveTimer += dt;
            this.x = canvasWidth / 2 + Math.sin(this.moveTimer * 0.8) * (canvasWidth / 3);
            this.y = this.targetY + Math.sin(this.moveTimer * 0.5) * 30;
        }
    }

    _updateAttacks(dt, player, bulletManager, canvasWidth, canvasHeight) {
        if (!player) return;

        this.attackTimer += dt;
        this.specialTimer += dt;

        const baseRate = this.rage ? 0.8 : 1.2;
        const fireRate = Math.max(0.3, baseRate - (this.currentPhase - 1) * 0.15);

        if (this.attackTimer >= fireRate) {
            this.attackTimer = 0;
            this._firePattern(player, bulletManager, canvasWidth);
        }

        if (this.specialTimer >= this.specialCooldown) {
            this.specialTimer = 0;
            this._specialAttack(player, bulletManager, canvasWidth, canvasHeight);
        }
    }

    _firePattern(player, bulletManager, canvasWidth) {
        const patterns = {
            boss1: () => {
                const spread = 3 + this.currentPhase * 2;
                bulletManager.fireEnemySpread(this.x, this.y + this.size, spread, Math.PI / 2, 0.8, 180, 1, '#ff4444', 6);
                if (this.currentPhase >= 2) {
                    bulletManager.fireEnemyAimed(this.x - this.size * 0.5, this.y + this.size * 0.5, player.x, player.y, 200, 1, '#ffaa00', 5);
                    bulletManager.fireEnemyAimed(this.x + this.size * 0.5, this.y + this.size * 0.5, player.x, player.y, 200, 1, '#ffaa00', 5);
                }
            },
            boss2: () => {
                bulletManager.fireEnemyRing(this.x, this.y, 8 + this.currentPhase * 4, 150, 1, '#aa44ff', 5);
                if (this.currentPhase >= 2) {
                    bulletManager.fireEnemyAimed(this.x, this.y + this.size, player.x, player.y, 250, 2, '#ff44ff', 7);
                }
            },
            boss3: () => {
                bulletManager.fireEnemySpread(this.x, this.y + this.size, 7, Math.PI / 2, 1.2, 200, 1, '#44ffff', 5);
                if (this.currentPhase >= 2) {
                    const offset = Math.sin(this.timer * 3) * 30;
                    bulletManager.fireEnemyRing(this.x + offset, this.y, 6, 160, 1, '#88ffff', 4);
                }
                if (this.currentPhase >= 3) {
                    bulletManager.fireEnemyAimed(this.x, this.y + this.size, player.x, player.y, 300, 2, '#ffffff', 6);
                }
            },
            boss4: () => {
                for (let i = 0; i < 3 + this.currentPhase; i++) {
                    const angle = Math.PI / 2 + (i - (2 + this.currentPhase / 2)) * 0.3;
                    bulletManager.fireEnemyAngle(this.x, this.y + this.size, angle, 200, 1, '#ff8800', 6);
                }
                if (this.currentPhase >= 2) {
                    bulletManager.fireEnemyRing(this.x, this.y, 12, 130, 1, '#ffaa00', 5);
                }
                if (this.currentPhase >= 3) {
                    for (let i = 0; i < 3; i++) {
                        const ex = this.x + Utils.rand(-this.size * 0.5, this.size * 0.5);
                        bulletManager.fireEnemyAimed(ex, this.y + this.size, player.x, player.y, 280, 2, '#ffcc00', 5);
                    }
                }
            },
            boss5: () => {
                bulletManager.fireEnemyRing(this.x, this.y, 16 + this.currentPhase * 4, 150 + this.currentPhase * 20, 1, '#ff3366', 6);
                if (this.currentPhase >= 2) {
                    bulletManager.fireEnemySpread(this.x, this.y + this.size, 9, Math.PI / 2, 1, 220, 2, '#ff6688', 7);
                }
                if (this.currentPhase >= 3) {
                    for (let i = 0; i < 4; i++) {
                        const angle = Math.PI * 2 / 4 * i + this.timer;
                        const ex = this.x + Math.cos(angle) * this.size * 0.7;
                        const ey = this.y + Math.sin(angle) * this.size * 0.5;
                        bulletManager.fireEnemyAimed(ex, ey, player.x, player.y, 250, 1, '#ffaabb', 5);
                    }
                }
                if (this.currentPhase >= 4) {
                    bulletManager.fireEnemyRing(this.x, this.y, 8, 100, 2, '#ffffff', 8);
                }
            }
        };

        const pattern = patterns[this.type];
        if (pattern) pattern();
    }

    _specialAttack(player, bulletManager, canvasWidth, canvasHeight) {
        const specials = {
            boss1: () => {
                for (let i = 0; i < 5; i++) {
                    const x = Utils.rand(50, canvasWidth - 50);
                    bulletManager.fireEnemy(x, 0, 0, 150, 1, '#ff6644', 8);
                }
            },
            boss2: () => {
                bulletManager.fireEnemyRing(this.x, this.y, 20, 100, 1, '#cc66ff', 4);
                bulletManager.fireEnemyRing(this.x, this.y, 20, 100, 1, '#cc66ff', 4);
            },
            boss3: () => {
                for (let i = 0; i < 3; i++) {
                    setTimeout(() => {
                        if (!this.dead) {
                            bulletManager.fireEnemyRing(this.x, this.y, 12, 180, 1, '#66ffff', 5);
                        }
                    }, i * 200);
                }
            },
            boss4: () => {
                for (let i = 0; i < 10; i++) {
                    setTimeout(() => {
                        if (!this.dead) {
                            const x = Utils.rand(30, canvasWidth - 30);
                            bulletManager.fireEnemy(x, -20, Utils.rand(-30, 30), 200, 2, '#ffaa00', 7);
                        }
                    }, i * 100);
                }
            },
            boss5: () => {
                bulletManager.fireEnemyRing(this.x, this.y, 24, 120, 2, '#ff3366', 6);
                setTimeout(() => {
                    if (!this.dead) {
                        bulletManager.fireEnemyRing(this.x, this.y, 24, 180, 2, '#ff6688', 5);
                    }
                }, 300);
                setTimeout(() => {
                    if (!this.dead) {
                        bulletManager.fireEnemyRing(this.x, this.y, 24, 240, 2, '#ffaabb', 4);
                    }
                }, 600);
            }
        };

        const special = specials[this.type];
        if (special) special();
    }

    draw(ctx) {
        if (this.dead) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.teleporting) {
            ctx.globalAlpha = 0.3 + Math.sin(this.timer * 30) * 0.3;
        }

        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.6 + Math.sin(this.hitFlash * 200) * 0.4;
        }

        if (this.rage) {
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 20;
        }

        this._drawBossBody(ctx);

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    _drawBossBody(ctx) {
        const s = this.size;
        const color = this.color;

        ctx.fillStyle = color;
        ctx.strokeStyle = '#222233';
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;

        switch (this.type) {
            case 'boss1':
                this._drawLightCruiser(ctx, s);
                break;
            case 'boss2':
                this._drawAttackShip(ctx, s);
                break;
            case 'boss3':
                this._drawDestroyer(ctx, s);
                break;
            case 'boss4':
                this._drawBattleship(ctx, s);
                break;
            case 'boss5':
                this._drawExecutor(ctx, s);
                break;
        }
    }

    _drawLightCruiser(ctx, s) {
        ctx.fillStyle = '#777788';
        ctx.strokeStyle = '#555566';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.lineTo(-s * 0.2, s * 0.6);
        ctx.lineTo(-s * 0.5, s * 0.4);
        ctx.lineTo(-s * 0.7, 0);
        ctx.lineTo(-s * 0.5, -s * 0.5);
        ctx.lineTo(-s * 0.2, -s * 0.75);
        ctx.lineTo(0, -s * 0.9);
        ctx.lineTo(s * 0.2, -s * 0.75);
        ctx.lineTo(s * 0.5, -s * 0.5);
        ctx.lineTo(s * 0.7, 0);
        ctx.lineTo(s * 0.5, s * 0.4);
        ctx.lineTo(s * 0.2, s * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#666677';
        ctx.fillRect(-s * 0.12, -s * 0.85, s * 0.24, s * 0.3);
        ctx.strokeRect(-s * 0.12, -s * 0.85, s * 0.24, s * 0.3);

        ctx.fillStyle = '#555566';
        for (let i = 0; i < 3; i++) {
            const y = -s * 0.3 + i * s * 0.3;
            ctx.fillRect(-s * 0.45, y, s * 0.12, s * 0.12);
            ctx.fillRect(s * 0.33, y, s * 0.12, s * 0.12);
        }

        ctx.fillStyle = '#ff2222';
        ctx.shadowColor = '#ff2222';
        ctx.shadowBlur = 10;
        ctx.fillRect(-s * 0.15, s * 0.9, s * 0.3, s * 0.15);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#44aaff';
        ctx.globalAlpha = 0.6;
        ctx.fillRect(-s * 0.55, -s * 0.1, s * 0.1, s * 0.2);
        ctx.fillRect(s * 0.45, -s * 0.1, s * 0.1, s * 0.2);
        ctx.globalAlpha = 1;
    }

    _drawAttackShip(ctx, s) {
        ctx.fillStyle = '#666677';
        ctx.strokeStyle = '#444455';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.lineTo(-s * 0.25, s * 0.65);
        ctx.lineTo(-s * 0.6, s * 0.45);
        ctx.lineTo(-s * 0.85, 0);
        ctx.lineTo(-s * 0.7, -s * 0.55);
        ctx.lineTo(-s * 0.35, -s * 0.8);
        ctx.lineTo(0, -s * 0.95);
        ctx.lineTo(s * 0.35, -s * 0.8);
        ctx.lineTo(s * 0.7, -s * 0.55);
        ctx.lineTo(s * 0.85, 0);
        ctx.lineTo(s * 0.6, s * 0.45);
        ctx.lineTo(s * 0.25, s * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#555566';
        ctx.fillRect(-s * 0.15, -s * 0.9, s * 0.3, s * 0.35);
        ctx.strokeRect(-s * 0.15, -s * 0.9, s * 0.3, s * 0.35);

        ctx.fillStyle = '#444455';
        for (let i = 0; i < 4; i++) {
            const y = -s * 0.4 + i * s * 0.28;
            ctx.fillRect(-s * 0.55, y, s * 0.15, s * 0.15);
            ctx.fillRect(s * 0.4, y, s * 0.15, s * 0.15);
        }

        ctx.fillStyle = '#555566';
        ctx.fillRect(-s * 0.9, -s * 0.15, s * 0.15, s * 0.3);
        ctx.fillRect(s * 0.75, -s * 0.15, s * 0.15, s * 0.3);
        ctx.strokeRect(-s * 0.9, -s * 0.15, s * 0.15, s * 0.3);
        ctx.strokeRect(s * 0.75, -s * 0.15, s * 0.15, s * 0.3);

        ctx.fillStyle = '#ff3333';
        ctx.shadowColor = '#ff3333';
        ctx.shadowBlur = 12;
        ctx.fillRect(-s * 0.2, s, s * 0.4, s * 0.18);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ff6600';
        ctx.globalAlpha = 0.7 + Math.sin(this.timer * 5) * 0.2;
        ctx.beginPath();
        ctx.arc(-s * 0.82, 0, s * 0.08, 0, Math.PI * 2);
        ctx.arc(s * 0.82, 0, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    _drawDestroyer(ctx, s) {
        ctx.fillStyle = '#555566';
        ctx.strokeStyle = '#333344';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.lineTo(-s * 0.3, s * 0.7);
        ctx.lineTo(-s * 0.65, s * 0.5);
        ctx.lineTo(-s * 0.9, 0);
        ctx.lineTo(-s * 0.8, -s * 0.6);
        ctx.lineTo(-s * 0.45, -s * 0.85);
        ctx.lineTo(0, -s * 0.95);
        ctx.lineTo(s * 0.45, -s * 0.85);
        ctx.lineTo(s * 0.8, -s * 0.6);
        ctx.lineTo(s * 0.9, 0);
        ctx.lineTo(s * 0.65, s * 0.5);
        ctx.lineTo(s * 0.3, s * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#444455';
        ctx.fillRect(-s * 0.18, -s * 0.92, s * 0.36, s * 0.4);
        ctx.strokeRect(-s * 0.18, -s * 0.92, s * 0.36, s * 0.4);

        ctx.fillStyle = '#667788';
        ctx.beginPath();
        ctx.moveTo(-s * 0.15, -s * 0.92);
        ctx.lineTo(-s * 0.1, -s * 1.05);
        ctx.lineTo(s * 0.1, -s * 1.05);
        ctx.lineTo(s * 0.15, -s * 0.92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#444455';
        for (let i = 0; i < 5; i++) {
            const y = -s * 0.4 + i * s * 0.22;
            ctx.fillRect(-s * 0.6, y, s * 0.18, s * 0.12);
            ctx.fillRect(s * 0.42, y, s * 0.18, s * 0.12);
        }

        ctx.fillStyle = '#333344';
        ctx.fillRect(-s * 0.95, -s * 0.2, s * 0.18, s * 0.4);
        ctx.fillRect(s * 0.77, -s * 0.2, s * 0.18, s * 0.4);
        ctx.strokeRect(-s * 0.95, -s * 0.2, s * 0.18, s * 0.4);
        ctx.strokeRect(s * 0.77, -s * 0.2, s * 0.18, s * 0.4);

        ctx.fillStyle = '#ff4444';
        ctx.shadowColor = '#ff4444';
        ctx.shadowBlur = 15;
        ctx.fillRect(-s * 0.25, s, s * 0.5, s * 0.2);
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#ff6644';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, s * (0.3 + i * 0.2), -Math.PI * 0.3, Math.PI * 0.3);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    _drawBattleship(ctx, s) {
        ctx.fillStyle = '#444455';
        ctx.strokeStyle = '#222233';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, s * 1.0);
        ctx.lineTo(-s * 0.35, s * 0.75);
        ctx.lineTo(-s * 0.7, s * 0.55);
        ctx.lineTo(-s * 0.95, 0);
        ctx.lineTo(-s * 0.85, -s * 0.65);
        ctx.lineTo(-s * 0.5, -s * 0.88);
        ctx.lineTo(0, -s * 0.98);
        ctx.lineTo(s * 0.5, -s * 0.88);
        ctx.lineTo(s * 0.85, -s * 0.65);
        ctx.lineTo(s * 0.95, 0);
        ctx.lineTo(s * 0.7, s * 0.55);
        ctx.lineTo(s * 0.35, s * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#333344';
        ctx.fillRect(-s * 0.2, -s * 0.95, s * 0.4, s * 0.45);
        ctx.strokeRect(-s * 0.2, -s * 0.95, s * 0.4, s * 0.45);

        ctx.fillStyle = '#556677';
        ctx.beginPath();
        ctx.moveTo(-s * 0.18, -s * 0.95);
        ctx.lineTo(-s * 0.1, -s * 1.15);
        ctx.lineTo(s * 0.1, -s * 1.15);
        ctx.lineTo(s * 0.18, -s * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#333344';
        for (let i = 0; i < 6; i++) {
            const y = -s * 0.35 + i * s * 0.2;
            ctx.fillRect(-s * 0.65, y, s * 0.2, s * 0.12);
            ctx.fillRect(s * 0.45, y, s * 0.2, s * 0.12);
        }

        ctx.fillStyle = '#222233';
        ctx.fillRect(-s * 1.0, -s * 0.25, s * 0.2, s * 0.5);
        ctx.fillRect(s * 0.8, -s * 0.25, s * 0.2, s * 0.5);
        ctx.strokeRect(-s * 1.0, -s * 0.25, s * 0.2, s * 0.5);
        ctx.strokeRect(s * 0.8, -s * 0.25, s * 0.2, s * 0.5);

        ctx.fillStyle = '#556677';
        for (let i = 0; i < 3; i++) {
            const angle = -Math.PI / 2 + (i - 1) * 0.4;
            const tx = Math.cos(angle) * s * 0.9;
            const ty = Math.sin(angle) * s * 0.9;
            ctx.beginPath();
            ctx.arc(tx, ty, s * 0.08, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.fillStyle = '#ff5555';
        ctx.shadowColor = '#ff5555';
        ctx.shadowBlur = 18;
        ctx.fillRect(-s * 0.3, s, s * 0.6, s * 0.22);
        ctx.shadowBlur = 0;

        if (this.rage) {
            ctx.strokeStyle = '#ff4400';
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.6;
            for (let i = 0; i < 4; i++) {
                const r = s * (0.4 + i * 0.2);
                ctx.beginPath();
                ctx.arc(0, 0, r, -Math.PI * 0.35, Math.PI * 0.35);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
    }

    _drawExecutor(ctx, s) {
        ctx.fillStyle = '#333344';
        ctx.strokeStyle = '#111122';
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        ctx.moveTo(0, s * 1.1);
        ctx.lineTo(-s * 0.4, s * 0.8);
        ctx.lineTo(-s * 0.75, s * 0.6);
        ctx.lineTo(-s * 1.0, 0);
        ctx.lineTo(-s * 0.9, -s * 0.7);
        ctx.lineTo(-s * 0.55, -s * 0.92);
        ctx.lineTo(0, -s * 1.0);
        ctx.lineTo(s * 0.55, -s * 0.92);
        ctx.lineTo(s * 0.9, -s * 0.7);
        ctx.lineTo(s * 1.0, 0);
        ctx.lineTo(s * 0.75, s * 0.6);
        ctx.lineTo(s * 0.4, s * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#222233';
        ctx.fillRect(-s * 0.25, -s * 0.98, s * 0.5, s * 0.5);
        ctx.strokeRect(-s * 0.25, -s * 0.98, s * 0.5, s * 0.5);

        ctx.fillStyle = '#445566';
        ctx.beginPath();
        ctx.moveTo(-s * 0.22, -s * 0.98);
        ctx.lineTo(-s * 0.12, -s * 1.25);
        ctx.lineTo(s * 0.12, -s * 1.25);
        ctx.lineTo(s * 0.22, -s * 0.98);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#556677';
        ctx.beginPath();
        ctx.moveTo(-s * 0.1, -s * 1.25);
        ctx.lineTo(-s * 0.05, -s * 1.4);
        ctx.lineTo(s * 0.05, -s * 1.4);
        ctx.lineTo(s * 0.1, -s * 1.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#222233';
        for (let i = 0; i < 7; i++) {
            const y = -s * 0.3 + i * s * 0.18;
            ctx.fillRect(-s * 0.7, y, s * 0.22, s * 0.1);
            ctx.fillRect(s * 0.48, y, s * 0.22, s * 0.1);
        }

        ctx.fillStyle = '#111122';
        ctx.fillRect(-s * 1.05, -s * 0.3, s * 0.22, s * 0.6);
        ctx.fillRect(s * 0.83, -s * 0.3, s * 0.22, s * 0.6);
        ctx.strokeRect(-s * 1.05, -s * 0.3, s * 0.22, s * 0.6);
        ctx.strokeRect(s * 0.83, -s * 0.3, s * 0.22, s * 0.6);

        ctx.fillStyle = '#667788';
        for (let i = 0; i < 4; i++) {
            const angle = -Math.PI / 2 + (i - 1.5) * 0.35;
            const tx = Math.cos(angle) * s * 0.95;
            const ty = Math.sin(angle) * s * 0.95;
            ctx.beginPath();
            ctx.arc(tx, ty, s * 0.07, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.fillStyle = '#ff0000';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 20;
        ctx.fillRect(-s * 0.35, s * 1.1, s * 0.7, s * 0.25);
        ctx.shadowBlur = 0;

        const pulse = 0.5 + Math.sin(this.timer * 4) * 0.3;
        ctx.strokeStyle = `rgba(255, 100, 50, ${pulse})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const r = s * (0.35 + i * 0.22);
            ctx.beginPath();
            ctx.arc(0, 0, r, -Math.PI * 0.4, Math.PI * 0.4);
            ctx.stroke();
        }

        if (this.rage) {
            ctx.fillStyle = `rgba(255, 50, 0, ${0.1 + Math.sin(this.timer * 8) * 0.05})`;
            ctx.beginPath();
            ctx.arc(0, 0, s * 1.3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

class BossManager {
    constructor() {
        this.boss = null;
    }

    spawn(type = 'boss1', canvasWidth = 480) {
        this.boss = new Boss();
        this.boss.reset(type, canvasWidth);
        return this.boss;
    }

    update(dt, canvasWidth, canvasHeight, player, bulletManager) {
        if (this.boss && !this.boss.dead) {
            this.boss.update(dt, canvasWidth, canvasHeight, player, bulletManager);
        }
    }

    draw(ctx) {
        if (this.boss && !this.boss.dead) {
            this.boss.draw(ctx);
        }
    }

    clear() {
        this.boss = null;
    }

    get active() {
        return this.boss && !this.boss.dead && !this.boss.entering;
    }

    get entering() {
        return this.boss && this.boss.entering;
    }

    get hpRatio() {
        if (!this.boss) return 0;
        return this.boss.hp / this.boss.maxHp;
    }

    get name() {
        return this.boss ? this.boss.name : '';
    }
}
