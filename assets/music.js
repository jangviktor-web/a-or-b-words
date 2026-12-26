// assets/music.js — 高质量生成式氛围乐引擎（纯 WebAudio，无外部音频文件）
//
// 手法：慢起音和弦垫（双振荡器微失谐 + 低通）+ FM 铃音五声音阶稀疏落音
//       + 程序生成卷积混响 + 反馈延迟 + 粉红噪声雨声层 + 限幅防爆音。
// 24 首曲目 = 调式 / 根音 / 和弦进行 / 密度 / 雨声 / 明亮度的参数组合。
// 接口（app.js 使用）：window.MUSIC_TRACKS、new window.Music()、
//   play(index) / pause() / setVolume(v) / playing / index / getByteData()

window.MUSIC_TRACKS = [
  { name: 'Rainy Window',     root: 50, mode: 'minor', prog: 'andalusian', density: 0.32, rain: 0.7, bright: 0.5 },
  { name: 'Morning Mist',     root: 53, mode: 'lydian', prog: 'dream',     density: 0.38, rain: 0.0, bright: 0.7 },
  { name: 'Slow River',       root: 48, mode: 'major', prog: 'pop',        density: 0.42, rain: 0.25, bright: 0.6 },
  { name: 'Night Library',    root: 45, mode: 'dorian', prog: 'jazz',      density: 0.28, rain: 0.0, bright: 0.4 },
  { name: 'Paper Planes',     root: 55, mode: 'major', prog: 'pop',        density: 0.55, rain: 0.0, bright: 0.85 },
  { name: 'Deep Focus',       root: 43, mode: 'minor', prog: 'drone',     density: 0.16, rain: 0.0, bright: 0.3 },
  { name: 'Café Drizzle',     root: 51, mode: 'dorian', prog: 'jazz',      density: 0.45, rain: 0.45, bright: 0.55 },
  { name: 'First Snow',       root: 57, mode: 'lydian', prog: 'dream',     density: 0.34, rain: 0.0, bright: 0.9 },
  { name: 'Amber Light',      root: 50, mode: 'major', prog: 'folk',       density: 0.48, rain: 0.0, bright: 0.65 },
  { name: 'Midnight Train',   root: 46, mode: 'minor', prog: 'andalusian', density: 0.3, rain: 0.35, bright: 0.45 },
  { name: 'Bamboo Garden',    root: 52, mode: 'pent', prog: 'drone',       density: 0.4, rain: 0.2, bright: 0.6 },
  { name: 'Study Room',       root: 48, mode: 'dorian', prog: 'folk',      density: 0.36, rain: 0.0, bright: 0.5 },
  { name: 'Ocean Breath',     root: 45, mode: 'lydian', prog: 'dream',     density: 0.22, rain: 0.55, bright: 0.5 },
  { name: 'Old Photograph',   root: 53, mode: 'major', prog: 'folk',       density: 0.4, rain: 0.0, bright: 0.45 },
  { name: 'Quiet Campus',     root: 55, mode: 'dorian', prog: 'pop',       density: 0.5, rain: 0.0, bright: 0.75 },
  { name: 'Forest Rain',      root: 47, mode: 'pent', prog: 'drone',       density: 0.3, rain: 0.85, bright: 0.4 },
  { name: 'Golden Hour',      root: 50, mode: 'lydian', prog: 'pop',       density: 0.46, rain: 0.0, bright: 0.8 },
  { name: 'Insomnia',         root: 44, mode: 'minor', prog: 'drone',     density: 0.18, rain: 0.3, bright: 0.25 },
  { name: 'Spring Letter',    root: 56, mode: 'major', prog: 'dream',     density: 0.52, rain: 0.0, bright: 0.85 },
  { name: 'Stone Bridge',     root: 49, mode: 'dorian', prog: 'andalusian', density: 0.33, rain: 0.15, bright: 0.5 },
  { name: 'Warm Blanket',     root: 51, mode: 'major', prog: 'jazz',       density: 0.38, rain: 0.4, bright: 0.55 },
  { name: 'Starlight Desk',   root: 54, mode: 'lydian', prog: 'jazz',      density: 0.44, rain: 0.0, bright: 0.7 },
  { name: 'Autumn Walk',      root: 48, mode: 'minor', prog: 'folk',       density: 0.42, rain: 0.1, bright: 0.55 },
  { name: 'Still Water',      root: 46, mode: 'pent', prog: 'dream',       density: 0.24, rain: 0.5, bright: 0.45 },
];

