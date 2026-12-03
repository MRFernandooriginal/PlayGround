import * as THREE from "./vendor/three.module.js";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";

/* =========================================================
   TITANFORGE // PROTOCOLO ÁPICE
   Procedural mecha duel — no external models or textures.
   ========================================================= */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const choose = (arr) => arr[(Math.random() * arr.length) | 0];
const TAU = Math.PI * 2;
const IS_TOUCH = matchMedia("(pointer: coarse)").matches;
const IS_MOBILE = IS_TOUCH || innerWidth <= 920;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const MECHS = [
  {
    id: "vanguard",
    serial: "VX-01",
    block: "BLOCK 4",
    name: "VANGUARD",
    role: "ASSALTO",
    tagline: "A LÂMINA DA FRONTEIRA",
    desc: "Plataforma equilibrada de linha de frente. Combina mobilidade, blindagem reativa e uma lâmina térmica de curto alcance.",
    threat: 4,
    threatLabel: "AMEAÇA IV",
    opponentThreat: "ALTO",
    stats: { power: 74, armor: 74, mobility: 68, systems: 72 },
    palette: { armor: 0xc9c5bb, secondary: 0x353a40, dark: 0x11161a, accent: 0xff6047, glow: 0x86f6ff },
    build: "vanguard",
    scale: 1.02,
    weapons: {
      primary: { name: "RIFLE CINÉTICO VK-7", short: "VK-7", type: "rifle", damage: 26, cooldown: 0.26, speed: 152, spread: 0.011, color: 0xffd4a0 },
      heavy: { name: "LÂMINA TÉRMICA", short: "LÂMINA", type: "blade", damage: 104, range: 5.4, cooldown: 2.35, color: 0x8bfaff },
      ordnance: { name: "MÍSSEIS ÍRIS", short: "ÍRIS", type: "missiles", count: 3, damage: 22, cooldown: 6.2, color: 0xffa36e },
      ultimate: { name: "JULGAMENTO ORBITAL", short: "JULGAMENTO", type: "storm", damage: 66, count: 4, color: 0xffe0a4 }
    },
    systems: [
      { icon: "P", name: "RIFLE VK-7", sub: "CINÉTICO / AUTOMÁTICO" },
      { icon: "T", name: "LÂMINA TÉRMICA", sub: "CORPO A CORPO / 5M" },
      { icon: "M", name: "MÍSSEIS ÍRIS", sub: "GUIADO / SALVA 3X" }
    ]
  },
  {
    id: "ronin",
    serial: "RN-02",
    block: "BLOCK 7",
    name: "RONIN",
    role: "LÂMINA",
    tagline: "O CORTE ANTES DO SOM",
    desc: "Chassi leve de interceptação. Seus servos de alta frequência transformam cada dash em uma sentença de morte.",
    threat: 4,
    threatLabel: "AMEAÇA IV",
    opponentThreat: "ALTO",
    stats: { power: 68, armor: 56, mobility: 96, systems: 82 },
    palette: { armor: 0x253e58, secondary: 0x101c28, dark: 0x070d12, accent: 0x51ddff, glow: 0x7cffec },
    build: "ronin",
    scale: 0.97,
    weapons: {
      primary: { name: "SUBMETRALHADORA KAGE", short: "KAGE", type: "smg", damage: 12, cooldown: 0.105, speed: 176, spread: 0.031, color: 0x80ffff },
      heavy: { name: "KATANA DE PLASMA", short: "KATANA", type: "blade", damage: 119, range: 6.0, cooldown: 2.0, color: 0x72eaff },
      ordnance: { name: "LÂMINAS FANTASMA", short: "FANTASMA", type: "missiles", count: 2, damage: 19, cooldown: 5.4, color: 0x8cecff },
      ultimate: { name: "ZERO ABSOLUTO", short: "ZERO", type: "blade", damage: 49, count: 5, color: 0xb9ffff }
    },
    systems: [
      { icon: "P", name: "KAGE SMG", sub: "PULSO RÁPIDO / 176M/S" },
      { icon: "T", name: "KATANA DE PLASMA", sub: "CORTE / ALCANCE 6M" },
      { icon: "V", name: "SERVO ZERO", sub: "DASH / RECARGA RÁPIDA" }
    ]
  },
  {
    id: "bastion",
    serial: "BS-03",
    block: "BLOCK 2",
    name: "BASTION",
    role: "BASTIÃO",
    tagline: "A MURALHA NÃO RECUA",
    desc: "Fortaleza móvel projetada para sustentar fogo pesado. O escudo defletor e a blindagem composta ignoram o caos.",
    threat: 5,
    threatLabel: "AMEAÇA V",
    opponentThreat: "CRÍTICO",
    stats: { power: 80, armor: 96, mobility: 42, systems: 66 },
    palette: { armor: 0x747b5e, secondary: 0x292d22, dark: 0x10120e, accent: 0xffb249, glow: 0xd8ff8c },
    build: "bastion",
    scale: 1.08,
    weapons: {
      primary: { name: "GATLING VULCANO", short: "VULCANO", type: "gatling", damage: 9, cooldown: 0.095, speed: 168, spread: 0.052, color: 0xffd17e },
      heavy: { name: "PUNHO SÍSMICO", short: "SÍSMICO", type: "shockwave", damage: 136, range: 4.8, cooldown: 3.1, color: 0xffc06a, aoe: 4.2 },
      ordnance: { name: "BATERIA VALKYRIE", short: "VALKYRIE", type: "missiles", count: 6, damage: 16, cooldown: 8.0, color: 0xffa653 },
      ultimate: { name: "PROTOCOLO FORTALEZA", short: "FORTALEZA", type: "nova", damage: 70, count: 3, color: 0xffd28a }
    },
    systems: [
      { icon: "P", name: "GATLING VULCANO", sub: "SUPRESSÃO / 6 CANOS" },
      { icon: "S", name: "ESCUDO AEGIS", sub: "DEFLETOR / FRONTAL" },
      { icon: "M", name: "VALKYRIE", sub: "SALVA MÚLTIPLA / 6X" }
    ]
  },
  {
    id: "wraith",
    serial: "SP-04",
    block: "BLOCK 9",
    name: "WRAITH",
    role: "ESPECTRO",
    tagline: "NINGUÉM VÊ A PRIMEIRA LÂMINA",
    desc: "Unidade furtiva de negação de espaço. Sensores quânticos e propulsores vetoriais fazem dela um fantasma no campo.",
    threat: 5,
    threatLabel: "AMEAÇA V",
    opponentThreat: "CRÍTICO",
    stats: { power: 76, armor: 58, mobility: 94, systems: 94 },
    palette: { armor: 0x322b4a, secondary: 0x130f1d, dark: 0x08070d, accent: 0xc17bff, glow: 0xff76e6 },
    build: "wraith",
    scale: 0.98,
    weapons: {
      primary: { name: "CARBINA ESPECTRAL", short: "ESPECTRO", type: "pulse", damage: 16, cooldown: 0.155, speed: 188, spread: 0.017, color: 0xef9cff },
      heavy: { name: "GARRAS DE VÁCUO", short: "GARRAS", type: "blade", damage: 92, range: 5.7, cooldown: 1.8, color: 0xe386ff },
      ordnance: { name: "ENXAME FANTASMA", short: "ENXAME", type: "missiles", count: 3, damage: 20, cooldown: 5.0, color: 0xff80dd },
      ultimate: { name: "CÉU SILENCIOSO", short: "SILÊNCIO", type: "storm", damage: 52, count: 5, color: 0xf2a7ff }
    },
    systems: [
      { icon: "P", name: "CARBINA ESPECTRAL", sub: "PLASMA / ALTA CADÊNCIA" },
      { icon: "C", name: "CAMUFLAGEM FANTASMA", sub: "ASSINATURA REDUZIDA" },
      { icon: "M", name: "ENXAME", sub: "MICRO-MÍSSEIS / 3X" }
    ]
  },
  {
    id: "colossus",
    serial: "CL-05",
    block: "BLOCK 1",
    name: "COLOSSUS",
    role: "ARTILHARIA",
    tagline: "O CÉU PERTENCE AO FOGO",
    desc: "Plataforma de bombardeio de longo alcance. Cada passo é um terremoto; cada salva, uma nova cratera no horizonte.",
    threat: 5,
    threatLabel: "AMEAÇA V",
    opponentThreat: "SEVERO",
    stats: { power: 98, armor: 92, mobility: 38, systems: 70 },
    palette: { armor: 0x8b5c3d, secondary: 0x332219, dark: 0x120c09, accent: 0xff7a39, glow: 0xffb15c },
    build: "colossus",
    scale: 1.12,
    weapons: {
      primary: { name: "CANHÃO SOLAR HÉLIOS", short: "HÉLIOS", type: "cannon", damage: 31, cooldown: 0.52, speed: 118, spread: 0.014, color: 0xffb45e, aoe: 1.7 },
      heavy: { name: "MARTELO TECTÔNICO", short: "MARTELO", type: "shockwave", damage: 158, range: 5.2, cooldown: 3.45, color: 0xff8e45, aoe: 5.2 },
      ordnance: { name: "CHUVA DE CINZAS", short: "CINZAS", type: "missiles", count: 8, damage: 18, cooldown: 8.8, color: 0xff9552 },
      ultimate: { name: "ERA DO FOGO", short: "ERA DO FOGO", type: "barrage", damage: 22, count: 12, color: 0xffa354 }
    },
    systems: [
      { icon: "P", name: "HÉLIOS", sub: "CANHÃO / EXPLOSIVO" },
      { icon: "B", name: "OMBRO GÊMEO", sub: "BATERIA / LONGO ALCANCE" },
      { icon: "M", name: "CHUVA DE CINZAS", sub: "SALVA 8X / ÁREA" }
    ]
  },
  {
    id: "apex",
    serial: "AX-00",
    block: "PROTÓTIPO",
    name: "APEX",
    role: "ÔMEGA",
    tagline: "O ÚLTIMO ARGUMENTO DA HUMANIDADE",
    desc: "O ápice da engenharia de combate. Núcleo de fusão estável, lâmina de antimatéria e capacidade de voo orbital. Nenhuma unidade chega perto.",
    threat: 6,
    threatLabel: "RISCO ÔMEGA",
    opponentThreat: "ÔMEGA",
    stats: { power: 100, armor: 98, mobility: 94, systems: 100 },
    palette: { armor: 0xe7e1d2, secondary: 0x191b1e, dark: 0x090a0c, accent: 0xffc35c, glow: 0xfff0bd },
    build: "apex",
    scale: 1.06,
    weapons: {
      primary: { name: "LANÇA DE ANTIMATÉRIA", short: "ANTIMATÉRIA", type: "plasma", damage: 23, cooldown: 0.15, speed: 183, spread: 0.01, color: 0xffe6a9 },
      heavy: { name: "CORTE DO VAZIO", short: "VAZIO", type: "blade", damage: 142, range: 6.4, cooldown: 2.15, color: 0xffe2a0 },
      ordnance: { name: "COROA DE MÍSSEIS", short: "COROA", type: "missiles", count: 5, damage: 23, cooldown: 6.1, color: 0xffcf78 },
      ultimate: { name: "SINGULARIDADE", short: "SINGULARIDADE", type: "beam", damage: 310, count: 1, color: 0xfff2c9 }
    },
    systems: [
      { icon: "Ω", name: "NÚCLEO SINGULAR", sub: "FUSÃO / SAÍDA 400%" },
      { icon: "P", name: "LANÇA ANTIMATÉRIA", sub: "PLASMA / PRECISÃO ABSOLUTA" },
      { icon: "V", name: "ASA ORBITAL", sub: "VOO / MOBILIDADE TOTAL" }
    ]
  }
];

const DIFFICULTIES = {
  recruit: { label: "RECRUTA", aim: 0.05, reaction: 0.6, damage: 0.7, speed: 0.76, dodge: 0.16, aggression: 0.72 },
  veteran: { label: "VETERANO", aim: 0.025, reaction: 0.34, damage: 1, speed: 0.9, dodge: 0.36, aggression: 0.9 },
  ace: { label: "ÁPICE", aim: 0.012, reaction: 0.2, damage: 1.18, speed: 1.02, dodge: 0.6, aggression: 1.08 }
};

const TEAM_COLORS = {
  player: { fill: "#9ef8ff", glow: "rgba(109,243,255,.5)" },
  enemy: { fill: "#ff7c62", glow: "rgba(255,96,71,.5)" }
};

const state = {
  screen: "boot",
  selected: 0,
  difficulty: "veteran",
  wins: 0,
  campaignComplete: false,
  muted: false,
  menuReady: false,
  audioReady: false,
  hasPlayed: false
};

const ui = {
  boot: $("#boot"),
  bootProgress: $("#boot-progress"),
  bootStatus: $("#boot-status"),
  menu: $("#menu"),
  hud: $("#hud"),
  overlay: $("#overlay"),
  overlayKicker: $("#overlay-kicker"),
  overlayTitle: $("#overlay-title"),
  overlaySubtitle: $("#overlay-subtitle"),
  overlayContent: $("#overlay-content"),
  overlayActions: $("#overlay-actions"),
  roster: $("#roster-list"),
  heroTitle: $(".hero-title"),
  heroName: $("#hero-name"),
  heroSerial: $("#hero-serial"),
  heroRole: $("#hero-role"),
  heroTagline: $("#hero-tagline"),
  stageIndex: $("#stage-index"),
  loadoutName: $("#loadout-name"),
  modelCode: $("#model-code"),
  classBadge: $("#class-badge"),
  desc: $("#loadout-desc"),
  threat: $("#threat-badge"),
  statPower: $("#stat-power"),
  statArmor: $("#stat-armor"),
  statMobility: $("#stat-mobility"),
  statSystems: $("#stat-systems"),
  systems: $("#systems-list"),
  difficulty: $("#difficulty-list"),
  opponentName: $("#opponent-name"),
  opponentAvatar: $("#opponent-avatar"),
  opponentThreat: $("#opponent-threat"),
  launch: $("#launch-btn"),
  touch: $("#touch-ui"),
  timer: $("#match-timer"),
  playerHpFill: $("#player-hp-fill"),
  enemyHpFill: $("#enemy-hp-fill"),
  playerHpText: $("#player-hp-text"),
  enemyHpText: $("#enemy-hp-text"),
  playerEnergy: $("#player-energy-fill"),
  enemyEnergy: $("#enemy-energy-fill"),
  playerUlt: $("#player-ult-fill"),
  playerName: $("#hud-player-name"),
  enemyName: $("#hud-enemy-name"),
  playerCode: $("#hud-player-code"),
  enemyCode: $("#hud-enemy-code"),
  playerStatus: $("#player-status"),
  enemyStatus: $("#enemy-status"),
  enemyThreatMeter: $("#enemy-threat"),
  targetLock: $("#target-lock"),
  targetDistance: $("#target-distance"),
  reticle: $("#reticle"),
  reticleState: $("#reticle-state"),
  hitMarker: $("#hit-marker"),
  damageFlash: $("#damage-flash"),
  lowHealth: $("#low-health"),
  announcer: $("#announcer"),
  combo: $("#combo"),
  comboCount: $("#combo-count"),
  speed: $("#speed-readout"),
  alt: $("#alt-readout"),
  range: $("#range-readout"),
  cdPrimary: $("#cd-primary"),
  cdHeavy: $("#cd-heavy"),
  cdOrdnance: $("#cd-ordnance"),
  cdUltimate: $("#cd-ultimate"),
  weaponPrimary: $("#weapon-primary-label"),
  weaponHeavy: $("#weapon-heavy-label"),
  weaponOrdnance: $("#weapon-ordnance-label"),
  weaponUltimate: $("#weapon-ultimate-label"),
  actionUlt: $(".action-chip--ult"),
  pause: $("#pause-btn"),
  toast: $("#toast"),
  sound: $("#sound-btn"),
  help: $("#help-btn"),
  fullscreen: $("#fullscreen-btn"),
  bootStage: $(".stage")
};

let toastTimer = 0;
function toast(message, duration = 1600) {
  ui.toast.textContent = message;
  ui.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove("is-visible"), duration);
}

function currentMech() {
  return MECHS[state.selected];
}

function opponentIndex() {
  if (state.wins >= 5) return 5;
  let idx = (state.selected + 1 + state.wins) % 5;
  if (idx === state.selected) idx = (idx + 1) % 5;
  return idx;
}

function currentOpponent() {
  return MECHS[opponentIndex()];
}

function cssRgb(hex) {
  return [((hex >> 16) & 255), ((hex >> 8) & 255), (hex & 255)].join(",");
}

function hexCss(hex) {
  return "#" + hex.toString(16).padStart(6, "0");
}

function updateAccent(mech) {
  const root = document.documentElement;
  root.style.setProperty("--accent", hexCss(mech.palette.accent));
  root.style.setProperty("--accent-rgb", cssRgb(mech.palette.accent));
}

/* =========================================================
   Audio — a tiny procedural synth. No audio files needed.
   ========================================================= */

class SynthAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.engine = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.battle = false;
    this.started = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.55;
      this.master.connect(this.ctx.destination);
      this.noiseBuffer = this.makeNoise(1.2);
      this.startAmbient();
      this.started = true;
    } catch {
      this.ctx = null;
    }
  }

  makeNoise(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  setMuted(value) {
    this.muted = value;
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(value ? 0 : 0.55, now, 0.05);
    }
  }

  startAmbient() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.018;
    droneGain.connect(this.master);
    [34.5, 51.75, 69].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i === 2 ? "triangle" : "sine";
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = i === 2 ? 0.2 : 0.46;
      osc.connect(g);
      g.connect(droneGain);
      osc.start(now);
    });
    const amb = this.ctx.createBufferSource();
    amb.buffer = this.noiseBuffer;
    amb.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.55;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.011;
    amb.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    amb.start(now);
  }

  startEngine() {
    if (!this.ctx || this.engine) return;
    const now = this.ctx.currentTime;
    const group = this.ctx.createGain();
    group.gain.value = 0.0001;
    group.gain.setTargetAtTime(0.032, now, 0.35);
    group.connect(this.master);
    const low = this.ctx.createOscillator();
    low.type = "sawtooth";
    low.frequency.value = 38;
    const high = this.ctx.createOscillator();
    high.type = "triangle";
    high.frequency.value = 57;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 190;
    filter.Q.value = 2.2;
    const lowGain = this.ctx.createGain();
    lowGain.gain.value = 0.45;
    const highGain = this.ctx.createGain();
    highGain.gain.value = 0.22;
    low.connect(lowGain);
    high.connect(highGain);
    lowGain.connect(filter);
    highGain.connect(filter);
    filter.connect(group);
    low.start(now);
    high.start(now);
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;
    const nf = this.ctx.createBiquadFilter();
    nf.type = "lowpass";
    nf.frequency.value = 340;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.07;
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(group);
    noise.start(now);
    this.engine = { group, low, high, filter, nf };
  }

  setEngine(speed = 0, boosting = false) {
    if (!this.engine || !this.ctx) return;
    const t = this.ctx.currentTime;
    const amount = clamp(speed / 10, 0, 1.7);
    this.engine.low.frequency.setTargetAtTime(38 + amount * 26, t, 0.12);
    this.engine.high.frequency.setTargetAtTime(57 + amount * 34 + (boosting ? 26 : 0), t, 0.12);
    this.engine.filter.frequency.setTargetAtTime(190 + amount * 420 + (boosting ? 300 : 0), t, 0.13);
    this.engine.group.gain.setTargetAtTime(boosting ? 0.058 : 0.03 + amount * 0.012, t, 0.1);
  }

  stopEngine() {
    if (!this.engine || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.engine.group.gain.setTargetAtTime(0.0001, t, 0.08);
    setTimeout(() => {
      if (!this.engine) return;
      try {
        this.engine.low.stop();
        this.engine.high.stop();
      } catch {}
      this.engine = null;
    }, 350);
  }

  noiseBurst(duration, volume, filterFreq, type = "highpass") {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  tone(freq, endFreq, duration, volume, type = "sine", delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  ui() {
    this.init();
    this.tone(620, 920, 0.045, 0.03, "triangle");
  }

  select() {
    this.init();
    this.tone(330, 540, 0.09, 0.04, "triangle");
    this.tone(680, 840, 0.06, 0.018, "sine", 0.04);
  }

  shot(kind = "rifle") {
    if (!this.ctx) return;
    const cfg = {
      rifle: [0.08, 0.12, 2200, 1500, 0.24],
      smg: [0.055, 0.055, 2600, 1850, 0.18],
      pulse: [0.075, 0.08, 1900, 1100, 0.32],
      plasma: [0.12, 0.12, 1400, 700, 0.36],
      gatling: [0.045, 0.05, 2400, 2000, 0.16],
      cannon: [0.16, 0.2, 900, 420, 0.42],
      missile: [0.32, 0.06, 1500, 600, 0.2]
    }[kind] || [0.08, 0.09, 2200, 1200, 0.2];
    this.noiseBurst(cfg[0], cfg[1], cfg[2]);
    this.tone(cfg[3], cfg[4], cfg[0] * 1.7, cfg[0] > 0.2 ? 0.11 : 0.055, "sawtooth");
  }

  hit(heavy = false) {
    this.noiseBurst(heavy ? 0.24 : 0.11, heavy ? 0.19 : 0.07, heavy ? 680 : 1500, "bandpass");
    this.tone(heavy ? 92 : 210, heavy ? 42 : 120, heavy ? 0.22 : 0.09, heavy ? 0.16 : 0.06, "triangle");
  }

  explosion(big = false) {
    this.noiseBurst(big ? 0.85 : 0.42, big ? 0.32 : 0.17, big ? 420 : 720, "lowpass");
    this.tone(big ? 68 : 110, 28, big ? 0.8 : 0.42, big ? 0.25 : 0.13, "sine");
  }

  boost() {
    this.noiseBurst(0.45, 0.09, 900, "bandpass");
    this.tone(130, 360, 0.28, 0.04, "sawtooth");
  }

  announce() {
    this.tone(460, 690, 0.12, 0.055, "triangle");
    this.tone(690, 1040, 0.19, 0.045, "triangle", 0.11);
  }

  warning() {
    this.tone(760, 500, 0.14, 0.07, "square");
    this.tone(760, 500, 0.14, 0.07, "square", 0.22);
  }

  ultimate() {
    this.tone(58, 220, 0.85, 0.16, "sawtooth");
    this.noiseBurst(0.95, 0.14, 1600, "bandpass");
    this.tone(180, 900, 0.7, 0.06, "triangle", 0.18);
  }
}

const audio = new SynthAudio();

/* =========================================================
   Procedural textures
   ========================================================= */

function canvasTexture(width, height, painter) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  painter(ctx, width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const textures = {};

function makeEnvironmentTexture() {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#07121a");
    sky.addColorStop(0.36, "#17313a");
    sky.addColorStop(0.49, "#5b635c");
    sky.addColorStop(0.54, "#222f33");
    sky.addColorStop(0.62, "#0c1519");
    sky.addColorStop(1, "#05090b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const warm = ctx.createRadialGradient(730, 218, 2, 730, 218, 190);
    warm.addColorStop(0, "rgba(255,214,158,.9)");
    warm.addColorStop(0.15, "rgba(255,159,83,.45)");
    warm.addColorStop(1, "rgba(255,122,40,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);
    const cool = ctx.createRadialGradient(245, 238, 3, 245, 238, 240);
    cool.addColorStop(0, "rgba(154,248,255,.8)");
    cool.addColorStop(0.18, "rgba(74,210,240,.33)");
    cool.addColorStop(1, "rgba(30,100,130,0)");
    ctx.fillStyle = cool;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(240,255,255,.55)";
    for (let i = 0; i < 9; i++) {
      const x = 130 + i * 96 + Math.random() * 20;
      const hh = 80 + Math.random() * 160;
      ctx.fillRect(x, 256 - hh * 0.55, 2 + Math.random() * 9, hh);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(4,8,10,.7)";
    for (let i = 0; i < 22; i++) {
      const bw = 10 + Math.random() * 35;
      const bh = 7 + Math.random() * 45;
      ctx.fillRect(Math.random() * w, 278 - bh, bw, bh);
    }
    ctx.fillStyle = "rgba(0,4,7,.42)";
    ctx.fillRect(0, 278, w, h - 278);
  });
}

function makeArenaTexture() {
  return canvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#161c1f";
    ctx.fillRect(0, 0, w, h);
    const base = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 700);
    base.addColorStop(0, "rgba(68,89,94,.28)");
    base.addColorStop(0.6, "rgba(20,27,30,.1)");
    base.addColorStop(1, "rgba(2,5,6,.48)");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const px = x * 128;
        const py = y * 128;
        const tone = 21 + Math.floor(Math.random() * 9);
        ctx.fillStyle = `rgb(${tone},${tone + 4},${tone + 5})`;
        ctx.fillRect(px + 2, py + 2, 124, 124);
        ctx.strokeStyle = "rgba(3,7,8,.65)";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1, py + 1, 126, 126);
        ctx.strokeStyle = "rgba(179,213,215,.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 9, py + 9);
        ctx.lineTo(px + 119, py + 9);
        ctx.stroke();
        for (let b = 0; b < 4; b++) {
          ctx.fillStyle = "rgba(210,231,230,.15)";
          ctx.fillRect(px + 9 + b * 31, py + 116, 2, 2);
        }
        if (Math.random() > 0.76) {
          ctx.strokeStyle = "rgba(2,4,5,.25)";
          ctx.lineWidth = 1;
          for (let k = 0; k < 5; k++) {
            ctx.beginPath();
            ctx.moveTo(px + 15 + Math.random() * 90, py + 15 + Math.random() * 90);
            ctx.lineTo(px + 15 + Math.random() * 100, py + 15 + Math.random() * 100);
            ctx.stroke();
          }
        }
      }
    }
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = "rgba(106,225,235,.24)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 238, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,145,67,.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 212, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([14, 13]);
    ctx.strokeStyle = "rgba(148,218,221,.2)";
    ctx.beginPath();
    ctx.arc(0, 0, 178, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(102,222,234,.46)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU - Math.PI / 2;
      const x1 = Math.cos(a) * 116;
      const y1 = Math.sin(a) * 116;
      const x2 = Math.cos(a) * 152;
      const y2 = Math.sin(a) * 152;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(102,222,234,.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU - Math.PI / 2;
      const x = Math.cos(a) * 94;
      const y = Math.sin(a) * 94;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(168,239,242,.17)";
    ctx.font = "700 74px Orbitron, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("07", 0, 4);
    ctx.fillStyle = "rgba(155,205,209,.32)";
    ctx.font = "600 17px Orbitron, sans-serif";
    ctx.fillText("T I T A N F O R G E", 0, 78);
    ctx.fillStyle = "rgba(255,153,72,.46)";
    ctx.font = "600 14px Orbitron, sans-serif";
    ctx.fillText("ORBITAL COMBAT YARD", 0, -88);
    ctx.restore();
    ctx.save();
    for (let i = 0; i < 45; i++) {
      ctx.strokeStyle = `rgba(4,6,7,${Math.random() * 0.2})`;
      ctx.lineWidth = 1 + Math.random() * 3;
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 20 + Math.random() * 90, y + (Math.random() - 0.5) * 35);
      ctx.stroke();
    }
    ctx.restore();
    const vignette = ctx.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 760);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,.62)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,157,77,.35)";
    ctx.lineWidth = 14;
    for (let i = 0; i < 12; i++) {
      const x = 54 + i * 82;
      ctx.beginPath();
      ctx.moveTo(x, 36);
      ctx.lineTo(x + 30, 64);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, h - 36);
      ctx.lineTo(x + 30, h - 64);
      ctx.stroke();
    }
  });
}

function makeHangarFloorTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#0b1013";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const px = x * 128;
        const py = y * 128;
        const tone = 13 + Math.floor(Math.random() * 8);
        ctx.fillStyle = `rgb(${tone},${tone + 3},${tone + 4})`;
        ctx.fillRect(px + 2, py + 2, 124, 124);
        ctx.strokeStyle = "rgba(0,0,0,.7)";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1, py + 1, 126, 126);
        ctx.strokeStyle = "rgba(144,210,220,.045)";
        ctx.strokeRect(px + 8, py + 8, 112, 112);
      }
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(160,200,205,${Math.random() * 0.035})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 20);
    }
    ctx.strokeStyle = "rgba(255,164,77,.08)";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 180, 0, TAU);
    ctx.stroke();
  });
}

function makePlatformDecalTexture() {
  return canvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const glow = ctx.createRadialGradient(0, 0, 70, 0, 0, 500);
    glow.addColorStop(0, "rgba(57,180,200,.1)");
    glow.addColorStop(0.7, "rgba(15,50,60,.03)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 500, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = i === 0 ? "rgba(109,243,255,.5)" : "rgba(143,194,201,.16)";
      ctx.lineWidth = i === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, 340 + i * 42, 0, TAU);
      ctx.stroke();
    }
    ctx.setLineDash([9, 17]);
    ctx.strokeStyle = "rgba(255,175,83,.3)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 390, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(255,167,78,.29)" : "rgba(143,226,236,.17)";
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 283, Math.sin(a) * 283);
      ctx.lineTo(Math.cos(a) * 326, Math.sin(a) * 326);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(116,236,247,.34)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU - Math.PI / 2;
      const x = Math.cos(a) * 212;
      const y = Math.sin(a) * 212;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(143,230,238,.08)";
    ctx.font = "900 155px Orbitron, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("07", 0, -4);
    ctx.fillStyle = "rgba(255,182,93,.34)";
    ctx.font = "600 18px Orbitron, sans-serif";
    ctx.fillText("TITANFORGE  //  DOCK 07", 0, 128);
  });
}

function makeGlowTexture() {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.18, "rgba(255,255,255,.9)");
    grad.addColorStop(0.4, "rgba(255,255,255,.32)");
    grad.addColorStop(0.68, "rgba(255,255,255,.08)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeShadowTexture() {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(0,0,0,.72)");
    grad.addColorStop(0.45, "rgba(0,0,0,.46)");
    grad.addColorStop(0.75, "rgba(0,0,0,.12)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeScorchTexture() {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(0,0,0,.78)");
    grad.addColorStop(0.4, "rgba(8,5,3,.55)");
    grad.addColorStop(0.74, "rgba(15,9,6,.17)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 22; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 7, 0, TAU);
      ctx.fill();
    }
  });
}

function makeBeamTexture() {
  return canvasTexture(64, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.1, "rgba(255,255,255,.25)");
    grad.addColorStop(0.5, "rgba(255,255,255,.9)");
    grad.addColorStop(0.9, "rgba(255,255,255,.25)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "destination-out";
    for (let x = 0; x < w; x++) {
      const edge = Math.abs(x / w - 0.5) * 2;
      ctx.fillStyle = `rgba(0,0,0,${Math.pow(edge, 1.7)})`;
      ctx.fillRect(x, 0, 1, h);
    }
  });
}

function makeLabelTexture(text, sub = "") {
  return canvasTexture(512, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(6,13,17,.65)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(109,243,255,.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = "rgba(193,241,246,.75)";
    ctx.font = "700 44px Orbitron, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 - 9);
    ctx.fillStyle = "rgba(255,177,88,.7)";
    ctx.font = "600 13px Orbitron, sans-serif";
    ctx.fillText(sub, w / 2, h / 2 + 32);
  });
}

textures.environment = makeEnvironmentTexture();
textures.arena = makeArenaTexture();
textures.hangarFloor = makeHangarFloorTexture();
textures.platform = makePlatformDecalTexture();
textures.glow = makeGlowTexture();
textures.shadow = makeShadowTexture();
textures.scorch = makeScorchTexture();
textures.beam = makeBeamTexture();
textures.floorRepeat = makeHangarFloorTexture();
textures.floorRepeat.wrapS = textures.floorRepeat.wrapT = THREE.RepeatWrapping;
textures.floorRepeat.repeat.set(14, 14);
textures.arena.wrapS = textures.arena.wrapT = THREE.ClampToEdgeWrapping;

/* =========================================================
   Renderer + cameras
   ========================================================= */

const canvas = $("#scene");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_MOBILE,
  powerPreference: "high-performance",
  alpha: false,
  stencil: false
});
renderer.setClearColor(0x03070a, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = !IS_MOBILE;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, IS_MOBILE ? 1.35 : 1.75));

const menuCamera = new THREE.PerspectiveCamera(33, innerWidth / innerHeight, 0.1, 180);
const battleCamera = new THREE.PerspectiveCamera(IS_MOBILE ? 64 : 55, innerWidth / innerHeight, 0.1, 320);
const cameraShake = { value: 0 };
const menuInspect = { yaw: 0, targetYaw: 0, drag: false, lastX: 0, lastY: 0, velocity: 0 };

function handleResize() {
  const w = innerWidth;
  const h = innerHeight;
  renderer.setSize(w, h, false);
  menuCamera.aspect = w / h;
  battleCamera.aspect = w / h;
  menuCamera.updateProjectionMatrix();
  battleCamera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, IS_MOBILE ? 1.35 : 1.75));
}

/* =========================================================
   Small geometry helpers
   ========================================================= */

const geoCache = new Map();
function rbox(w, h, d, radius = 0.035) {
  const r = Math.min(radius, w * 0.24, h * 0.24, d * 0.24);
  const key = `rb:${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}:${r.toFixed(3)}`;
  if (!geoCache.has(key)) geoCache.set(key, new RoundedBoxGeometry(w, h, d, 1, r));
  return geoCache.get(key);
}

function box(w, h, d) {
  const key = `b:${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.BoxGeometry(w, h, d));
  return geoCache.get(key);
}

function cyl(rt, rb, h, seg = 10) {
  const key = `c:${rt.toFixed(3)}:${rb.toFixed(3)}:${h.toFixed(3)}:${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.CylinderGeometry(rt, rb, h, seg, 1));
  return geoCache.get(key);
}

function sphere(r, seg = 12) {
  const key = `s:${r.toFixed(3)}:${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.SphereGeometry(r, seg, Math.max(6, seg / 2)));
  return geoCache.get(key);
}

function ring(rIn, rOut, seg = 40) {
  const key = `r:${rIn.toFixed(3)}:${rOut.toFixed(3)}:${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.RingGeometry(rIn, rOut, seg, 1));
  return geoCache.get(key);
}

function mesh(parent, geometry, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = !IS_MOBILE;
  m.receiveShadow = !IS_MOBILE;
  parent.add(m);
  return m;
}

function glowSprite(color, scale = 1, opacity = 0.8) {
  const mat = new THREE.SpriteMaterial({
    map: textures.glow,
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.setScalar(scale);
  return sprite;
}

function shadowBlob(size = 4.4) {
  const mat = new THREE.MeshBasicMaterial({
    map: textures.shadow,
    transparent: true,
    opacity: 0.56,
    depthWrite: false
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.022;
  m.renderOrder = 1;
  return m;
}

function seeded(seed) {
  let a = seed >>> 0;
  return function () {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* =========================================================
   Mech construction
   ========================================================= */

function createRig(def, opts = {}) {
  const p = def.palette;
  const root = new THREE.Group();
  const model = new THREE.Group();
  root.add(model);

  const mats = {
    armor: new THREE.MeshStandardMaterial({ color: p.armor, metalness: 0.58, roughness: 0.36, envMapIntensity: 1.1 }),
    secondary: new THREE.MeshStandardMaterial({ color: p.secondary, metalness: 0.66, roughness: 0.34, envMapIntensity: 1 }),
    dark: new THREE.MeshStandardMaterial({ color: p.dark, metalness: 0.78, roughness: 0.29, envMapIntensity: 0.9 }),
    accent: new THREE.MeshStandardMaterial({ color: p.accent, metalness: 0.55, roughness: 0.3, emissive: p.accent, emissiveIntensity: 0.06 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xb8b3a7, metalness: 0.82, roughness: 0.23, envMapIntensity: 1.2 }),
    glow: new THREE.MeshBasicMaterial({ color: p.glow }),
    glowSoft: new THREE.MeshBasicMaterial({ color: p.glow, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }),
    blade: new THREE.MeshBasicMaterial({ color: p.glow, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }),
    lens: new THREE.MeshBasicMaterial({ color: p.glow })
  };
  const flashMats = [mats.armor, mats.secondary, mats.accent, mats.trim];
  flashMats.forEach((m) => {
    m.userData.baseEmissive = m.emissive ? m.emissive.clone() : new THREE.Color(0);
    m.userData.baseEmissiveIntensity = m.emissiveIntensity || 0;
  });

  const style = def.build;
  const heavy = style === "bastion" || style === "colossus";
  const slim = style === "ronin" || style === "wraith";
  const chestW = heavy ? 1.18 : slim ? 0.94 : 1.04;
  const chestD = heavy ? 0.76 : slim ? 0.58 : 0.67;
  const chestH = heavy ? 0.66 : 0.59;
  const hipW = heavy ? 0.89 : slim ? 0.68 : 0.78;

  /* pelvis + hips */
  const pelvis = new THREE.Group();
  pelvis.position.y = 1.49;
  model.add(pelvis);
  mesh(pelvis, rbox(hipW, 0.32, 0.5), mats.secondary, 0, 0, 0);
  mesh(pelvis, rbox(hipW * 0.83, 0.19, 0.56), mats.dark, 0, -0.15, 0.03);
  for (const s of [-1, 1]) {
    const hip = mesh(pelvis, sphere(heavy ? 0.18 : 0.145, 10), mats.dark, s * (hipW * 0.46), -0.1, 0);
    hip.scale.set(1, 0.86, 1);
    mesh(pelvis, rbox(0.18, 0.32, 0.24, 0.03), mats.accent, s * (hipW * 0.5), 0.03, 0.24);
  }
  mesh(pelvis, rbox(0.27, 0.15, 0.11, 0.02), mats.glow, 0, 0.06, 0.27);

  /* torso */
  const torso = new THREE.Group();
  torso.position.y = 1.65;
  model.add(torso);
  rigTorsoBase = torso.position.y;
  mesh(torso, cyl(0.27, 0.31, 0.22, 10), mats.dark, 0, 0.01, 0);
  mesh(torso, rbox(chestW * 0.7, 0.25, chestD * 0.84), mats.secondary, 0, 0.18, 0.01);
  mesh(torso, rbox(chestW, chestH, chestD, 0.08), mats.armor, 0, 0.46, 0);
  mesh(torso, rbox(chestW * 0.86, 0.14, chestD * 0.7), mats.dark, 0, 0.78, 0.01);
  mesh(torso, rbox(chestW * 0.29, chestH * 0.58, 0.14, 0.035), mats.secondary, 0, 0.44, chestD * 0.51);
  mesh(torso, rbox(chestW * 0.32, chestH * 0.65, 0.1, 0.028), mats.armor, 0, 0.47, chestD * 0.56);
  mesh(torso, rbox(0.15, 0.28, 0.05, 0.012), mats.accent, chestW * 0.31, 0.47, chestD * 0.56);
  mesh(torso, rbox(0.06, 0.23, 0.05, 0.012), mats.accent, -chestW * 0.32, 0.48, chestD * 0.56);
  mesh(torso, cyl(0.116, 0.116, 0.08, 12), mats.dark, 0, 0.46, chestD * 0.57).rotation.x = Math.PI / 2;
  const core = mesh(torso, cyl(0.079, 0.079, 0.055, 16), mats.glow, 0, 0.46, chestD * 0.615);
  core.rotation.x = Math.PI / 2;
  core.scale.z = 0.7;
  core.add(glowSprite(p.glow, 0.62, 0.75));
  const coreSprite = core.children[0];
  coreSprite.position.z = 0.08;
  for (const s of [-1, 1]) {
    mesh(torso, rbox(0.26, 0.12, 0.1, 0.02), mats.dark, s * chestW * 0.26, 0.71, chestD * 0.42);
    mesh(torso, rbox(0.16, 0.035, 0.025, 0.008), mats.accent, s * chestW * 0.3, 0.724, chestD * 0.475);
  }
  mesh(torso, rbox(0.36, 0.07, 0.24, 0.02), mats.accent, 0, 0.12, chestD * 0.46);

  /* neck + head */
  const head = new THREE.Group();
  head.position.set(0, 0.98, 0.02);
  torso.add(head);
  mesh(head, cyl(0.1, 0.12, 0.13, 8), mats.dark, 0, -0.06, 0);
  const headW = style === "bastion" ? 0.42 : slim ? 0.28 : 0.34;
  const headH = style === "bastion" ? 0.27 : 0.28;
  const headD = style === "ronin" ? 0.36 : 0.31;
  mesh(head, rbox(headW, headH, headD, 0.045), mats.secondary, 0, 0.13, 0.01);
  mesh(head, rbox(headW * 0.8, 0.1, headD * 0.84, 0.03), mats.armor, 0, 0.245, -0.015);
  mesh(head, rbox(headW * 0.58, 0.05, 0.025, 0.008), mats.glow, 0, 0.155, headD * 0.52);
  mesh(head, rbox(headW * 0.85, 0.05, 0.06, 0.01), mats.dark, 0, 0.09, headD * 0.47);
  for (const s of [-1, 1]) {
    mesh(head, rbox(0.045, 0.11, 0.18, 0.015), mats.accent, s * headW * 0.505, 0.14, 0.02);
  }
  if (style === "vanguard") {
    for (const s of [-1, 1]) {
      const fin = mesh(head, rbox(0.035, 0.3, 0.13, 0.01), mats.trim, s * 0.18, 0.34, -0.06);
      fin.rotation.z = s * 0.22;
      fin.rotation.x = -0.18;
    }
    mesh(head, rbox(0.055, 0.05, 0.56, 0.01), mats.accent, 0, 0.34, -0.16).rotation.x = -0.16;
  } else if (style === "ronin") {
    const horn = mesh(head, rbox(0.035, 0.08, 0.55, 0.008), mats.trim, -0.085, 0.3, -0.13);
    horn.rotation.x = -0.52;
    horn.rotation.z = 0.08;
    mesh(head, rbox(0.032, 0.2, 0.08, 0.006), mats.accent, 0.13, 0.31, 0.105).rotation.z = -0.2;
    mesh(head, rbox(0.04, 0.035, 0.38, 0.008), mats.glow, 0.105, 0.16, 0.18).rotation.x = 0.12;
  } else if (style === "bastion") {
    mesh(head, rbox(0.54, 0.075, 0.38, 0.015), mats.trim, 0, 0.31, -0.01);
    for (const s of [-1, 1]) {
      mesh(head, rbox(0.09, 0.16, 0.22, 0.02), mats.accent, s * 0.25, 0.17, 0.05);
    }
  } else if (style === "wraith") {
    for (const s of [-1, 1]) {
      const fin = mesh(head, rbox(0.026, 0.38, 0.1, 0.006), mats.trim, s * 0.16, 0.35, -0.07);
      fin.rotation.z = s * 0.38;
      fin.rotation.x = -0.25;
    }
    mesh(head, rbox(0.07, 0.06, 0.03, 0.008), mats.glow, -0.08, 0.155, headD * 0.52);
    mesh(head, rbox(0.07, 0.06, 0.03, 0.008), mats.glow, 0.08, 0.155, headD * 0.52);
  } else if (style === "colossus") {
    mesh(head, rbox(0.46, 0.1, 0.4, 0.02), mats.trim, 0, 0.3, -0.02);
    const mono = mesh(head, cyl(0.075, 0.075, 0.03, 12), mats.glow, 0, 0.15, headD * 0.54);
    mono.rotation.x = Math.PI / 2;
    mesh(head, rbox(0.09, 0.11, 0.25, 0.015), mats.accent, -0.25, 0.18, -0.02);
  } else {
    mesh(head, rbox(0.1, 0.12, 0.26, 0.02), mats.accent, 0, 0.37, -0.03);
    for (const s of [-1, 1]) {
      const horn = mesh(head, rbox(0.03, 0.055, 0.48, 0.008), mats.trim, s * 0.14, 0.31, -0.1);
      horn.rotation.z = s * 0.21;
      horn.rotation.x = -0.26;
    }
    mesh(head, rbox(0.36, 0.05, 0.03, 0.006), mats.glow, 0, 0.16, headD * 0.53);
  }

  /* shoulder pods */
  const shoulders = [];
  const armSpan = chestW * 0.59;
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * armSpan, 0.58, 0);
    torso.add(sh);
    shoulders.push(sh);
    const padW = heavy ? 0.42 : slim ? 0.3 : 0.36;
    const pad = mesh(sh, rbox(padW, heavy ? 0.37 : 0.31, heavy ? 0.58 : 0.46, 0.06), mats.armor, s * 0.09, 0.07, 0);
    pad.rotation.z = s * -0.08;
    mesh(sh, rbox(padW * 0.84, 0.09, 0.38, 0.02), mats.secondary, s * 0.085, 0.23, 0.02);
    mesh(sh, rbox(0.05, 0.24, 0.34, 0.015), mats.accent, s * (padW * 0.82), 0.04, 0.07);
    if (style === "ronin" || style === "wraith" || style === "apex") {
      const fin = mesh(sh, rbox(0.035, 0.52, 0.22, 0.008), mats.trim, s * (padW * 0.72), 0.32, -0.13);
      fin.rotation.z = s * -0.34;
      fin.rotation.x = -0.28;
    }
    if (heavy) {
      mesh(sh, cyl(0.07, 0.07, 0.17, 8), mats.dark, s * 0.06, 0.24, -0.17).rotation.x = Math.PI / 2;
      mesh(sh, cyl(0.035, 0.035, 0.19, 8), mats.glow, s * 0.06, 0.24, -0.245).rotation.x = Math.PI / 2;
    }
  }

  /* arms */
  const rightArm = new THREE.Group();
  rightArm.position.set(chestW * 0.62, 0.56, 0);
  torso.add(rightArm);
  const leftArm = new THREE.Group();
  leftArm.position.set(-chestW * 0.62, 0.56, 0);
  torso.add(leftArm);

  function buildArm(arm, side) {
    arm.userData.baseZ = side * -0.1;
    arm.rotation.z = side * -0.08;
    const upperW = heavy ? 0.3 : slim ? 0.21 : 0.26;
    mesh(arm, sphere(heavy ? 0.15 : 0.125, 10), mats.dark, 0, 0, 0);
    mesh(arm, rbox(upperW, 0.5, upperW * 1.04, 0.05), mats.secondary, 0, -0.27, 0);
    mesh(arm, rbox(upperW * 0.86, 0.3, upperW * 0.44, 0.025), mats.armor, 0, -0.24, upperW * 0.47);
    mesh(arm, rbox(0.04, 0.23, 0.07, 0.01), mats.accent, side * -upperW * 0.47, -0.27, 0.04);
    const elbow = new THREE.Group();
    elbow.position.y = -0.53;
    arm.add(elbow);
    mesh(elbow, sphere(0.12, 10), mats.dark, 0, 0, 0);
    mesh(elbow, rbox(upperW * 1.1, 0.12, upperW * 1.05, 0.025), mats.accent, 0, -0.02, 0);
    mesh(elbow, rbox(upperW * 1.18, 0.55, upperW * 1.14, 0.055), mats.armor, 0, -0.32, 0);
    mesh(elbow, rbox(upperW * 0.62, 0.4, 0.09, 0.02), mats.secondary, 0, -0.31, upperW * 0.6);
    mesh(elbow, rbox(0.045, 0.3, 0.06, 0.008), mats.glow, side * upperW * 0.52, -0.34, 0.09);
    mesh(elbow, sphere(0.075, 8), mats.dark, 0, -0.65, 0);
    return elbow;
  }
  const rightElbow = buildArm(rightArm, 1);
  const leftElbow = buildArm(leftArm, -1);

  /* shield (Bastion) */
  if (style === "bastion") {
    const shield = new THREE.Group();
    shield.position.set(-0.12, -0.34, 0.22);
    leftElbow.add(shield);
    mesh(shield, rbox(0.72, 1.06, 0.13, 0.06), mats.armor, -0.2, 0.03, 0.02).rotation.z = -0.05;
    mesh(shield, rbox(0.58, 0.8, 0.04, 0.02), mats.secondary, -0.2, 0.03, 0.085);
    mesh(shield, rbox(0.5, 0.05, 0.04, 0.01), mats.accent, -0.2, 0.24, 0.11);
    mesh(shield, rbox(0.05, 0.64, 0.04, 0.01), mats.glow, -0.2, 0.03, 0.11);
    mesh(shield, cyl(0.02, 0.02, 0.7, 6), mats.dark, -0.45, 0.03, 0.08).rotation.z = Math.PI / 2;
  }

  /* extra armor on legs + arms */
  if (style === "colossus") {
    mesh(rightElbow, rbox(0.43, 0.25, 0.48, 0.035), mats.secondary, 0, -0.17, 0.08);
    mesh(leftElbow, rbox(0.43, 0.25, 0.48, 0.035), mats.secondary, 0, -0.17, 0.08);
  }

  /* legs */
  const legPivots = [];
  const knees = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * (hipW * 0.45), 1.55, 0);
    model.add(leg);
    legPivots.push(leg);
    mesh(leg, sphere(heavy ? 0.19 : 0.145, 10), mats.dark, 0, 0, 0);
    const thighW = heavy ? 0.43 : slim ? 0.29 : 0.35;
    mesh(leg, rbox(thighW, 0.53, thighW * 1.08, 0.05), mats.secondary, 0, -0.28, 0);
    mesh(leg, rbox(thighW * 0.92, 0.37, thighW * 0.46, 0.03), mats.armor, 0, -0.27, thighW * 0.52);
    mesh(leg, rbox(0.045, 0.25, 0.08, 0.01), mats.accent, s * -thighW * 0.48, -0.29, 0.04);
    const knee = new THREE.Group();
    knee.position.y = -0.59;
    leg.add(knee);
    knees.push(knee);
    mesh(knee, sphere(heavy ? 0.17 : 0.115, 10), mats.dark, 0, 0, 0);
    mesh(knee, rbox(thighW * 1.17, 0.17, thighW * 1.16, 0.03), mats.accent, 0, 0.02, 0.02);
    mesh(knee, rbox(heavy ? 0.36 : 0.27, 0.16, 0.23, 0.025), mats.armor, 0, 0, 0.15);
    const shinW = heavy ? 0.37 : slim ? 0.26 : 0.31;
    mesh(knee, rbox(shinW, 0.68, shinW * 1.01, 0.05), mats.armor, 0, -0.35, 0);
    mesh(knee, rbox(shinW * 0.7, 0.52, shinW * 0.34, 0.03), mats.secondary, 0, -0.35, shinW * 0.56);
    mesh(knee, rbox(0.04, 0.33, 0.06, 0.008), mats.glow, s * shinW * 0.54, -0.36, 0.08);
    if (heavy) {
      mesh(knee, rbox(0.16, 0.28, 0.38, 0.02), mats.accent, s * shinW * 0.55, -0.17, -0.01);
    }
    const ankle = new THREE.Group();
    ankle.position.y = -0.78;
    knee.add(ankle);
    mesh(ankle, sphere(0.075, 8), mats.dark, 0, 0, 0);
    mesh(ankle, rbox(heavy ? 0.46 : slim ? 0.31 : 0.4, 0.14, heavy ? 0.77 : 0.62, 0.035), mats.secondary, 0, -0.055, 0.13);
    mesh(ankle, rbox(heavy ? 0.37 : 0.29, 0.06, 0.32, 0.02), mats.armor, 0, 0.025, 0.07);
    mesh(ankle, rbox(0.24, 0.08, 0.19, 0.02), mats.accent, 0, -0.06, 0.4);
    mesh(ankle, rbox(0.17, 0.06, 0.1, 0.014), mats.glow, 0, -0.04, 0.53);
  }

  /* backpack + thrusters */
  const pack = new THREE.Group();
  pack.position.set(0, 0.48, -chestD * 0.64);
  torso.add(pack);
  mesh(pack, rbox(chestW * 0.62, 0.54, 0.26, 0.045), mats.secondary, 0, 0, -0.02);
  mesh(pack, rbox(chestW * 0.46, 0.38, 0.12, 0.025), mats.dark, 0, 0.02, -0.18);
  mesh(pack, rbox(0.22, 0.07, 0.04, 0.01), mats.accent, 0, 0.18, -0.255);
  const flames = [];
  for (const s of [-1, 1]) {
    const nx = s * chestW * 0.32;
    const nozzle = mesh(pack, cyl(0.1, 0.14, 0.42, 8), mats.dark, nx, -0.18, -0.1);
    nozzle.rotation.z = s * -0.08;
    const disc = mesh(pack, cyl(0.078, 0.078, 0.03, 12), mats.glow, nx, -0.4, -0.1);
    disc.rotation.z = 0;
    const flameMat = new THREE.MeshBasicMaterial({
      color: p.glow,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.115, 1.15, 8, 1, true), flameMat);
    flame.position.set(nx, -0.98, -0.1);
    flame.rotation.x = Math.PI;
    flame.visible = false;
    pack.add(flame);
    flames.push(flame);
    const glow = glowSprite(p.glow, 0.8, 0.55);
    glow.position.set(nx, -0.41, -0.1);
    pack.add(glow);
    glow.visible = false;
    flames.push(glow);
  }

  /* style-specific backpack wings and weapons */
  const shoulderPods = [];
  let halo = null;
  if (style === "wraith") {
    for (const s of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(s * 0.42, 0.15, -0.18);
      pack.add(wing);
      const blade = mesh(wing, rbox(0.075, 0.08, 1.25, 0.015), mats.trim, s * 0.16, 0.03, -0.46);
      blade.rotation.y = s * 0.18;
      blade.rotation.z = s * -0.06;
      mesh(wing, rbox(0.05, 0.08, 0.8, 0.01), mats.accent, s * 0.18, 0.06, -0.56).rotation.y = s * 0.18;
    }
  }
  if (style === "apex") {
    for (const s of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(s * 0.3, 0.22, -0.17);
      pack.add(wing);
      wing.rotation.z = s * -0.22;
      wing.rotation.y = s * 0.12;
      const w1 = mesh(wing, rbox(0.08, 0.16, 1.35, 0.02), mats.armor, s * 0.18, 0.1, -0.5);
      w1.rotation.y = s * 0.26;
      const w2 = mesh(wing, rbox(0.04, 0.08, 1.28, 0.012), mats.accent, s * 0.26, 0.13, -0.53);
      w2.rotation.y = s * 0.26;
      mesh(wing, rbox(0.018, 0.06, 0.78, 0.005), mats.glow, s * 0.31, 0.15, -0.49).rotation.y = s * 0.26;
    }
    halo = new THREE.Group();
    halo.position.set(0, 0.35, -0.4);
    torso.add(halo);
    const hr = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.012, 6, 48), mats.glowSoft);
    hr.rotation.x = 0.2;
    halo.add(hr);
    const hr2 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.008, 5, 48), mats.glowSoft);
    hr2.rotation.x = 0.2;
    hr2.position.z = -0.04;
    halo.add(hr2);
  }
  if (style === "colossus") {
    for (const s of [-1, 1]) {
      const pod = new THREE.Group();
      pod.position.set(s * 0.47, 0.55, -0.26);
      torso.add(pod);
      pod.rotation.x = -0.11;
      mesh(pod, rbox(0.33, 0.25, 0.8, 0.035), mats.secondary, 0, 0, -0.08);
      mesh(pod, rbox(0.22, 0.15, 0.67, 0.02), mats.armor, 0, 0.13, -0.07);
      for (let i = 0; i < 3; i++) {
        const tube = mesh(pod, cyl(0.045, 0.05, 0.13, 8), mats.dark, s * (i - 1) * 0.1, 0.01, 0.34);
        tube.rotation.x = Math.PI / 2;
        mesh(pod, cyl(0.024, 0.024, 0.03, 8), mats.glow, s * (i - 1) * 0.1, 0.01, 0.412).rotation.x = Math.PI / 2;
      }
      shoulderPods.push(pod);
    }
  }
  if (style === "bastion") {
    const pod = new THREE.Group();
    pod.position.set(0.4, 0.58, -0.24);
    torso.add(pod);
    mesh(pod, rbox(0.37, 0.26, 0.6, 0.035), mats.secondary, 0, 0, -0.04);
    for (let i = 0; i < 3; i++) {
      mesh(pod, cyl(0.035, 0.035, 0.16, 8), mats.glow, (i - 1) * 0.1, 0.02, 0.29).rotation.x = Math.PI / 2;
    }
    shoulderPods.push(pod);
  }
  if (style === "apex") {
    for (const s of [-1, 1]) {
      const pod = new THREE.Group();
      pod.position.set(s * 0.44, 0.7, -0.15);
      torso.add(pod);
      mesh(pod, rbox(0.26, 0.18, 1.18, 0.035), mats.armor, 0, 0, -0.18);
      mesh(pod, rbox(0.16, 0.08, 0.96, 0.018), mats.accent, 0, 0.1, -0.18);
      mesh(pod, cyl(0.05, 0.06, 0.11, 8), mats.glow, 0, 0.06, 0.47).rotation.x = Math.PI / 2;
      shoulderPods.push(pod);
    }
  }

  /* weapons */
  const weapon = new THREE.Group();
  const muzzle = new THREE.Object3D();
  const muzzleFlash = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textures.glow,
    color: def.weapons.primary.color,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0
  }));
  let bladeGroup = null;
  let barrels = null;

  function addWeapon(parent, mount) {
    weapon.position.copy(mount);
    parent.add(weapon);
    const primary = def.weapons.primary;
    if (primary.type === "rifle") {
      mesh(weapon, rbox(0.19, 0.22, 1.02, 0.04), mats.secondary, 0, 0, 0.3);
      mesh(weapon, rbox(0.15, 0.12, 0.55, 0.025), mats.armor, 0, 0.12, 0.29);
      mesh(weapon, rbox(0.09, 0.14, 0.28, 0.02), mats.dark, 0, -0.14, 0.14);
      mesh(weapon, rbox(0.07, 0.07, 0.72, 0.015), mats.dark, 0, 0.04, 0.9);
      mesh(weapon, cyl(0.043, 0.043, 0.64, 8), mats.trim, 0, 0.04, 1.03).rotation.x = Math.PI / 2;
      mesh(weapon, rbox(0.05, 0.045, 0.34, 0.01), mats.accent, 0, 0.13, 0.46);
      mesh(weapon, rbox(0.02, 0.08, 0.22, 0.005), mats.glow, 0.1, 0.05, 0.46);
      muzzle.position.set(0, 0.04, 1.37);
    } else if (primary.type === "smg") {
      mesh(weapon, rbox(0.17, 0.2, 0.56, 0.035), mats.secondary, 0, 0, 0.16);
      mesh(weapon, rbox(0.13, 0.1, 0.36, 0.025), mats.armor, 0, 0.1, 0.18);
      mesh(weapon, rbox(0.08, 0.24, 0.14, 0.02), mats.dark, 0, -0.16, 0.08);
      for (const s of [-1, 1]) {
        mesh(weapon, cyl(0.025, 0.025, 0.34, 8), mats.trim, s * 0.05, 0.03, 0.49).rotation.x = Math.PI / 2;
      }
      mesh(weapon, rbox(0.04, 0.04, 0.28, 0.008), mats.accent, 0.085, 0.08, 0.28);
      muzzle.position.set(0, 0.03, 0.68);
    } else if (primary.type === "gatling") {
      mesh(weapon, rbox(0.28, 0.26, 0.72, 0.04), mats.secondary, 0, 0, 0.17);
      mesh(weapon, rbox(0.22, 0.14, 0.5, 0.03), mats.armor, 0, 0.13, 0.16);
      mesh(weapon, cyl(0.085, 0.085, 0.32, 10), mats.dark, 0, 0, -0.13).rotation.x = Math.PI / 2;
      barrels = new THREE.Group();
      barrels.position.z = 0.74;
      weapon.add(barrels);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const b = mesh(barrels, cyl(0.022, 0.022, 0.58, 6), mats.trim, Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0);
        b.rotation.x = Math.PI / 2;
      }
      mesh(weapon, rbox(0.05, 0.07, 0.22, 0.01), mats.accent, 0, 0.15, 0.46);
      muzzle.position.set(0, 0, 1.06);
    } else if (primary.type === "cannon") {
      mesh(weapon, rbox(0.3, 0.32, 0.8, 0.05), mats.secondary, 0, 0, 0.18);
      mesh(weapon, rbox(0.22, 0.18, 0.52, 0.03), mats.armor, 0, 0.16, 0.17);
      mesh(weapon, cyl(0.09, 0.12, 1.18, 10), mats.dark, 0, 0, 1.03).rotation.x = Math.PI / 2;
      mesh(weapon, cyl(0.1, 0.1, 0.16, 10), mats.trim, 0, 0, 1.6).rotation.x = Math.PI / 2;
      mesh(weapon, cyl(0.063, 0.063, 0.02, 12), mats.glow, 0, 0, 1.69).rotation.x = Math.PI / 2;
      mesh(weapon, rbox(0.05, 0.05, 0.78, 0.01), mats.accent, 0, 0.11, 0.75);
      muzzle.position.set(0, 0, 1.73);
    } else if (primary.type === "plasma") {
      mesh(weapon, rbox(0.2, 0.22, 0.88, 0.04), mats.secondary, 0, 0, 0.23);
      mesh(weapon, rbox(0.16, 0.12, 0.5, 0.025), mats.armor, 0, 0.12, 0.24);
      for (const s of [-1, 1]) {
        mesh(weapon, rbox(0.035, 0.07, 0.9, 0.01), mats.accent, s * 0.1, 0.03, 0.7);
      }
      mesh(weapon, cyl(0.055, 0.055, 0.18, 10), mats.glow, 0, 0.02, 1.01).rotation.x = Math.PI / 2;
      mesh(weapon, rbox(0.06, 0.06, 0.25, 0.01), mats.glow, 0, 0.06, 0.88);
      muzzle.position.set(0, 0.02, 1.16);
    } else {
      mesh(weapon, rbox(0.18, 0.2, 0.74, 0.035), mats.secondary, 0, 0, 0.22);
      muzzle.position.set(0, 0, 0.9);
    }
    muzzleFlash.position.copy(muzzle.position);
    muzzleFlash.scale.setScalar(1.25);
    weapon.add(muzzle);
    weapon.add(muzzleFlash);
  }

  if (style === "ronin") {
    addWeapon(leftElbow, new THREE.Vector3(-0.1, -0.46, 0.24));
    bladeGroup = new THREE.Group();
    bladeGroup.position.set(0.02, -0.62, 0.08);
    rightElbow.add(bladeGroup);
    const handle = mesh(bladeGroup, cyl(0.03, 0.035, 0.38, 8), mats.dark, 0, 0.1, 0);
    handle.rotation.x = Math.PI / 2;
    mesh(bladeGroup, rbox(0.24, 0.04, 0.08, 0.01), mats.accent, 0, 0.1, 0.1);
    const blade = mesh(bladeGroup, rbox(0.035, 0.09, 1.9, 0.008), mats.blade, 0, 0.1, 1.05);
    blade.rotation.y = 0;
    mesh(bladeGroup, rbox(0.01, 0.12, 1.92, 0.002), mats.glow, 0, 0.1, 1.05);
    bladeGroup.rotation.x = -0.08;
  } else if (style === "apex") {
    addWeapon(rightElbow, new THREE.Vector3(0.04, -0.43, 0.32));
    const wingBlade = new THREE.Group();
    wingBlade.position.set(0.1, -0.65, 0.1);
    rightElbow.add(wingBlade);
    mesh(wingBlade, cyl(0.035, 0.04, 0.42, 8), mats.dark, 0, 0.1, 0).rotation.x = Math.PI / 2;
    mesh(wingBlade, rbox(0.28, 0.045, 0.1, 0.01), mats.accent, 0, 0.1, 0.11);
    mesh(wingBlade, rbox(0.05, 0.13, 2.2, 0.01), mats.blade, 0, 0.11, 1.2);
    mesh(wingBlade, rbox(0.012, 0.17, 2.23, 0.003), mats.glow, 0, 0.11, 1.2);
    bladeGroup = wingBlade;
  } else if (style === "vanguard") {
    addWeapon(rightElbow, new THREE.Vector3(0, -0.6, 0.1));
    bladeGroup = new THREE.Group();
    bladeGroup.position.set(0.06, -0.45, 0.1);
    leftElbow.add(bladeGroup);
    mesh(bladeGroup, rbox(0.16, 0.3, 0.14, 0.02), mats.secondary, 0, 0, 0);
    const blade = mesh(bladeGroup, rbox(0.025, 0.08, 0.7, 0.005), mats.blade, 0, 0, 0.4);
    bladeGroup.rotation.x = -0.3;
  } else if (style === "wraith") {
    addWeapon(rightElbow, new THREE.Vector3(0.02, -0.4, 0.26));
    const leftGun = new THREE.Group();
    leftGun.position.set(-0.02, -0.4, 0.26);
    leftElbow.add(leftGun);
    mesh(leftGun, rbox(0.14, 0.18, 0.56, 0.03), mats.secondary, 0, 0, 0.15);
    mesh(leftGun, rbox(0.045, 0.045, 0.44, 0.008), mats.glow, 0, 0.02, 0.46);
    mesh(leftGun, rbox(0.04, 0.06, 0.22, 0.008), mats.accent, 0, 0.09, 0.28);
  } else {
    addWeapon(rightElbow, new THREE.Vector3(0.04, -0.61, 0.08));
  }

  /* shoulder cannon muzzles */
  let podMuzzle = null;
  shoulderPods.forEach((pod, index) => {
    const p = new THREE.Object3D();
    p.position.set(0, 0.02, style === "apex" ? 0.56 : 0.46);
    pod.add(p);
    if (index === 0) podMuzzle = p;
  });

  /* contact shadow */
  const shadow = shadowBlob(heavy ? 5.5 : 4.4);
  root.add(shadow);

  root.traverse((o) => {
    if (o.isMesh && !o.material.isSpriteMaterial) {
      o.castShadow = !IS_MOBILE;
      o.receiveShadow = !IS_MOBILE;
    }
  });

  const rig = {
    def,
    root,
    model,
    torso,
    head,
    pelvis,
    core,
    coreSprite,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftLeg: legPivots[0],
    rightLeg: legPivots[1],
    leftKnee: knees[0],
    rightKnee: knees[1],
    weapon,
    bladeGroup,
    barrels,
    muzzle,
    muzzleFlash,
    muzzleFlashLife: 0,
    shoulderPods,
    podMuzzle,
    flames,
    halo,
    mats,
    flashMats,
    shadow,
    hitFlash: 0,
    time: 0,
    walkPhase: 0,
    heavyPose: 0,
    baseTorsoY: torso.position.y,
    basePelvisY: pelvis.position.y,
    baseRootY: 0,
    deadTilt: 0
  };
  return rig;
}

