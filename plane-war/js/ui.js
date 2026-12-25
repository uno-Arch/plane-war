class UIManager {
    constructor(game) {
        this.game = game;
        this.screens = {};
        this.currentScreen = null;
        this._initScreens();
        this._initButtons();
    }

    _initScreens() {
        this.screens = {
            menu: document.getElementById('main-menu'),
            ship: document.getElementById('ship-select'),
            modes: document.getElementById('mode-select'),
            stage: document.getElementById('stage-select'),
            rank: document.getElementById('rank-screen'),
            settings: document.getElementById('settings-screen'),
            pause: document.getElementById('pause-menu'),
            gameover: document.getElementById('gameover-screen'),
            stageClear: document.getElementById('stage-clear')
        };
    }

    _initButtons() {
        try {
            const menuBtns = document.querySelectorAll('.menu-btn');
            console.log('找到 ' + menuBtns.length + ' 个菜单按钮');
            if (typeof debugLog === 'function') {
                debugLog('✅ 找到 ' + menuBtns.length + ' 个菜单按钮');
            }
            menuBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const action = btn.dataset.action;
                    console.log('点击按钮: ' + action);
                    if (typeof debugLog === 'function') {
                        debugLog('👉 点击按钮: ' + action);
                    }
                    try {
                        if (this.game.audio) this.game.audio.playClick();
                        this._handleAction(action);
                    } catch (e) {
                        console.error('按钮点击错误:', e);
                        if (typeof debugLog === 'function') {
                            debugLog('❌ 按钮点击错误: ' + e.message);
                        }
                    }
                });
                btn.addEventListener('mouseenter', () => {
                    try {
                        if (this.game.audio) this.game.audio.playHover();
                    } catch (e) {}
                });
            });

            document.querySelectorAll('.mode-card').forEach(card => {
                card.addEventListener('click', () => {
                    const mode = card.dataset.mode;
                    try {
                        if (this.game.audio) this.game.audio.playClick();
                        this._handleModeSelect(mode);
                    } catch (e) {
                        console.error('模式选择错误:', e);
                    }
                });
            });

            document.querySelectorAll('.rank-tab').forEach(tab => {
                tab.addEventListener('click', () => {
                    try {
                        if (this.game.audio) this.game.audio.playClick();
                        document.querySelectorAll('.rank-tab').forEach(t => t.classList.remove('active'));
                        tab.classList.add('active');
                        this._updateRankList(tab.dataset.rank);
                    } catch (e) {
                        console.error('排行标签错误:', e);
                    }
                });
            });

            document.querySelectorAll('.setting-toggle').forEach(toggle => {
                toggle.addEventListener('click', () => {
                    try {
                        if (this.game.audio) this.game.audio.playClick();
                        toggle.classList.toggle('active');
                        this._handleSettingToggle(toggle.id, toggle.classList.contains('active'));
                    } catch (e) {
                        console.error('设置切换错误:', e);
                    }
                });
            });

            const pauseBtn = document.getElementById('pause-btn');
            if (pauseBtn) {
                pauseBtn.addEventListener('click', () => {
                    try {
                        if (this.game.audio) this.game.audio.playClick();
                        this.game.togglePause();
                    } catch (e) {
                        console.error('暂停按钮错误:', e);
                    }
                });
            }

            const skillBtn = document.getElementById('skill-btn');
            if (skillBtn) {
                skillBtn.addEventListener('click', () => {
                    try {
                        if (this.game.player && this.game.player.skillReady) {
                            this.game.useSkill();
                        }
                    } catch (e) {
                        console.error('技能按钮错误:', e);
                    }
                });
            }

            console.log('按钮初始化完成');
        } catch (e) {
            console.error('按钮初始化失败:', e);
        }
    }

    _handleAction(action) {
        switch (action) {
            case 'start':
                this.showScreen('modes');
                break;
            case 'ship':
                this.showScreen('ship');
                this._updateShipList();
                break;
            case 'modes':
                this.showScreen('modes');
                break;
            case 'rank':
                this.showScreen('rank');
                this._updateRankList('endless');
                break;
            case 'settings':
                this.showScreen('settings');
                break;
            case 'back-to-menu':
                this.showScreen('menu');
                break;
            case 'back-to-modes':
                this.showScreen('modes');
                break;
            case 'confirm-ship':
                this.showScreen('menu');
                break;
            case 'resume':
                this.game.togglePause();
                break;
            case 'restart':
                this.hideAllScreens();
                this.game.restart();
                break;
            case 'retry':
                this.hideAllScreens();
                this.game.restart();
                break;
            case 'quit':
                this.game.quitToMenu();
                break;
            case 'next-stage':
                this.hideAllScreens();
                this.game.nextStage();
                break;
        }
    }

    _handleModeSelect(mode) {
        this.game.setGameMode(mode);
        if (mode === 'story') {
            this.showScreen('stage');
            this._updateStageList();
        } else if (mode === 'endless') {
            this.hideAllScreens();
            this.game.startGame('endless');
        } else if (mode === 'boss') {
            this.showScreen('stage');
            this._updateBossList();
        }
    }

    _handleSettingToggle(id, active) {
        switch (id) {
            case 'toggle-sfx':
                this.game.audio.setSFXEnabled(active);
                break;
            case 'toggle-bgm':
                this.game.audio.setBGMEnabled(active);
                if (active) {
                    this.game.audio.startBGM('menu');
                } else {
                    this.game.audio.stopBGM();
                }
                break;
            case 'toggle-particle':
                this.game.particles.enabled = active;
                break;
            case 'toggle-scanline':
                this.game.scanlineEffect = active;
                break;
            case 'toggle-vibrate':
                this.game.vibrationEnabled = active;
                break;
        }
    }

    showScreen(name) {
        this.hideAllScreens();
        if (this.screens[name]) {
            this.screens[name].classList.remove('hidden');
            this.currentScreen = name;
        }
    }

    hideAllScreens() {
        for (const name in this.screens) {
            this.screens[name].classList.add('hidden');
        }
        this.currentScreen = null;
    }

    showHUD() {
        document.getElementById('hud').classList.remove('hidden');
    }

    hideHUD() {
        document.getElementById('hud').classList.add('hidden');
    }

    _updateShipList() {
        const list = document.getElementById('ship-list');
        list.innerHTML = '';

        const ships = ['falcon', 'xwing', 'ywing', 'awing', 'jedi'];
        ships.forEach((shipId, index) => {
            const ship = ShipTypes[shipId];
            const unlocked = index === 0 || this.game.saveData.unlockedShips.includes(shipId);
            const item = document.createElement('div');
            item.className = 'ship-item' + (this.game.selectedShip === shipId ? ' selected' : '') + (!unlocked ? ' locked' : '');
            item.innerHTML = `
                <div class="ship-item-name">${unlocked ? ship.name : '???'}</div>
                <div class="ship-item-type">${unlocked ? ship.type : '未解锁'}</div>
            `;
            if (unlocked) {
                item.addEventListener('click', () => {
                    this.game.audio.playClick();
                    this.game.selectedShip = shipId;
                    this._updateShipList();
                    this._updateShipDetail(shipId);
                });
            }
            list.appendChild(item);
        });

        this._updateShipDetail(this.game.selectedShip);
    }

    _updateShipDetail(shipId) {
        const ship = ShipTypes[shipId];
        document.getElementById('ship-name').textContent = ship.name;
        document.getElementById('ship-type').textContent = ship.type;
        document.getElementById('ship-desc').textContent = ship.description;
        document.getElementById('ship-preview').textContent = '🚀';

        const stats = document.getElementById('ship-stats');
        const statData = [
            { label: '火力', value: (ship.weaponLevels[4].damage * ship.weaponLevels[4].count) / 15 * 100 },
            { label: '速度', value: ship.speed / 500 * 100 },
            { label: '生命', value: ship.maxHp / 8 * 100 },
            { label: '技能', value: (25 - ship.skillCooldown) / 20 * 100 }
        ];
        stats.innerHTML = statData.map(s => `
            <div class="stat-row">
                <span class="stat-label">${s.label}</span>
                <div class="stat-bar">
                    <div class="stat-fill" style="width: ${Math.min(100, s.value)}%"></div>
                </div>
            </div>
        `).join('');
    }

    _updateStageList() {
        const list = document.getElementById('stage-list');
        list.innerHTML = '';

        const totalStages = 5;
        const unlockedStages = this.game.saveData.unlockedStages || 1;

        for (let i = 1; i <= totalStages; i++) {
            const unlocked = i <= unlockedStages;
            const cleared = this.game.saveData.stageRanks && this.game.saveData.stageRanks[i];
            const node = document.createElement('div');
            node.className = 'stage-node' + (!unlocked ? ' locked' : '') + (cleared ? ' cleared' : '');
            node.innerHTML = `
                <div class="stage-node-num">${i}</div>
                <div class="stage-node-rank">${cleared ? this.game.saveData.stageRanks[i] : (unlocked ? '' : '🔒')}</div>
            `;
            if (unlocked) {
                node.addEventListener('click', () => {
                    this.game.audio.playClick();
                    this.hideAllScreens();
                    this.game.startGame('story', i);
                });
            }
            list.appendChild(node);
        }
    }

    _updateBossList() {
        const list = document.getElementById('stage-list');
        list.innerHTML = '';

        const bosses = ['boss1', 'boss2', 'boss3', 'boss4', 'boss5'];
        const bossNames = ['钢铁要塞', '虚空母舰', '量子巨兽', '银河霸主', '终极造物'];
        const unlockedBosses = this.game.saveData.unlockedBosses || 1;

        bosses.forEach((bossId, i) => {
            const unlocked = i < unlockedBosses;
            const node = document.createElement('div');
            node.className = 'stage-node' + (!unlocked ? ' locked' : '');
            node.innerHTML = `
                <div class="stage-node-num">${i + 1}</div>
                <div class="stage-node-rank" style="font-size:10px">${unlocked ? bossNames[i] : '🔒'}</div>
            `;
            if (unlocked) {
                node.addEventListener('click', () => {
                    this.game.audio.playClick();
                    this.hideAllScreens();
                    this.game.startGame('boss', i + 1);
                });
            }
            list.appendChild(node);
        });
    }

    _updateRankList(type) {
        const list = document.getElementById('rank-list');
        list.innerHTML = '';

        const scores = this.game.saveData.scores ? (this.game.saveData.scores[type] || []) : [];

        if (scores.length === 0) {
            list.innerHTML = '<div style="text-align:center;color:var(--text-secondary);padding:30px;">暂无记录</div>';
            return;
        }

        scores.slice(0, 10).forEach((score, index) => {
            const item = document.createElement('div');
            item.className = 'rank-item';
            item.innerHTML = `
                <div class="rank-num">${index + 1}</div>
                <div class="rank-name">玩家</div>
                <div class="rank-score">${Utils.formatNumber(score)}</div>
            `;
            list.appendChild(item);
        });
    }

    updateHUD(game) {
        const livesEl = document.getElementById('lives');
        let livesHtml = '';
        for (let i = 0; i < game.player.hp; i++) {
            livesHtml += '💚';
        }
        livesEl.innerHTML = livesHtml;

        document.getElementById('score').textContent = Utils.formatNumber(game.score);

        if (game.combo > 1) {
            document.getElementById('combo').textContent = `连击 x${game.combo}`;
        } else {
            document.getElementById('combo').textContent = '';
        }

        document.getElementById('bomb-count').textContent = `💣 ${game.player.bombCount}`;

        const skillBtn = document.getElementById('skill-btn');
        const skillCd = document.getElementById('skill-cd');
        if (game.player.skillReady) {
            skillBtn.classList.add('ready');
            skillBtn.classList.remove('on-cooldown');
            skillCd.style.height = '0%';
        } else {
            skillBtn.classList.remove('ready');
            skillBtn.classList.add('on-cooldown');
            skillCd.style.height = (game.player.skillCooldownRatio * 100) + '%';
        }

        const buffsEl = document.getElementById('buffs');
        let buffsHtml = '';
        if (game.player.shield) buffsHtml += '<div class="buff-icon">🛡</div>';
        if (game.player.wingmen.some(w => w.active)) buffsHtml += '<div class="buff-icon">👾</div>';
        if (game.player.slowTime) buffsHtml += '<div class="buff-icon">⏱</div>';
        buffsEl.innerHTML = buffsHtml;

        const bossBar = document.getElementById('boss-bar');
        if (game.bossManager.active || game.bossManager.entering) {
            bossBar.classList.add('active');
            document.getElementById('boss-bar-fill').style.width = (game.bossManager.hpRatio * 100) + '%';
            document.getElementById('boss-bar-label').textContent = game.bossManager.name;
        } else {
            bossBar.classList.remove('active');
        }

        if (game.gameMode === 'story') {
            document.getElementById('stage-info').textContent = `STAGE ${game.currentStage}-${game.currentWave}`;
        } else if (game.gameMode === 'endless') {
            document.getElementById('stage-info').textContent = `WAVE ${game.currentWave}`;
        } else {
            document.getElementById('stage-info').textContent = `BOSS 挑战`;
        }
    }

    showBossWarning(show) {
        const warning = document.getElementById('boss-warning');
        if (show) {
            warning.classList.remove('hidden');
        } else {
            warning.classList.add('hidden');
        }
    }

    showGameOver(score, kills, maxCombo, time, isNewRecord) {
        document.getElementById('final-score').textContent = Utils.formatNumber(score);
        document.getElementById('final-kills').textContent = kills;
        document.getElementById('final-combo').textContent = `x${maxCombo}`;
        document.getElementById('final-time').textContent = Utils.formatTime(time);
        document.getElementById('new-record').classList.toggle('hidden', !isNewRecord);
        document.getElementById('gameover-title').textContent = 'GAME OVER';
        this.showScreen('gameover');
    }

    showStageClear(score, kills, maxCombo, rank) {
        document.getElementById('stage-score').textContent = Utils.formatNumber(score);
        document.getElementById('stage-kills').textContent = kills;
        document.getElementById('stage-combo').textContent = `x${maxCombo}`;
        const rankEl = document.getElementById('stage-rank');
        rankEl.textContent = rank;
        rankEl.className = 'result-value rank-' + rank.toLowerCase();
        this.showScreen('stageClear');
    }

    showMobileControls(show) {
        const controls = document.getElementById('mobile-controls');
        if (show) {
            controls.classList.remove('hidden');
        } else {
            controls.classList.add('hidden');
        }
    }
}