// 调式音阶（半音偏移）
const MODES = {
  major:  [0, 2, 4, 7, 9],
  minor:  [0, 3, 5, 7, 10],
  dorian: [0, 2, 3, 7, 9],
  lydian: [0, 2, 4, 6, 9],
  pent:   [0, 2, 4, 7, 9],
};
// 和弦进行：每项为相对根音的和弦根偏移 + 和弦构成（半音）
const PROGS = {
  pop:        [[0, [0, 4, 7, 11]], [9, [0, 3, 7, 10]], [5, [0, 4, 7, 11]], [7, [0, 4, 7, 10]]],
  jazz:       [[2, [0, 3, 7, 10]], [7, [0, 4, 7, 10]], [0, [0, 4, 7, 11]], [9, [0, 3, 7, 10]]],
  dream:      [[0, [0, 4, 7, 14]], [5, [0, 4, 7, 11]], [9, [0, 3, 7, 14]], [7, [0, 4, 7, 14]]],
  folk:       [[0, [0, 4, 7]], [5, [0, 4, 7]], [0, [0, 4, 7]], [7, [0, 4, 7]]],
  andalusian: [[0, [0, 3, 7]], [10, [0, 4, 7]], [8, [0, 4, 7]], [7, [0, 4, 7]]],
  drone:      [[0, [0, 7, 12]], [0, [0, 3, 7, 10]], [0, [0, 7, 14]], [0, [0, 3, 7]]],
};

const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const rand = (a, b) => a + Math.random() * (b - a);

