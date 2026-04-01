/**
 * 🎵 Birthday Game Sound Engine
 * Web Audio API-based sound system — no external files needed
 */

const GameSounds = (() => {
    let ctx = null;

    function getCtx() {
        if (!ctx) {
            try {
                ctx = new (window.AudioContext || window.webkitAudioContext)();
            } catch(e) { return null; }
        }
        // Resume if suspended (browser autoplay policy)
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }

    function playTone(freq, type, duration, volume, startDelay = 0) {
        const c = getCtx();
        if (!c) return;
        const osc  = c.createOscillator();
        const gain = c.createGain();
        osc.connect(gain);
        gain.connect(c.destination);
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        const t = c.currentTime + startDelay;
        gain.gain.setValueAtTime(volume || 0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.start(t);
        osc.stop(t + duration);
    }

    function playNote(freq, dur, vol, delay) {
        playTone(freq, 'sine', dur, vol || 0.25, delay || 0);
    }

    const sounds = {

        // ── UI ────────────────────────────────────────────────────
        hover() {
            playTone(880, 'sine', 0.08, 0.06);
        },

        click() {
            playTone(660, 'square', 0.1, 0.12);
            setTimeout(() => playTone(880, 'sine', 0.08, 0.08), 60);
        },

        // ── Game Events ───────────────────────────────────────────
        pop() {
            // Balloon pop: short noise burst
            const c = getCtx();
            if (!c) return;
            const buf = c.createBuffer(1, c.sampleRate * 0.12, c.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
            }
            const src  = c.createBufferSource();
            const gain = c.createGain();
            src.buffer = buf;
            src.connect(gain);
            gain.connect(c.destination);
            gain.gain.value = 0.4;
            src.start();
        },

        score() {
            // Rising ding
            playTone(523, 'sine', 0.12, 0.2);
            playTone(659, 'sine', 0.12, 0.2, 0.1);
            playTone(784, 'sine', 0.15, 0.2, 0.2);
        },

        combo() {
            // Excited rapid ascent
            [523,659,784,1047,1319].forEach((f, i) => playTone(f, 'sine', 0.1, 0.22, i * 0.07));
        },

        collect() {
            // Coin collect sparkle
            playTone(1047, 'sine', 0.08, 0.18);
            playTone(1319, 'sine', 0.08, 0.18, 0.06);
        },

        correct() {
            // Correct answer chime
            playTone(784, 'sine', 0.15, 0.25);
            playTone(1047, 'sine', 0.18, 0.25, 0.15);
        },

        wrong() {
            // Wrong answer buzz
            playTone(200, 'sawtooth', 0.15, 0.25);
            playTone(150, 'sawtooth', 0.15, 0.2, 0.12);
        },

        levelUp() {
            // Level up fanfare
            [523,659,784,659,784,1047].forEach((f, i) => playTone(f, 'sine', 0.14, 0.28, i * 0.1));
        },

        gameOver() {
            // Sad descending
            [523,440,349,262].forEach((f, i) => playTone(f, 'sawtooth', 0.2, 0.25, i * 0.18));
        },

        win() {
            // Victory jingle
            const melody = [[523,0],[659,0.1],[784,0.2],[784,0.32],[880,0.42],[1047,0.52]];
            melody.forEach(([f, d]) => playTone(f, 'sine', 0.18, 0.3, d));
        },

        cardFlip() {
            playTone(440, 'sine', 0.06, 0.15);
            playTone(660, 'sine', 0.06, 0.10, 0.05);
        },

        match() {
            // Memory card match
            playTone(784, 'sine', 0.12, 0.2);
            playTone(1047, 'sine', 0.14, 0.2, 0.1);
            playTone(1319, 'sine', 0.16, 0.2, 0.2);
        },

        slice() {
            // Cake slice swish
            const c = getCtx();
            if (!c) return;
            const buf = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.3;
            }
            const src  = c.createBufferSource();
            const gain = c.createGain();
            const filt = c.createBiquadFilter();
            filt.type = 'highpass';
            filt.frequency.value = 2000;
            src.buffer = buf;
            src.connect(filt);
            filt.connect(gain);
            gain.connect(c.destination);
            gain.gain.setValueAtTime(0.4, c.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
            src.start();
        },

        bounce() {
            // Pinball bounce
            playTone(300, 'square', 0.06, 0.2);
            playTone(450, 'sine', 0.05, 0.15, 0.04);
        },

        candle() {
            // Candle lit sparkle
            playTone(1047, 'sine', 0.1, 0.15);
            playTone(1568, 'sine', 0.08, 0.12, 0.08);
        },

        stack() {
            // Gift stacked thud
            playTone(120, 'sine', 0.12, 0.3);
            playTone(200, 'sine', 0.08, 0.2, 0.05);
        },

        ambient() {
            // Background music loop (gentle birthday theme)
            const melody = [
                [523,0.0],[523,0.18],[587,0.36],[523,0.54],
                [698,0.72],[659,0.9],[0,1.2],
                [523,1.5],[523,1.68],[587,1.86],[523,2.04],
                [784,2.22],[698,2.40]
            ];
            melody.forEach(([f,d]) => { if(f) playTone(f, 'sine', 0.22, 0.12, d); });
        }
    };

    // Resume audio context on first user interaction (browser policy)
    function unlockAudio() {
        getCtx();
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('keydown', unlockAudio);
        document.removeEventListener('touchstart', unlockAudio);
    }
    document.addEventListener('click', unlockAudio);
    document.addEventListener('keydown', unlockAudio);
    document.addEventListener('touchstart', unlockAudio);

    return sounds;
})();

// Global shorthand
window.SFX = GameSounds;