let rigTorsoBase = 1.65;

function animateRig(rig, dt, params = {}) {
  if (!rig) return;
  rig.time += dt;
  const t = rig.time;
  const speed = params.speed || 0;
  const move = clamp(speed / 8, 0, 1.35);
  const airborne = Boolean(params.airborne);
  const boosting = Boolean(params.boosting);
  const aiming = Boolean(params.aiming);
  const heavyPose = params.heavyPose || 0;
  const hurt = params.hurt || 0;
  const dead = params.dead || 0;
  const aimYaw = params.aimYaw || 0;

  const cadence = t * (6.4 + move * 5.5);
  const stride = Math.sin(cadence) * 0.55 * move;
  const stride2 = Math.cos(cadence * 2);
  if (dead > 0) {
    rig.deadTilt = damp(rig.deadTilt, 1.42, 2.1, dt);
    rig.model.rotation.x = rig.deadTilt;
    rig.model.position.y = -rig.deadTilt * 0.18;
    rig.torso.rotation.z = damp(rig.torso.rotation.z, 0.1, 1, dt);
    rig.head.rotation.x = 0.5;
    rig.leftArm.rotation.z = damp(rig.leftArm.rotation.z, -0.9, 1.5, dt);
    rig.rightArm.rotation.z = damp(rig.rightArm.rotation.z, 0.9, 1.5, dt);
    rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, -0.4, 1.5, dt);
    rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, 0.2, 1.5, dt);
    rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, 0.5, 1.5, dt);
    rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, 0.8, 1.5, dt);
    rig.flames.forEach((f) => { f.visible = false; });
    return;
  }

  rig.leftLeg.rotation.x = airborne ? -0.26 : stride;
  rig.rightLeg.rotation.x = airborne ? 0.12 : -stride;
  rig.leftKnee.rotation.x = airborne ? 0.72 : Math.max(0, -stride) * 0.9 + 0.05;
  rig.rightKnee.rotation.x = airborne ? 0.48 : Math.max(0, stride) * 0.9 + 0.05;
  rig.leftLeg.rotation.z = damp(rig.leftLeg.rotation.z, airborne ? -0.08 : 0, 7, dt);
  rig.rightLeg.rotation.z = damp(rig.rightLeg.rotation.z, airborne ? 0.08 : 0, 7, dt);

  const bob = airborne ? 0 : Math.abs(stride2) * 0.025 * move;
  rig.pelvis.position.y = rig.basePelvisY + bob;
  rig.torso.position.y = rig.baseTorsoY + bob + Math.sin(t * 1.8) * 0.009;
  rig.torso.rotation.x = damp(rig.torso.rotation.x, (boosting ? -0.19 : 0.035) + move * 0.045 + heavyPose * -0.23, 7, dt);
  rig.torso.rotation.z = damp(rig.torso.rotation.z, -stride * 0.04 + (hurt ? Math.sin(t * 42) * 0.035 : 0), 9, dt);
  rig.torso.rotation.y = damp(rig.torso.rotation.y, clamp(aimYaw, -0.5, 0.5) * 0.18 + heavyPose * 0.35, 7, dt);
  rig.head.rotation.y = damp(rig.head.rotation.y, clamp(-aimYaw, -0.5, 0.5) * 0.2, 5, dt);
  rig.head.rotation.x = damp(rig.head.rotation.x, boosting ? 0.12 : 0.0, 5, dt);

  const recoil = rig.muzzleFlashLife > 0 ? 1 : 0;
  rig.leftArm.rotation.x = damp(
    rig.leftArm.rotation.x,
    airborne ? 0.52 : -stride * 0.5,
    8,
    dt
  );
  rig.rightArm.rotation.x = damp(
    rig.rightArm.rotation.x,
    (aiming ? -0.23 : 0) + stride * 0.45 - heavyPose * 1.75 - recoil * 0.045,
    11,
    dt
  );
  rig.leftArm.rotation.z = damp(rig.leftArm.rotation.z, airborne ? -0.35 : -0.08, 7, dt);
  rig.rightArm.rotation.z = damp(rig.rightArm.rotation.z, airborne ? 0.35 : 0.08, 7, dt);
  rig.leftElbow.rotation.x = damp(rig.leftElbow.rotation.x, airborne ? -0.55 : -0.1 + stride * 0.12, 8, dt);
  rig.rightElbow.rotation.x = damp(rig.rightElbow.rotation.x, airborne ? -0.4 : aiming ? 0.28 : -0.08, 8, dt);

  if (rig.bladeGroup) {
    const active = params.meleeActive ? 1 : 0;
    rig.bladeGroup.rotation.x = damp(rig.bladeGroup.rotation.x, -0.1 + active * 0.35, 10, dt);
  }

  if (rig.barrels) rig.barrels.rotation.z += dt * (params.firing ? 24 : 2.2);

  const flameVisible = boosting || airborne;
  rig.flames.forEach((f, i) => {
    f.visible = flameVisible;
    if (i % 2 === 0) {
      f.scale.set(1, 0.75 + Math.random() * 0.45 + (boosting ? 0.55 : 0), 1);
      f.material.opacity = boosting ? 0.5 + Math.random() * 0.25 : 0.26;
    } else {
      f.material.opacity = boosting ? 0.65 : 0.3;
      f.scale.setScalar(boosting ? 0.95 + Math.random() * 0.2 : 0.55);
    }
  });
  if (rig.halo) {
    rig.halo.rotation.z += dt * 0.35;
    rig.halo.rotation.y = Math.sin(t * 0.6) * 0.08;
  }
  if (rig.coreSprite) {
    rig.coreSprite.material.opacity = 0.55 + Math.sin(t * 3.3) * 0.18 + (boosting ? 0.2 : 0);
    const s = 0.58 + Math.sin(t * 2.7) * 0.07;
    rig.coreSprite.scale.setScalar(s);
  }

  rig.muzzleFlashLife = Math.max(0, rig.muzzleFlashLife - dt);
  if (rig.muzzleFlashLife <= 0) {
    rig.muzzleFlash.material.opacity = 0;
  } else {
    rig.muzzleFlash.material.opacity = clamp(rig.muzzleFlashLife / 0.06, 0, 1);
    rig.muzzleFlash.scale.setScalar(0.7 + (0.06 - rig.muzzleFlashLife) * 5);
  }

  if (rig.hitFlash > 0) {
    rig.hitFlash = Math.max(0, rig.hitFlash - dt * 7.5);
    const glow = rig.hitFlash;
    rig.flashMats.forEach((mat) => {
      if (!mat.emissive) return;
      mat.emissive.copy(mat.userData.baseEmissive).lerp(new THREE.Color(0xff3826), glow);
      mat.emissiveIntensity = mat.userData.baseEmissiveIntensity + glow * 1.8;
    });
  } else if (rig.flashMats[0]) {
    rig.flashMats.forEach((mat) => {
      if (!mat.emissive) return;
      mat.emissive.copy(mat.userData.baseEmissive);
      mat.emissiveIntensity = mat.userData.baseEmissiveIntensity;
    });
  }

  rig.shadow.material.opacity = clamp(0.58 - (params.airHeight || 0) * 0.045, 0.08, 0.58);
  rig.shadow.scale.setScalar(clamp(1 + (params.airHeight || 0) * 0.09, 1, 1.7));
}

function disposeRig(rig) {
  if (!rig) return;
  rig.root.parent?.remove(rig.root);
  rig.root.traverse((o) => {
    if (o.isMesh || o.isSprite) {
      if (o.material && !o.material.userData?.shared) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose?.());
        else o.material.dispose?.();
      }
    }
  });
}

/* =========================================================
   World construction
   ========================================================= */

textures.environment.mapping = THREE.EquirectangularReflectionMapping;

function setupEnvironment(scene) {
  scene.environment = textures.environment;
  scene.environmentIntensity = 0.82;
}

