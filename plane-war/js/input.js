class InputManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.mouse = { x: 0, y: 0, down: false };
        this.touch = { x: 0, y: 0, active: false };
        this.keys = {};
        this.enabled = true;
        this.bombPressed = false;
        this.skillPressed = false;
        this._init();
    }

    _init() {
        this.canvas.addEventListener('mousemove', (e) => this._onMouseMove(e));
        this.canvas.addEventListener('mousedown', (e) => this._onMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this._onMouseUp(e));
        this.canvas.addEventListener('mouseleave', () => { this.mouse.down = false; });

        this.canvas.addEventListener('touchstart', (e) => this._onTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this._onTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this._onTouchEnd(e), { passive: false });

        window.addEventListener('keydown', (e) => this._onKeyDown(e));
        window.addEventListener('keyup', (e) => this._onKeyUp(e));

        const bombBtn = document.getElementById('mobile-bomb');
        const skillBtn = document.getElementById('mobile-skill');
        if (bombBtn) {
            bombBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.bombPressed = true; });
            bombBtn.addEventListener('mousedown', () => { this.bombPressed = true; });
        }
        if (skillBtn) {
            skillBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.skillPressed = true; });
            skillBtn.addEventListener('mousedown', () => { this.skillPressed = true; });
        }
    }

    _getCanvasPos(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    _onMouseMove(e) {
        const pos = this._getCanvasPos(e.clientX, e.clientY);
        this.mouse.x = pos.x;
        this.mouse.y = pos.y;
    }

    _onMouseDown(e) {
        this.mouse.down = true;
    }

    _onMouseUp(e) {
        this.mouse.down = false;
    }

    _onTouchStart(e) {
        e.preventDefault();
        if (e.touches.length > 0) {
            const touch = e.touches[0];
            const pos = this._getCanvasPos(touch.clientX, touch.clientY);
            this.touch.x = pos.x;
            this.touch.y = pos.y;
            this.touch.active = true;
        }
    }

    _onTouchMove(e) {
        e.preventDefault();
        if (e.touches.length > 0) {
            const touch = e.touches[0];
            const pos = this._getCanvasPos(touch.clientX, touch.clientY);
            this.touch.x = pos.x;
            this.touch.y = pos.y;
        }
    }

    _onTouchEnd(e) {
        e.preventDefault();
        if (e.touches.length === 0) {
            this.touch.active = false;
        }
    }

    _onKeyDown(e) {
        this.keys[e.code] = true;
        if (e.code === 'Space' || e.code === 'KeyK') {
            this.bombPressed = true;
        }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') {
            this.skillPressed = true;
        }
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
        }
    }

    _onKeyUp(e) {
        this.keys[e.code] = false;
    }

    isKeyDown(code) {
        return !!this.keys[code];
    }

    getMoveDirection() {
        let dx = 0, dy = 0;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) dx -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) dx += 1;
        if (this.keys['ArrowUp'] || this.keys['KeyW']) dy -= 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) dy += 1;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 0) {
            dx /= len;
            dy /= len;
        }
        return { x: dx, y: dy };
    }

    isShooting() {
        return this.mouse.down || this.touch.active || this.keys['KeyJ'] || this.keys['KeyZ'];
    }

    consumeBomb() {
        if (this.bombPressed) {
            this.bombPressed = false;
            return true;
        }
        return false;
    }

    consumeSkill() {
        if (this.skillPressed) {
            this.skillPressed = false;
            return true;
        }
        return false;
    }

    getTargetPos(defaultX, defaultY) {
        if (this.touch.active) {
            return { x: this.touch.x, y: this.touch.y };
        }
        if (this.mouse.down || this.mouse.x > 0 || this.mouse.y > 0) {
            return { x: this.mouse.x, y: this.mouse.y };
        }
        return { x: defaultX, y: defaultY };
    }

    reset() {
        this.bombPressed = false;
        this.skillPressed = false;
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.keys = {};
            this.mouse.down = false;
            this.touch.active = false;
            this.bombPressed = false;
            this.skillPressed = false;
        }
    }
}