window.Music = class Music {
  constructor() {
    this.ctx = null;
    this.index = -1;
    this.track = null;
    this.playing = false;
    this.volume = 0.5;
    this.timers = [];
    this.liveNodes = new Set();
  }

  ensureCtx() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();

    this.bus = ctx.createGain();
    this.bus.gain.value = 0;
    this.master = ctx.createGain();
    this.master.gain.value = this.volume * 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 6;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.bus.connect(this.master);
    this.master.connect(comp);
    comp.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeIR(3.4, 2.6);
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    this.reverb.connect(wet); wet.connect(this.bus);

    this.delay = ctx.createDelay(2);
    this.delay.delayTime.value = 0.42;
    const fb = ctx.createGain(); fb.gain.value = 0.34;
    const fbFilter = ctx.createBiquadFilter();
    fbFilter.type = 'lowpass'; fbFilter.frequency.value = 2200;
    const delayWet = ctx.createGain(); delayWet.gain.value = 0.22;
    this.delay.connect(fbFilter); fbFilter.connect(fb); fb.connect(this.delay);
    this.delay.connect(delayWet); delayWet.connect(this.bus);
    this.delay.connect(this.reverb);
  }

  makeIR(seconds, decay) {
    const ctx = this.ctx;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) {
      this.master.gain.setTargetAtTime(v * 0.9, this.ctx.currentTime, 0.05);
    }
  }

  async play(index) {
    this.ensureCtx();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.stopGenerators();
    this.index = index;
    this.track = MUSIC_TRACKS[index];
    this.playing = true;
    const t = this.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setTargetAtTime(1, t, 1.2);
    this.startPad();
    this.startBells();
    this.startRain();
  }

  pause() {
    if (!this.ctx || !this.playing) { this.playing = false; return; }
    this.playing = false;
    const t = this.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setTargetAtTime(0, t, 0.6);
    const timers = this.timers;
    setTimeout(() => { timers.forEach(clearInterval); }, 1800);
    this.timers = [];
  }

  stopGenerators() {
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.liveNodes.forEach((n) => { try { n.stop(); } catch (e) {} });
    this.liveNodes.clear();
  }

  startPad() {
    const ctx = this.ctx, trk = this.track;
    const prog = PROGS[trk.prog];
    let step = 0;
    const chordDur = 9;
    const schedule = () => {
      if (!this.playing) return;
      const [rootOff, tones] = prog[step % prog.length];
      step++;
      const t = ctx.currentTime + 0.05;
      const root = trk.root + rootOff;

      this.tone({
        freq: midiHz(root - 12), type: 'sine', t,
        attack: 2.5, hold: chordDur - 2, release: 4, peak: 0.16,
        dests: [[this.bus, 1]],
      });
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500 + trk.bright * 700;
      filter.Q.value = 0.4;
      const padGain = ctx.createGain();
      padGain.gain.value = 1;
      filter.connect(padGain);
      padGain.connect(this.bus);
      const send = ctx.createGain(); send.gain.value = 0.5;
      padGain.connect(send); send.connect(this.reverb);
      tones.forEach((semi) => {
        [-6, 6].forEach((cents) => {
          this.tone({
            freq: midiHz(root + semi), type: 'sawtooth', detune: cents, t,
            attack: 3.2, hold: chordDur - 2.5, release: 4.5,
            peak: 0.028, dests: [[filter, 1]],
          });
        });
      });
    };
    schedule();
    this.timers.push(setInterval(schedule, chordDur * 1000));
  }

  startBells() {
    const trk = this.track;
    const scale = MODES[trk.mode];
    const tick = () => {
      if (!this.playing) return;
      if (Math.random() > trk.density) return;
      const deg = scale[Math.floor(Math.random() * scale.length)];
      const oct = Math.random() < 0.72 ? 24 : 36;
      const midi = trk.root + deg + oct;
      this.bell(midiHz(midi), rand(0.05, 0.13));
      if (Math.random() < 0.18) {
        setTimeout(() => {
          if (this.playing) this.bell(midiHz(midi + scale[2]), rand(0.03, 0.07));
        }, rand(180, 420));
      }
    };
    this.timers.push(setInterval(tick, 620));
  }

  bell(freq, peak) {
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.02;
    const carrier = ctx.createOscillator();
    carrier.type = 'sine'; carrier.frequency.value = freq;
    const mod = ctx.createOscillator();
    mod.type = 'sine'; mod.frequency.value = freq * 3.01;
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(freq * 1.6, t);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.02, t + 1.8);
    mod.connect(modGain); modGain.connect(carrier.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0004, t + rand(2.4, 4.2));
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    carrier.connect(g);
    const out = pan || g;
    if (pan) { pan.pan.value = rand(-0.55, 0.55); g.connect(pan); }
    out.connect(this.bus);
    const sendR = ctx.createGain(); sendR.gain.value = 0.8;
    out.connect(sendR); sendR.connect(this.reverb);
    const sendD = ctx.createGain(); sendD.gain.value = 0.6;
    out.connect(sendD); sendD.connect(this.delay);
    carrier.start(t); mod.start(t);
    const stopAt = t + 4.6;
    carrier.stop(stopAt); mod.stop(stopAt);
    this.liveNodes.add(carrier); this.liveNodes.add(mod);
    carrier.onended = () => { this.liveNodes.delete(carrier); this.liveNodes.delete(mod); };
  }

  startRain() {
    const trk = this.track;
    if (!trk.rain) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.94 + white * 0.06;
      d[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 380;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1500;
    const g = ctx.createGain();
    g.gain.value = trk.rain * 0.14;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = trk.rain * 0.045;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(this.bus);
    src.start(); lfo.start();
    this.liveNodes.add(src); this.liveNodes.add(lfo);
  }

  tone({ freq, type, detune = 0, t, attack, hold, release, peak, dests }) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type; osc.frequency.value = freq; osc.detune.value = detune;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.linearRampToValueAtTime(0, t + attack + hold + release);
    osc.connect(g);
    dests.forEach(([dest]) => g.connect(dest));
    osc.start(t);
    osc.stop(t + attack + hold + release + 0.1);
    this.liveNodes.add(osc);
    osc.onended = () => this.liveNodes.delete(osc);
  }

  getByteData() {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }
};
