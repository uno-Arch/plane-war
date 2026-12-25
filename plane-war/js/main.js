window.addEventListener('error', function(e) {
    console.error('全局错误:', e.error || e.message);
    const errorDiv = document.getElementById('error-display');
    if (errorDiv) {
        errorDiv.style.display = 'block';
        errorDiv.textContent = '错误: ' + (e.error ? e.error.message : e.message);
    }
    const debugStatus = document.getElementById('debug-status');
    if (debugStatus) {
        debugStatus.innerHTML += '<br>❌ 错误: ' + (e.error ? e.error.message : e.message);
    }
});

function debugLog(msg) {
    console.log(msg);
    const debugStatus = document.getElementById('debug-status');
    if (debugStatus) {
        debugStatus.innerHTML += '<br>' + msg;
    }
}

window.addEventListener('load', () => {
    try {
        debugLog('✅ 页面加载完成');
        
        const canvas = document.getElementById('game-canvas');
        const container = document.getElementById('game-container');

        if (!canvas) {
            debugLog('❌ 找不到 canvas 元素');
            return;
        }
        debugLog('✅ Canvas 元素已找到');

        function resizeCanvas() {
            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;

            const aspectRatio = 9 / 16;
            let width, height;

            if (containerWidth / containerHeight > aspectRatio) {
                height = Math.min(containerHeight * 0.95, 900);
                width = height * aspectRatio;
            } else {
                width = Math.min(containerWidth * 0.95, 540);
                height = width / aspectRatio;
            }

            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';

            const gameWidth = 480;
            const gameHeight = 800;
            if (canvas.width !== gameWidth || canvas.height !== gameHeight) {
                canvas.width = gameWidth;
                canvas.height = gameHeight;
            }

            if (window.game && window.game.starfield) {
                window.game.resize(gameWidth, gameHeight);
            }
        }

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile) {
            const mobileControls = document.getElementById('mobile-controls');
            if (mobileControls) mobileControls.classList.remove('hidden');
            const pauseBtn = document.getElementById('pause-btn');
            if (pauseBtn) pauseBtn.style.display = 'block';
        }

        debugLog('🔄 开始初始化游戏...');

        const game = new Game(canvas);
        window.game = game;

        debugLog('✅ 游戏对象创建成功');

        let lastTime = 0;
        function gameLoop(timestamp) {
            const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
            lastTime = timestamp;

            try {
                game.update(dt);
                game.draw();
            } catch (e) {
                console.error('游戏循环错误:', e);
            }

            requestAnimationFrame(gameLoop);
        }

        game.ui.showScreen('menu');
        debugLog('✅ 菜单已显示');

        try {
            game.audio.startBGM('menu');
        } catch (e) {
            console.warn('音频启动失败:', e);
        }

        requestAnimationFrame(gameLoop);

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Escape' || e.code === 'KeyP') {
                if (game.state === GameState.PLAYING || game.state === GameState.PAUSED) {
                    game.togglePause();
                }
            }
        });

        let userInteracted = false;
        function resumeAudio() {
            if (!userInteracted && game.audio && game.audio.ctx) {
                game.audio.ctx.resume();
                userInteracted = true;
            }
        }
        document.addEventListener('click', resumeAudio, { once: true });
        document.addEventListener('touchstart', resumeAudio, { once: true });
        document.addEventListener('keydown', resumeAudio, { once: true });

        debugLog('🎉 游戏启动成功！');

    } catch (e) {
        console.error('游戏初始化失败:', e);
        const errorDiv = document.getElementById('error-display');
        if (errorDiv) {
            errorDiv.style.display = 'block';
            errorDiv.textContent = '初始化错误: ' + e.message;
        }
        debugLog('❌ 初始化失败: ' + e.message);
    }
});