function dustField(count, radius, height, color, size, opacity = 0.5) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt(Math.random()) * radius;
    const a = Math.random() * TAU;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = Math.random() * height;
    positions[i * 3 + 2] = Math.sin(a) * r;
    seeds[i] = Math.random() * TAU;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  const mat = new THREE.PointsMaterial({
    color,
    size,
    map: textures.glow,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const p = new THREE.Points(geo, mat);
  p.userData.basePositions = positions.slice();
  p.frustumCulled = false;
  return p;
}

function buildHangar() {
  const scene = new THREE.Scene();
  setupEnvironment(scene);
  scene.background = new THREE.Color(0x04090c);
  scene.fog = new THREE.FogExp2(0x050b0e, 0.032);

  const root = new THREE.Group();
  scene.add(root);

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.floorRepeat,
    color: 0x7f8d92,
    metalness: 0.7,
    roughness: 0.27,
    envMapIntensity: 1.25
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.015;
  floor.receiveShadow = true;
  root.add(floor);

  const platformMat = new THREE.MeshStandardMaterial({
    color: 0x202a2e,
    metalness: 0.84,
    roughness: 0.26,
    envMapIntensity: 1.2
  });
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.38, 0.32, 56), platformMat);
  platform.position.y = 0.16;
  platform.receiveShadow = true;
  platform.castShadow = true;
  root.add(platform);
  const platformTop = new THREE.Mesh(new THREE.CylinderGeometry(3.02, 3.12, 0.065, 56), new THREE.MeshStandardMaterial({
    color: 0x11181b,
    metalness: 0.9,
    roughness: 0.18,
    envMapIntensity: 1.4
  }));
  platformTop.position.y = 0.345;
  platformTop.receiveShadow = true;
  root.add(platformTop);
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(5.94, 5.94), new THREE.MeshBasicMaterial({
    map: textures.platform,
    transparent: true,
    depthWrite: false,
    opacity: 0.74,
    blending: THREE.AdditiveBlending
  }));
  decal.rotation.x = -Math.PI / 2;
  decal.position.y = 0.381;
  decal.renderOrder = 2;
  root.add(decal);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0x72f4ff, toneMapped: false });
  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.023, 6, 96), ringMat);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 0.36;
  root.add(trimRing);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.58, 0.012, 4, 96), new THREE.MeshBasicMaterial({
    color: 0xffb25b,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.02;
  root.add(outerRing);

  /* rear bay wall */
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x11181c, metalness: 0.62, roughness: 0.52 });
  const wallAccent = new THREE.MeshStandardMaterial({ color: 0x1a2328, metalness: 0.76, roughness: 0.34 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2c3437, metalness: 0.86, roughness: 0.3 });
  const backZ = -8;
  mesh(root, box(2.1, 11, 1.25), frameMat, -6.8, 5.5, backZ);
  mesh(root, box(2.1, 11, 1.25), frameMat, 6.8, 5.5, backZ);
  mesh(root, box(15.7, 1.15, 1.35), frameMat, 0, 10.1, backZ);
  mesh(root, box(16, 0.22, 1.4), wallAccent, 0, 9.4, backZ + 0.02);
  for (const s of [-1, 1]) {
    mesh(root, box(2.8, 4.7, 0.28), wallMat, s * 4.85, 4.85, backZ - 0.2);
    mesh(root, box(0.05, 3.4, 0.05), new THREE.MeshBasicMaterial({ color: 0x5be9f4 }), s * 4.1, 4.4, backZ - 0.04);
    mesh(root, box(1.8, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0xffad58 }), s * 4.85, 6.85, backZ - 0.04);
  }
  const bayGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.2), new THREE.MeshBasicMaterial({
    map: textures.environment,
    color: 0x3e6f7d,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  }));
  bayGlow.position.set(0, 5.1, backZ - 0.34);
  root.add(bayGlow);

  /* industrial ribs, side walls and trusses */
  for (let i = 0; i < 4; i++) {
    const z = -1 - i * 2.2;
    for (const s of [-1, 1]) {
      mesh(root, box(0.3, 8.8, 0.36), frameMat, s * 8.2, 4.4, z);
      mesh(root, box(0.17, 7.7, 0.18), wallAccent, s * 7.78, 4.1, z + 0.1);
      const strut = mesh(root, box(0.16, 5.5, 0.16), frameMat, s * 7.35, 4.6, z + 0.55);
      strut.rotation.z = s * 0.52;
    }
  }
  for (let i = 0; i < 3; i++) {
    mesh(root, box(17, 0.22, 0.42), frameMat, 0, 7.7 + i * 0.9, -2.2 - i * 2.3);
    for (const s of [-1, 1]) {
      const brace = mesh(root, box(0.14, 3.4, 0.14), frameMat, s * 5.1, 8.2, -2 - i * 2.2);
      brace.rotation.z = s * -0.6;
    }
  }
  /* huge back gate ring */
  const gate = new THREE.Group();
  gate.position.set(0, 4.8, -5.6);
  root.add(gate);
  const gateRing = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.17, 8, 80), frameMat);
  gate.add(gateRing);
  const gateLight = new THREE.Mesh(new THREE.TorusGeometry(4.12, 0.02, 4, 80), new THREE.MeshBasicMaterial({
    color: 0x72efff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending
  }));
  gateLight.position.z = 0.03;
  gate.add(gateLight);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const seg = mesh(gate, box(0.22, 0.14, 0.35), frameMat, Math.cos(a) * 4.1, Math.sin(a) * 4.1, 0);
    seg.rotation.z = a;
  }

  /* ceiling light bars */
  for (let i = 0; i < 3; i++) {
    for (const s of [-1, 1]) {
      const x = s * 2.6;
      const bar = mesh(root, box(0.15, 0.1, 4.8), new THREE.MeshBasicMaterial({ color: 0xe5f7ff, toneMapped: false }), x, 9.5, -1 - i * 2.4);
      const halo = glowSprite(0xcaf7ff, 2.6, 0.14);
      halo.position.set(x, 9.42, -1 - i * 2.4);
      root.add(halo);
    }
  }

  /* floor rails and warning lines */
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const z = 1.4 + i * 2.2;
      mesh(root, box(0.09, 0.055, 4.3), frameMat, s * (3.9 + i * 0.38), 0.03, z);
    }
    const rail = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.07, 6, 70, Math.PI * 0.42), frameMat);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = s > 0 ? -Math.PI * 0.71 : Math.PI * 0.29;
    rail.position.y = 0.64;
    root.add(rail);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const stripe = mesh(root, box(0.6, 0.016, 0.16), new THREE.MeshBasicMaterial({
      color: i % 2 ? 0xffb15b : 0x5cebf6,
      transparent: true,
      opacity: 0.45
    }), Math.cos(a) * 6.7, 0.012, Math.sin(a) * 6.7);
    stripe.rotation.y = -a;
  }

  /* cables */
  for (let i = 0; i < 5; i++) {
    const x = -5.7 + i * 2.75;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 9.4, -4.5 - i * 0.4),
      new THREE.Vector3(x + 0.8, 7.2 - i * 0.2, -3.5),
      new THREE.Vector3(x - 0.3, 5.8, -4.1)
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.025, 4, false), new THREE.MeshStandardMaterial({ color: 0x0a0e0f, roughness: 0.8 }));
    root.add(tube);
  }

  /* large hologram behind mech */
  const holo = new THREE.Group();
  holo.position.set(0, 3.1, -5.2);
  root.add(holo);
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.45 + i * 0.26, 0.008, 4, 80, Math.PI * (1.1 + i * 0.08)), new THREE.MeshBasicMaterial({
      color: i === 0 ? 0x68f3ff : i === 1 ? 0xffb15a : 0x5ac4d0,
      transparent: true,
      opacity: 0.12 + i * 0.035,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    ring.rotation.z = i * 0.8;
    holo.add(ring);
  }
  const holoLabel = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({
    map: makeLabelTexture("AX-00", "PROTOTYPE / CLASSIFIED"),
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  holoLabel.position.set(0, 1.8, 0.1);
  holo.add(holoLabel);

  /* lights */
  const hemi = new THREE.HemisphereLight(0x86b3bd, 0x090b0b, 1.1);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffd4a4, 3.4);
  key.position.set(5, 10, 7);
  key.castShadow = !IS_MOBILE;
  if (key.castShadow) {
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -3;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.018;
  }
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5de8ff, 2.7);
  rim.position.set(-7, 5, -4);
  scene.add(rim);
  const warmFill = new THREE.PointLight(0xff9e52, 46, 17, 2);
  warmFill.position.set(-4.5, 3.4, 4.5);
  scene.add(warmFill);
  const coolFill = new THREE.PointLight(0x6ff4ff, 36, 16, 2);
  coolFill.position.set(4.8, 2.5, 3.6);
  scene.add(coolFill);
  const topSpot = new THREE.SpotLight(0xe7f7ff, 110, 26, 0.48, 0.5, 1.4);
  topSpot.position.set(0, 10, 2.5);
  topSpot.target.position.set(0, 1.2, 0);
  scene.add(topSpot, topSpot.target);

  const dust = dustField(260, 8, 8, 0xbcecf4, 0.045, 0.35);
  dust.position.y = 0.6;
  scene.add(dust);

  /* sparks / floating motes around platform */
  const ember = dustField(40, 3.8, 4.7, 0xffb35d, 0.06, 0.6);
  ember.position.y = 0.2;
  scene.add(ember);

  const turntable = new THREE.Group();
  turntable.position.y = 0.38;
  scene.add(turntable);

  const mechRoots = [];
  for (const def of MECHS) {
    const rig = createRig(def, { menu: true });
    rig.root.position.y = 0;
    rig.root.visible = false;
    turntable.add(rig.root);
    mechRoots.push(rig);
  }

  return { scene, root, turntable, mechRoots, dust, ember, key, holo, gate };
}

function buildArena() {
  const scene = new THREE.Scene();
  setupEnvironment(scene);
  scene.fog = new THREE.FogExp2(0x07141a, 0.014);
  scene.background = new THREE.Color(0x061018);

  /* sky dome */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x07141e) },
      midColor: { value: new THREE.Color(0x2e4950) },
      horizonColor: { value: new THREE.Color(0xc78d64) },
      groundColor: { value: new THREE.Color(0x071014) },
      sunColor: { value: new THREE.Color(0xffcb93) }
    },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 groundColor;
      uniform vec3 sunColor;
      void main() {
        vec3 dir = normalize(vWorld);
        float h = dir.y;
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.29, h));
        col = mix(col, topColor, smoothstep(0.22, 0.9, h));
        col = mix(col, groundColor, smoothstep(0.0, -0.12, h));
        vec3 sunDir = normalize(vec3(-0.54, 0.075, 0.62));
        float sun = pow(max(dot(dir, sunDir), 0.0), 220.0);
        float bloom = pow(max(dot(dir, sunDir), 0.0), 12.0);
        col += sunColor * sun * 2.4 + sunColor * bloom * 0.18;
        float band = sin(dir.x * 12.0 + dir.z * 9.0 + sin(dir.x * 4.0) * 2.0) * 0.5 + 0.5;
        col += vec3(0.07, 0.12, 0.13) * band * smoothstep(0.0, 0.35, h) * (1.0 - smoothstep(0.3, 0.65, h)) * 0.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 18), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);

  /* main deck */
  const deckMat = new THREE.MeshStandardMaterial({
    map: textures.arena,
    color: 0xbfd1d2,
    metalness: 0.62,
    roughness: 0.43,
    envMapIntensity: 0.95
  });
  const deck = new THREE.Mesh(new THREE.CircleGeometry(35, 72), deckMat);
  deck.rotation.x = -Math.PI / 2;
  deck.receiveShadow = true;
  scene.add(deck);

  const underDeck = new THREE.Mesh(new THREE.CylinderGeometry(35.5, 35.2, 2.4, 72), new THREE.MeshStandardMaterial({
    color: 0x0b1114,
    metalness: 0.68,
    roughness: 0.5
  }));
  underDeck.position.y = -1.21;
  scene.add(underDeck);

  const deckRim = new THREE.Mesh(new THREE.TorusGeometry(35, 0.19, 8, 96), new THREE.MeshStandardMaterial({
    color: 0x3a464a,
    metalness: 0.9,
    roughness: 0.26,
    envMapIntensity: 1.2
  }));
  deckRim.rotation.x = Math.PI / 2;
  deckRim.position.y = 0.03;
  scene.add(deckRim);
  const deckLight = new THREE.Mesh(new THREE.TorusGeometry(34.7, 0.035, 4, 96), new THREE.MeshBasicMaterial({
    color: 0x74f3ff,
    transparent: true,
    opacity: 0.63,
    blending: THREE.AdditiveBlending
  }));
  deckLight.rotation.x = Math.PI / 2;
  deckLight.position.y = 0.06;
  scene.add(deckLight);

  /* arena target ring in center, animated */
  const centerRing = new THREE.Mesh(new THREE.RingGeometry(14.6, 14.75, 72), new THREE.MeshBasicMaterial({
    color: 0x65e5f1,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  }));
  centerRing.rotation.x = -Math.PI / 2;
  centerRing.position.y = 0.026;
  scene.add(centerRing);

  /* boundary energy curtain */
  const curtainMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x6cebf7) },
      uAlarm: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uAlarm;
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        float vertical = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
        float scan = sin(vUv.y * 105.0 - uTime * 3.6) * 0.5 + 0.5;
        float bands = smoothstep(0.24, 0.5, sin(vUv.y * 22.0 + uTime * 1.2) * 0.5 + 0.5);
        float grid = smoothstep(0.92, 1.0, sin(vUv.x * 380.0) * 0.5 + 0.5);
        float alpha = (0.025 + scan * 0.018 + bands * 0.038 + grid * 0.035) * vertical;
        vec3 col = mix(uColor, vec3(1.0, 0.31, 0.17), uAlarm * (0.25 + scan * 0.45));
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
  const curtain = new THREE.Mesh(new THREE.CylinderGeometry(33.2, 33.2, 7.4, 96, 1, true), curtainMat);
  curtain.position.y = 3.7;
  scene.add(curtain);

  /* pylons */
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0x263237, metalness: 0.82, roughness: 0.34 });
  const pylonDark = new THREE.MeshStandardMaterial({ color: 0x0a1114, metalness: 0.65, roughness: 0.45 });
  const pylonGlow = new THREE.MeshBasicMaterial({ color: 0x6aedf9 });
  const pylonWarm = new THREE.MeshBasicMaterial({ color: 0xff9247 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const px = Math.cos(a) * 31.7;
    const pz = Math.sin(a) * 31.7;
    const g = new THREE.Group();
    g.position.set(px, 0, pz);
    g.rotation.y = -a + Math.PI / 2;
    scene.add(g);
    mesh(g, box(1.1, 0.4, 1.4), pylonDark, 0, 0.2, 0);
    mesh(g, box(0.48, 6.3, 0.62), pylonMat, 0, 3.4, 0);
    mesh(g, box(0.7, 0.3, 1.2), pylonMat, 0, 6.6, -0.12);
    mesh(g, box(0.14, 4.8, 0.04), pylonGlow, 0, 3.45, 0.325);
    mesh(g, box(0.3, 0.06, 0.08), pylonWarm, 0, 6.85, 0.1);
    const lamp = glowSprite(0x6bf3ff, 1.7, 0.26);
    lamp.position.set(0, 5.7, 0.3);
    g.add(lamp);
    if (i % 2 === 0) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 2.6, 9.5, 12, 1, true), new THREE.MeshBasicMaterial({
        color: 0x8ff7ff,
        transparent: true,
        opacity: 0.018,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      beam.position.set(0, 11.5, 0);
      g.add(beam);
    }
  }

  /* low barricades and debris outside the main ring */
  const debrisMat = new THREE.MeshStandardMaterial({ color: 0x333d3f, metalness: 0.66, roughness: 0.51 });
  const debrisDark = new THREE.MeshStandardMaterial({ color: 0x141b1e, metalness: 0.5, roughness: 0.65 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xc17b3f, metalness: 0.3, roughness: 0.68 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3;
    const r = 24.5 + (i % 3) * 2;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.rotation.y = -a + rand(-0.3, 0.3);
    scene.add(g);
    const w = rand(2, 4.8);
    const h = rand(0.6, 1.5);
    mesh(g, box(w, h, rand(0.8, 1.6)), debrisMat, 0, h / 2, 0).rotation.y = rand(-0.15, 0.15);
    mesh(g, box(w * 0.6, 0.12, 1.62), hazardMat, 0, h * 0.56, 0).rotation.z = rand(-0.06, 0.06);
    mesh(g, box(w * 0.4, 0.08, 0.09), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffa75c : 0x6ff4ff }), 0, h + 0.06, 0).rotation.z = rand(-0.2, 0.2);
  }
  for (let i = 0; i < 4; i++) {
    const a = rand(0, TAU);
    const r = rand(16, 30);
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.rotation.set(rand(-0.3, 0.3), rand(0, TAU), rand(-0.4, 0.4));
    scene.add(g);
    mesh(g, box(rand(0.7, 2.2), rand(0.2, 0.6), rand(0.4, 1.2)), debrisDark, 0, 0.15, 0);
  }

  /* city silhouette */
  const cityRand = seeded(90277);
  const buildingCount = IS_MOBILE ? 54 : 96;
  const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
  const buildingMat = new THREE.MeshStandardMaterial({ color: 0x0d171b, metalness: 0.36, roughness: 0.8, envMapIntensity: 0.35 });
  const buildings = new THREE.InstancedMesh(buildingGeo, buildingMat, buildingCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < buildingCount; i++) {
    const a = cityRand() * TAU;
    const r = 48 + cityRand() * 106;
    const w = 3 + cityRand() * 12;
    const d = 3 + cityRand() * 12;
    const h = 5 + Math.pow(cityRand(), 1.8) * 55;
    dummy.position.set(Math.cos(a) * r, h / 2 - 1.5, Math.sin(a) * r);
    dummy.rotation.y = a + Math.PI / 2;
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);
  }
  buildings.instanceMatrix.needsUpdate = true;
  scene.add(buildings);

  const windowCount = IS_MOBILE ? 120 : 260;
  const windowGeo = new THREE.PlaneGeometry(0.45, 0.7);
  const windows = new THREE.InstancedMesh(windowGeo, new THREE.MeshBasicMaterial({
    color: 0x78c2cb,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }), windowCount);
  const wr = seeded(3081);
  for (let i = 0; i < windowCount; i++) {
    const a = wr() * TAU;
    const r = 50 + wr() * 85;
    const y = 3 + wr() * 34;
    dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    dummy.rotation.set(0, a + Math.PI / 2, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    windows.setMatrixAt(i, dummy.matrix);
    const warm = wr() > 0.78;
    windows.setColorAt(i, new THREE.Color(warm ? 0xffa35f : 0x78dce6));
  }
  windows.instanceMatrix.needsUpdate = true;
  if (windows.instanceColor) windows.instanceColor.needsUpdate = true;
  scene.add(windows);

  /* heavy gantries and distant towers */
  for (let i = 0; i < 4; i++) {
    const a = 0.4 + (i / 4) * TAU;
    const r = 48 + i * 3;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.rotation.y = -a;
    scene.add(g);
    mesh(g, box(5.5, 0.8, 5.5), debrisDark, 0, 0.4, 0);
    for (const s of [-1, 1]) {
      mesh(g, box(0.35, 24, 0.35), debrisDark, s * 2.2, 12, 0);
      mesh(g, box(0.28, 22, 0.28), debrisDark, 0, 11, s * 2.2);
    }
    mesh(g, box(8.5, 0.28, 0.28), debrisDark, 0, 22.5, 0);
    mesh(g, box(0.18, 0.18, 10), pylonWarm, 0, 23, 0);
    const red = glowSprite(0xff5f3a, 2.4, 0.6);
    red.position.set(0, 23.6, 0);
    g.add(red);
  }

  /* distant orbital ring */
  const orbital = new THREE.Group();
  orbital.position.set(82, 84, -130);
  orbital.rotation.set(0.42, 0.25, -0.22);
  scene.add(orbital);
  const orbitalRing = new THREE.Mesh(new THREE.TorusGeometry(58, 0.68, 6, 96), new THREE.MeshBasicMaterial({
    color: 0x7b8b8d,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  }));
  orbital.add(orbitalRing);
  const orbitalGlow = new THREE.Mesh(new THREE.TorusGeometry(58.2, 0.16, 4, 96), new THREE.MeshBasicMaterial({
    color: 0xffc177,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  orbital.add(orbitalGlow);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    const block = mesh(orbital, box(rand(2, 5), rand(1, 2.6), rand(2, 7)), new THREE.MeshBasicMaterial({ color: 0x111b1f }), Math.cos(a) * 58, Math.sin(a) * 58, 0);
    block.rotation.z = a;
  }

  /* searchlight shafts */
  for (let i = 0; i < 3; i++) {
    const pos = new THREE.Vector3(-50 + i * 48, 0, -42 - i * 8);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 7, 62, 12, 1, true), new THREE.MeshBasicMaterial({
      color: 0xcce9e6,
      transparent: true,
      opacity: 0.018,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    }));
    shaft.position.copy(pos);
    shaft.position.y = 30;
    shaft.rotation.z = rand(-0.12, 0.12);
    scene.add(shaft);
  }

  /* lighting */
  const hemi = new THREE.HemisphereLight(0x84b6c4, 0x090f12, 1.5);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffc18f, 3.9);
  key.position.set(-20, 30, 9);
  key.castShadow = !IS_MOBILE;
  if (key.castShadow) {
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.camera.left = -28;
    key.shadow.camera.right = 28;
    key.shadow.camera.top = 28;
    key.shadow.camera.bottom = -28;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 90;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.025;
  }
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x70d5e9, 2.1);
  fill.position.set(16, 14, -18);
  scene.add(fill);
  const warm = new THREE.PointLight(0xff853f, 95, 46, 2);
  warm.position.set(-25, 9, 15);
  scene.add(warm);
  const cool = new THREE.PointLight(0x61e3ff, 88, 42, 2);
  cool.position.set(24, 8, -15);
  scene.add(cool);

  const dust = dustField(IS_MOBILE ? 180 : 400, 32, 15, 0x8edde6, 0.085, 0.25);
  dust.position.y = 0.3;
  scene.add(dust);
  const embers = dustField(70, 25, 8, 0xffa259, 0.08, 0.35);
  embers.position.y = 0.2;
  scene.add(embers);

  return { scene, key, dust, embers, curtain, centerRing, orbital, warm, cool };
}

let menuWorld;
let battleWorld;

/* =========================================================
   Particles and combat effects
   ========================================================= */

class ParticlePool {
  constructor(scene, count, blending, additive = true) {
    this.count = count;
    this.cursor = 0;
    this.active = new Uint8Array(count);
    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);
    this.colors = new Float32Array(count * 3);
    this.sizes = new Float32Array(count);
    this.alphas = new Float32Array(count);
    this.life = new Float32Array(count);
    this.maxLife = new Float32Array(count);
    this.gravity = new Float32Array(count);
    this.drag = new Float32Array(count);
    this.grow = new Float32Array(count);
    this.baseSize = new Float32Array(count);
    this.baseAlpha = new Float32Array(count);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("color", new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aSize", new THREE.BufferAttribute(this.sizes, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(this.alphas, 1).setUsage(THREE.DynamicDrawUsage));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1000);
    this.geometry = geo;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(devicePixelRatio || 1, 2) }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (330.0 / max(0.2, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 p = gl_PointCoord - vec2(0.5);
          float d = length(p);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.06, d) * vAlpha;
          gl_FragColor = vec4(vColor, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    scene.add(this.points);
  }

  spawn(x, y, z, vx, vy, vz, color, size, life, gravity = 0, drag = 1.3, grow = 0, alpha = 1) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.count;
    this.active[i] = 1;
    this.positions[i * 3] = x;
    this.positions[i * 3 + 1] = y;
    this.positions[i * 3 + 2] = z;
    this.velocities[i * 3] = vx;
    this.velocities[i * 3 + 1] = vy;
    this.velocities[i * 3 + 2] = vz;
    this.colors[i * 3] = color.r;
    this.colors[i * 3 + 1] = color.g;
    this.colors[i * 3 + 2] = color.b;
    this.baseSize[i] = size;
    this.sizes[i] = size;
    this.baseAlpha[i] = alpha;
    this.alphas[i] = alpha;
    this.life[i] = life;
    this.maxLife[i] = life;
    this.gravity[i] = gravity;
    this.drag[i] = drag;
    this.grow[i] = grow;
  }

  update(dt) {
    let dirty = false;
    for (let i = 0; i < this.count; i++) {
      if (!this.active[i]) continue;
      dirty = true;
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        this.active[i] = 0;
        this.alphas[i] = 0;
        this.sizes[i] = 0;
        continue;
      }
      const drag = Math.exp(-this.drag[i] * dt);
      this.velocities[i * 3] *= drag;
      this.velocities[i * 3 + 1] = this.velocities[i * 3 + 1] * drag + this.gravity[i] * dt;
      this.velocities[i * 3 + 2] *= drag;
      this.positions[i * 3] += this.velocities[i * 3] * dt;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt;
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * dt;
      if (this.positions[i * 3 + 1] < 0.04 && this.velocities[i * 3 + 1] < 0) {
        this.positions[i * 3 + 1] = 0.04;
        this.velocities[i * 3 + 1] *= -0.14;
      }
      const k = this.life[i] / this.maxLife[i];
      this.alphas[i] = this.baseAlpha[i] * Math.pow(k, 0.6);
      this.sizes[i] = this.baseSize[i] * (1 + (1 - k) * this.grow[i]);
    }
    if (dirty) {
      this.geometry.attributes.position.needsUpdate = true;
      this.geometry.attributes.color.needsUpdate = true;
      this.geometry.attributes.aSize.needsUpdate = true;
      this.geometry.attributes.aAlpha.needsUpdate = true;
    }
  }

  clear() {
    this.active.fill(0);
    this.alphas.fill(0);
    this.sizes.fill(0);
    this.geometry.attributes.aAlpha.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
  }

  dispose() {
    this.points.parent?.remove(this.points);
    this.geometry.dispose();
    this.points.material.dispose();
  }
}

const unitCylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
const unitRingGeo = new THREE.RingGeometry(0.82, 1, 64);

const fx = {
  scene: null,
  group: null,
  sparks: null,
  smoke: null,
  effects: [],
  projectiles: [],
  scorches: [],
  scoreIndex: 0,
  beams: [],
  active: false
};

const tmpVec = new THREE.Vector3();
const tmpVec2 = new THREE.Vector3();
const tmpColor = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);

function initFX(scene) {
  clearFX(false);
  fx.sparks?.dispose();
  fx.smoke?.dispose();
  fx.scene = scene;
  fx.group = new THREE.Group();
  fx.group.renderOrder = 3;
  scene.add(fx.group);
  fx.sparks = new ParticlePool(scene, IS_MOBILE ? 450 : 850, THREE.AdditiveBlending, true);
  fx.smoke = new ParticlePool(scene, IS_MOBILE ? 180 : 320, THREE.NormalBlending, false);
  fx.active = true;
}

function clearFX(clearParticles = true) {
  for (const e of fx.effects) {
    e.object.parent?.remove(e.object);
    e.object.traverse?.((o) => {
      if (o.isMesh || o.isSprite) o.material?.dispose?.();
    });
  }
  fx.effects.length = 0;
  for (const p of fx.projectiles) p.group.parent?.remove(p.group);
  fx.projectiles.length = 0;
  for (const s of fx.scorches) s.mesh.visible = false;
  fx.scoreIndex = 0;
  if (clearParticles) {
    fx.sparks?.clear();
    fx.smoke?.clear();
  }
  $$(".damage-number", $("#app")).forEach((n) => n.remove());
}

