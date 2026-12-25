class AudioManager {
    constructor() {
        this.enabled = true;
        this.bgmEnabled = true;
        this.ctx = null;
        this.masterGain = null;
        this.bgmGain = null;
        this.sfxGain = null;
        this.bgmOscillator = null;
        this.bgmInterval = null;
        this._init();
    }

    _init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.5;
            this.masterGain.connect(this.ctx.destination);

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0.15;
            this.bgmGain.connect(this.masterGain);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.3;
            this.sfxGain.connect(this.masterGain);
        } catch (e) {
            this.enabled = false;
            console.warn('Web Audio API not supported');
        }
    }

    _ensureContext() {
        if (!this.ctx) return false;
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return this.enabled;
    }

    playTone(freq, duration, type = 'sine', volume = 0.3) {
        if (!this._ensureContext()) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playShoot() {
        if (!this._ensureContext()) return;
        this.playTone(880, 0.06, 'square', 0.15);
    }

    playShootStrong() {
        if (!this._ensureContext()) return;
        this.playTone(440, 0.1, 'sawtooth', 0.2);
        setTimeout(() => this.playTone(660, 0.08, 'square', 0.15), 20);
    }

    playHit() {
        if (!this._ensureContext()) return;
        this.playTone(200, 0.08, 'square', 0.2);
    }

    playExplosion() {
        if (!this._ensureContext()) return;

        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800;

        const gain = this.ctx.createGain();
        gain.gain.value = 0.4;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start();
    }

    playBigExplosion() {
        if (!this._ensureContext()) return;

        const bufferSize = this.ctx.sampleRate * 0.6;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(500, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.5);

        const gain = this.ctx.createGain();
        gain.gain.value = 0.6;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start();

        this.playTone(80, 0.4, 'sine', 0.3);
    }

    playPowerup() {
        if (!this._ensureContext()) return;
        [523, 659, 784, 1047].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.1, 'sine', 0.2), i * 60);
        });
    }

    playUpgrade() {
        if (!this._ensureContext()) return;
        [440, 554, 659, 880, 1047].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.12, 'triangle', 0.25), i * 70);
        });
    }

    playPlayerHit() {
        if (!this._ensureContext()) return;
        this.playTone(150, 0.3, 'sawtooth', 0.3);
        setTimeout(() => this.playTone(100, 0.2, 'square', 0.25), 50);
    }

    playBomb() {
        if (!this._ensureContext()) return;

        const bufferSize = this.ctx.sampleRate * 0.8;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.2);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.7);

        const gain = this.ctx.createGain();
        gain.gain.value = 0.7;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start();

        this.playTone(60, 0.6, 'sine', 0.4);
    }

    playBossWarning() {
        if (!this._ensureContext()) return;
        const pattern = [440, 0, 440, 0, 440, 0, 330, 0];
        pattern.forEach((freq, i) => {
            if (freq > 0) {
                setTimeout(() => this.playTone(freq, 0.15, 'square', 0.3), i * 120);
            }
        });
    }

    playBossDefeat() {
        if (!this._ensureContext()) return;
        const notes = [523, 659, 784, 1047, 1319, 1568];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'triangle', 0.3), i * 100);
        });
    }

    playClick() {
        if (!this._ensureContext()) return;
        this.playTone(660, 0.04, 'square', 0.15);
    }

    playHover() {
        if (!this._ensureContext()) return;
        this.playTone(880, 0.03, 'sine', 0.1);
    }

    playGameOver() {
        if (!this._ensureContext()) return;
        const notes = [440, 392, 349, 294, 262];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sawtooth', 0.25), i * 150);
        });
    }

    playStageClear() {
        if (!this._ensureContext()) return;
        const notes = [523, 659, 784, 1047, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'triangle', 0.3), i * 120);
        });
    }

    playSkill() {
        if (!this._ensureContext()) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, this.ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
    }

    startBGM(type = 'menu') {
        if (!this._ensureContext() || !this.bgmEnabled) return;
        this.stopBGM();

        const melodies = {
            menu: [392, 440, 494, 523, 494, 440, 392, 330],
            stage: [523, 587, 659, 698, 784, 698, 659, 587, 523, 440, 494, 523],
            boss: [392, 349, 392, 440, 392, 349, 294, 330]
        };

        const melody = melodies[type] || melodies.menu;
        let noteIdx = 0;
        const noteDur = 0.25;

        this.bgmInterval = setInterval(() => {
            if (!this.bgmEnabled || !this.enabled) return;

            const freq = melody[noteIdx % melody.length];
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + noteDur);
            osc.connect(gain);
            gain.connect(this.bgmGain);
            osc.start();
            osc.stop(this.ctx.currentTime + noteDur);

            if (noteIdx % 4 === 0) {
                const bass = this.ctx.createOscillator();
                const bassGain = this.ctx.createGain();
                bass.type = 'sine';
                bass.frequency.value = freq / 2;
                bassGain.gain.setValueAtTime(0, this.ctx.currentTime);
                bassGain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.02);
                bassGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + noteDur * 2);
                bass.connect(bassGain);
                bassGain.connect(this.bgmGain);
                bass.start();
                bass.stop(this.ctx.currentTime + noteDur * 2);
            }

            noteIdx++;
        }, noteDur * 1000);
    }

    stopBGM() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }

    setVolume(volume) {
        if (this.masterGain) {
            this.masterGain.gain.value = Utils.clamp(volume, 0, 1);
        }
    }

    setSFXEnabled(enabled) {
        this.enabled = enabled;
        if (this.sfxGain) {
            this.sfxGain.gain.value = enabled ? 0.3 : 0;
        }
    }

    setBGMEnabled(enabled) {
        this.bgmEnabled = enabled;
        if (!enabled) {
            this.stopBGM();
        }
    }
}