function sparkBurst(position, color, count = 12, speed = 9, size = 0.12, life = 0.52) {
  if (!fx.sparks) return;
  const c = new THREE.Color(color);
  for (let i = 0; i < count; i++) {
    const vx = rand(-1, 1) * speed;
    const vy = rand(-0.35, 1) * speed;
    const vz = rand(-1, 1) * speed;
    fx.sparks.spawn(
      position.x + rand(-0.08, 0.08),
      position.y + rand(-0.08, 0.08),
      position.z + rand(-0.08, 0.08),
      vx, vy, vz, c, rand(size * 0.5, size * 1.4), rand(life * 0.5, life), -13, 1.4, 0.8, 1
    );
  }
}

function smokePuff(position, color = 0x293236, count = 6, size = 0.6, life = 1.2, upwards = 1.6) {
  if (!fx.smoke) return;
  const c = new THREE.Color(color);
  for (let i = 0; i < count; i++) {
    fx.smoke.spawn(
      position.x + rand(-0.25, 0.25),
      position.y + rand(0, 0.4),
      position.z + rand(-0.25, 0.25),
      rand(-0.5, 0.5), rand(0.2, 1) * upwards, rand(-0.5, 0.5),
      c, rand(size * 0.55, size * 1.1), rand(life * 0.6, life), 0.4, 0.8, 1.8, 0.35
    );
  }
}

function addEffect(object, duration, update, options = {}) {
  object.userData.effect = true;
  fx.group.add(object);
  const e = { object, duration, update, time: 0, dispose: options.dispose !== false };
  fx.effects.push(e);
  return e;
}

function flashSprite(position, color, size = 2, life = 0.18, opacity = 0.85) {
  const sprite = glowSprite(color, size, opacity);
  sprite.position.copy(position);
  sprite.material.depthTest = false;
  addEffect(sprite, life, (e, k) => {
    const s = size * (0.5 + k * 0.9);
    sprite.scale.setScalar(s);
    sprite.material.opacity = opacity * (1 - k) * (1 - k);
  });
  return sprite;
}

function shockRing(position, color, maxRadius = 6, life = 0.5, y = 0.04, thickness = 0.1) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const m = new THREE.Mesh(unitRingGeo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.copy(position);
  m.position.y = y;
  m.scale.setScalar(0.4);
  addEffect(m, life, (e, k) => {
    const s = 0.4 + (maxRadius - 0.4) * Math.pow(k, 0.55);
    m.scale.set(s, s, s);
    mat.opacity = 0.78 * (1 - k);
  });
  return m;
}

function verticalBeam(position, color, radius = 2.2, life = 0.6, height = 55, delay = 0) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.position.y = 0;
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const beam = new THREE.Mesh(unitCylinderGeo, mat);
  beam.position.y = height / 2;
  beam.scale.set(radius, height, radius);
  group.add(beam);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const core = new THREE.Mesh(unitCylinderGeo, coreMat);
  core.position.y = height / 2;
  core.scale.set(radius * 0.2, height, radius * 0.2);
  group.add(core);
  const baseGlow = glowSprite(color, radius * 4.2, 0.8);
  baseGlow.position.y = 0.2;
  group.add(baseGlow);
  group.visible = delay === 0;
  const e = addEffect(group, life + delay, (ef, k) => {
    if (ef.time < delay) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const localK = (ef.time - delay) / life;
    const fade = localK < 0.16 ? localK / 0.16 : 1 - (localK - 0.16) / 0.84;
    mat.opacity = 0.55 * clamp(fade, 0, 1);
    coreMat.opacity = 0.8 * clamp(fade, 0, 1);
    const flicker = 0.92 + Math.random() * 0.16;
    beam.scale.x = beam.scale.z = radius * flicker;
    core.scale.x = core.scale.z = radius * 0.2 * flicker;
  });
  return e;
}

function beamBetween(start, end, color, radius = 0.18, life = 0.22) {
  const dir = end.clone().sub(start);
  const length = dir.length();
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const m = new THREE.Mesh(unitCylinderGeo, mat);
  m.position.copy(mid);
  m.scale.set(radius, length, radius);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  addEffect(m, life, (e, k) => {
    mat.opacity = 0.92 * (1 - k);
    m.scale.x = m.scale.z = radius * (1 + k * 2.4);
  });
  return m;
}

function slashEffect(origin, yaw, color, radius = 3.2, life = 0.32) {
  const group = new THREE.Group();
  group.position.copy(origin);
  group.position.y += 1.4;
  group.rotation.y = yaw;
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.08, 5, 40, Math.PI * 1.1), mat);
  arc.rotation.x = -Math.PI / 2;
  arc.rotation.z = -Math.PI * 0.55;
  arc.position.z = 0.4;
  group.add(arc);
  const mat2 = mat.clone();
  mat2.opacity = 0.28;
  const arc2 = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.82, 0.22, 5, 40, Math.PI * 1.02), mat2);
  arc2.rotation.x = -Math.PI / 2;
  arc2.rotation.z = -Math.PI * 0.51;
  arc2.position.z = 0.4;
  group.add(arc2);
  addEffect(group, life, (e, k) => {
    const s = 0.6 + k * 0.7;
    group.scale.set(s, s, s);
    mat.opacity = 0.8 * (1 - k);
    mat2.opacity = 0.3 * (1 - k);
    group.rotation.y = yaw + (k - 0.5) * 0.48;
  });
  return group;
}

function addScorch(position, size = 3.6) {
  if (!fx.scene) return;
  let slot = fx.scorches.find((s) => !s.mesh.visible);
  if (!slot) {
    if (fx.scorches.length < 18) {
      const mat = new THREE.MeshBasicMaterial({
        map: textures.scorch,
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.031;
      m.renderOrder = 1;
      fx.scene.add(m);
      slot = { mesh: m };
      fx.scorches.push(slot);
    } else {
      slot = fx.scorches[fx.scoreIndex++ % fx.scorches.length];
    }
  }
  slot.mesh.visible = true;
  slot.mesh.position.set(position.x, 0.032, position.z);
  slot.mesh.scale.set(size, size, 1);
  slot.mesh.rotation.z = rand(0, TAU);
  slot.mesh.material.opacity = rand(0.26, 0.5);
}

function explodeAt(position, color = 0xff9b52, big = false) {
  const scale = big ? 1.8 : 1;
  flashSprite(position, color, 3.4 * scale, big ? 0.42 : 0.25, 0.8);
  sparkBurst(position, color, big ? 32 : 16, big ? 16 : 10, 0.16, 0.72);
  sparkBurst(position, 0xfff4d6, big ? 14 : 7, big ? 11 : 7, 0.1, 0.38);
  smokePuff(position, 0x1b2022, big ? 12 : 6, big ? 1.15 : 0.6, big ? 1.8 : 1.1);
  shockRing(position, color, big ? 9 : 4.4, big ? 0.75 : 0.4, 0.05, 0.16);
  if (position.y < 1.2) addScorch(position, big ? 6 : 3.2);
  shakeCamera(big ? 0.65 : 0.28);
  audio.explosion(big);
}

function screenFlash(strong = false) {
  ui.damageFlash.classList.add(strong ? "is-white" : "is-omega");
  setTimeout(() => {
    ui.damageFlash.classList.remove("is-white", "is-omega");
  }, strong ? 170 : 110);
}

function shakeCamera(amount) {
  cameraShake.value = Math.max(cameraShake.value, amount);
}

function spawnDamageNumber(position, amount, kind = "normal") {
  if (!state.matchActive) return;
  const el = document.createElement("div");
  el.className = "damage-number" + (kind === "crit" ? " is-crit" : kind === "enemy" ? " is-enemy" : "");
  el.textContent = Math.round(amount);
  const v = position.clone().project(battleCamera);
  el.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`;
  el.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight}px`;
  $("#app").append(el);
  setTimeout(() => el.remove(), 900);
}

function updateFX(dt) {
  fx.sparks?.update(dt);
  fx.smoke?.update(dt);
  for (let i = fx.effects.length - 1; i >= 0; i--) {
    const e = fx.effects[i];
    e.time += dt;
    const k = clamp(e.time / e.duration, 0, 1);
    e.update?.(e, k);
    if (e.time >= e.duration) {
      e.object.parent?.remove(e.object);
      if (e.dispose) {
        e.object.traverse?.((o) => {
          if (o.isMesh || o.isSprite) o.material?.dispose?.();
        });
      }
      fx.effects.splice(i, 1);
    }
  }
  if (fx.projectiles.length) updateProjectiles(dt);
}

/* =========================================================
   Projectiles
   ========================================================= */

const projectileMatCache = new Map();
function projectileMaterial(color) {
  if (!projectileMatCache.has(color)) {
    projectileMatCache.set(color, new THREE.MeshBasicMaterial({
      color,
      toneMapped: false
    }));
  }
  return projectileMatCache.get(color);
}

const segAB = new THREE.Vector3();
const segAC = new THREE.Vector3();
const segClosest = new THREE.Vector3();
function segmentHitsSphere(a, b, center, radius) {
  const ab = segAB.copy(b).sub(a);
  const ac = segAC.copy(center).sub(a);
  const abLenSq = ab.lengthSq();
  let t = abLenSq > 0 ? ac.dot(ab) / abLenSq : 0;
  t = clamp(t, 0, 1);
  const closest = segClosest.copy(a).addScaledVector(ab, t);
  return closest.distanceToSquared(center) <= radius * radius;
}

function spawnProjectile(owner, spec, from, direction, opts = {}) {
  if (!fx.scene) return null;
  const color = spec.color || 0xffc77a;
  const speed = opts.speed || spec.speed || 140;
  const missile = Boolean(opts.missile);
  const group = new THREE.Group();
  group.position.copy(from);
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction.clone().normalize());
  const mat = projectileMaterial(color);
  if (missile) {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.68, 7), new THREE.MeshStandardMaterial({
      color: 0x3d4548,
      metalness: 0.7,
      roughness: 0.35,
      emissive: color,
      emissiveIntensity: 0.15
    }));
    body.rotation.x = Math.PI / 2;
    group.add(body);
    const flame = glowSprite(color, 0.6, 0.85);
    flame.position.z = -0.38;
    group.add(flame);
    group.add(glowSprite(color, 0.9, 0.32));
  } else {
    const geo = new THREE.SphereGeometry(0.085, 6, 4);
    const bullet = new THREE.Mesh(geo, mat);
    bullet.scale.z = opts.stretch || 5.5;
    group.add(bullet);
    const halo = glowSprite(color, 0.75, 0.75);
    group.add(halo);
  }
  fx.group.add(group);
  const proj = {
    group,
    pos: from.clone(),
    prev: from.clone(),
    vel: direction.clone().normalize().multiplyScalar(speed),
    owner,
    target: opts.target || owner.target,
    damage: opts.damage || spec.damage || 10,
    color,
    speed,
    life: opts.life || (missile ? 4.6 : 2.4),
    homing: Boolean(opts.homing),
    turn: opts.turn || 2.2,
    radius: opts.radius || 0.075,
    aoe: opts.aoe || spec.aoe || 0,
    missile,
    heavy: Boolean(opts.heavy),
    trail: 0,
    dead: false,
    crit: false
  };
  fx.projectiles.push(proj);
  return proj;
}

function updateProjectiles(dt) {
  const match = state.match;
  if (!match) return;
  for (let i = fx.projectiles.length - 1; i >= 0; i--) {
    const p = fx.projectiles[i];
    if (p.dead) {
      removeProjectile(i);
      continue;
    }
    p.life -= dt;
    p.prev.copy(p.pos);
    const target = p.target;
    if (p.missile && target && target.alive) {
      const aim = tmpVec.copy(target.pos);
      aim.y += 1.55;
      const desired = aim.sub(p.pos).normalize().multiplyScalar(p.speed);
      p.vel.lerp(desired, clamp(p.turn * dt, 0, 0.7));
      p.vel.setLength(p.speed);
      p.trail += dt;
      if (p.trail > 0.035) {
        p.trail = 0;
        const gc = new THREE.Color(p.color);
        fx.smoke.spawn(p.pos.x, p.pos.y, p.pos.z, rand(-0.4, 0.4), rand(-0.2, 0.4), rand(-0.4, 0.4), new THREE.Color(0x252a2b), 0.45, 0.7, 0.4, 1.2, 1.4, 0.26);
        for (let s = 0; s < 2; s++) {
          fx.sparks.spawn(p.pos.x, p.pos.y, p.pos.z, rand(-0.6, 0.6), rand(-0.2, 0.8), rand(-0.6, 0.6), gc, 0.1, 0.25, -1, 1.4, 0, 1);
        }
      }
    }
    p.pos.addScaledVector(p.vel, dt);
    p.group.position.copy(p.pos);
    p.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.vel.clone().normalize());
    let hit = false;
    if (target && target.alive && p.life > 0) {
      const center = tmpVec.copy(target.pos);
      center.y += 1.45;
      const radius = (target.def.scale || 1) * (p.missile ? 2.1 : 1.18);
      if (segmentHitsSphere(p.prev, p.pos, center, radius)) {
        onProjectileHit(p, target, p.pos);
        hit = true;
      }
    }
    if (!hit && p.pos.y <= 0.08) {
      const impact = p.pos.clone();
      impact.y = 0.08;
      if (p.aoe) {
        areaDamage(p.owner, p.owner.target, impact, p.aoe, p.damage * 0.72, p.color, false);
        explodeAt(impact, p.color, false);
      } else {
        sparkBurst(impact, p.color, 7, 5, 0.09, 0.35);
      }
      hit = true;
    }
    if (!hit && p.life <= 0) {
      if (p.aoe) {
        areaDamage(p.owner, p.owner.target, p.pos, p.aoe, p.damage * 0.6, p.color, false);
        explodeAt(p.pos, p.color, false);
      }
      hit = true;
    }
    if (hit || p.life <= 0 || p.pos.length() > 80) removeProjectile(i);
  }
}

function removeProjectile(index) {
  const p = fx.projectiles[index];
  if (!p) return;
  p.group.parent?.remove(p.group);
  p.group.traverse((o) => {
    if (o.isMesh) {
      if (o.geometry && o.geometry.userData?.unique) o.geometry.dispose?.();
      if (o.material && !projectileMatCache.has(o.material.color?.getHex?.())) o.material.dispose?.();
    }
    if (o.isSprite) o.material.dispose?.();
  });
  fx.projectiles.splice(index, 1);
}

function onProjectileHit(p, target, hitPos) {
  if (!target.alive) return;
  dealDamage(p.owner, target, p.damage, hitPos, {
    missile: p.missile,
    heavy: p.heavy,
    color: p.color
  });
  const point = hitPos.clone();
  sparkBurst(point, p.color, p.missile ? 18 : 8, p.missile ? 10 : 6, 0.12, 0.45);
  if (p.missile) explodeAt(point, p.color, false);
}

function areaDamage(attacker, primaryTarget, position, radius, amount, color, missile = false) {
  const match = state.match;
  if (!match) return;
  for (const target of [match.player, match.enemy]) {
    if (!target || target === attacker || !target.alive) continue;
    const dx = target.pos.x - position.x;
    const dz = target.pos.z - position.z;
    const dy = (target.pos.y + 1.4) - position.y;
    const dist = Math.sqrt(dx * dx + dz * dz + dy * dy);
    if (dist <= radius + 0.8) {
      const falloff = clamp(1 - dist / (radius + 1.2), 0.34, 1);
      dealDamage(attacker, target, amount * falloff, position, { aoe: true, heavy: true, color });
    }
  }
}

/* =========================================================
   Menu UI
   ========================================================= */

function renderRoster() {
  ui.roster.innerHTML = MECHS.map((mech, index) => {
    const accent = hexCss(mech.palette.accent);
    const rgb = cssRgb(mech.palette.accent);
    const pips = Array.from({ length: 5 }, (_, i) => `<i class="${i < Math.min(5, mech.threat) ? "is-on" : ""}"></i>`).join("");
    return `
      <button class="roster-item ${mech.id === "apex" ? "roster-item--apex" : ""}" data-index="${index}" role="option" aria-selected="${index === state.selected}" style="--unit-color:${accent};--unit-rgb:${rgb}">
        <span class="unit-no">${String(index + 1).padStart(2, "0")}</span>
        <span class="unit-meta"><strong>${mech.name}</strong><small>${mech.serial} · ${mech.role}</small></span>
        <span class="unit-meter">${pips}</span>
        ${mech.id === "apex" ? '<span class="apex-chip">ÔMEGA</span>' : ""}
      </button>`;
  }).join("");
  $$(".roster-item", ui.roster).forEach((button) => {
    button.addEventListener("click", () => selectMech(Number(button.dataset.index)));
    button.addEventListener("pointerenter", () => audio.ui());
  });
}

let heroSwapTimer = 0;
function selectMech(index, fromKeyboard = false) {
  if (index === state.selected && state.menuReady) {
    if (fromKeyboard) audio.select();
    return;
  }
  state.selected = clamp(index, 0, MECHS.length - 1);
  const mech = currentMech();
  updateAccent(mech);
  audio.select();
  $$(".roster-item", ui.roster).forEach((b, i) => {
    b.classList.toggle("is-active", i === state.selected);
    b.setAttribute("aria-selected", String(i === state.selected));
    if (i === state.selected && innerWidth <= 920) {
      b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });
  ui.heroTitle.classList.add("is-switching");
  clearTimeout(heroSwapTimer);
  heroSwapTimer = setTimeout(() => {
    ui.heroName.textContent = mech.name;
    ui.heroSerial.textContent = mech.serial;
    ui.heroRole.textContent = mech.role;
    ui.heroTagline.textContent = mech.tagline;
    ui.heroTitle.classList.remove("is-switching");
  }, 115);
  ui.loadoutName.textContent = mech.name;
  ui.modelCode.textContent = `${mech.serial} / ${mech.block}`;
  ui.classBadge.textContent = mech.role;
  ui.desc.textContent = mech.desc;
  ui.threat.textContent = mech.threatLabel;
  ui.stageIndex.textContent = String(state.selected + 1).padStart(2, "0");
  ui.statPower.textContent = mech.stats.power;
  ui.statArmor.textContent = mech.stats.armor;
  ui.statMobility.textContent = mech.stats.mobility;
  ui.statSystems.textContent = mech.stats.systems;
  const stats = [
    ["stat-power", mech.stats.power],
    ["stat-armor", mech.stats.armor],
    ["stat-mobility", mech.stats.mobility],
    ["stat-systems", mech.stats.systems]
  ];
  for (const [id, value] of stats) {
    const bar = $(`#${id}`).parentElement.querySelector("i");
    if (bar) bar.style.setProperty("--v", `${value}%`);
  }
  ui.systems.innerHTML = mech.systems.map((s) => `
    <div class="system-item">
      <span class="system-icon">${s.icon}</span>
      <span class="system-copy"><strong>${s.name}</strong><small>${s.sub}</small></span>
      <em>OK</em>
    </div>`).join("");
  updateOpponentUI();
  if (menuWorld) {
    menuWorld.mechRoots.forEach((rig, i) => {
      rig.root.visible = i === state.selected;
      if (i === state.selected) {
        rig.root.scale.setScalar(0.91);
        setTimeout(() => {
          if (state.selected === i) rig.root.scale.setScalar(1);
        }, 40);
      }
    });
  }
}

function updateOpponentUI() {
  const opponent = currentOpponent();
  const rgb = cssRgb(opponent.palette.accent);
  ui.opponentName.textContent = `${opponent.name} // ${opponent.serial}`;
  ui.opponentThreat.textContent = opponent.opponentThreat;
  ui.opponentAvatar.innerHTML = `<span>${opponent.name[0]}</span>`;
  ui.opponentAvatar.style.color = hexCss(opponent.palette.accent);
  ui.opponentAvatar.style.borderColor = `rgba(${rgb},.34)`;
  ui.opponentAvatar.style.background = `rgba(${rgb},.06)`;
  const campaign = state.campaignComplete
    ? "PROTOCOLO CONCLUÍDO"
    : `OPERAÇÃO ${String(state.wins + 1).padStart(2, "0")} / 06`;
  $(".opponent-row small").textContent = campaign;
  const btn = ui.launch;
  if (state.campaignComplete) {
    btn.querySelector(".launch-copy strong").textContent = "NOVA CAMPANHA";
    btn.querySelector(".launch-meta").innerHTML = "ARSENAL<br>COMPLETO";
  } else {
    btn.querySelector(".launch-copy strong").textContent = "COMBATE";
    btn.querySelector(".launch-meta").innerHTML = `OPERAÇÃO<br>${String(state.wins + 1).padStart(2, "0")} / 06`;
  }
}

function setDifficulty(value) {
  state.difficulty = value;
  $$("#difficulty-list button").forEach((b) => b.classList.toggle("active", b.dataset.difficulty === value));
  audio.ui();
}

function setupMenuUI() {
  renderRoster();
  selectMech(state.selected);
  $$("#difficulty-list button").forEach((b) => {
    b.addEventListener("click", () => setDifficulty(b.dataset.difficulty));
  });
  ui.launch.addEventListener("click", () => {
    audio.init();
    audio.ui();
    if (state.campaignComplete) {
      state.campaignComplete = false;
      state.wins = 0;
      updateOpponentUI();
      toast("NOVO PROTOCOLO INICIADO");
      return;
    }
    startBattle();
  });
  ui.help.addEventListener("click", () => showHelp());
  ui.pause.addEventListener("click", () => pauseMatch());
  ui.sound.addEventListener("click", toggleSound);
  ui.fullscreen.addEventListener("click", toggleFullscreen);
  $("#ori-close").addEventListener("click", () => $("#orientation").classList.remove("is-visible"));
}

function toggleSound() {
  audio.init();
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  document.body.classList.toggle("is-muted", state.muted);
  ui.sound.setAttribute("aria-label", state.muted ? "Ativar som" : "Desativar som");
  toast(state.muted ? "ÁUDIO SILENCIADO" : "ÁUDIO ATIVADO", 1100);
}

function toggleFullscreen() {
  audio.ui();
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => toast("TELA CHEIA INDISPONÍVEL"));
  } else {
    document.exitFullscreen?.();
  }
}

function showHelp() {
  if (state.screen === "battle") {
    pauseMatch();
    return;
  }
  showOverlay({
    kicker: "MANUAL DE COMBATE",
    title: "MANUAL",
    subtitle: "CONTROLES DE PILOTAGEM",
    content: IS_TOUCH
      ? `<div class="help-grid">
          <div class="help-item"><kbd>STICK</kbd><span>MOVER A UNIDADE</span></div>
          <div class="help-item"><kbd>ARRASTE</kbd><span>GIRAR CÂMERA / MIRAR</span></div>
          <div class="help-item"><kbd>FOGO</kbd><span>ARMA PRIMÁRIA</span></div>
          <div class="help-item"><kbd>PESADO</kbd><span>ATAQUE PESADO</span></div>
          <div class="help-item"><kbd>MÍSSIL</kbd><span>ORDNÂNCIA GUIADA</span></div>
          <div class="help-item"><kbd>JATO</kbd><span>VOAR / MANTER PRESSIONADO</span></div>
          <div class="help-item"><kbd>DASH</kbd><span>ESQUIVA RÁPIDA</span></div>
          <div class="help-item"><kbd>ÔMEGA</kbd><span>ATAQUE SUPREMO</span></div>
        </div>
        <p class="help-note">A barra ÔMEGA enche conforme você causa e recebe dano. A trava de alvo mantém o inimigo no seu campo de visão. Use o jato para escapar de ataques telegrafados.</p>`
      : `<div class="help-grid">
          <div class="help-item"><kbd>W A S D</kbd><span>MOVER A UNIDADE</span></div>
          <div class="help-item"><kbd>MOUSE</kbd><span>GIRAR CÂMERA / MIRAR</span></div>
          <div class="help-item"><kbd>LMB</kbd><span>ARMA PRIMÁRIA</span></div>
          <div class="help-item"><kbd>RMB</kbd><span>ATAQUE PESADO</span></div>
          <div class="help-item"><kbd>E</kbd><span>ORDNÂNCIA GUIADA</span></div>
          <div class="help-item"><kbd>ESPAÇO</kbd><span>VOAR / JATOS</span></div>
          <div class="help-item"><kbd>SHIFT</kbd><span>DASH DE ESQUIVA</span></div>
          <div class="help-item"><kbd>Q</kbd><span>ATAQUE SUPREMO</span></div>
          <div class="help-item"><kbd>TAB</kbd><span>TRAVAR / DESTRAVAR ALVO</span></div>
          <div class="help-item"><kbd>ESC</kbd><span>PAUSAR COMBATE</span></div>
        </div>
        <p class="help-note">A barra ÔMEGA enche conforme você causa e recebe dano. A trava de alvo mantém o inimigo no seu campo de visão. Dash concede invulnerabilidade breve. Use o jato para escapar de ataques telegrafados.</p>`,
    actions: [{ label: "VOLTAR", primary: true, action: hideOverlay }]
  });
}

/* =========================================================
   Overlays
   ========================================================= */

function showOverlay(config) {
  ui.overlayKicker.textContent = config.kicker || "SISTEMA";
  ui.overlayTitle.textContent = config.title || "";
  ui.overlaySubtitle.textContent = config.subtitle || "";
  ui.overlayContent.innerHTML = config.content || "";
  ui.overlayActions.innerHTML = "";
  (config.actions || []).forEach((action) => {
    const b = document.createElement("button");
    b.className = "overlay-btn" + (action.primary ? " overlay-btn--primary" : "");
    b.textContent = action.label;
    b.addEventListener("click", () => {
      audio.ui();
      action.action?.();
    });
    ui.overlayActions.append(b);
  });
  ui.overlay.hidden = false;
  state.overlayOpen = true;
}

function hideOverlay() {
  ui.overlay.hidden = true;
  state.overlayOpen = false;
}

/* =========================================================
   Match setup and combat
   ========================================================= */

function fighterStats(def) {
  return {
    maxHp: Math.round(760 + def.stats.armor * 6),
    armorReduction: 0.035 + def.stats.armor * 0.00155,
    speed: 6.15 + def.stats.mobility * 0.044,
    turnSpeed: 7.2 + def.stats.mobility * 0.062,
    energyRegen: 11.5 + def.stats.systems * 0.095,
    damageMul: 0.79 + def.stats.power * 0.0033,
    dashCost: 18,
    dashCooldown: 1.62 - def.stats.mobility * 0.0042,
    ultGain: 0.82 + def.stats.systems * 0.004
  };
}

function makeFighter(def, team, x, z, yaw, isPlayer) {
  const rig = createRig(def);
  battleWorld.scene.add(rig.root);
  const stats = fighterStats(def);
  const f = {
    def,
    rig,
    team,
    isPlayer,
    pos: new THREE.Vector3(x, 0, z),
    vel: new THREE.Vector3(),
    yaw,
    targetYaw: yaw,
    vy: 0,
    grounded: true,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    energy: 100,
    ult: isPlayer ? 0 : 22,
    stats,
    target: null,
    alive: true,
    deadTime: 0,
    invuln: 1.4,
    cooldowns: { primary: 0, heavy: 0, ordnance: 0, ultimate: 0 },
    fireHeld: false,
    boosting: false,
    aiming: false,
    hitTimer: 0,
    attackKick: 0,
    meleeWindup: 0,
    meleeSpec: null,
    volley: null,
    lastDamageDealt: 0,
    shotsFired: 0,
    shotsHit: 0,
    damageDealt: 0,
    damageTaken: 0,
    dodgeTimer: 0,
    dodgePulse: 0,
    thinkTimer: 0,
    orbitDir: Math.random() > 0.5 ? 1 : -1,
    orbitTimer: rand(1.4, 3.4),
    jumpTimer: rand(2, 5),
    aiAimError: 0,
    aiFireDelay: 0,
    heavyCooldownBase: def.weapons.heavy.cooldown
  };
  f.rig.root.position.copy(f.pos);
  f.rig.root.rotation.y = yaw;
  return f;
}

function startBattle() {
  if (state.screen === "battle") return;
  if (!battleWorld) return;
  state.screen = "battle";
  state.matchActive = true;
  state.paused = false;
  state.hasPlayed = true;
  state.startTime = performance.now();
  clearFX();
  hideOverlay();
  audio.init();
  audio.startEngine();

  if (state.match) {
    disposeRig(state.match.player?.rig);
    disposeRig(state.match.enemy?.rig);
  }

  const pDef = currentMech();
  const eDef = currentOpponent();
  const player = makeFighter(pDef, "player", 0, -18, 0, true);
  const enemy = makeFighter(eDef, "enemy", 0, 18, Math.PI, false);
  player.target = enemy;
  enemy.target = player;
  player.rig.root.name = "player-mech";
  enemy.rig.root.name = "enemy-mech";

  const difficulty = DIFFICULTIES[state.difficulty];
  enemy.stats.damageMul *= difficulty.damage;
  enemy.stats.speed *= difficulty.speed;
  enemy.maxHp = Math.round(enemy.maxHp * (state.difficulty === "ace" ? 1.08 : state.difficulty === "recruit" ? 0.88 : 1));
  enemy.hp = enemy.maxHp;
  enemy.aiDifficulty = difficulty;

  state.match = {
    player,
    enemy,
    timer: 120,
    elapsed: 0,
    phase: "intro",
    phaseTimer: 2.15,
    ended: false,
    winner: null,
    combo: 0,
    comboTimer: 0,
    resultTimer: 0,
    playerLock: true,
    announcements: [],
    ultimates: [],
    deathBurst: 0,
    shotsFired: 0,
    shotsHit: 0,
    damageDealt: 0,
    damageTaken: 0
  };
  state.matchActive = true;
  initFX(battleWorld.scene);

  menuWorld.scene.visible = false;
  battleWorld.scene.visible = true;
  showHUDInterface();
  updateMatchHUD(true);
  ui.touch.hidden = !IS_TOUCH;
  document.body.classList.add("is-playing");
  ui.menu.hidden = true;
  ui.hud.hidden = false;
  ui.pause.hidden = false;
  ui.announcer.classList.add("is-visible");
  ui.announcer.querySelector("small").textContent = "PROTOCOLO DE COMBATE";
  ui.announcer.querySelector("strong").textContent = "ELIMINE O ALVO";
  ui.reticle.classList.toggle("is-off", !state.match.playerLock);
  ui.reticleState.textContent = state.match.playerLock ? "LOCK" : "FREE";
  ui.actionUlt.classList.remove("is-ready");
  ui.lowHealth.classList.remove("is-low");
  ui.targetLock.classList.remove("is-visible");
  cameraShake.value = 0;
  battleCamera.fov = IS_MOBILE ? 64 : 55;
  battleCamera.updateProjectionMatrix();
  autopilotCameraReset();
  audio.announce();
  if (!IS_TOUCH) {
    try {
      canvas.requestPointerLock?.();
    } catch {}
  }
  setTimeout(() => {
    if (state.screen === "battle" && !state.paused && state.match?.phase === "intro") {
      ui.announcer.classList.remove("is-visible");
    }
  }, 2100);
}

function showHUDInterface() {
  ui.playerName.textContent = state.match.player.def.name;
  ui.enemyName.textContent = state.match.enemy.def.name;
  ui.playerCode.textContent = state.match.player.def.serial;
  ui.enemyCode.textContent = state.match.enemy.def.serial;
  ui.weaponPrimary.textContent = state.match.player.def.weapons.primary.short;
  ui.weaponHeavy.textContent = state.match.player.def.weapons.heavy.short;
  ui.weaponOrdnance.textContent = state.match.player.def.weapons.ordnance.short;
  ui.weaponUltimate.textContent = state.match.player.def.weapons.ultimate.short;
  ui.enemyThreatMeter.innerHTML = Array.from({ length: 5 }, (_, i) => `<b class="${i < Math.min(5, state.match.enemy.def.threat) ? "is-on" : ""}"></b>`).join("");
  const accent = hexCss(state.match.player.def.palette.accent);
  ui.playerHpFill.style.background = `linear-gradient(90deg, rgba(${cssRgb(state.match.player.def.palette.accent)},.42), ${accent} 65%, #fff)`;
  ui.playerHpFill.style.boxShadow = `0 0 16px rgba(${cssRgb(state.match.player.def.palette.accent)},.42)`;
  const enemyAccent = hexCss(state.match.enemy.def.palette.accent);
  ui.enemyHpFill.style.background = `linear-gradient(270deg, rgba(${cssRgb(state.match.enemy.def.palette.accent)},.42), ${enemyAccent} 65%, #fff)`;
}

function autopilotCameraReset() {
  battleCam.yaw = state.match.player.yaw;
  battleCam.pitch = 0.105;
  battleCam.distance = IS_MOBILE ? 9.4 : 8.6;
  battleCamera.position.set(0, 3, -27);
  cameraLookTarget.set(state.match.player.pos.x, 1.6, state.match.player.pos.z + 10);
}

const battleCam = {
  yaw: 0,
  pitch: 0.1,
  distance: 8.6,
  desiredDistance: 8.6,
  lastLookTime: performance.now(),
  shakeSeed: 0
};
const cameraLookTarget = new THREE.Vector3();
const input = {
  keys: new Set(),
  moveX: 0,
  moveY: 0,
  touchMoveX: 0,
  touchMoveY: 0,
  lookDX: 0,
  lookDY: 0,
  fireHeld: false,
  touchFire: false,
  boost: false,
  touchBoost: false,
  locked: false,
  jumpPressed: false,
  dashPressed: false,
  heavyPressed: false,
  ordnancePressed: false,
  ultPressed: false,
  lockPressed: false
};

function consumeActions() {
  input.jumpPressed = false;
  input.dashPressed = false;
  input.heavyPressed = false;
  input.ordnancePressed = false;
  input.ultPressed = false;
  input.lockPressed = false;
}

function toggleLock() {
  const match = state.match;
  if (!match || match.phase === "ended") return;
  match.playerLock = !match.playerLock;
  ui.reticle.classList.toggle("is-off", !match.playerLock);
  ui.reticleState.textContent = match.playerLock ? "LOCK" : "FREE";
  if (match.playerLock) {
    audio.tone(520, 750, 0.06, 0.03, "triangle");
    toast("TRAVA DE ALVO ATIVA", 900);
  } else {
    audio.tone(700, 470, 0.06, 0.025, "triangle");
    toast("MIRA LIVRE", 900);
  }
}

function updateCooldowns(f, dt) {
  f.cooldowns.primary = Math.max(0, f.cooldowns.primary - dt);
  f.cooldowns.heavy = Math.max(0, f.cooldowns.heavy - dt);
  f.cooldowns.ordnance = Math.max(0, f.cooldowns.ordnance - dt);
  f.invuln = Math.max(0, f.invuln - dt);
  f.hitTimer = Math.max(0, f.hitTimer - dt);
  f.attackKick = Math.max(0, f.attackKick - dt);
  f.dodgeCooldown = Math.max(0, (f.dodgeCooldown || 0) - dt);
  if (!f.boosting) {
    f.energy = Math.min(100, f.energy + f.stats.energyRegen * dt);
  }
  if (f.alive && state.match?.phase === "fight") {
    f.ult = Math.min(100, f.ult + dt * f.stats.ultGain * 0.38);
  }
  if (f.meleeWindup > 0) {
    f.meleeWindup -= dt;
    if (f.meleeWindup <= 0) applyHeavyHit(f, f.meleeSpec);
  }
  if (f.volley) {
    f.volley.timer -= dt;
    if (f.volley.count > 0 && f.volley.timer <= 0) {
      fireVolleyMissile(f, f.volley);
      f.volley.count--;
      f.volley.timer = f.volley.interval;
      if (f.volley.count <= 0) f.volley = null;
    }
  }
}

function fighterForward(f, out = new THREE.Vector3()) {
  return out.set(Math.sin(f.yaw), 0, Math.cos(f.yaw));
}

function angleDelta(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

function dampAngle(current, target, lambda, dt) {
  return current + angleDelta(current, target) * (1 - Math.exp(-lambda * dt));
}

function getAimPoint(f, target, speed) {
  if (!target || !target.alive) return null;
  const travel = f.pos.distanceTo(target.pos) / Math.max(30, speed);
  const aim = target.pos.clone();
  aim.y += 1.45;
  aim.addScaledVector(target.vel, travel * 0.78);
  return aim;
}

function aimDirectionFromCamera() {
  battleCamera.getWorldDirection(tmpVec);
  tmpVec.y = clamp(tmpVec.y, -0.12, 0.24);
  return tmpVec.normalize();
}

function primaryFire(f) {
  if (!f.alive || f.cooldowns.primary > 0) return;
  const spec = f.def.weapons.primary;
  f.cooldowns.primary = spec.cooldown;
  f.shotsFired++;
  if (state.match?.player === f) state.match.shotsFired++;
  f.rig.muzzleFlashLife = 0.06;
  f.attackKick = 0.08;
  const muzzlePos = new THREE.Vector3();
  f.rig.muzzle.getWorldPosition(muzzlePos);
  let aim;
  if (f.isPlayer) {
    if (state.match.playerLock && f.target?.alive) {
      aim = getAimPoint(f, f.target, spec.speed);
    } else {
      aim = muzzlePos.clone().add(aimDirectionFromCamera().multiplyScalar(90));
    }
  } else {
    aim = getAimPoint(f, f.target, spec.speed);
  }
  if (!aim) return;
  const spread = spec.spread * (f.isPlayer ? 1 : (f.aiDifficulty?.aim || 0.03) * 28);
  aim.x += rand(-spread, spread) * Math.max(4, aim.distanceTo(muzzlePos));
  aim.y += rand(-spread, spread) * Math.max(2, aim.distanceTo(muzzlePos));
  aim.z += rand(-spread, spread) * Math.max(4, aim.distanceTo(muzzlePos));
  const dir = aim.sub(muzzlePos).normalize();
  const p = spawnProjectile(f, spec, muzzlePos, dir, {
    damage: spec.damage,
    target: f.target,
    speed: spec.speed,
    aoe: spec.aoe || 0
  });
  if (p && f.rig.podMuzzle && spec.type === "cannon") {
    // heavy shoulder flash on the big frames
    f.rig.podMuzzle.getWorldPosition(tmpVec2);
    flashSprite(tmpVec2, spec.color, 1.8, 0.13, 0.5);
  }
  const flashPos = muzzlePos.clone().addScaledVector(dir, 0.16);
  flashSprite(flashPos, spec.color, spec.type === "cannon" ? 1.9 : 0.8, 0.09, 0.85);
  sparkBurst(flashPos, spec.color, 3, 4, 0.07, 0.18);
  audio.shot(spec.type);
  if (f === state.match.player) {
    shakeCamera(spec.type === "cannon" ? 0.18 : 0.055);
  }
}

function fireVolleyMissile(f, volley) {
  const spec = volley.spec;
  const origin = f.pos.clone();
  origin.y += 2.2;
  origin.x += rand(-0.5, 0.5);
  origin.z += rand(-0.5, 0.5);
  const target = f.target;
  if (!target?.alive) return;
  const aim = target.pos.clone();
  aim.y += 1.55;
  const dir = aim.sub(origin).normalize();
  dir.y += 0.72;
  dir.x += rand(-0.12, 0.12);
  dir.z += rand(-0.12, 0.12);
  dir.normalize();
  const p = spawnProjectile(f, spec, origin, dir, {
    missile: true,
    homing: true,
    target,
    damage: spec.damage,
    speed: volley.speed || 30,
    turn: volley.turn || 4.2,
    aoe: 0.8,
    life: 6
  });
  if (p) {
    smokePuff(origin, 0x1a1e1f, 2, 0.3, 0.5, 0.2);
    audio.shot("missile");
  }
}

function ordnanceFire(f) {
  if (!f.alive || f.cooldowns.ordnance > 0) return;
  const spec = f.def.weapons.ordnance;
  f.cooldowns.ordnance = spec.cooldown;
  f.volley = {
    spec,
    count: spec.count,
    interval: f.isPlayer ? 0.055 : 0.13,
    timer: 0,
    speed: 24 + f.stats.damageMul * 6,
    turn: 4.2
  };
  if (f === state.match.player) {
    toast(`${spec.name} // DISPARO`, 850);
    audio.tone(180, 340, 0.16, 0.03, "triangle");
  }
}

function performHeavy(f) {
  if (!f.alive || f.cooldowns.heavy > 0) return;
  const spec = f.def.weapons.heavy;
  f.cooldowns.heavy = spec.cooldown;
  f.attackKick = 0.52;
  f.meleeWindup = 0.18;
  f.meleeSpec = spec;
  f.aiming = false;
  if (f.target?.alive) {
    const dx = f.target.pos.x - f.pos.x;
    const dz = f.target.pos.z - f.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < (spec.range || 6) + 7) {
      f.yaw = Math.atan2(dx, dz);
      if (dist > 2.4) {
        const lunge = Math.min(11, dist - 1.5);
        f.vel.x += Math.sin(f.yaw) * lunge * (spec.type === "blade" ? 1.2 : 0.5);
        f.vel.z += Math.cos(f.yaw) * lunge * (spec.type === "blade" ? 1.2 : 0.5);
      }
    }
  }
  if (spec.type === "blade") {
    audio.tone(260, 760, 0.28, 0.045, "sawtooth");
    audio.noiseBurst(0.22, 0.09, 900, "bandpass");
  } else {
    audio.tone(72, 34, 0.45, 0.17, "sine");
    audio.noiseBurst(0.38, 0.17, 240, "lowpass");
  }
  if (f === state.match.player) shakeCamera(0.22);
}

function applyHeavyHit(f, spec) {
  const target = f.target;
  if (!target?.alive) return;
  const dx = target.pos.x - f.pos.x;
  const dz = target.pos.z - f.pos.z;
  const dist = Math.hypot(dx, dz);
  const forward = fighterForward(f);
  const dot = (dx * forward.x + dz * forward.z) / Math.max(0.001, dist);
  if (spec.type === "blade") {
    const reach = (spec.range || 5) + 1.15;
    if (dist <= reach && dot > 0.12) {
      const hitPos = target.pos.clone();
      hitPos.y += 1.35;
      dealDamage(f, target, spec.damage, hitPos, { critical: true, heavy: true, color: spec.color });
      slashEffect(new THREE.Vector3(f.pos.x, 0, f.pos.z), f.yaw, spec.color, 3.5, 0.34);
      audio.hit(true);
      shakeCamera(0.32);
    } else {
      slashEffect(new THREE.Vector3(f.pos.x, 0, f.pos.z), f.yaw, spec.color, 2.7, 0.27);
    }
  } else {
    const radius = spec.aoe || 4.2;
    const center = new THREE.Vector3(f.pos.x + forward.x * 1.4, 0.05, f.pos.z + forward.z * 1.4);
    shockRing(center, spec.color, radius * 2.4, 0.6, 0.06, 0.2);
    sparkBurst(center, spec.color, 22, 10, 0.15, 0.6);
    smokePuff(center, 0x222425, 6, 0.7, 1.1, 1.2);
    if (dist <= radius + 1.3) {
      const hitPos = target.pos.clone();
      hitPos.y += 0.9;
      dealDamage(f, target, spec.damage, hitPos, { critical: true, heavy: true, color: spec.color });
    }
    shakeCamera(0.55);
    addScorch(center, radius * 2.2);
  }
  if (f.volley) f.volley = null;
}

function dealDamage(attacker, target, baseDamage, hitPos, opts = {}) {
  const match = state.match;
  if (!match || !target || target === attacker || !target.alive) return;
  if (match.phase !== "fight") return;
  if (target.invuln > 0) return;
  let damage = baseDamage * attacker.stats.damageMul * (1 - target.stats.armorReduction);
  const crit = opts.critical || Math.random() < 0.075 + target.def.stats.systems * 0.0007;
  if (crit) damage *= 1.35;
  damage = Math.max(1, Math.round(damage));
  target.hp = Math.max(0, target.hp - damage);
  target.damageTaken += damage;
  target.hitTimer = 0.22;
  target.rig.hitFlash = 1;
  attacker.damageDealt += damage;
  attacker.lastDamageDealt = damage;
  attacker.ult = clamp(attacker.ult + damage * 0.29 * attacker.stats.ultGain, 0, 100);
  target.ult = clamp(target.ult + damage * 0.12, 0, 100);
  const push = opts.heavy ? 3.4 : opts.missile ? 1.5 : 0.8;
  const yaw = Math.atan2(target.pos.x - attacker.pos.x, target.pos.z - attacker.pos.z);
  target.vel.x += Math.sin(yaw) * push;
  target.vel.z += Math.cos(yaw) * push;
  const point = hitPos.clone();
  sparkBurst(point, opts.color || 0xffb15f, crit ? 18 : 9, 7, 0.13, 0.4);
  if (attacker.isPlayer) {
    match.shotsHit++;
    spawnDamageNumber(point, damage, crit ? "crit" : "normal");
    showHitMarker(target.hp <= 0);
    match.combo++;
    match.comboTimer = 2.2;
    if (match.combo > 1) {
      ui.combo.classList.add("is-visible");
      ui.comboCount.textContent = match.combo;
    }
    ui.weaponUltimate.textContent = attacker.ult >= 100 ? "PRONTO" : `${Math.floor(attacker.ult)}%`;
  }
  if (target.isPlayer) {
    screenFlash(false);
    ui.damageFlash.classList.add("is-hit");
    setTimeout(() => ui.damageFlash.classList.remove("is-hit"), 90);
    shakeCamera(opts.heavy ? 0.6 : 0.26);
    audio.hit(Boolean(opts.heavy));
    ui.lowHealth.classList.toggle("is-low", target.hp / target.maxHp < 0.27);
  } else {
    audio.hit(Boolean(opts.heavy));
  }
  if (target.hp <= 0) {
    killFighter(target, attacker);
  }
}

let hitMarkerTimer = 0;
function showHitMarker(kill = false) {
  ui.hitMarker.classList.remove("is-hit", "is-kill");
  void ui.hitMarker.offsetWidth;
  ui.hitMarker.classList.add(kill ? "is-kill" : "is-hit");
  clearTimeout(hitMarkerTimer);
  hitMarkerTimer = setTimeout(() => ui.hitMarker.classList.remove("is-hit", "is-kill"), kill ? 500 : 120);
}

function killFighter(target, attacker) {
  const match = state.match;
  if (!match || !target.alive) return;
  target.alive = false;
  target.hp = 0;
  target.deadTime = 0;
  target.volley = null;
  target.meleeWindup = 0;
  match.phase = "ending";
  match.phaseTimer = 3.2;
  match.winner = attacker;
  target.vel.set(0, 0, 0);
  const center = target.pos.clone();
  center.y += 1.5;
  explodeAt(center, target.def.palette.accent, true);
  flashSprite(center, 0xfff0c7, 8, 0.55, 0.85);
  screenFlash(true);
  smokePuff(target.pos, 0x1b1b1c, 12, 1.1, 2.2, 2.4);
  addScorch(target.pos, 6.5);
  if (target.isPlayer) {
    announce("UNIDADE PERDIDA", "INTEGRIDADE ZERO");
    ui.playerStatus.textContent = "NÚCLEO OFFLINE";
  } else {
    announce("ALVO NEUTRALIZADO", "AMEAÇA ELIMINADA");
    ui.enemyStatus.textContent = "SINAL PERDIDO";
  }
  audio.explosion(true);
  audio.stopEngine();
  state.matchActive = false;
  if (!IS_TOUCH) releaseBattlePointerLock();
  setTimeout(() => {
    if (state.match === match) showResult(match.winner === match.player);
  }, 2500);
}

function announce(kicker, title, duration = 1800) {
  const small = ui.announcer.querySelector("small");
  const strong = ui.announcer.querySelector("strong");
  small.textContent = kicker;
  strong.textContent = title;
  ui.announcer.classList.add("is-visible");
  clearTimeout(announce._timer);
  announce._timer = setTimeout(() => ui.announcer.classList.remove("is-visible"), duration);
}

function castUltimate(f) {
  const match = state.match;
  if (!match || !f.alive || f.ult < 100 || match.phase !== "fight") return;
  if (state.match.ultimates.some((u) => u.owner === f)) return;
  f.ult = 0;
  const spec = f.def.weapons.ultimate;
  const target = f.target;
  if (!target?.alive) return;
  const snapshot = target.pos.clone();
  const ult = {
    owner: f,
    target,
    spec,
    type: spec.type,
    time: 0,
    stage: 0,
    snapshot,
    strikes: 0,
    nextStrike: 0.95
  };
  match.ultimates.push(ult);
  f.attackKick = 0.8;
  if (f === match.player) {
    announce("SISTEMA ÔMEGA", spec.name, 1900);
    audio.ultimate();
    screenFlash(true);
  } else {
    announce("SOBRECARGA HOSTIL", spec.name, 1900);
    audio.warning();
  }
  if (spec.type === "beam") {
    const ring = shockRing(snapshot, spec.color, 6.2, 1.5, 0.07, 0.25);
    ring.material.opacity = 0.5;
    const warning = glowSprite(spec.color, 5.2, 0.18);
    warning.position.copy(snapshot);
    warning.position.y = 1.7;
    addEffect(warning, 1.7, (e, k) => {
      warning.material.opacity = 0.12 + Math.sin(e.time * 22) * 0.07;
      warning.scale.setScalar(4.6 + k * 2.2);
    });
    const marker = mesh(fx.group, cyl(0.12, 2.5, 20, 16), new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    }), snapshot.x, 10, snapshot.z);
    addEffect(marker, 1.7, (e) => {
      marker.material.opacity = 0.04 + Math.sin(e.time * 30) * 0.025;
      marker.rotation.y += 0.012;
    });
  } else if (spec.type === "nova") {
    for (let i = 0; i < spec.count; i++) {
      setTimeout(() => {
        if (state.match !== match || !match.player.alive) return;
        shockRing(f.pos, spec.color, 18 + i * 4, 1.4, 0.06, 0.3);
        sparkBurst(new THREE.Vector3(f.pos.x, f.pos.y + 0.4, f.pos.z), spec.color, 18, 15, 0.14, 0.7);
        const dist = f.pos.distanceTo(target.pos);
        if (dist < 19 + i * 3) dealDamage(f, target, spec.damage, target.pos.clone().setY(1.4), { heavy: true, color: spec.color });
        shakeCamera(0.6);
      }, i * 420);
    }
  } else if (spec.type === "barrage") {
    f.volley = { spec: { ...spec, damage: spec.damage }, count: spec.count, interval: 0.115, timer: 0, speed: 42, turn: 3.1 };
    if (f.def.weapons.primary.type === "cannon" || f.def.build === "apex") audio.ultimate();
  } else if (spec.type === "blade") {
    // cinematically close the gap, then carve through the target
    if (f.pos.distanceTo(target.pos) < 12) {
      const dir = target.pos.clone().sub(f.pos).normalize();
      f.vel.addScaledVector(dir, 22);
      f.invuln = 0.55;
      for (let i = 0; i < spec.count; i++) {
        setTimeout(() => {
          if (state.match !== match || !target.alive) return;
          const p = target.pos.clone();
          p.y += 1.3;
          slashEffect(new THREE.Vector3(target.pos.x, 0, target.pos.z), f.yaw + i * 1.2, spec.color, 3.8, 0.25);
          sparkBurst(p, spec.color, 8, 8, 0.12, 0.4);
          dealDamage(f, target, spec.damage, p, { critical: true, heavy: true, color: spec.color });
          shakeCamera(0.4);
        }, 220 + i * 120);
      }
    } else {
      slashEffect(new THREE.Vector3(f.pos.x, 0, f.pos.z), f.yaw, spec.color, 5, 0.4);
    }
  }
}

function updateUltimates(dt) {
  const match = state.match;
  if (!match) return;
  for (let i = match.ultimates.length - 1; i >= 0; i--) {
    const u = match.ultimates[i];
    u.time += dt;
    const target = u.target;
    if (u.type === "beam") {
      if (u.time > 0.88 && u.stage === 0) {
        u.stage = 1;
        const pos = u.snapshot;
        verticalBeam(pos, u.spec.color, 2.6, 0.8, 60);
        shockRing(pos, u.spec.color, 14, 0.8, 0.06, 0.3);
        explodeAt(new THREE.Vector3(pos.x, 0.2, pos.z), u.spec.color, true);
        screenFlash(true);
        shakeCamera(1.1);
        audio.explosion(true);
        if (target?.alive) {
          const d = Math.hypot(target.pos.x - pos.x, target.pos.z - pos.z);
          if (d < 4.1) dealDamage(u.owner, target, u.spec.damage, target.pos.clone().setY(1.5), { heavy: true, critical: true, color: u.spec.color });
        }
        setTimeout(() => {
          if (state.match === match) screenFlash(true);
        }, 120);
      }
      if (u.time > 1.8) {
        match.ultimates.splice(i, 1);
      }
    } else if (u.type === "storm") {
      if (u.time >= u.nextStrike && u.strikes < u.spec.count) {
        u.strikes++;
        u.nextStrike += 0.33;
        const aim = target?.alive ? target.pos.clone() : u.snapshot.clone();
        aim.x += rand(-2.3, 2.3);
        aim.z += rand(-2.3, 2.3);
        shockRing(aim, u.spec.color, 3.2, 0.45, 0.055, 0.2);
        verticalBeam(aim, u.spec.color, 0.85, 0.32, 60, 0.16);
        setTimeout(() => {
          if (state.match !== match) return;
          explodeAt(new THREE.Vector3(aim.x, 0.3, aim.z), u.spec.color, false);
          if (target?.alive) {
            const d = Math.hypot(target.pos.x - aim.x, target.pos.z - aim.z);
            if (d < 3.6) dealDamage(u.owner, target, u.spec.damage, target.pos.clone().setY(1.35), { heavy: true, color: u.spec.color });
          }
        }, 170);
        audio.tone(240, 90, 0.24, 0.08, "sawtooth");
      }
      if (u.strikes >= u.spec.count && u.time > u.nextStrike + 0.45) match.ultimates.splice(i, 1);
    } else {
      if (u.time > 4.2) match.ultimates.splice(i, 1);
    }
  }
}

/* =========================================================
   Fighter control + physics
   ========================================================= */

function stepFighter(f, desiredDir, wantsBoost, dt, speedScale = 1) {
  if (!f.alive) return;
  const dirLen = Math.hypot(desiredDir.x, desiredDir.z);
  if (dirLen > 1) {
    desiredDir.x /= dirLen;
    desiredDir.z /= dirLen;
  }
  const moving = dirLen > 0.08;
  const boostWanted = wantsBoost && f.energy > 0.4;
  if (boostWanted && f.grounded) {
    f.vy = Math.max(f.vy, 5.8);
    f.grounded = false;
    sparkBurst(new THREE.Vector3(f.pos.x, 0.25, f.pos.z), f.def.palette.glow, 6, 4, 0.09, 0.35);
    audio.boost();
  }
  f.boosting = boostWanted;
  if (boostWanted) {
    f.energy = Math.max(0, f.energy - 26 * dt);
  }

  const speed = f.stats.speed * speedScale * (boostWanted ? 1.09 : 1);
  let dashX = 0;
  let dashZ = 0;
  if (f.dashTimer > 0) {
    const k = clamp(f.dashTimer / 0.3, 0, 1);
    dashX = (f.dashDir?.x || 0) * 34 * k;
    dashZ = (f.dashDir?.z || 0) * 34 * k;
    f.dashTimer -= dt;
  }
  const targetVX = desiredDir.x * speed + dashX;
  const targetVZ = desiredDir.z * speed + dashZ;
  const accel = f.grounded ? 9.5 : 5.2;
  f.vel.x = damp(f.vel.x, targetVX, accel, dt);
  f.vel.z = damp(f.vel.z, targetVZ, accel, dt);

  f.vy -= 25 * dt;
  if (boostWanted) f.vy += 43 * dt;
  f.vy = Math.max(-32, Math.min(17, f.vy));
  const previousY = f.pos.y;
  f.pos.y += f.vy * dt;
  if (f.pos.y >= 17) {
    f.pos.y = 17;
    f.vy = Math.min(0, f.vy);
  }
  f.pos.x += f.vel.x * dt;
  f.pos.z += f.vel.z * dt;

  if (f.pos.y <= 0) {
    if (!f.grounded && previousY > 0.06) {
      const impact = new THREE.Vector3(f.pos.x, 0.08, f.pos.z);
      sparkBurst(impact, f.def.palette.glow, 10, f.vy < -13 ? 9 : 5, 0.1, 0.42);
      smokePuff(impact, 0x2c3233, 4, 0.45, 0.75, 1.2);
      if (f.isPlayer && f.vy < -13) {
        shakeCamera(0.22);
        audio.hit(false);
      }
    }
    f.pos.y = 0;
    f.vy = 0;
    f.grounded = true;
  } else {
    f.grounded = false;
  }

  const radius = Math.hypot(f.pos.x, f.pos.z);
  const limit = 30.4;
  if (radius > limit) {
    const nx = f.pos.x / radius;
    const nz = f.pos.z / radius;
    f.pos.x = nx * limit;
    f.pos.z = nz * limit;
    const outward = f.vel.x * nx + f.vel.z * nz;
    if (outward > 0) {
      f.vel.x -= nx * outward * 1.4;
      f.vel.z -= nz * outward * 1.4;
    }
    if (f.isPlayer && radius > limit + 0.1) toast("LIMITE DO CAMPO", 800);
  }

  if (moving && f.grounded && Math.random() < dt * 13) {
    const behind = new THREE.Vector3(-f.vel.x, 0, -f.vel.z).normalize();
    const c = new THREE.Color(f.def.palette.glow);
    fx.sparks.spawn(f.pos.x + behind.x * 0.4, 0.08, f.pos.z + behind.z * 0.4, behind.x * 1.2, rand(0.2, 1.1), behind.z * 1.2, c, 0.07, 0.38, 0.2, 1.8, 1.5, 0.28);
  }
  if (boostWanted && Math.random() < dt * 30) {
    const back = new THREE.Vector3(-Math.sin(f.yaw), 0, -Math.cos(f.yaw));
    const c = new THREE.Color(f.def.palette.glow);
    fx.sparks.spawn(
      f.pos.x + back.x * 0.45 + rand(-0.25, 0.25),
      f.pos.y + rand(0.4, 1.7),
      f.pos.z + back.z * 0.45 + rand(-0.25, 0.25),
      back.x * rand(2, 5) + rand(-0.7, 0.7),
      rand(-1.2, 0.4),
      back.z * rand(2, 5) + rand(-0.7, 0.7),
      c, rand(0.1, 0.22), rand(0.22, 0.5), 0.4, 2.4, 0.4, 0.9
    );
  }
}

function startDash(f, dir, silent = false) {
  if (f.dashCooldown > 0 || f.energy < f.stats.dashCost || !f.alive) return false;
  f.dashCooldown = f.stats.dashCooldown;
  f.dashTimer = 0.3;
  f.dashDir = dir.clone();
  if (f.dashDir.lengthSq() < 0.01) f.dashDir.set(Math.sin(f.yaw), 0, Math.cos(f.yaw));
  f.dashDir.normalize();
  f.energy = Math.max(0, f.energy - f.stats.dashCost);
  f.invuln = Math.max(f.invuln, 0.26);
  f.rig.boostFlash = 0.3;
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Color(f.def.palette.glow);
    fx.sparks.spawn(
      f.pos.x + rand(-0.35, 0.35), f.pos.y + rand(0.2, 2), f.pos.z + rand(-0.35, 0.35),
      -f.dashDir.x * rand(1, 4), rand(-0.4, 0.8), -f.dashDir.z * rand(1, 4),
      c, rand(0.08, 0.18), rand(0.2, 0.48), 0.2, 2.4, 0.6, 0.9
    );
  }
  if (!silent) audio.boost();
  if (f.isPlayer) shakeCamera(0.14);
  return true;
}

function separateFighters() {
  const match = state.match;
  if (!match) return;
  const a = match.player;
  const b = match.enemy;
  if (!a.alive || !b.alive) return;
  const dx = b.pos.x - a.pos.x;
  const dz = b.pos.z - a.pos.z;
  const dist = Math.hypot(dx, dz);
  const min = 2.7;
  if (dist > 0.001 && dist < min) {
    const nx = dx / dist;
    const nz = dz / dist;
    const push = (min - dist) * 0.5;
    a.pos.x -= nx * push;
    a.pos.z -= nz * push;
    b.pos.x += nx * push;
    b.pos.z += nz * push;
  }
}

function syncRig(f) {
  f.rig.root.position.copy(f.pos);
  f.rig.root.rotation.y = f.yaw;
  f.rig.shadow.position.y = 0.022 - f.pos.y;
  f.rig.shadow.position.x = 0;
  f.rig.shadow.position.z = 0;
  f.rig.shadow.scale.setScalar(clamp(1 + f.pos.y * 0.07, 1, 1.65));
}

function updatePlayer(dt) {
  const match = state.match;
  const f = match.player;
  if (!f.alive) {
    animateRig(f.rig, dt, { dead: 1 });
    syncRig(f);
    return;
  }
  updateCooldowns(f, dt);

  const kbX = (input.keys.has("KeyD") ? 1 : 0) - (input.keys.has("KeyA") ? 1 : 0);
  const kbY = (input.keys.has("KeyW") ? 1 : 0) - (input.keys.has("KeyS") ? 1 : 0);
  const mx = clamp(kbX + input.touchMoveX, -1, 1);
  const my = clamp(kbY + input.touchMoveY, -1, 1);
  const forward = new THREE.Vector3(Math.sin(battleCam.yaw), 0, Math.cos(battleCam.yaw));
  const right = new THREE.Vector3(Math.cos(battleCam.yaw), 0, -Math.sin(battleCam.yaw));
  const dir = forward.multiplyScalar(my).add(right.multiplyScalar(mx));
  const moving = dir.lengthSq() > 0.015;
  if (moving) dir.normalize();

  if (input.lockPressed) {
    toggleLock();
    input.lockPressed = false;
  }
  const target = match.playerLock ? f.target : null;
  if (target?.alive) {
    f.targetYaw = Math.atan2(target.pos.x - f.pos.x, target.pos.z - f.pos.z);
  } else {
    f.targetYaw = battleCam.yaw;
  }
  f.yaw = dampAngle(f.yaw, f.targetYaw, f.stats.turnSpeed, dt);

  if (input.dashPressed) {
    input.dashPressed = false;
    startDash(f, moving ? dir.clone() : new THREE.Vector3(Math.sin(f.yaw), 0, Math.cos(f.yaw)));
  }

  let wantsBoost = input.boost || input.touchBoost;
  const wantsJump = input.jumpPressed;
  input.jumpPressed = false;
  if (wantsJump && f.grounded) {
    f.vy = 9.3;
    f.grounded = false;
    f.pos.y = 0.03;
    audio.boost();
  }
  stepFighter(f, dir, wantsBoost, dt, 1);
  syncRig(f);

  if (input.heavyPressed) {
    input.heavyPressed = false;
    performHeavy(f);
  }
  if (input.ordnancePressed) {
    input.ordnancePressed = false;
    if (f.cooldowns.ordnance <= 0) {
      ordnanceFire(f);
    } else {
      toast(`ORDNÂNCIA RECARREGANDO // ${Math.ceil(f.cooldowns.ordnance)}S`, 750);
    }
  }
  if (input.ultPressed) {
    input.ultPressed = false;
    if (f.ult >= 100) castUltimate(f);
    else toast(`ÔMEGA ${Math.floor(f.ult)}% // CARREGANDO`, 850);
  }
  if (input.fireHeld || input.touchFire) {
    if (!f.boosting) primaryFire(f);
    else if (f.cooldowns.primary <= 0) primaryFire(f);
  }
  f.aiming = input.fireHeld || input.touchFire;

  f.heavyPose = clamp(f.attackKick * 1.5, 0, 1);
  animateRig(f.rig, dt, {
    speed: Math.hypot(f.vel.x, f.vel.z),
    boosting: f.boosting,
    airborne: !f.grounded,
    aiming: f.aiming,
    heavyPose: f.meleeWindup > 0 ? 1 : f.heavyPose * 0.7,
    hurt: f.hitTimer > 0,
    dead: 0,
    airHeight: f.pos.y,
    meleeActive: f.meleeWindup > 0,
    firing: f.cooldowns.primary > f.def.weapons.primary.cooldown * 0.65
  });
}

function updateEnemy(dt) {
  const match = state.match;
  const f = match.enemy;
  const target = match.player;
  if (!f.alive) {
    animateRig(f.rig, dt, { dead: 1 });
    syncRig(f);
    return;
  }
  updateCooldowns(f, dt);
  const dx = target.pos.x - f.pos.x;
  const dz = target.pos.z - f.pos.z;
  const dist = Math.max(0.001, Math.hypot(dx, dz));
  const nx = dx / dist;
  const nz = dz / dist;
  const diff = DIFFICULTIES[state.difficulty];
  f.targetYaw = Math.atan2(dx, dz);
  f.yaw = dampAngle(f.yaw, f.targetYaw, f.stats.turnSpeed * 0.9, dt);
  f.aiming = dist < 45;

  f.thinkTimer -= dt;
  f.orbitTimer -= dt;
  if (f.orbitTimer <= 0) {
    f.orbitDir *= Math.random() > 0.48 ? 1 : -1;
    f.orbitTimer = rand(1.6, 4.2);
  }
  if (f.thinkTimer <= 0) {
    f.thinkTimer = rand(0.35, 0.75);
    f.aiAimError = rand(-1, 1) * diff.aim;
  }

  const heavySpec = f.def.weapons.heavy;
  const primarySpec = f.def.weapons.primary;
  let preferred = 13;
  if (heavySpec.type === "blade") preferred = 5.6;
  else if (heavySpec.type === "shockwave") preferred = 7.8;
  else if (primarySpec.type === "cannon") preferred = 17;
  else if (primarySpec.type === "gatling") preferred = 10;
  else if (primarySpec.type === "smg") preferred = 9;

  let radial = 0;
  if (dist > preferred + 3) radial = 0.85;
  else if (dist < preferred - 2.2) radial = -0.9;
  else radial = 0.06;
  const tangent = f.orbitDir * (0.68 + Math.sin(match.elapsed * 0.7) * 0.22);
  const dir = new THREE.Vector3(nx * radial - nz * tangent, 0, nz * radial + nx * tangent);
  if (dir.lengthSq() > 1) dir.normalize();

  let wantsBoost = false;
  f.jumpTimer -= dt;
  if (f.jumpTimer <= 0) {
    f.jumpTimer = rand(2.6, 6.5);
    if (f.energy > 45 && dist < 18) wantsBoost = true;
  }
  if (target.pos.y > f.pos.y + 2.2 && f.energy > 18) wantsBoost = true;
  if (f.energy < 4) wantsBoost = false;

  /* dodge incoming projectiles */
  if (f.dodgeCooldown <= 0) {
    for (const p of fx.projectiles) {
      if (p.owner !== target || p.dead) continue;
      const toSelf = new THREE.Vector3(f.pos.x - p.pos.x, 1.4, f.pos.z - p.pos.z);
      const d = toSelf.length();
      if (d < 13 && p.vel.dot(toSelf) > 0) {
        if (Math.random() < diff.dodge * 0.16) {
          const side = Math.random() > 0.5 ? 1 : -1;
          const dodgeDir = new THREE.Vector3(-nz * side, 0, nx * side);
          if (startDash(f, dodgeDir, true)) {
            f.dodgeCooldown = rand(1.9, 3.2);
            f.thinkTimer = 0.1;
          }
        }
        break;
      }
    }
  }

  stepFighter(f, dir, wantsBoost, dt, diff.speed * 0.82);
  syncRig(f);

  if (dist < 48 && target.alive) {
    if (f.aiFireDelay === undefined) f.aiFireDelay = rand(0.5, 1.2);
    f.aiFireDelay -= dt;
    if (f.aiFireDelay <= 0 && f.cooldowns.primary <= 0) {
      f.aiFireDelay = rand(0.08, 0.5) / Math.max(0.55, diff.aggression);
      if (Math.random() < 0.88) {
        if (dist > 3) primaryFire(f);
        if (dist < 26 && Math.random() < 0.2) ordnanceFire(f);
      }
    }
    const heavyRange = (heavySpec.range || 5) + 1.5;
    if (f.cooldowns.heavy <= 0 && dist < heavyRange + (heavySpec.type === "blade" ? 2.2 : 1)) {
      if (Math.random() < 0.65 * diff.aggression) {
        performHeavy(f);
      }
    }
    if (f.cooldowns.ordnance <= 0 && dist > 7 && Math.random() < 0.22 * diff.aggression) {
      ordnanceFire(f);
    }
    if (f.ult >= 100 && !match.ultimates.some((u) => u.owner === f)) {
      if (dist < (f.def.weapons.ultimate.type === "beam" ? 36 : 24) && Math.random() < 0.9) {
        castUltimate(f);
      }
    }
  }

  f.heavyPose = clamp(f.attackKick * 1.5, 0, 1);
  animateRig(f.rig, dt, {
    speed: Math.hypot(f.vel.x, f.vel.z),
    boosting: f.boosting,
    airborne: !f.grounded,
    aiming: true,
    heavyPose: f.meleeWindup > 0 ? 1 : f.heavyPose * 0.7,
    hurt: f.hitTimer > 0,
    dead: 0,
    airHeight: f.pos.y,
    meleeActive: f.meleeWindup > 0,
    firing: f.cooldowns.primary > f.def.weapons.primary.cooldown * 0.65
  });
}

function updateCamera(dt) {
  const match = state.match;
  if (!match) return;
  const f = match.player;

  if (input.lookDX !== 0 || input.lookDY !== 0) {
    battleCam.yaw += input.lookDX * (IS_TOUCH ? 0.0032 : 0.00215);
    battleCam.pitch = clamp(battleCam.pitch + input.lookDY * (IS_TOUCH ? 0.0026 : 0.0019), -0.35, 0.7);
    battleCam.lastLookTime = performance.now();
    input.lookDX = 0;
    input.lookDY = 0;
  }

  if (match.playerLock && performance.now() - battleCam.lastLookTime > 1400 && f.alive) {
    battleCam.yaw = dampAngle(battleCam.yaw, f.yaw, 1.1, dt);
  }

  const camTarget = new THREE.Vector3(f.pos.x, f.pos.y + 1.68, f.pos.z);
  const fwd = new THREE.Vector3(Math.sin(battleCam.yaw), 0, Math.cos(battleCam.yaw));
  const dist = battleCam.distance * (1 + clamp(f.pos.y * 0.005, 0, 0.06));
  const horizontal = Math.cos(battleCam.pitch) * dist;
  const desired = new THREE.Vector3(
    camTarget.x - fwd.x * horizontal,
    camTarget.y + 1.05 + Math.sin(battleCam.pitch) * dist,
    camTarget.z - fwd.z * horizontal
  );
  const groundClamp = Math.max(0.7, f.pos.y * 0.15 + 0.9);
  desired.y = Math.max(desired.y, groundClamp);
  const lerpAmount = 1 - Math.exp(-8.5 * dt);
  battleCamera.position.lerp(desired, lerpAmount);

  const lookPoint = new THREE.Vector3(
    camTarget.x + fwd.x * 9.2,
    camTarget.y + 0.42 + Math.sin(battleCam.pitch * -0.55) * 5.2,
    camTarget.z + fwd.z * 9.2
  );
  cameraLookTarget.lerp(lookPoint, 1 - Math.exp(-10 * dt));
  battleCamera.lookAt(cameraLookTarget);

  cameraShake.value = Math.max(0, cameraShake.value - dt * 2.8);
  if (cameraShake.value > 0.001) {
    const s = cameraShake.value;
    battleCamera.position.x += rand(-s, s) * 0.5;
    battleCamera.position.y += rand(-s, s) * 0.4;
    battleCamera.position.z += rand(-s, s) * 0.3;
    battleCamera.rotation.z += rand(-s, s) * 0.01;
  }

  const targetFov = (IS_MOBILE ? 64 : 55) + (f.boosting ? 5 : 0) + (f.dashTimer > 0 ? 6 : 0);
  battleCamera.fov = damp(battleCamera.fov, targetFov, 5, dt);
  battleCamera.updateProjectionMatrix();
}

function updateMatchHUD(dt = 0, force = false) {
  const match = state.match;
  if (!match) return;
  const p = match.player;
  const e = match.enemy;
  const php = clamp(p.hp / p.maxHp, 0, 1);
  const ehp = clamp(e.hp / e.maxHp, 0, 1);
  ui.playerHpFill.style.width = `${php * 100}%`;
  ui.enemyHpFill.style.width = `${ehp * 100}%`;
  ui.playerHpText.textContent = Math.ceil(p.hp);
  ui.enemyHpText.textContent = Math.ceil(e.hp);
  ui.playerEnergy.style.width = `${p.energy}%`;
  ui.enemyEnergy.style.width = `${e.energy}%`;
  ui.playerUlt.style.width = `${p.ult}%`;
  ui.playerEnergy.parentElement.style.opacity = p.energy < 3 ? 0.4 : 1;
  ui.playerHpFill.classList.toggle("is-critical", php < 0.25);
  ui.enemyHpFill.classList.toggle("is-critical", ehp < 0.25);
  ui.lowHealth.classList.toggle("is-low", php < 0.25 && p.alive);

  const t = Math.max(0, Math.ceil(match.timer));
  ui.timer.textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  ui.timer.classList.toggle("is-low", t <= 20);
  const speed = Math.hypot(p.vel.x, p.vel.z) * 7.4;
  ui.speed.textContent = String(Math.round(speed)).padStart(2, "0");
  ui.alt.textContent = String(Math.round(p.pos.y)).padStart(2, "0");
  const dist = Math.round(p.pos.distanceTo(e.pos));
  ui.range.textContent = String(dist).padStart(2, "0");
  ui.playerStatus.textContent = p.hp / p.maxHp < 0.25 ? "INTEGRIDADE CRÍTICA" : p.boosting ? "PROPULSÃO ATIVA" : "SISTEMAS NOMINAIS";
  ui.enemyStatus.textContent = e.hp / e.maxHp < 0.25 ? "NÚCLEO INSTÁVEL" : e.boosting ? "MANOBRA EVASIVA" : "RASTREAMENTO ATIVO";

  const primary = p.def.weapons.primary;
  const heavy = p.def.weapons.heavy;
  const ord = p.def.weapons.ordnance;
  ui.cdPrimary.style.transform = `scaleX(${1 - clamp(p.cooldowns.primary / primary.cooldown, 0, 1)})`;
  ui.cdHeavy.style.transform = `scaleX(${1 - clamp(p.cooldowns.heavy / heavy.cooldown, 0, 1)})`;
  ui.cdOrdnance.style.transform = `scaleX(${1 - clamp(p.cooldowns.ordnance / ord.cooldown, 0, 1)})`;
  ui.cdUltimate.style.transform = `scaleX(${p.ult / 100})`;
  ui.actionUlt.classList.toggle("is-ready", p.ult >= 100);
  ui.weaponUltimate.textContent = p.ult >= 100 ? "PRONTO" : `${Math.floor(p.ult)}%`;
  const touchUlt = $("#btn-ult");
  if (touchUlt) {
    touchUlt.style.setProperty("--ult-deg", `${p.ult * 3.6}deg`);
    touchUlt.classList.toggle("is-ready", p.ult >= 100);
  }
  const reticleTarget = match.playerLock && e.alive ? e : null;
  if (reticleTarget) {
    const chest = e.pos.clone();
    chest.y += 1.7;
    const projected = chest.project(battleCamera);
    if (projected.z < 1 && projected.x > -1.15 && projected.x < 1.15 && projected.y > -1.15 && projected.y < 1.15) {
      const x = (projected.x * 0.5 + 0.5) * innerWidth;
      const y = (-projected.y * 0.5 + 0.5) * innerHeight;
      ui.targetLock.classList.add("is-visible");
      ui.targetLock.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ui.targetDistance.textContent = `${Math.round(p.pos.distanceTo(e.pos))}m`;
    } else {
      ui.targetLock.classList.remove("is-visible");
    }
  } else {
    ui.targetLock.classList.remove("is-visible");
  }

  if (match.comboTimer > 0) {
    match.comboTimer -= dt;
    if (match.comboTimer <= 0) {
      match.combo = 0;
      ui.combo.classList.remove("is-visible");
    }
  }
  if (force) {
    ui.reticleState.textContent = match.playerLock ? "LOCK" : "FREE";
  }
}

function endByTimeout() {
  const match = state.match;
  if (!match || match.phase !== "fight") return;
  const pRatio = match.player.hp / match.player.maxHp;
  const eRatio = match.enemy.hp / match.enemy.maxHp;
  if (pRatio >= eRatio) {
    killFighter(match.enemy, match.player);
  } else {
    killFighter(match.player, match.enemy);
  }
}

function showResult(win) {
  const match = state.match;
  if (!match) return;
  const accuracy = match.shotsFired ? Math.round((match.shotsHit / match.shotsFired) * 100) : 0;
  const timeUsed = Math.round(120 - Math.max(0, match.timer));
  let rank = "C";
  const hpRatio = match.player.hp / match.player.maxHp;
  if (win && hpRatio > 0.65 && timeUsed < 48) rank = "S";
  else if (win && hpRatio > 0.3) rank = "A";
  else if (win) rank = "B";
  else if (hpRatio < 0.05 && match.enemy.hp / match.enemy.maxHp < 0.25) rank = "D";
  const defeatedApex = match.enemy.def.id === "apex";
  let campaignNowComplete = false;
  if (win) {
    if (defeatedApex && state.wins >= 5) {
      state.wins = 6;
      state.campaignComplete = true;
      campaignNowComplete = true;
    } else if (!state.campaignComplete) {
      state.wins = Math.min(5, state.wins + 1);
    }
  }
  const nextLabel = campaignNowComplete ? "NOVA CAMPANHA" : win ? "PRÓXIMO ALVO" : "TENTAR NOVAMENTE";
  const title = win ? (campaignNowComplete ? "PROTOCOLO CONCLUÍDO" : "VITÓRIA") : "UNIDADE PERDIDA";
  const kicker = win ? (campaignNowComplete ? "TITANFORGE // ÔMEGA" : "COMBATE ENCERRADO") : "SINAL PERDIDO";
  const subtitle = win
    ? campaignNowComplete
      ? "O ÁPICE FOI PROVADO. NÃO HÁ MAIS ALVOS."
      : `${match.enemy.def.name} NEUTRALIZADO`
    : `INTEGRIDADE ZERO // ${match.enemy.def.name} VENCEU`;
  showOverlay({
    kicker,
    title,
    subtitle,
    content: `
      <div class="overlay-stats">
        <div class="overlay-stat"><span>DANO CAUSADO</span><b>${Math.round(match.player.damageDealt)}</b></div>
        <div class="overlay-stat"><span>PRECISÃO</span><b>${accuracy}%</b></div>
        <div class="overlay-stat"><span>CLASSIFICAÇÃO</span><b class="overlay-rank">${rank}</b></div>
      </div>
      <div class="overlay-note">${win
        ? campaignNowComplete
          ? "A UNIDADE AX-00 APEX FOI SUPERADA. A CAMPANHA ÔMEGA ESTÁ CONCLUÍDA — TODOS OS MECHAS FORAM DOMINADOS."
          : `PRÓXIMA OPERAÇÃO: ${currentOpponent().name} // ${currentOpponent().serial}. DIFICULDADE ${DIFFICULTIES[state.difficulty].label}.`
        : "A SIMULAÇÃO PODE SER REINICIADA IMEDIATAMENTE. AJUSTE O MECHA NO ARSENAL PARA UMA NOVA ESTRATÉGIA."}</div>
    `,
    actions: [
      {
        label: nextLabel,
        primary: true,
        action: () => {
          hideOverlay();
          if (!win) {
            state.screen = "menu";
            startBattle();
          } else if (campaignNowComplete) {
            state.campaignComplete = false;
            state.wins = 0;
            state.screen = "menu";
            startBattle();
          } else {
            state.screen = "menu";
            startBattle();
          }
        }
      },
      {
        label: "ARSENAL",
        action: () => returnToMenu()
      }
    ]
  });
}

function pauseMatch() {
  const match = state.match;
  if (state.screen !== "battle" || !match || match.phase === "ending" || !match.player.alive) return;
  if (state.paused) return;
  state.paused = true;
  state.matchActive = false;
  input.keys.clear();
  input.fireHeld = false;
  input.touchFire = false;
  input.touchMoveX = 0;
  input.touchMoveY = 0;
  audio.stopEngine();
  releaseBattlePointerLock();
  showOverlay({
    kicker: "SISTEMA DE COMBATE",
    title: "PAUSA",
    subtitle: "SIMULAÇÃO SUSPENSA",
    content: `
      <div class="overlay-stats">
        <div class="overlay-stat"><span>INTEGRIDADE</span><b>${Math.ceil(match.player.hp)}</b></div>
        <div class="overlay-stat"><span>ALVO</span><b>${Math.ceil(match.enemy.hp)}</b></div>
        <div class="overlay-stat"><span>TEMPO</span><b>${Math.floor(match.timer / 60)}:${String(Math.ceil(match.timer) % 60).padStart(2, "0")}</b></div>
      </div>
      <p class="help-note" style="text-align:center">A simulação está congelada. Retome quando estiver pronto — o alvo não vai esperar.</p>
    `,
    actions: [
      { label: "RETOMAR", primary: true, action: resumeMatch },
      { label: "REINICIAR", action: () => { hideOverlay(); state.screen = "menu"; state.paused = false; startBattle(); } },
      { label: "ARSENAL", action: returnToMenu }
    ]
  });
}

function resumeMatch() {
  const match = state.match;
  if (!match || !state.paused) return;
  state.paused = false;
  state.matchActive = true;
  hideOverlay();
  audio.init();
  audio.startEngine();
  if (!IS_TOUCH) {
    // If an unlock is still queued, wait for it before asking for the lock
    // again; otherwise the browser may ignore the request.
    if (document.pointerLockElement) relockAfterUnlock = true;
    else requestBattlePointerLock();
  }
  battleCam.lastLookTime = performance.now();
}

function returnToMenu() {
  state.screen = "menu";
  state.matchActive = false;
  state.paused = false;
  hideOverlay();
  audio.stopEngine();
  releaseBattlePointerLock();
  clearFX();
  if (state.match) {
    disposeRig(state.match.player?.rig);
    disposeRig(state.match.enemy?.rig);
    state.match = null;
  }
  ui.hud.hidden = true;
  ui.menu.hidden = false;
  ui.touch.hidden = true;
  document.body.classList.remove("is-playing");
  ui.targetLock.classList.remove("is-visible");
  ui.announcer.classList.remove("is-visible");
  ui.lowHealth.classList.remove("is-low");
  ui.combo.classList.remove("is-visible");
  $$(".damage-number", $("#app")).forEach((n) => n.remove());
  updateOpponentUI();
  if (menuWorld) menuWorld.scene.visible = true;
  if (battleWorld) battleWorld.scene.visible = false;
  battleCamera.fov = IS_MOBILE ? 64 : 55;
  battleCamera.updateProjectionMatrix();
  orientationDismissed = false;
  updateOrientation();
}

/* =========================================================
   Boot, menu presentation, input and the main loop
   ========================================================= */

const clock = new THREE.Clock();
const orientationEl = $("#orientation");
const menuCameraTarget = new THREE.Vector3(0, 1.92, 0);
let bootElapsed = 0;
let bootStartedAt = 0;
let bootDone = false;
let orientationDismissed = false;
let pointerWasLocked = false;
let ignoreUnlockPause = false;
let relockAfterUnlock = false;
const battleDrag = { active: false };
const touchInput = { stickId: null, lookId: null, lastX: 0, lastY: 0 };
menuInspect.lift = 0;
menuInspect.targetLift = 0;

function menuCameraRadius() {
  if (innerWidth <= 480) return 12.6;
  if (innerWidth <= 920) return 11.1;
  if (innerWidth <= 1200) return 9.7;
  return 8.9;
}

function updateOrientation() {
  if (!orientationEl) return;
  const portrait = IS_TOUCH && innerHeight > innerWidth;
  if (!portrait) orientationDismissed = false;
  const visible = portrait && state.screen === "battle" && !orientationDismissed;
  orientationEl.classList.toggle("is-visible", visible);
}

function updateMenuScene(dt, now) {
  if (!menuWorld) return;
  const t = now * 0.001;
  menuWorld.turntable.rotation.y = Math.sin(t * 0.23) * 0.17;
  menuWorld.mechRoots.forEach((rig) => {
    if (!rig.root.visible) return;
    animateRig(rig, dt, { speed: 0, aiming: false, airHeight: 0 });
  });
  menuWorld.holo.rotation.y = Math.sin(t * 0.17) * 0.22;
  menuWorld.holo.children.forEach((ring, index) => {
    if (index === menuWorld.holo.children.length - 1) return;
    ring.rotation.z += dt * (0.05 + index * 0.023);
  });
  menuWorld.gate.rotation.z += dt * 0.022;
  menuWorld.dust.rotation.y += dt * 0.006;
  menuWorld.ember.rotation.y -= dt * 0.017;
  menuWorld.ember.position.y = 0.2 + Math.sin(t * 0.7) * 0.08;
  if (menuWorld.key) menuWorld.key.intensity = 3.4 + Math.sin(t * 1.6) * 0.08;

  menuInspect.yaw = damp(menuInspect.yaw, menuInspect.targetYaw, 7.5, dt);
  menuInspect.lift = damp(menuInspect.lift, menuInspect.targetLift, 6.5, dt);
  const radius = menuCameraRadius();
  menuCamera.position.set(
    Math.sin(menuInspect.yaw) * radius,
    3.02 + menuInspect.lift + Math.sin(t * 0.5) * 0.02,
    Math.cos(menuInspect.yaw) * radius
  );
  menuCamera.lookAt(menuCameraTarget);
}

function updateArenaScene(dt, now) {
  if (!battleWorld) return;
  const t = now * 0.001;
  if (battleWorld.curtain?.material?.uniforms?.uTime) {
    battleWorld.curtain.material.uniforms.uTime.value = t;
  }
  if (battleWorld.centerRing) {
    battleWorld.centerRing.material.opacity = 0.13 + Math.sin(t * 1.25) * 0.045;
    battleWorld.centerRing.rotation.z += dt * 0.018;
  }
  if (battleWorld.orbital) battleWorld.orbital.rotation.z += dt * 0.012;
  if (battleWorld.dust) battleWorld.dust.rotation.y += dt * 0.004;
  if (battleWorld.embers) battleWorld.embers.rotation.y -= dt * 0.012;
}

function updateBoot(dt) {
  if (bootDone) return;
  bootElapsed += dt;
  const progress = clamp((performance.now() - bootStartedAt) / 1900, 0, 1);
  ui.bootProgress.style.width = `${Math.round(7 + progress * 93)}%`;
  const messages = [
    "SINCRONIZANDO NEURALINK",
    "CALIBRANDO SERVOS DE COMBATE",
    "MONTANDO ARENA ORBITAL",
    "LINK DE COMBATE ESTABELECIDO"
  ];
  ui.bootStatus.textContent = messages[clamp(Math.floor(progress * messages.length), 0, messages.length - 1)];
  if (progress >= 1) {
    bootDone = true;
    state.screen = "menu";
    state.menuReady = true;
    ui.boot.classList.add("is-done");
    ui.bootProgress.style.width = "100%";
    ui.bootStatus.textContent = "LINK DE COMBATE ESTABELECIDO";
    selectMech(state.selected);
    updateOpponentUI();
    document.body.classList.remove("is-booting");
  }
}

/* =========================================================
   Input
   ========================================================= */

function isInterfaceTarget(target) {
  return target instanceof Element && Boolean(target.closest(
    "button, .overlay, .topbar, .menu-screen, .orientation, .touch-ui, .rail-panel, .loadout-panel"
  ));
}

function requestBattlePointerLock() {
  if (IS_TOUCH || document.pointerLockElement === canvas) return;
  try {
    const result = canvas.requestPointerLock?.();
    if (result?.catch) result.catch(() => {});
  } catch {}
}

function releaseBattlePointerLock() {
  if (!document.pointerLockElement) {
    ignoreUnlockPause = false;
    return;
  }
  // The unlock event is async; remember that it was intentional so a quick
  // pause/resume cycle can't be mistaken for the player leaving the battle.
  ignoreUnlockPause = true;
  document.exitPointerLock?.();
}

function clearHeldInput() {
  input.keys.clear();
  input.fireHeld = false;
  input.touchFire = false;
  input.boost = false;
  input.touchBoost = false;
  input.touchMoveX = 0;
  input.touchMoveY = 0;
}

function pressAction(name) {
  input[`${name}Pressed`] = true;
}

function setupKeyboardInput() {
  document.addEventListener("keydown", (event) => {
    if (state.screen === "boot") return;
    const tag = event.target?.tagName;
    if ((tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) && !state.overlayOpen) return;

    if (state.screen === "menu") {
      if (event.code === "Escape") {
        if (state.overlayOpen) {
          event.preventDefault();
          hideOverlay();
        }
        return;
      }
      if (state.overlayOpen) return;
      if (event.repeat) return;
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        event.preventDefault();
        selectMech(state.selected - 1, true);
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        event.preventDefault();
        selectMech(state.selected + 1, true);
      } else if (event.code === "Enter" || event.code === "NumpadEnter") {
        event.preventDefault();
        audio.ui();
        if (state.campaignComplete) {
          state.campaignComplete = false;
          state.wins = 0;
          updateOpponentUI();
          toast("NOVO PROTOCOLO INICIADO");
        } else {
          startBattle();
        }
      }
      return;
    }

    if (state.screen !== "battle") return;
    if (event.code === "Escape") {
      event.preventDefault();
      if (state.paused) resumeMatch();
      else pauseMatch();
      return;
    }
    if (state.paused || state.overlayOpen) return;

    if (event.code === "KeyW" || event.code === "KeyA" || event.code === "KeyS" || event.code === "KeyD") {
      input.keys.add(event.code);
    } else if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      event.preventDefault();
      if (!event.repeat) pressAction("dash");
    } else if (event.code === "Space") {
      event.preventDefault();
      input.boost = true;
      if (!event.repeat) pressAction("jump");
    } else if (event.code === "KeyE") {
      event.preventDefault();
      if (!event.repeat) pressAction("ordnance");
    } else if (event.code === "KeyQ") {
      event.preventDefault();
      if (!event.repeat) pressAction("ult");
    } else if (event.code === "Tab") {
      event.preventDefault();
      if (!event.repeat) pressAction("lock");
    }
  });

  document.addEventListener("keyup", (event) => {
    if (event.code === "KeyW" || event.code === "KeyA" || event.code === "KeyS" || event.code === "KeyD") {
      input.keys.delete(event.code);
    } else if (event.code === "Space") {
      input.boost = false;
    }
  });

  window.addEventListener("blur", () => {
    clearHeldInput();
    battleDrag.active = false;
  });
}

function setupMouseInput() {
  document.addEventListener("pointerdown", (event) => {
    if (state.screen === "menu" && !state.overlayOpen && !isInterfaceTarget(event.target)) {
      menuInspect.drag = true;
      menuInspect.lastX = event.clientX;
      menuInspect.lastY = event.clientY;
      return;
    }
    if (state.screen !== "battle" || state.paused || state.overlayOpen) return;
    if (IS_TOUCH || event.pointerType === "touch") return;
    if (isInterfaceTarget(event.target)) return;
    battleDrag.active = true;
    if (event.button === 0) {
      input.fireHeld = true;
      requestBattlePointerLock();
    } else if (event.button === 2) {
      pressAction("heavy");
    }
  });

  document.addEventListener("pointermove", (event) => {
    if (document.pointerLockElement === canvas && state.screen === "battle" && !state.paused) {
      input.lookDX += event.movementX || 0;
      input.lookDY += event.movementY || 0;
      return;
    }
    if (menuInspect.drag && state.screen === "menu") {
      const dx = event.clientX - menuInspect.lastX;
      const dy = event.clientY - menuInspect.lastY;
      menuInspect.lastX = event.clientX;
      menuInspect.lastY = event.clientY;
      menuInspect.targetYaw = clamp(menuInspect.targetYaw - dx * 0.0045, -0.7, 0.7);
      menuInspect.targetLift = clamp(menuInspect.targetLift - dy * 0.004, -0.55, 0.8);
      return;
    }
    if (battleDrag.active && state.screen === "battle" && !state.paused) {
      input.lookDX += event.movementX || 0;
      input.lookDY += event.movementY || 0;
    }
  });

  document.addEventListener("pointerup", (event) => {
    if (event.button === 0 || event.pointerType === "touch") {
      input.fireHeld = false;
    }
    menuInspect.drag = false;
    battleDrag.active = false;
  });
  document.addEventListener("pointercancel", () => {
    input.fireHeld = false;
    menuInspect.drag = false;
    battleDrag.active = false;
  });

  document.addEventListener("contextmenu", (event) => {
    if (state.screen === "battle") event.preventDefault();
  });

  document.addEventListener("pointerlockchange", () => {
    const locked = document.pointerLockElement === canvas;
    if (pointerWasLocked && !locked && state.screen === "battle" && state.matchActive && !state.paused) {
      if (ignoreUnlockPause) {
        ignoreUnlockPause = false;
      } else {
        pauseMatch();
      }
    }
    pointerWasLocked = locked;
    if (locked) {
      ignoreUnlockPause = false;
      relockAfterUnlock = false;
    } else if (relockAfterUnlock) {
      relockAfterUnlock = false;
      if (state.screen === "battle" && !state.paused && !state.overlayOpen) requestBattlePointerLock();
    }
    if (!locked) {
      input.fireHeld = false;
      battleDrag.active = false;
    }
  });
}

function bindHold(button, onDown, onUp) {
  if (!button) return;
  let pointerId = null;
  const release = (event) => {
    if (pointerId !== null && event?.pointerId !== undefined && event.pointerId !== pointerId) return;
    pointerId = null;
    button.classList.remove("is-down");
    onUp?.();
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    pointerId = event.pointerId;
    try { button.setPointerCapture(pointerId); } catch {}
    button.classList.add("is-down");
    onDown?.();
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

function bindTap(button, action) {
  bindHold(button, action, () => {});
}

function setupTouchInput() {
  const stick = $("#move-stick");
  const knob = stick?.querySelector(".stick-knob");
  if (stick && knob) {
    const updateStick = (event) => {
      const rect = stick.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxRadius = rect.width * 0.31;
      let dx = event.clientX - cx;
      let dy = event.clientY - cy;
      const length = Math.hypot(dx, dy);
      if (length > maxRadius) {
        dx = (dx / length) * maxRadius;
        dy = (dy / length) * maxRadius;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      input.touchMoveX = dx / maxRadius;
      input.touchMoveY = -dy / maxRadius;
    };
    const resetStick = () => {
      touchInput.stickId = null;
      knob.style.transform = "translate(0px, 0px)";
      input.touchMoveX = 0;
      input.touchMoveY = 0;
    };
    stick.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      touchInput.stickId = event.pointerId;
      try { stick.setPointerCapture(event.pointerId); } catch {}
      updateStick(event);
    });
    stick.addEventListener("pointermove", (event) => {
      if (event.pointerId !== touchInput.stickId) return;
      event.preventDefault();
      updateStick(event);
    });
    stick.addEventListener("pointerup", resetStick);
    stick.addEventListener("pointercancel", resetStick);
    stick.addEventListener("lostpointercapture", resetStick);
  }

  const lookZone = $("#look-zone");
  if (lookZone) {
    const endLook = () => {
      touchInput.lookId = null;
    };
    lookZone.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      touchInput.lookId = event.pointerId;
      touchInput.lastX = event.clientX;
      touchInput.lastY = event.clientY;
      try { lookZone.setPointerCapture(event.pointerId); } catch {}
    });
    lookZone.addEventListener("pointermove", (event) => {
      if (event.pointerId !== touchInput.lookId) return;
      event.preventDefault();
      const dx = event.clientX - touchInput.lastX;
      const dy = event.clientY - touchInput.lastY;
      touchInput.lastX = event.clientX;
      touchInput.lastY = event.clientY;
      input.lookDX += dx * 1.3;
      input.lookDY += dy * 1.0;
    });
    lookZone.addEventListener("pointerup", endLook);
    lookZone.addEventListener("pointercancel", endLook);
    lookZone.addEventListener("lostpointercapture", endLook);
  }

  bindHold($("#btn-fire"), () => { input.touchFire = true; }, () => { input.touchFire = false; });
  bindHold($("#btn-boost"), () => { input.touchBoost = true; }, () => { input.touchBoost = false; });
  bindTap($("#btn-dash"), () => pressAction("dash"));
  bindTap($("#btn-heavy"), () => pressAction("heavy"));
  bindTap($("#btn-missile"), () => pressAction("ordnance"));
  bindTap($("#btn-ult"), () => pressAction("ult"));
  bindTap($("#btn-lock"), () => pressAction("lock"));
}

function setupInput() {
  setupKeyboardInput();
  setupMouseInput();
  setupTouchInput();

  window.addEventListener("resize", () => {
    handleResize();
    updateOrientation();
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      handleResize();
      updateOrientation();
    }, 120);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.screen === "battle" && state.matchActive && !state.paused) {
      pauseMatch();
    }
  });
  const oriClose = $("#ori-close");
  if (oriClose) {
    oriClose.addEventListener("click", () => {
      orientationDismissed = true;
      orientationEl?.classList.remove("is-visible");
    });
  }
}

/* =========================================================
   Match simulation and frame loop
   ========================================================= */

function updateBattle(dt, now) {
  updateArenaScene(dt, now);
  const match = state.match;
  if (!match) return;
  if (state.paused) {
    updateMatchHUD(0);
    return;
  }

  if (match.phase === "intro") {
    match.phaseTimer -= dt;
    const idle = { speed: 0, aiming: false, airHeight: 0 };
    animateRig(match.player.rig, dt, idle);
    animateRig(match.enemy.rig, dt, idle);
    syncRig(match.player);
    syncRig(match.enemy);
    updateCamera(dt);
    updateMatchHUD(0);
    if (match.phaseTimer <= 0) {
      match.phase = "fight";
      match.phaseTimer = 0;
      announce("ENGAJAMENTO", "COMBATE INICIADO", 1100);
      audio.announce();
      battleCam.lastLookTime = performance.now();
    }
    return;
  }

  if (match.phase === "fight") {
    match.elapsed += dt;
    match.timer = Math.max(0, match.timer - dt);
    updatePlayer(dt);
    updateEnemy(dt);
    separateFighters();
    updateUltimates(dt);
    updateFX(dt);
    updateCamera(dt);
    const playerSpeed = Math.hypot(match.player.vel.x, match.player.vel.z);
    audio.setEngine(playerSpeed, match.player.boosting);
    updateMatchHUD(dt);
    if (match.timer <= 0) endByTimeout();
    return;
  }

  if (match.phase === "ending") {
    match.phaseTimer = Math.max(0, match.phaseTimer - dt);
    animateRig(match.player.rig, dt, match.player.alive
      ? { speed: 0, aiming: false, airHeight: match.player.pos.y }
      : { dead: 1 });
    animateRig(match.enemy.rig, dt, match.enemy.alive
      ? { speed: 0, aiming: false, airHeight: match.enemy.pos.y }
      : { dead: 1 });
    syncRig(match.player);
    syncRig(match.enemy);
    updateFX(dt);
    updateCamera(dt);
    updateMatchHUD(dt);
  }
}

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, clock.getDelta()));
  const now = performance.now();

  if (state.screen === "boot") updateBoot(dt);

  if (state.screen === "menu" || state.screen === "boot") {
    updateMenuScene(dt, now);
    if (menuWorld) renderer.render(menuWorld.scene, menuCamera);
  } else if (state.screen === "battle" && battleWorld) {
    updateBattle(dt, now);
    renderer.render(battleWorld.scene, battleCamera);
  }

  updateOrientation();
}

function initialize() {
  document.body.classList.add("is-booting");
  menuWorld = buildHangar();
  battleWorld = buildArena();
  menuWorld.scene.visible = true;
  battleWorld.scene.visible = false;
  handleResize();
  setupMenuUI();
  setupInput();
  updateOrientation();
  updateAccent(currentMech());
  updateOpponentUI();
  ui.sound.setAttribute("aria-label", "Desativar som");
  menuInspect.yaw = -0.08;
  menuInspect.targetYaw = -0.08;
  menuCamera.position.set(0, 3.05, menuCameraRadius());
  menuCamera.lookAt(menuCameraTarget);
  bootStartedAt = performance.now();
  clock.start();
  requestAnimationFrame(frame);

  window.__titanforge = {
    state,
    input,
    MECHS,
    startBattle,
    returnToMenu,
    renderer,
    menuWorld,
    battleWorld,
    fx,
    primaryFire,
    dealDamage,
    simulate(seconds = 1) {
      const step = 1 / 60;
      for (let remaining = Math.max(0, seconds); remaining > 0; remaining -= step) {
        updateBattle(Math.min(step, remaining), performance.now());
      }
      if (state.screen === "battle" && battleWorld) renderer.render(battleWorld.scene, battleCamera);
    }
  };
}

requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    try {
      initialize();
    } catch (error) {
      console.error("TITANFORGE boot failure", error);
      ui.bootStatus.textContent = "FALHA NA INICIALIZAÇÃO";
      ui.bootProgress.style.width = "100%";
    }
  });
});


