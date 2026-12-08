"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const loadingScreen = document.querySelector("#loading-screen");
const startButton = document.querySelector("#start-button");
const gameMessage = document.querySelector("#game-message");
const gameHud = document.querySelector("#game-hud");
const levelSelect = document.querySelector("#level-select");
const titleScreen = document.querySelector("#title-screen");
const instructionsScreen = document.querySelector("#instructions-screen");
const pauseScreen = document.querySelector("#pause-screen");
const levelCompleteScreen = document.querySelector("#level-complete-screen");
const gameOverScreen = document.querySelector("#game-over-screen");
const victoryScreen = document.querySelector("#victory-screen");
const hudLevel = document.querySelector("#hud-level");
const hudScore = document.querySelector("#hud-score");
const hudHealth = document.querySelector("#hud-health");
const hudWater = document.querySelector("#hud-water");
const hudWaterCard = document.querySelector("#hud-water-card");
const hudCountdown = document.querySelector("#hud-countdown");
const hudProgressLabel = document.querySelector("#hud-progress-label");
const hudProgress = document.querySelector("#hud-progress");
const audioMuteButton = document.querySelector("#audio-mute");
const audioVolume = document.querySelector("#audio-volume");
const audioVolumeValue = document.querySelector("#audio-volume-value");
const audioStatus = document.querySelector("#audio-status");

const audioSystem = (() => {
  const tracks = [
    { name: "The First Escape", bpm: 82, melody: [60, 64, 67, 72, 67, 64, 62, 67], bass: [36, 43, 41, 43], volume: 0.42 },
    { name: "The Rising Water Chamber", bpm: 92, melody: [57, 60, 64, 67, 64, 60, 55, 59], bass: [33, 40, 36, 43], volume: 0.46 },
    { name: "The Master Clock Challenge", bpm: 112, melody: [50, 53, 57, 62, 57, 53, 48, 55], bass: [26, 33, 29, 36], volume: 0.52 }
  ];
  const effects = {
    "clock-tick": { cooldown: 0.08, notes: [{ midi: 87, duration: 0.035, gain: 0.045, wave: "square" }] },
    "gear-turn": { cooldown: 0.18, notes: [{ midi: 38, duration: 0.2, gain: 0.14, wave: "sawtooth" }, { midi: 55, delay: 0.035, duration: 0.11, gain: 0.08, wave: "triangle" }] },
    "water-rise": { cooldown: 0.4, notes: [{ midi: 48, endMidi: 43, duration: 0.42, gain: 0.2, wave: "sine" }, { midi: 60, endMidi: 55, delay: 0.04, duration: 0.34, gain: 0.08, wave: "triangle" }] },
    "water-drain": { cooldown: 0.6, notes: [{ midi: 55, endMidi: 43, duration: 0.65, gain: 0.17, wave: "sine" }, { midi: 67, endMidi: 59, delay: 0.06, duration: 0.5, gain: 0.07, wave: "triangle" }] },
    impact: { cooldown: 0.18, notes: [{ midi: 34, endMidi: 27, duration: 0.22, gain: 0.28, wave: "square" }, { midi: 46, delay: 0.025, duration: 0.12, gain: 0.13, wave: "sawtooth" }] },
    "coil-warning": { cooldown: 0.25, notes: [{ midi: 74, duration: 0.07, gain: 0.13, wave: "square" }, { midi: 62, delay: 0.09, duration: 0.09, gain: 0.1, wave: "square" }] },
    "coil-reverse": { cooldown: 0.25, notes: [{ midi: 43, duration: 0.16, gain: 0.17, wave: "sawtooth" }, { midi: 50, delay: 0.04, duration: 0.12, gain: 0.1, wave: "triangle" }] },
    "wave-lock": { cooldown: 0.12, notes: [{ midi: 76, duration: 0.12, gain: 0.14, wave: "triangle" }, { midi: 83, delay: 0.08, duration: 0.18, gain: 0.12, wave: "sine" }] },
    "puzzle-complete": { cooldown: 0.4, notes: [{ midi: 72, duration: 0.2, gain: 0.18, wave: "sine" }, { midi: 79, delay: 0.12, duration: 0.26, gain: 0.16, wave: "sine" }, { midi: 84, delay: 0.25, duration: 0.36, gain: 0.14, wave: "triangle" }] },
    "gear-pickup": { cooldown: 0.12, notes: [{ midi: 79, duration: 0.1, gain: 0.15, wave: "triangle" }, { midi: 88, delay: 0.06, duration: 0.17, gain: 0.13, wave: "sine" }] },
    "mechanism-click": { cooldown: 0.08, notes: [{ midi: 53, duration: 0.09, gain: 0.16, wave: "square" }, { midi: 65, delay: 0.035, duration: 0.1, gain: 0.09, wave: "triangle" }] },
    "master-activation": { cooldown: 1, notes: [{ midi: 36, duration: 0.7, gain: 0.22, wave: "sawtooth" }, { midi: 60, delay: 0.18, duration: 0.5, gain: 0.16, wave: "sine" }, { midi: 67, delay: 0.32, duration: 0.7, gain: 0.14, wave: "triangle" }] },
    "chamber-complete": { cooldown: 0.5, notes: [{ midi: 67, duration: 0.18, gain: 0.16, wave: "triangle" }, { midi: 72, delay: 0.12, duration: 0.22, gain: 0.14, wave: "sine" }] },
    transition: { cooldown: 0.5, notes: [{ midi: 60, duration: 0.16, gain: 0.16, wave: "sine" }, { midi: 67, delay: 0.1, duration: 0.19, gain: 0.14, wave: "triangle" }, { midi: 72, delay: 0.2, duration: 0.28, gain: 0.13, wave: "sine" }] },
    victory: { cooldown: 2, notes: [{ midi: 60, duration: 0.38, gain: 0.19, wave: "sine" }, { midi: 67, delay: 0.12, duration: 0.45, gain: 0.17, wave: "triangle" }, { midi: 72, delay: 0.24, duration: 0.55, gain: 0.16, wave: "sine" }, { midi: 79, delay: 0.4, duration: 0.8, gain: 0.14, wave: "triangle" }] }
  };
  let context = null;
  let masterGain = null;
  let musicGain = null;
  let effectsGain = null;
  let musicTimer = null;
  let currentTrack = 0;
  let musicStep = 0;
  let nextMusicTime = 0;
  let volume = Number(audioVolume.value) / 100;
  let muted = false;
  let enabled = false;
  let paused = false;
  let activeVoices = 0;
  const musicVoices = new Set();
  const lastEffectTimes = new Map();

  function midiFrequency(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function updateMasterGain() {
    if (!context || !masterGain) return;
    masterGain.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.025);
  }

  function createAudioGraph() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      audioStatus.textContent = "Web Audio is not available in this browser.";
      return false;
    }

    try {
      context = new AudioContextConstructor();
    } catch (error) {
      console.error("Could not create the game audio context.", error);
      audioStatus.textContent = "Audio could not start. Check browser audio support.";
      return false;
    }

    masterGain = context.createGain();
    musicGain = context.createGain();
    effectsGain = context.createGain();
    musicGain.gain.value = tracks[currentTrack].volume;
    effectsGain.gain.value = 0.68;
    musicGain.connect(masterGain);
    effectsGain.connect(masterGain);
    masterGain.connect(context.destination);
    updateMasterGain();
    return true;
  }

  function playTone(frequency, startAt, duration, wave, gain, destination, endFrequency) {
    if (!context || activeVoices >= 18) return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const startGain = Math.max(gain, 0.0001);
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startAt + duration);
    envelope.gain.setValueAtTime(0.0001, startAt);
    envelope.gain.exponentialRampToValueAtTime(startGain, startAt + Math.min(0.018, duration * 0.25));
    envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    if (destination === musicGain) musicVoices.add(oscillator);
    activeVoices += 1;
    oscillator.onended = () => {
      activeVoices = Math.max(0, activeVoices - 1);
      musicVoices.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.025);
  }

  function playSound(name, scheduledAt) {
    if (!context || !enabled || paused || muted || context.state !== "running") return;
    const effect = effects[name];
    if (!effect) throw new Error(`Unknown game sound: ${name}.`);
    const now = context.currentTime;
    const lastPlayed = lastEffectTimes.get(name) || -Infinity;
    if (now - lastPlayed < effect.cooldown) return;
    lastEffectTimes.set(name, now);
    const startAt = scheduledAt === undefined ? now : scheduledAt;
    effect.notes.forEach((note) => {
      playTone(
        midiFrequency(note.midi),
        startAt + (note.delay || 0),
        note.duration,
        note.wave,
        note.gain,
        effectsGain,
        note.endMidi ? midiFrequency(note.endMidi) : undefined
      );
    });
  }

  function scheduleMusic() {
    if (!context || !enabled || paused || context.state !== "running") return;
    const track = tracks[currentTrack];
    const stepDuration = 30 / track.bpm;
    while (nextMusicTime <= context.currentTime + 0.12) {
      const step = musicStep;
      const note = track.melody[step % track.melody.length];
      playTone(midiFrequency(note), nextMusicTime, stepDuration * 0.78, "triangle", 0.19, musicGain);
      if (step % 4 === 0) {
        const bass = track.bass[(step / 4) % track.bass.length];
        playTone(midiFrequency(bass), nextMusicTime, stepDuration * 2.8, "sine", 0.12, musicGain);
      }
      if (step % 4 === 0) playSound("clock-tick", nextMusicTime);
      if (step % 8 === 4) playSound("gear-turn", nextMusicTime);
      musicStep += 1;
      nextMusicTime += stepDuration;
    }
  }

  function stopMusicVoices() {
    if (!context) return;
    musicVoices.forEach((oscillator) => oscillator.stop(context.currentTime + 0.01));
    musicVoices.clear();
  }

  function startMusic(resetTrack) {
    if (!context || !enabled || paused) return;
    if (musicTimer !== null) window.clearInterval(musicTimer);
    musicGain.gain.setTargetAtTime(tracks[currentTrack].volume, context.currentTime, 0.12);
    if (resetTrack) {
      stopMusicVoices();
      musicStep = 0;
      nextMusicTime = context.currentTime + 0.04;
    } else if (nextMusicTime < context.currentTime + 0.02) {
      nextMusicTime = context.currentTime + 0.02;
    }
    musicTimer = window.setInterval(scheduleMusic, 45);
    audioStatus.textContent = muted
      ? "Sound is muted."
      : `Playing: ${tracks[currentTrack].name}.`;
  }

  function unlock() {
    enabled = true;
    paused = false;
    if (!context && !createAudioGraph()) return;
    context.resume().then(() => {
      if (paused) {
        context.suspend();
        return;
      }
      startMusic(true);
    }).catch((error) => {
      console.error("Could not resume game audio.", error);
      audioStatus.textContent = "Audio playback was blocked. Check browser audio settings.";
    });
  }

  function selectTrack(index) {
    if (index < 0 || index >= tracks.length || index === currentTrack) return;
    currentTrack = index;
    if (!enabled || paused || !context || context.state !== "running") return;
    playSound("transition");
    startMusic(true);
  }

  function pause() {
    paused = true;
    audioStatus.textContent = "Audio paused.";
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (context && context.state === "running") {
      context.suspend().catch((error) => {
        console.error("Could not pause game audio.", error);
        audioStatus.textContent = "Could not pause audio playback.";
      });
    }
  }

  function resume() {
    if (!enabled || !context || !paused) return;
    paused = false;
    context.resume().then(() => startMusic(false)).catch((error) => {
      console.error("Could not resume game audio.", error);
      audioStatus.textContent = "Audio playback was blocked. Check browser audio settings.";
    });
  }

  function stop() {
    enabled = false;
    paused = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (context && musicGain) {
      stopMusicVoices();
      musicGain.gain.setTargetAtTime(0, context.currentTime, 0.06);
    }
    audioStatus.textContent = "Sound begins when you start a chamber.";
  }

  function setVolume(value) {
    volume = value;
    updateMasterGain();
  }

  function toggleMute() {
    muted = !muted;
    updateMasterGain();
    audioStatus.textContent = muted
      ? "Sound is muted."
      : enabled ? `Playing: ${tracks[currentTrack].name}.` : "Sound begins when you start a chamber.";
    return muted;
  }

  return {
    unlock,
    selectTrack,
    play: playSound,
    pause,
    resume,
    stop,
    setVolume,
    toggleMute,
    isMuted: () => muted
  };
})();

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const keysDown = new Set();
const player = { x: 95, y: 490, radius: 15, speed: 235, jumpHeight: 0, jumpVelocity: 0 };
const MAX_HEALTH = 3;
const waveModel = {
  amplitude: 1,
  frequency: 0.8,
  wavelength: 160,
  cancellationThreshold: 0.2,
  pixelsPerUnit: 7
};
const waveChannel = { y: 300, sourceX: 115, nodeX: 885, zoneX: 500 };
const splitterDefaults = [
  { label: "A", channelId: "tutorial", role: "start", x: 355, direction: 1, phase: 90, phaseReferenceX: 355 },
  { label: "B", channelId: "tutorial", role: "end", x: 725, direction: -1, phase: 90, phaseReferenceX: 725 }
];
const wavePuzzleLayouts = [
  {
    channels: [{ ...waveChannel, id: "tutorial", label: "A-B", sourceLabel: "A", nodeLabel: "B" }],
    splitters: splitterDefaults
  },
  {
    channels: [
      { id: "west", label: "A-B", sourceX: 115, nodeX: 500, zoneX: 307.5, y: 300, sourceLabel: "A", nodeLabel: "B" },
      { id: "east", label: "B-C", sourceX: 500, nodeX: 885, zoneX: 692.5, y: 300, sourceLabel: "B", nodeLabel: "C" }
    ],
    splitters: [
      { label: "A1", channelId: "west", role: "start", x: 190, direction: 1, phase: 90, phaseReferenceX: 190 },
      { label: "B1", channelId: "west", role: "end", x: 415, direction: -1, phase: 90, phaseReferenceX: 415 },
      { label: "A2", channelId: "east", role: "start", x: 590, direction: 1, phase: 90, phaseReferenceX: 590 },
      { label: "B2", channelId: "east", role: "end", x: 810, direction: -1, phase: 90, phaseReferenceX: 810 }
    ]
  },
  {
    channels: [
      { id: "ab", label: "A-B", sourceX: 90, nodeX: 295, zoneX: 192.5, y: 300, sourceLabel: "A", nodeLabel: "B", singleSplitter: true },
      { id: "bc", label: "B-C", sourceX: 295, nodeX: 500, zoneX: 397.5, y: 300, sourceLabel: "B", nodeLabel: "C", singleSplitter: true },
      { id: "cd", label: "C-D", sourceX: 500, nodeX: 705, zoneX: 602.5, y: 300, sourceLabel: "C", nodeLabel: "D", singleSplitter: true },
      { id: "de", label: "D-E", sourceX: 705, nodeX: 910, zoneX: 807.5, y: 300, sourceLabel: "D", nodeLabel: "E", singleSplitter: true }
    ],
    splitters: [
      { label: "AB", channelId: "ab", role: "single", x: 150, direction: 1, phase: 0, phaseReferenceX: 150 },
      { label: "BC", channelId: "bc", role: "single", x: 355, direction: 1, phase: 0, phaseReferenceX: 355 },
      { label: "CD", channelId: "cd", role: "single", x: 560, direction: 1, phase: 0, phaseReferenceX: 560 },
      { label: "DE", channelId: "de", role: "single", x: 765, direction: 1, phase: 0, phaseReferenceX: 765 }
    ]
  }
];
const levels = [
  {
    name: "The First Escape",
    spawn: { x: 95, y: 490 },
    door: { x: 900, y: 432, width: 58, height: 104 },
    gears: [],
    coils: [],
    cogs: [{ x: 122, y: 176, radius: 70, speed: 0.18 }, { x: 885, y: 145, radius: 49, speed: -0.29 }, { x: 812, y: 520, radius: 37, speed: 0.42 }],
    platforms: [{ x: 420, y: 420, width: 160 }],
    barriers: [{ id: "escapement-gate", x: 920, y: 80, width: 20, height: 480 }],
    blocks: [],
    levers: [{ id: "gate-lever", x: 790, y: 520, label: "ESCAPEMENT GATE", barrierId: "escapement-gate" }],
    switches: [],
    pressurePlates: [],
    channels: []
  },
  {
    name: "The Rising Water Chamber",
    spawn: { x: 90, y: 500 },
    door: { x: 900, y: 432, width: 58, height: 104 },
    gears: [{ x: 350, y: 175 }, { x: 500, y: 475 }, { x: 650, y: 175 }],
    coils: [
      {
        label: "WEST COIL",
        path: [{ x: 170, y: 385 }, { x: 350, y: 385 }, { x: 350, y: 450 }, { x: 170, y: 450 }],
        speed: 72,
        direction: 1,
        radius: 18,
        warningDuration: 0.9
      },
      {
        label: "EAST COIL",
        path: [{ x: 650, y: 455 }, { x: 650, y: 385 }, { x: 840, y: 385 }, { x: 840, y: 455 }],
        speed: 88,
        direction: -1,
        radius: 18,
        warningDuration: 0.85
      }
    ],
    cogs: [{ x: 115, y: 135, radius: 55, speed: 0.28 }, { x: 500, y: 118, radius: 67, speed: -0.17 }, { x: 885, y: 135, radius: 52, speed: 0.34 }, { x: 815, y: 485, radius: 34, speed: -0.42 }],
    platforms: [
      { x: 60, y: 235, width: 80 },
      { x: 245, y: 260, width: 116 },
      { x: 405, y: 430, width: 190 },
      { x: 639, y: 260, width: 116 },
      { x: 860, y: 235, width: 80 }
    ],
    barriers: [
      { id: "west-tuner-gate", x: 310, y: 115, width: 16, height: 138 },
      { id: "east-tuner-gate", x: 674, y: 115, width: 16, height: 138 },
      { id: "node-stabilizer-gate", x: 490, y: 215, width: 20, height: 18 },
      { id: "drain-gate", x: 480, y: 385, width: 40, height: 35 },
      { id: "reservoir-gate", x: 920, y: 80, width: 20, height: 480 }
    ],
    blocks: [],
    levers: [
      { id: "lower-counterweight", x: 665, y: 500, label: "COUNTERWEIGHT", barrierId: "reservoir-gate", role: "lower-water" },
      { id: "lower-reservoir-lever", x: 785, y: 500, label: "RESERVOIR LOCK", barrierId: "reservoir-gate", role: "lower-water" }
    ],
    switches: [
      { id: "west-tuner", x: 200, y: 175, label: "WEST TUNER", barrierId: "west-tuner-gate", role: "wave-control", channelId: "west" },
      { id: "east-tuner", x: 800, y: 175, label: "EAST TUNER", barrierId: "east-tuner-gate", role: "wave-control", channelId: "east" },
      { id: "node-stabilizer", x: 500, y: 175, label: "NODE B STABILIZER", barrierId: "node-stabilizer-gate", role: "node-control" },
      { id: "surge-drain", x: 500, y: 245, label: "SURGE DRAIN", barrierId: "drain-gate", role: "drain" }
    ],
    pressurePlates: [],
    channels: [
      { x: 90, y: 355, width: 225, height: 20 },
      { x: 685, y: 355, width: 225, height: 20 },
      { x: 486, y: 380, width: 28, height: 175 },
      { x: 156, y: 397, width: 174, height: 14 },
      { x: 670, y: 397, width: 174, height: 14 },
      { x: 350, y: 444, width: 18, height: 108 },
      { x: 632, y: 444, width: 18, height: 108 }
    ]
  },
  {
    name: "The Master Clock Challenge",
    spawn: { x: 95, y: 490 },
    door: { x: 900, y: 432, width: 58, height: 104 },
    gears: [{ x: 180, y: 175 }, { x: 500, y: 480 }, { x: 820, y: 175 }],
    coils: [
      {
        label: "NORTH COIL",
        path: [{ x: 205, y: 350 }, { x: 500, y: 350 }, { x: 795, y: 350 }],
        speed: 112,
        speedVariants: [1, 1.18, 0.88],
        direction: 1,
        radius: 19,
        warningDuration: 0.7
      },
      {
        label: "CROSS COIL",
        path: [{ x: 560, y: 175 }, { x: 560, y: 325 }, { x: 560, y: 485 }],
        speed: 135,
        speedVariants: [1, 0.84, 1.22],
        direction: -1,
        radius: 19,
        warningDuration: 0.65
      },
      {
        label: "SOUTH COIL",
        path: [{ x: 235, y: 475 }, { x: 500, y: 405 }, { x: 765, y: 475 }],
        speed: 104,
        speedVariants: [1, 1.16, 0.86],
        direction: 1,
        radius: 19,
        warningDuration: 0.8
      }
    ],
    cogs: [
      { x: 115, y: 135, radius: 48, speed: 0.34 },
      { x: 315, y: 125, radius: 38, speed: -0.5 },
      { x: 500, y: 115, radius: 58, speed: 0.22 },
      { x: 685, y: 125, radius: 38, speed: -0.46 },
      { x: 885, y: 135, radius: 48, speed: 0.39 },
      { x: 500, y: 525, radius: 42, speed: -0.31 }
    ],
    platforms: [
      { x: 60, y: 245, width: 120 },
      { x: 820, y: 245, width: 120 },
      { x: 200, y: 390, width: 130, movement: { axis: "x", distance: 45, speed: 0.72, phase: 0 } },
      { x: 670, y: 390, width: 130, movement: { axis: "x", distance: 48, speed: 0.88, phase: 1.4 } },
      { x: 430, y: 420, width: 140, movement: { axis: "y", distance: 14, speed: 0.68, phase: 2 } }
    ],
    barriers: [
      { id: "tide-release-gate", x: 490, y: 220, width: 20, height: 42 },
      { id: "west-counterweight-gate", x: 205, y: 465, width: 50, height: 14 },
      { id: "central-escapement-gate", x: 475, y: 465, width: 50, height: 14 },
      { id: "east-counterweight-gate", x: 745, y: 465, width: 50, height: 14 },
      { id: "master-clock-gate", x: 920, y: 80, width: 20, height: 480 }
    ],
    blocks: [],
    levers: [
      { id: "west-counterweight", x: 230, y: 510, label: "WEST COUNTERWEIGHT", barrierId: "west-counterweight-gate", role: "lower-water", sequenceOrder: 1 },
      { id: "central-escapement", x: 500, y: 510, label: "CENTRAL ESCAPEMENT", barrierId: "central-escapement-gate", role: "lower-water", sequenceOrder: 2 },
      { id: "east-counterweight", x: 770, y: 510, label: "EAST COUNTERWEIGHT", barrierId: "east-counterweight-gate", role: "lower-water", sequenceOrder: 3 }
    ],
    switches: [
      { id: "tide-release", x: 500, y: 180, label: "TIDE RELEASE", barrierId: "tide-release-gate", role: "drain", hidden: true },
      { id: "master-ignition", x: 850, y: 180, label: "MASTER IGNITION", barrierId: "master-clock-gate", role: "final-master", hidden: true }
    ],
    pressurePlates: [],
    channels: [
      { x: 82, y: 286, width: 208, height: 14 },
      { x: 292, y: 286, width: 208, height: 14 },
      { x: 502, y: 286, width: 208, height: 14 },
      { x: 712, y: 286, width: 208, height: 14 },
      { x: 105, y: 402, width: 195, height: 14 },
      { x: 700, y: 402, width: 195, height: 14 },
      { x: 355, y: 458, width: 290, height: 12 },
      { x: 178, y: 420, width: 16, height: 125 },
      { x: 806, y: 420, width: 16, height: 125 }
    ],
    waveSequence: ["cd", "ab", "de", "bc"]
  }
];

let gameState = "loading";
let currentLevel = 0;
let levelGears = [];
let waveSplitters = [];
let waveChannels = [];
let waveChannelAwards = new Set();
let roomBarriers = [];
let roomBlocks = [];
let roomPlatforms = [];
let roomLevers = [];
let roomSwitches = [];
let roomPressurePlates = [];
let roomCoils = [];
let wavePuzzleComplete = false;
let waveScore = 0;
let completedLevelScore = 0;
let tutorialStep = 0;
let selectedSplitter = 0;
let draggingSplitter = -1;
let previousFrameTime = 0;
let elapsedTime = 0;
let waterLevel = 0;
let waterRiseTimer = 0;
let waterDraining = false;
let health = MAX_HEALTH;
let invulnerabilityTimer = 0;
let damageFlash = 0;
let respawnTimer = 0;
let masterSequenceTimer = 0;
let masterSequenceTimerActive = false;
let finalActivationTimer = 0;
let instructionsVisible = false;
let pausedGameState = "playing";
const MASTER_SEQUENCE_SECONDS = 75;
const MAX_PARTICLES = 180;
const visualParticles = [];
let screenShakeTimer = 0;
let screenShakeDuration = 0;
let screenShakeStrength = 0;
let transitionFadeTimer = 0;
let transitionFadeDuration = 0.65;
let puzzleGlowTimer = 0;
let playerMoving = false;
let playerFacing = 1;
let playerStepTimer = 0;
let finalParticleStage = -1;

function currentRoom() {
  return levels[currentLevel];
}

function spawnParticles(x, y, count, options) {
  const settings = options || {};
  const colors = settings.colors || ["#f5d17c", "#fff1bd", "#89efff"];
  const baseAngle = settings.angle === undefined ? 0 : settings.angle;
  const spread = settings.spread === undefined ? Math.PI * 2 : settings.spread;
  const speed = settings.speed === undefined ? 95 : settings.speed;
  const life = settings.life === undefined ? 0.65 : settings.life;
  const shape = settings.shape || "spark";
  for (let index = 0; index < count && visualParticles.length < MAX_PARTICLES; index += 1) {
    const angle = baseAngle + (Math.random() - 0.5) * spread;
    const particleSpeed = speed * (0.45 + Math.random() * 0.75);
    const particleLife = life * (0.72 + Math.random() * 0.56);
    visualParticles.push({
      x,
      y,
      vx: Math.cos(angle) * particleSpeed,
      vy: Math.sin(angle) * particleSpeed - (settings.lift || 0),
      gravity: settings.gravity === undefined ? 100 : settings.gravity,
      drag: settings.drag === undefined ? 0.985 : settings.drag,
      life: particleLife,
      maxLife: particleLife,
      size: (settings.size || 3) * (0.65 + Math.random() * 0.8),
      color: colors[Math.floor(Math.random() * colors.length)],
      shape,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 9,
      growth: settings.growth || 0
    });
  }
}

function spawnParticleRing(x, y, color, life, radius) {
  if (visualParticles.length >= MAX_PARTICLES) return;
  visualParticles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    gravity: 0,
    drag: 1,
    life,
    maxLife: life,
    size: radius,
    color,
    shape: "ring",
    rotation: 0,
    spin: 0,
    growth: radius
  });
}

function spawnSparkBurst(x, y, count, color) {
  spawnParticles(x, y, count, {
    colors: [color || "#ffd77d", "#fff2c4", "#86f5ff"],
    speed: 105,
    life: 0.55,
    size: 3,
    gravity: 75,
    shape: "spark"
  });
  spawnParticleRing(x, y, color || "#8ff8ff", 0.42, 18);
}

function triggerScreenShake(strength, duration) {
  if (duration >= screenShakeTimer) {
    screenShakeTimer = duration;
    screenShakeDuration = duration;
  }
  screenShakeStrength = Math.max(screenShakeStrength, strength);
}

function beginLevelTransition() {
  transitionFadeDuration = 0.72;
  transitionFadeTimer = transitionFadeDuration;
  triggerScreenShake(2, 0.28);
}

function cameraShakeOffset() {
  if (screenShakeTimer <= 0) return { x: 0, y: 0 };
  const amount = screenShakeStrength * (screenShakeTimer / screenShakeDuration);
  return {
    x: Math.sin(elapsedTime * 47) * amount,
    y: Math.cos(elapsedTime * 39) * amount * 0.62
  };
}

function updateVisualEffects(deltaTime) {
  screenShakeTimer = Math.max(0, screenShakeTimer - deltaTime);
  if (screenShakeTimer === 0) screenShakeStrength = 0;
  transitionFadeTimer = Math.max(0, transitionFadeTimer - deltaTime);
  puzzleGlowTimer = Math.max(0, puzzleGlowTimer - deltaTime);
  for (let index = visualParticles.length - 1; index >= 0; index -= 1) {
    const particle = visualParticles[index];
    particle.life -= deltaTime;
    if (particle.life <= 0) {
      visualParticles.splice(index, 1);
      continue;
    }
    particle.x += particle.vx * deltaTime;
    particle.y += particle.vy * deltaTime;
    particle.vy += particle.gravity * deltaTime;
    particle.vx *= Math.pow(particle.drag, deltaTime * 60);
    particle.vy *= Math.pow(particle.drag, deltaTime * 60);
    particle.rotation += particle.spin * deltaTime;
  }
  roomLevers.forEach((lever) => {
    const targetAngle = lever.activated ? -0.72 : 0.72;
    lever.angle += (targetAngle - lever.angle) * Math.min(1, deltaTime * 12);
    lever.sparkTimer = Math.max(0, lever.sparkTimer - deltaTime);
  });
  roomSwitches.forEach((item) => {
    item.sparkTimer = Math.max(0, item.sparkTimer - deltaTime);
  });
}

function drawParticles() {
  if (visualParticles.length === 0) return;
  context.save();
  for (const particle of visualParticles) {
    const progress = 1 - particle.life / particle.maxLife;
    const fade = Math.max(0, 1 - progress);
    context.globalAlpha = fade * fade;
    context.strokeStyle = particle.color;
    context.fillStyle = particle.color;
    if (particle.shape === "ring") {
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size + particle.growth * progress, 0, Math.PI * 2);
      context.stroke();
    } else if (particle.shape === "bubble") {
      context.lineWidth = 1.2;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * (0.6 + progress * 0.7), 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(particle.x - particle.size * 0.25, particle.y - particle.size * 0.25, 1, 0, Math.PI * 2);
      context.fill();
    } else if (particle.shape === "drop") {
      const direction = Math.atan2(particle.vy, particle.vx) + Math.PI / 2;
      context.beginPath();
      context.ellipse(particle.x, particle.y, particle.size * 0.62, particle.size * 1.2, direction, 0, Math.PI * 2);
      context.fill();
    } else if (particle.shape === "spark") {
      context.lineWidth = Math.max(1, particle.size * fade);
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x - particle.vx * 0.045, particle.y - particle.vy * 0.045);
      context.stroke();
    } else {
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * fade, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

function drawCompletionGlow() {
  if (puzzleGlowTimer <= 0) return;
  const pulse = 0.5 + Math.sin(elapsedTime * 8) * 0.5;
  const radius = 44 + pulse * 18;
  const glow = context.createRadialGradient(player.x, player.y, 3, player.x, player.y, radius);
  glow.addColorStop(0, `rgba(169, 255, 222, ${0.22 * puzzleGlowTimer})`);
  glow.addColorStop(1, "rgba(102, 247, 215, 0)");
  context.fillStyle = glow;
  context.fillRect(player.x - radius, player.y - radius, radius * 2, radius * 2);
}

function drawTransitionVeil() {
  if (transitionFadeTimer <= 0) return;
  const alpha = transitionFadeTimer / transitionFadeDuration;
  context.save();
  context.fillStyle = `rgba(7, 7, 17, ${alpha})`;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.globalAlpha = Math.sin(alpha * Math.PI) * 0.24;
  context.fillStyle = "#71e5f4";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.restore();
}

function setLevel(index) {
  const previousLevel = currentLevel;
  currentLevel = index;
  if (previousLevel !== index) audioSystem.selectTrack(index);
  player.x = currentRoom().spawn.x;
  player.y = currentRoom().spawn.y;
  player.jumpHeight = 0;
  player.jumpVelocity = 0;
  levelGears = currentRoom().gears.map((gear) => ({ ...gear, collected: false }));
  const waveLayout = wavePuzzleLayouts[index];
  waveChannels = waveLayout ? waveLayout.channels.map((channel) => ({ ...channel })) : [];
  waveSplitters = waveLayout ? waveLayout.splitters.map((splitter) => ({ ...splitter })) : [];
  waveChannelAwards = new Set();
  wavePuzzleComplete = false;
  roomBarriers = currentRoom().barriers.map((barrier) => ({ ...barrier, open: false }));
  roomBlocks = currentRoom().blocks.map((block) => ({ ...block }));
  roomPlatforms = currentRoom().platforms.map((platform) => ({
    ...platform,
    baseX: platform.x,
    baseY: platform.y
  }));
  roomLevers = currentRoom().levers.map((lever) => ({
    ...lever,
    activated: false,
    angle: 0.72,
    sparkTimer: 0
  }));
  roomSwitches = currentRoom().switches.map((item) => ({ ...item, activated: false, sparkTimer: 0 }));
  roomPressurePlates = currentRoom().pressurePlates.map((plate) => ({ ...plate, pressed: false }));
  roomCoils = currentRoom().coils.map((coil) => {
    const path = coil.path.map((point) => ({ ...point }));
    const segmentIndex = coil.direction === 1 ? 0 : path.length - 1;
    return {
      ...coil,
      path,
      segmentIndex,
      x: path[segmentIndex].x,
      y: path[segmentIndex].y,
      speedVariantIndex: 0,
      warningTimer: 0,
      warningPending: false
    };
  });
  if (index === 0) tutorialStep = 0;
  waterLevel = 0;
  waterRiseTimer = 0;
  waterDraining = false;
  health = MAX_HEALTH;
  invulnerabilityTimer = 0;
  damageFlash = 0;
  respawnTimer = 0;
  masterSequenceTimer = 0;
  masterSequenceTimerActive = false;
  finalActivationTimer = 0;
  finalParticleStage = -1;
  selectedSplitter = 0;
  draggingSplitter = -1;
  visualParticles.length = 0;
  screenShakeTimer = 0;
  screenShakeDuration = 0;
  screenShakeStrength = 0;
  transitionFadeTimer = 0;
  puzzleGlowTimer = 0;
  playerMoving = false;
  playerStepTimer = 0;
}

function getWaveChannel(id) {
  return waveChannels.find((channel) => channel.id === id);
}

function getSplittersForChannel(channel) {
  return waveSplitters
    .filter((splitter) => splitter.channelId === channel.id)
    .sort((first, second) => first.x - second.x);
}

function getSplitterChannel(splitter) {
  return getWaveChannel(splitter.channelId);
}

function waterSurfaceY() {
  return HEIGHT - 25 - (waterLevel * 2.6);
}

function playerIsUnderwater() {
  return (currentLevel === 1 || currentLevel === 2)
    && waterLevel > 0
    && player.y > waterSurfaceY();
}

function isLowerLeverSubmerged(lever) {
  const lowerLevers = lever
    ? [lever]
    : roomLevers.filter((item) => item.role === "lower-water");
  return lowerLevers.some((item) => waterSurfaceY() <= item.y);
}

function updateWaterSystem(deltaTime) {
  if (currentLevel !== 1 && currentLevel !== 2) return;
  if (waterDraining) {
    waterLevel = Math.max(0, waterLevel - 18 * deltaTime);
    return;
  }

  waterRiseTimer += deltaTime;
  while (waterRiseTimer >= 10 && waterLevel < 84) {
    waterRiseTimer -= 10;
    waterLevel = Math.min(84, waterLevel + 12);
    const surface = waterSurfaceY();
    spawnParticles(Math.random() * WIDTH, surface, 12, {
      colors: ["#9af4ff", "#58c9ed", "#d4fbff"],
      angle: -Math.PI / 2,
      spread: 1.65,
      speed: 58,
      lift: 24,
      gravity: 155,
      life: 0.6,
      size: 3,
      shape: "drop"
    });
    audioSystem.play("water-rise");
  }
}

function updateCoils(deltaTime) {
  roomCoils.forEach((coil) => {
    if (coil.warningTimer > 0) {
      coil.warningTimer = Math.max(0, coil.warningTimer - deltaTime);
      if (coil.warningTimer === 0 && coil.warningPending) {
        coil.direction *= -1;
        audioSystem.play("coil-reverse");
        if (coil.speedVariants) {
          coil.speedVariantIndex = (coil.speedVariantIndex + 1) % coil.speedVariants.length;
        }
        coil.warningPending = false;
      }
      return;
    }

    const speedMultiplier = coil.speedVariants ? coil.speedVariants[coil.speedVariantIndex] : 1;
    let remainingDistance = coil.speed * speedMultiplier * deltaTime;
    while (remainingDistance > 0) {
      const nextIndex = coil.segmentIndex + coil.direction;
      if (nextIndex < 0 || nextIndex >= coil.path.length) {
        coil.warningTimer = coil.warningDuration;
        coil.warningPending = true;
        audioSystem.play("coil-warning");
        break;
      }
      const target = coil.path[nextIndex];
      const distance = Math.hypot(target.x - coil.x, target.y - coil.y);
      if (distance <= remainingDistance) {
        coil.x = target.x;
        coil.y = target.y;
        coil.segmentIndex = nextIndex;
        remainingDistance -= distance;
        if (nextIndex === 0 || nextIndex === coil.path.length - 1) {
          coil.warningTimer = coil.warningDuration;
          coil.warningPending = true;
          audioSystem.play("coil-warning");
          break;
        }
      } else {
        const progress = remainingDistance / distance;
        coil.x += (target.x - coil.x) * progress;
        coil.y += (target.y - coil.y) * progress;
        remainingDistance = 0;
      }
    }
  });
}

function updateMovingPlatforms() {
  roomPlatforms.forEach((platform) => {
    if (!platform.movement) return;
    const { axis, distance, speed, phase } = platform.movement;
    const basePosition = axis === "x" ? platform.baseX : platform.baseY;
    const position = basePosition + Math.sin(elapsedTime * speed + phase) * distance;
    platform[axis] = position;
    if (!circleRectangleCollision(player, {
      x: platform.x,
      y: platform.y,
      width: platform.width,
      height: 24
    })) return;

    const candidates = [
      { axis: "x", value: platform.x - player.radius },
      { axis: "x", value: platform.x + platform.width + player.radius },
      { axis: "y", value: platform.y - player.radius },
      { axis: "y", value: platform.y + 24 + player.radius }
    ].sort((first, second) => Math.abs(player[first.axis] - first.value) - Math.abs(player[second.axis] - second.value));
    const solids = getSolidRectangles();
    const safePosition = candidates.find((candidate) => {
      const nextPlayer = { ...player, [candidate.axis]: candidate.value };
      return nextPlayer.x >= 36
        && nextPlayer.x <= WIDTH - 36
        && nextPlayer.y >= 82
        && nextPlayer.y <= HEIGHT - 40
        && !solids.some((rectangle) => circleRectangleCollision(nextPlayer, rectangle));
    });
    if (safePosition) player[safePosition.axis] = safePosition.value;
  });
}

function respawnPlayer() {
  player.x = currentRoom().spawn.x;
  player.y = currentRoom().spawn.y;
  player.jumpHeight = 0;
  player.jumpVelocity = 0;
  keysDown.clear();
  health = MAX_HEALTH;
  respawnTimer = 0;
  invulnerabilityTimer = 2;
  damageFlash = 0;
  gameMessage.textContent = "Respawned with full integrity. Coil paths stay active—watch for their warning flashes.";
}

function takeCoilDamage(coil) {
  if (invulnerabilityTimer > 0 || respawnTimer > 0) return;
  health = Math.max(0, health - 1);
  spawnParticles(player.x, player.y - player.jumpHeight, 14, {
    colors: ["#ff806e", "#ffd18b", "#fff0d3"],
    speed: 145,
    lift: 18,
    life: 0.42,
    gravity: 115,
    size: 3
  });
  triggerScreenShake(health === 0 ? 6 : 3.2, 0.32);
  audioSystem.play("impact");
  damageFlash = 0.38;
  if (health === 0) {
    respawnTimer = 1.1;
    gameMessage.textContent = `${coil.label} ruptured the mainspring. Respawning at the chamber entrance...`;
    return;
  }
  invulnerabilityTimer = 1.6;
  gameMessage.textContent = `${coil.label} hit! Integrity ${health}/${MAX_HEALTH}. Briefly invulnerable—hop or move clear.`;
}

function updateMasterSequenceTimer(deltaTime) {
  if (!masterSequenceTimerActive) return;
  masterSequenceTimer = Math.max(0, masterSequenceTimer - deltaTime);
  if (masterSequenceTimer > 0) return;
  masterSequenceTimerActive = false;
  roomLevers.forEach((lever) => {
    lever.activated = false;
  });
  gameMessage.textContent = "The timing window closed. Counterweights reset; the solved ripples and tide release remain stable. Try the lever sequence again.";
}

function rectangleOverlap(first, second) {
  return first.x < second.x + second.width
    && first.x + first.width > second.x
    && first.y < second.y + second.height
    && first.y + first.height > second.y;
}

function circleRectangleCollision(circle, rectangle) {
  const nearestX = clamp(circle.x, rectangle.x, rectangle.x + rectangle.width);
  const nearestY = clamp(circle.y, rectangle.y, rectangle.y + rectangle.height);
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;
  return dx * dx + dy * dy < circle.radius * circle.radius;
}

function circleCircleCollision(first, second) {
  const radius = first.radius + second.radius;
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  return dx * dx + dy * dy < radius * radius;
}

function doorUnlocked() {
  return levelGears.every((gear) => gear.collected)
    && (currentLevel !== 0 || wavePuzzleComplete)
    && (currentLevel !== 1 || (
      wavePuzzleComplete
      && roomSwitches.every((item) => item.activated)
      && waterDraining
      && waterLevel <= 12
      && roomLevers.every((lever) => lever.activated)
    ))
    && (currentLevel !== 2 || (
      wavePuzzleComplete
      && roomLevers.every((lever) => lever.activated)
      && roomSwitches.some((item) => item.role === "final-master" && item.activated)
      && waterDraining
      && waterLevel <= 12
    ))
    && roomBarriers.every((barrier) => barrier.open);
}

function getSolidRectangles() {
  const rectangles = roomPlatforms.map((platform) => ({
    x: platform.x,
    y: platform.y,
    width: platform.width,
    height: 24
  }));
  roomBarriers.forEach((barrier) => {
    if (!barrier.open) rectangles.push(barrier);
  });
  roomLevers.forEach((lever) => {
    rectangles.push({ x: lever.x - 9, y: lever.y - 12, width: 18, height: 24 });
  });
  roomSwitches.forEach((item) => {
    rectangles.push({ x: item.x - 14, y: item.y - 8, width: 28, height: 16 });
  });
  if (!doorUnlocked()) rectangles.push(currentRoom().door);
  return rectangles;
}

function canMoveBlock(block, axis, distance) {
  const next = { ...block, [axis]: block[axis] + distance };
  if (next.x < 36 || next.x + next.width > WIDTH - 36
    || next.y < 82 || next.y + next.height > HEIGHT - 40) return false;
  if (getSolidRectangles().some((rectangle) => rectangleOverlap(next, rectangle))) return false;
  if (roomBlocks.some((other) => other !== block && rectangleOverlap(next, other))) return false;
  for (let index = 0; index < waveSplitters.length; index += 1) {
    const channel = getSplitterChannel(waveSplitters[index]);
    if (!channel) throw new Error(`Missing wave channel for splitter ${waveSplitters[index].label}.`);
    if (circleRectangleCollision(
      { x: waveSplitters[index].x, y: channel.y, radius: 21 },
      next
    )) return false;
  }
  return true;
}

function movePlayerAxis(axis, distance) {
  if (!distance) return;
  const minimum = axis === "x" ? 36 : 82;
  const maximum = axis === "x" ? WIDTH - 36 : HEIGHT - 40;
  const start = player[axis];
  player[axis] = clamp(start + distance, minimum, maximum);
  const moved = player[axis] - start;
  if (!moved) return;
  const direction = Math.sign(moved);

  for (const block of roomBlocks) {
    if (!circleRectangleCollision(player, block)) continue;
    const penetration = axis === "x"
      ? direction > 0
        ? player.x + player.radius - block.x
        : block.x + block.width - (player.x - player.radius)
      : direction > 0
        ? player.y + player.radius - block.y
        : block.y + block.height - (player.y - player.radius);
    if (penetration > 0 && canMoveBlock(block, axis, direction * (penetration + 0.25))) {
      block[axis] += direction * (penetration + 0.25);
    } else {
      player[axis] = direction > 0
        ? (axis === "x" ? block.x - player.radius : block.y - player.radius)
        : (axis === "x" ? block.x + block.width + player.radius : block.y + block.height + player.radius);
    }
  }

  for (const rectangle of getSolidRectangles()) {
    if (!circleRectangleCollision(player, rectangle)) continue;
    player[axis] = direction > 0
      ? (axis === "x" ? rectangle.x - player.radius : rectangle.y - player.radius)
      : (axis === "x" ? rectangle.x + rectangle.width + player.radius : rectangle.y + rectangle.height + player.radius);
  }

  for (let index = 0; index < waveSplitters.length; index += 1) {
    const splitter = waveSplitters[index];
    const channel = getSplitterChannel(splitter);
    if (!channel) throw new Error(`Missing wave channel for splitter ${splitter.label}.`);
    const obstacle = { x: splitter.x, y: channel.y, radius: 21 };
    if (!circleCircleCollision(player, obstacle)) continue;
    player[axis] = direction > 0
      ? obstacle[axis] - player.radius - obstacle.radius
      : obstacle[axis] + player.radius + obstacle.radius;
  }

  player[axis] = clamp(player[axis], minimum, maximum);
}

function nearbyInteractable() {
  const options = [
    ...roomLevers.map((item) => ({ ...item, kind: "lever" })),
    ...roomSwitches.map((item) => ({ ...item, kind: "switch" }))
  ];
  let closest = null;
  let closestDistance = player.radius + 53;
  options.forEach((item) => {
    const distance = Math.hypot(player.x - item.x, player.y - item.y);
    if (distance < closestDistance) {
      closest = item;
      closestDistance = distance;
    }
  });
  return closest;
}

function animateMechanismActivation(item, sound, intensity) {
  item.sparkTimer = 0.48;
  spawnSparkBurst(item.x, item.y, sound === "master-activation" ? 24 : 10,
    sound === "master-activation" ? "#8ff8e1" : "#ffd77d");
  triggerScreenShake(intensity, sound === "master-activation" ? 0.7 : 0.22);
  audioSystem.play(sound);
}

function activateNearbyInteractable() {
  const nearby = nearbyInteractable();
  if (!nearby) return false;
  const liveObject = nearby.kind === "lever"
    ? roomLevers.find((item) => item.id === nearby.id)
    : roomSwitches.find((item) => item.id === nearby.id);
  const barrier = roomBarriers.find((item) => item.id === nearby.barrierId);
  if (!liveObject || !barrier) {
    throw new Error(`Missing mechanical connection for ${nearby.id}.`);
  }

  if (currentLevel === 1 && nearby.kind === "switch") {
    if (nearby.role === "wave-control") {
      const channel = getWaveChannel(nearby.channelId);
      if (!channel || !isWaveChannelCancelled(channel)) {
        gameMessage.textContent = `Tune the ${nearby.channelId} channel below 0.20 before activating this control.`;
        return true;
      }
    } else if (nearby.role === "node-control") {
      const tunersReady = roomSwitches
        .filter((item) => item.role === "wave-control")
        .every((item) => item.activated);
      if (!wavePuzzleComplete || !tunersReady) {
        gameMessage.textContent = "Cancel both channels and synchronize the west and east tuners before stabilizing Node B.";
        return true;
      }
    } else if (nearby.role === "drain") {
      const controlsReady = roomSwitches
        .filter((item) => item.role !== "drain")
        .every((item) => item.activated);
      if (!wavePuzzleComplete || !controlsReady) {
        gameMessage.textContent = "Cancel both channels, activate both tuners, and stabilize Node B before releasing the drain.";
        return true;
      }
    }
  }

  if (currentLevel === 2 && nearby.kind === "switch") {
    if (nearby.role === "drain" && !wavePuzzleComplete) {
      gameMessage.textContent = "Cancel all four destructive ripples in sequence before releasing the hidden tide lock.";
      return true;
    }
    if (nearby.role === "final-master") {
      const drainSwitch = roomSwitches.find((item) => item.role === "drain");
      if (!wavePuzzleComplete || !drainSwitch || !drainSwitch.activated) {
        gameMessage.textContent = "The master ignition is dormant. Cancel the ripples and release the tide lock first.";
        return true;
      }
      if (waterLevel > 12 || roomLevers.some((lever) => !lever.activated)) {
        gameMessage.textContent = "The master ignition needs dry waterworks and all three counterweights set in order.";
        return true;
      }
      if (levelGears.some((gear) => !gear.collected)) {
        gameMessage.textContent = "Recover all three clock gears before attempting the master ignition.";
        return true;
      }
      if (!masterSequenceTimerActive || masterSequenceTimer <= 0) {
        gameMessage.textContent = "The counterweight timing window has closed. Reset the three levers in sequence.";
        return true;
      }
    }
  }

  if (nearby.kind === "lever") {
    if (currentLevel === 0 && !wavePuzzleComplete) {
      tutorialStep = 3;
      gameMessage.textContent = "The exit lever is locked. Cancel the waves first.";
      return true;
    }
    if (currentLevel === 1) {
      const drainSwitch = roomSwitches.find((item) => item.role === "drain");
      if (!drainSwitch || !drainSwitch.activated || !waterDraining) {
        gameMessage.textContent = "The lower lever is locked. Solve both wave channels and release the surge drain.";
        return true;
      }
      if (isLowerLeverSubmerged(liveObject)) {
        gameMessage.textContent = "The lower lever is submerged. Wait for the surge drain to lower the water.";
        return true;
      }
    }
    if (currentLevel === 2) {
      const drainSwitch = roomSwitches.find((item) => item.role === "drain");
      if (!wavePuzzleComplete || !drainSwitch || !drainSwitch.activated || !waterDraining) {
        gameMessage.textContent = "Cancel the ripple sequence and release the hidden tide lock before touching the lower levers.";
        return true;
      }
      if (isLowerLeverSubmerged(liveObject)) {
        gameMessage.textContent = "The counterweight is submerged. Wait for the master tide to recede.";
        return true;
      }
      const expectedLever = roomLevers.find((lever) => !lever.activated);
      if (expectedLever && expectedLever.id !== liveObject.id) {
        gameMessage.textContent = `Sequence lock: pull ${expectedLever.label} next.`;
        return true;
      }
      if (!masterSequenceTimerActive) {
        masterSequenceTimer = MASTER_SEQUENCE_SECONDS;
        masterSequenceTimerActive = true;
      }
      liveObject.activated = true;
      animateMechanismActivation(liveObject, "mechanism-click", 2);
      barrier.open = true;
      const remainingLevers = roomLevers.filter((lever) => !lever.activated);
      gameMessage.textContent = remainingLevers.length > 0
        ? `${liveObject.label} engaged. Pull ${remainingLevers[0].label} next · ${Math.ceil(masterSequenceTimer)}s remain.`
        : `All counterweights set. Activate the hidden master ignition within ${Math.ceil(masterSequenceTimer)} seconds.`;
      return true;
    }
    liveObject.activated = true;
    animateMechanismActivation(liveObject, "mechanism-click", 1.8);
    barrier.open = true;
    if (currentLevel === 0) {
      tutorialStep = 5;
      gameMessage.textContent = "Exit lever activated. The door is open—reach it to finish The First Escape.";
    } else if (currentLevel === 1) {
      const allLeversActivated = roomLevers.every((lever) => lever.activated);
      gameMessage.textContent = allLeversActivated
        ? "Both lower levers are set. Wait for the water to fall below 12%, then reach the exit."
        : `${nearby.label} set. Pull the other lower lever while the chamber is dry.`;
    } else {
      gameMessage.textContent = `${nearby.label} released. The mechanical gate retracts.`;
    }
  } else if (currentLevel === 1) {
    liveObject.activated = true;
    animateMechanismActivation(liveObject, "mechanism-click", 1.8);
    barrier.open = true;
    if (nearby.role === "drain") {
      waterDraining = true;
      waterRiseTimer = 0;
      audioSystem.play("water-drain");
      gameMessage.textContent = "Surge drain released. Water is falling—wait until the lower lever is clear.";
    } else if (nearby.role === "node-control") {
      gameMessage.textContent = "Node B stabilized. The central gate retracts—reach the surge drain.";
    } else {
      gameMessage.textContent = `${nearby.label} synchronized. Its wave gate retracts.`;
    }
  } else if (currentLevel === 2) {
    liveObject.activated = true;
    animateMechanismActivation(
      liveObject,
      nearby.role === "final-master" ? "master-activation" : "mechanism-click",
      nearby.role === "final-master" ? 7 : 2
    );
    barrier.open = true;
    if (nearby.role === "drain") {
      waterDraining = true;
      waterRiseTimer = 0;
      audioSystem.play("water-drain");
      gameMessage.textContent = "Hidden tide release engaged. Water is falling—wait until all three counterweights are dry.";
    } else if (nearby.role === "final-master") {
      masterSequenceTimerActive = false;
      finalActivationTimer = 0;
      finalParticleStage = -1;
      gameState = "final-activation";
      spawnParticleRing(WIDTH / 2, HEIGHT / 2, "#f5d17c", 1.1, 84);
      startButton.disabled = true;
      gameMessage.textContent = "The Master Clock is turning. Hold fast...";
    }
  } else {
    liveObject.activated = !liveObject.activated;
    barrier.open = liveObject.activated;
    gameMessage.textContent = liveObject.activated
      ? `${nearby.label} engaged. The mechanical gate retracts.`
      : `${nearby.label} disengaged. The mechanical gate closes.`;
  }
  return true;
}

function updatePressurePlates() {
  roomPressurePlates.forEach((plate) => {
    const pressed = circleRectangleCollision(player, plate)
      || roomBlocks.some((block) => rectangleOverlap(block, plate));
    if (pressed === plate.pressed) return;
    plate.pressed = pressed;
    const barrier = roomBarriers.find((item) => item.id === plate.barrierId);
    if (!barrier) throw new Error(`Missing barrier for pressure plate ${plate.id}.`);
    barrier.open = pressed;
    gameMessage.textContent = pressed
      ? "Pressure switch engaged. The reservoir gate retracts."
      : "Pressure switch released. The reservoir gate closes.";
  });
}

function getWaveInterference(channel, time) {
  const waveNumber = (Math.PI * 2) / waveModel.wavelength;
  const angularFrequency = Math.PI * 2 * waveModel.frequency;
  const splitters = getSplittersForChannel(channel);
  const [splitterA, splitterB] = splitters;
  if (channel.singleSplitter) {
    if (!splitterA || splitterB) {
      throw new Error(`Wave channel ${channel.id} must have exactly one splitter.`);
    }
    const phaseA = waveNumber * (channel.zoneX - channel.sourceX) - angularFrequency * time
      + (splitterA.phase * Math.PI) / 180
      + waveNumber * (splitterA.x - splitterA.phaseReferenceX);
    const phaseB = waveNumber * (channel.nodeX - channel.zoneX) - angularFrequency * time
      + (channel.reflectedPhase || 0);
    const incomingAmplitude = splitterA.direction === 1 ? waveModel.amplitude : 0;
    const amplitude = Math.sqrt(
      incomingAmplitude ** 2
      + waveModel.amplitude ** 2
      + 2 * incomingAmplitude * waveModel.amplitude * Math.cos(phaseB - phaseA)
    );
    return { amplitude, phaseA, phaseB };
  }
  if (!splitterA || !splitterB) {
    throw new Error(`Wave channel ${channel.id} must have exactly two splitters.`);
  }
  const phaseA = waveNumber * (channel.zoneX - channel.sourceX) - angularFrequency * time
    + (splitterA.phase * Math.PI) / 180
    + waveNumber * (splitterA.x - splitterA.phaseReferenceX);
  const phaseB = waveNumber * (channel.nodeX - channel.zoneX) - angularFrequency * time
    + (splitterB.phase * Math.PI) / 180
    + waveNumber * (splitterB.x - splitterB.phaseReferenceX);
  const incomingAmplitude = splitterA.direction === 1 ? waveModel.amplitude : 0;
  const counterWaveAmplitude = splitterB.direction === -1 ? waveModel.amplitude : 0;
  const amplitude = Math.sqrt(
    incomingAmplitude ** 2
    + counterWaveAmplitude ** 2
    + 2 * incomingAmplitude * counterWaveAmplitude * Math.cos(phaseB - phaseA)
  );
  return { amplitude, phaseA, phaseB };
}

function isWaveChannelCancelled(channel) {
  const splitters = getSplittersForChannel(channel);
  if (channel.singleSplitter) {
    const [splitter] = splitters;
    return Boolean(
      splitter
      && splitters.length === 1
      && splitter.direction === 1
      && getWaveInterference(channel, elapsedTime).amplitude <= waveModel.cancellationThreshold
    );
  }
  const [splitterA, splitterB] = splitters;
  return Boolean(
    splitterA
    && splitterB
    && splitterA.direction === 1
    && splitterB.direction === -1
    && getWaveInterference(channel, elapsedTime).amplitude <= waveModel.cancellationThreshold
  );
}

function isWavePuzzleSolved() {
  return waveChannels.length > 0
    && waveChannels.every((channel) => waveChannelAwards.has(channel.id));
}

function evaluateWavePuzzle() {
  if (currentLevel > 2 || waveChannels.length === 0) return;
  if (currentLevel === 2) {
    const nextChannelId = currentRoom().waveSequence[waveChannelAwards.size];
    const nextChannel = getWaveChannel(nextChannelId);
    if (nextChannel && isWaveChannelCancelled(nextChannel)) {
      waveChannelAwards.add(nextChannel.id);
      waveScore += 400;
      spawnParticles(nextChannel.zoneX, nextChannel.y, 22, {
        colors: ["#92fff0", "#fff1bd", "#81dcff"],
        speed: 112,
        life: 0.72,
        lift: 20,
        gravity: 55,
        size: 3
      });
      spawnParticleRing(nextChannel.zoneX, nextChannel.y, "#90fff0", 0.55, 24);
      triggerScreenShake(2.2, 0.24);
      audioSystem.play("wave-lock");
    }
  } else {
    waveChannels.forEach((channel) => {
      if (isWaveChannelCancelled(channel) && !waveChannelAwards.has(channel.id)) {
        waveChannelAwards.add(channel.id);
        waveScore += currentLevel === 0 ? 500 : 250;
        spawnParticles(channel.zoneX, channel.y, 18, {
          colors: ["#92fff0", "#fff1bd", "#81dcff"],
          speed: 105,
          life: 0.65,
          lift: 16,
          gravity: 60,
          size: 3
        });
        spawnParticleRing(channel.zoneX, channel.y, "#90fff0", 0.52, 22);
        triggerScreenShake(2, 0.22);
        audioSystem.play("wave-lock");
      }
    });
  }
  if (!wavePuzzleComplete && isWavePuzzleSolved()) {
    wavePuzzleComplete = true;
    puzzleGlowTimer = 1.8;
    const nodes = new Set();
    waveChannels.forEach((channel) => {
      [channel.sourceX, channel.nodeX].forEach((x) => {
        if (nodes.has(x)) return;
        nodes.add(x);
        spawnParticles(x, channel.y, 8, {
          colors: ["#9affdf", "#e7ffcf", "#9af4ff"],
          speed: 78,
          life: 0.9,
          lift: 30,
          gravity: 45,
          size: 2.5
        });
      });
    });
    triggerScreenShake(3.2, 0.4);
    audioSystem.play("puzzle-complete");
    if (currentLevel === 0) tutorialStep = 4;
  }
}

function drawGearShape(x, y, radius, rotation, color, alpha) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.globalAlpha = alpha;
  context.shadowColor = color;
  context.shadowBlur = radius > 45 ? 12 : 5;
  context.fillStyle = color;
  context.strokeStyle = "#39254a";
  context.lineWidth = Math.max(1.5, radius * 0.055);
  context.beginPath();

  const teeth = 20;
  for (let tooth = 0; tooth < teeth * 2; tooth += 1) {
    const angle = (Math.PI * tooth) / teeth;
    const outerRadius = tooth % 2 === 0 ? radius : radius * 0.79;
    const px = Math.cos(angle) * outerRadius;
    const py = Math.sin(angle) * outerRadius;
    if (tooth === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(255, 222, 151, 0.78)";
  context.lineWidth = Math.max(1, radius * 0.025);
  context.beginPath();
  context.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
  context.stroke();

  for (let spoke = 0; spoke < 8; spoke += 1) {
    const angle = (Math.PI * 2 * spoke) / 8;
    context.beginPath();
    context.moveTo(Math.cos(angle) * radius * 0.25, Math.sin(angle) * radius * 0.25);
    context.lineTo(Math.cos(angle) * radius * 0.59, Math.sin(angle) * radius * 0.59);
    context.stroke();
  }
  context.fillStyle = "#2c1e39";
  context.beginPath();
  context.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#e7bb67";
  context.lineWidth = Math.max(1.5, radius * 0.045);
  context.stroke();
  context.globalAlpha = 0.82;
  context.fillStyle = "#fff0bc";
  context.shadowColor = "#ffe39b";
  context.shadowBlur = Math.min(12, radius * 0.24);
  context.beginPath();
  context.arc(radius * 0.48, -radius * 0.2, Math.max(1.5, radius * 0.055), 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawWall(time) {
  const wall = context.createLinearGradient(0, 0, 0, HEIGHT);
  wall.addColorStop(0, "#251b38");
  wall.addColorStop(0.7, "#1b172b");
  wall.addColorStop(1, "#100f1c");
  context.fillStyle = wall;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const centralGlow = context.createRadialGradient(500, 300, 30, 500, 300, 510);
  centralGlow.addColorStop(0, "rgba(93, 69, 119, 0.13)");
  centralGlow.addColorStop(1, "rgba(16, 13, 26, 0)");
  context.fillStyle = centralGlow;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.strokeStyle = "rgba(166, 130, 190, 0.075)";
  context.lineWidth = 1;
  for (let y = 44; y < 430; y += 54) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(WIDTH, y);
    context.stroke();
    const offset = (Math.floor(y / 54) % 2) * 55;
    for (let x = offset; x < WIDTH; x += 110) {
      context.beginPath();
      context.moveTo(x, y - 54);
      context.lineTo(x, y);
      context.stroke();
    }
  }

  context.fillStyle = "rgba(10, 9, 18, 0.42)";
  context.fillRect(0, 0, 21, HEIGHT);
  context.fillRect(WIDTH - 21, 0, 21, HEIGHT);
  context.strokeStyle = "rgba(209, 157, 83, 0.64)";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(21, 0);
  context.lineTo(21, HEIGHT);
  context.moveTo(WIDTH - 21, 0);
  context.lineTo(WIDTH - 21, HEIGHT);
  context.stroke();

  for (let y = 27; y < HEIGHT; y += 44) {
    drawRivet(21, y, 3);
    drawRivet(WIDTH - 21, y, 3);
  }

  const pulse = (Math.sin(time * 1.8) + 1) / 2;
  context.save();
  context.globalAlpha = 0.035 + pulse * 0.065;
  context.strokeStyle = "#8eeeff";
  context.shadowColor = "#62dfff";
  context.shadowBlur = 22;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(965, 54);
  context.lineTo(948, 78);
  context.lineTo(957, 91);
  context.lineTo(936, 118);
  context.lineTo(944, 133);
  context.stroke();
  context.restore();

  context.save();
  context.globalAlpha = 0.22;
  context.strokeStyle = "#c59b5c";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(500, 290, 142, 0, Math.PI * 2);
  context.arc(500, 290, 132, 0, Math.PI * 2);
  context.stroke();
  for (let mark = 0; mark < 60; mark += 1) {
    const angle = (Math.PI * 2 * mark) / 60;
    const inner = mark % 5 === 0 ? 144 : 148;
    context.beginPath();
    context.moveTo(500 + Math.cos(angle) * inner, 290 + Math.sin(angle) * inner);
    context.lineTo(500 + Math.cos(angle) * 153, 290 + Math.sin(angle) * 153);
    context.stroke();
  }
  context.restore();
}

function drawRivet(x, y, radius) {
  context.save();
  context.fillStyle = "#48354a";
  context.strokeStyle = "#d1a96b";
  context.lineWidth = 1;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.strokeStyle = "rgba(255, 225, 175, 0.75)";
  context.beginPath();
  context.moveTo(x - radius * 0.45, y);
  context.lineTo(x + radius * 0.45, y);
  context.stroke();
  context.restore();
}

function drawPipe(points, width) {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index][0], points[index][1]);
  }
  context.strokeStyle = "rgba(5, 6, 12, 0.7)";
  context.lineWidth = width + 8;
  context.stroke();
  context.strokeStyle = "#74452f";
  context.lineWidth = width;
  context.stroke();
  context.strokeStyle = "rgba(247, 177, 105, 0.52)";
  context.lineWidth = Math.max(2, width * 0.2);
  context.stroke();

  for (let index = 0; index < points.length; index += 1) {
    const [x, y] = points[index];
    context.fillStyle = "#bd8751";
    context.fillRect(x - width * 0.72, y - width * 0.72, width * 1.44, width * 1.44);
    drawRivet(x, y, Math.max(2, width * 0.18));
  }
  context.restore();
}

function drawPlatform(platform) {
  const { x, y, width } = platform;
  const height = 24;
  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.7)";
  context.shadowBlur = 13;
  context.shadowOffsetY = 7;
  const metal = context.createLinearGradient(x, y, x, y + height);
  metal.addColorStop(0, "#776574");
  metal.addColorStop(0.18, "#534657");
  metal.addColorStop(1, "#242231");
  context.fillStyle = metal;
  context.strokeStyle = "#d3a85e";
  context.lineWidth = 2;
  context.fillRect(x, y, width, height);
  context.strokeRect(x, y, width, height);
  context.shadowColor = "transparent";
  context.fillStyle = "rgba(238, 195, 120, 0.82)";
  context.fillRect(x + 2, y + 2, width - 4, 2);
  if (platform.movement) {
    const glintX = x + ((elapsedTime * 90 + platform.baseX) % Math.max(1, width));
    context.globalAlpha = 0.7;
    context.shadowColor = "#9ef4ff";
    context.shadowBlur = 9;
    context.fillStyle = "#b5faff";
    context.fillRect(glintX - 8, y + 2, 16, 2);
    context.shadowBlur = 0;
  }
  for (let bolt = x + 13; bolt < x + width - 8; bolt += 28) {
    drawRivet(bolt, y + height / 2 + 1, 2.5);
  }
  if (platform.movement) {
    context.textAlign = "center";
    context.font = "bold 8px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = "#b8e4ed";
    context.fillText(platform.movement.axis === "x" ? "⇆ SLIDING" : "⇅ LIFT", x + width / 2, y + 18);
  }
  context.restore();
}

function drawWaterChannel(channel, time) {
  const { x, y, width, height } = channel;
  context.save();
  context.shadowColor = "rgba(75, 211, 255, 0.42)";
  context.shadowBlur = 13;
  context.fillStyle = "#100f1b";
  context.fillRect(x - 5, y - 5, width + 10, height + 10);
  context.strokeStyle = "#b7884e";
  context.lineWidth = 3;
  context.strokeRect(x - 5, y - 5, width + 10, height + 10);
  context.shadowBlur = 0;
  const water = context.createLinearGradient(x, y, x + width, y + height);
  water.addColorStop(0, "#12506b");
  water.addColorStop(0.5, "#2589a6");
  water.addColorStop(1, "#143f61");
  context.fillStyle = water;
  context.fillRect(x, y, width, height);
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.globalAlpha = 0.58;
  context.strokeStyle = "#8ff5ff";
  context.lineWidth = 2;
  for (let ripple = 0; ripple < 4; ripple += 1) {
    const offset = ((time * (38 + ripple * 8) + ripple * 83) % (width + 60)) - 30;
    context.beginPath();
    context.moveTo(x + offset, y + height * (0.25 + ripple % 2 * 0.5));
    context.lineTo(x + offset + 26, y + height * (0.25 + ripple % 2 * 0.5));
    context.stroke();
  }
  context.globalAlpha = 0.65;
  context.shadowColor = "#72f1ff";
  context.shadowBlur = 5;
  context.lineWidth = 1.5;
  context.beginPath();
  for (let rippleX = x; rippleX <= x + width; rippleX += 8) {
    const rippleY = y + height * 0.22 + Math.sin(rippleX * 0.035 + time * 3.2) * 1.6;
    if (rippleX === x) context.moveTo(rippleX, rippleY);
    else context.lineTo(rippleX, rippleY);
  }
  context.stroke();
  context.restore();
  context.strokeStyle = "rgba(221, 193, 128, 0.9)";
  context.lineWidth = 1;
  context.strokeRect(x, y, width, height);
  context.restore();
}

function waveDisplacements(channel, x, time) {
  const waveNumber = (Math.PI * 2) / waveModel.wavelength;
  const angularFrequency = Math.PI * 2 * waveModel.frequency;
  const [splitterA, splitterB] = getSplittersForChannel(channel);
  if (channel.singleSplitter) {
    const incoming = splitterA.direction === 1
      ? waveModel.amplitude * Math.sin(
        waveNumber * (x - channel.sourceX) - angularFrequency * time
        + (splitterA.phase * Math.PI) / 180
        + waveNumber * (splitterA.x - splitterA.phaseReferenceX)
      )
      : 0;
    const counterWave = waveModel.amplitude * Math.sin(
      waveNumber * (channel.nodeX - x) - angularFrequency * time
      + (channel.reflectedPhase || 0)
    );
    return { incoming, counterWave, combined: incoming + counterWave };
  }
  const incoming = splitterA.direction === 1
    ? waveModel.amplitude * Math.sin(
      waveNumber * (x - channel.sourceX) - angularFrequency * time
      + (splitterA.phase * Math.PI) / 180
      + waveNumber * (splitterA.x - splitterA.phaseReferenceX)
    )
    : 0;
  const counterWave = splitterB.direction === -1
    ? waveModel.amplitude * Math.sin(
      waveNumber * (channel.nodeX - x) - angularFrequency * time
      + (splitterB.phase * Math.PI) / 180
      + waveNumber * (splitterB.x - splitterB.phaseReferenceX)
    )
    : 0;
  return { incoming, counterWave, combined: incoming + counterWave };
}

function drawWaveInteractions(channel, time) {
  const left = channel.sourceX + 15;
  const right = channel.nodeX - 15;
  const steps = Math.ceil((right - left) / 4);

  context.save();
  context.beginPath();
  context.rect(left, channel.y - 15, right - left, 30);
  context.clip();

  const targetAmplitude = getWaveInterference(channel, time).amplitude;
  const zoneGlow = targetAmplitude <= waveModel.cancellationThreshold
    ? "rgba(91, 255, 206, 0.19)"
    : "rgba(79, 205, 255, 0.12)";
  const zoneX = channel.zoneX;
  const zone = context.createLinearGradient(zoneX - 23, 0, zoneX + 23, 0);
  zone.addColorStop(0, "rgba(30, 114, 143, 0)");
  zone.addColorStop(0.5, zoneGlow);
  zone.addColorStop(1, "rgba(30, 114, 143, 0)");
  context.fillStyle = zone;
  context.fillRect(zoneX - 23, channel.y - 15, 46, 30);

  const paths = [
    { key: "incoming", yOffset: -4, color: "#398aff", shadow: "#3d8cff", alpha: 0.86 },
    { key: "counterWave", yOffset: 4, color: "#61efff", shadow: "#32e3ff", alpha: 0.9 },
    { key: "combined", yOffset: 0, color: targetAmplitude <= waveModel.cancellationThreshold ? "#76ffd1" : "#c5f8ff", shadow: targetAmplitude <= waveModel.cancellationThreshold ? "#54ffd5" : "#6ae9ff", alpha: 1 }
  ];

  paths.forEach((path) => {
    context.globalAlpha = path.alpha;
    context.strokeStyle = path.color;
    context.shadowColor = path.shadow;
    context.shadowBlur = path.key === "combined" ? 11 : 6;
    context.lineWidth = path.key === "combined" ? 2.2 : 1.25;
    context.beginPath();
    for (let step = 0; step <= steps; step += 1) {
      const x = left + ((right - left) * step) / steps;
      const waves = waveDisplacements(channel, x, time);
      const value = waves[path.key];
      const y = channel.y + path.yOffset + value * waveModel.pixelsPerUnit;
      if (step === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  });

  const pulseTravel = (time * 118) % (right - left);
  const incomingPulseX = left + pulseTravel;
  const incomingPulse = waveDisplacements(channel, incomingPulseX, time);
  context.globalAlpha = 0.92;
  context.fillStyle = "#e5fbff";
  context.shadowColor = "#68eaff";
  context.shadowBlur = 14;
  context.beginPath();
  context.arc(incomingPulseX, channel.y + incomingPulse.incoming * waveModel.pixelsPerUnit, 2.8, 0, Math.PI * 2);
  context.fill();

  const counterPulseX = right - ((time * 118 + 83) % (right - left));
  const counterPulse = waveDisplacements(channel, counterPulseX, time);
  context.fillStyle = "#9effff";
  context.beginPath();
  context.arc(counterPulseX, channel.y + counterPulse.counterWave * waveModel.pixelsPerUnit, 2.8, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.save();
  context.setLineDash([4, 5]);
  context.strokeStyle = targetAmplitude <= waveModel.cancellationThreshold
    ? "rgba(105, 255, 208, 0.9)"
    : "rgba(133, 216, 241, 0.8)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(zoneX, channel.y - 18);
  context.lineTo(zoneX, channel.y + 18);
  context.stroke();
  context.restore();
}

function drawWaveNode(x, y, label, active, time, direction) {
  const pulse = (Math.sin(time * 3.5) + 1) / 2;
  const color = active ? "#8ff8ff" : "#4383a0";
  context.save();
  context.translate(x, y);
  context.shadowColor = color;
  context.shadowBlur = active ? 18 + pulse * 12 : 8;
  context.fillStyle = active ? "rgba(91, 231, 255, 0.25)" : "rgba(34, 78, 105, 0.3)";
  context.strokeStyle = active ? "#a4fcff" : "#7ba2a9";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, 17 + (active ? pulse * 2 : 0), 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.fillStyle = active ? "#e5ffff" : "#96b6bd";
  context.beginPath();
  context.arc(0, 0, 5, 0, Math.PI * 2);
  context.fill();
  if (direction !== 0) {
    context.strokeStyle = active ? "#a4fcff" : "#7ba2a9";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-26 * direction, 0);
    context.lineTo(26 * direction, 0);
    context.moveTo(20 * direction, -6);
    context.lineTo(26 * direction, 0);
    context.lineTo(20 * direction, 6);
    context.stroke();
  }
  context.restore();

  context.textAlign = "center";
  context.font = "bold 10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = active ? "#bafcff" : "#a8c0c5";
  context.fillText(`NODE ${label}`, x, y - 27);
}

function drawWaveSplitter(splitter, channel, index, time) {
  const selected = index === selectedSplitter;
  const railLength = channel.nodeX - channel.sourceX;
  const pulseTravel = (time * 118 + index * 83) % railLength;
  const splitterTravel = splitter.x - channel.sourceX;
  const signalPass = Math.abs(pulseTravel - splitterTravel) < 14
    || Math.abs(railLength - pulseTravel - splitterTravel) < 14;
  context.save();
  context.strokeStyle = selected ? "rgba(255, 218, 129, 0.68)" : "rgba(210, 178, 113, 0.34)";
  context.lineWidth = selected ? 3 : 2;
  context.beginPath();
  context.moveTo(splitter.x, channel.y - 23);
  context.lineTo(splitter.x, channel.y + 23);
  context.stroke();
  if (selected) {
    context.strokeStyle = "rgba(255, 229, 163, 0.6)";
    context.beginPath();
    context.moveTo(splitter.x - 7, channel.y - 26);
    context.lineTo(splitter.x + 7, channel.y - 26);
    context.moveTo(splitter.x - 7, channel.y + 26);
    context.lineTo(splitter.x + 7, channel.y + 26);
    context.stroke();
  }
  context.restore();

  drawGearShape(
    splitter.x,
    channel.y,
    20,
    time * (splitter.direction * 0.25),
    signalPass ? "#e7c16c" : "#b38c54",
    1
  );
  context.save();
  context.translate(splitter.x, channel.y);
  context.fillStyle = "#282039";
  context.strokeStyle = signalPass ? "#9ff9ff" : "#d7b56e";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, 9, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  const arrowDirection = splitter.direction;
  context.strokeStyle = signalPass ? "#b9fbff" : "#f1d594";
  context.fillStyle = context.strokeStyle;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-5 * arrowDirection, 0);
  context.lineTo(5 * arrowDirection, 0);
  context.stroke();
  context.beginPath();
  context.moveTo(5 * arrowDirection, 0);
  context.lineTo(1 * arrowDirection, -4);
  context.lineTo(1 * arrowDirection, 4);
  context.closePath();
  context.fill();
  context.restore();

  const position = Math.round(((splitter.x - channel.sourceX) / (channel.nodeX - channel.sourceX)) * 100);
  const labelX = clamp(splitter.x - 78, 24, WIDTH - 180);
  context.fillStyle = "rgba(19, 17, 31, 0.9)";
  context.strokeStyle = selected ? "rgba(226, 190, 113, 0.85)" : "rgba(158, 133, 95, 0.55)";
  context.lineWidth = 1;
  context.fillRect(labelX, channel.y + 27, 156, 23);
  context.strokeRect(labelX, channel.y + 27, 156, 23);
  context.textAlign = "center";
  context.font = "11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = selected ? "#f2d89e" : "#c8bdce";
  context.fillText(
    `${splitter.label} · ${position}% · ${splitter.direction === 1 ? "→" : "←"} · ${splitter.phase}°`,
    labelX + 78,
    channel.y + 43
  );
}

function drawTutorial() {
  if (gameState !== "playing" || currentLevel !== 0) return;
  const messages = [
    ["1 · MOVE", "Walk with W A S D. The open chamber is safe to explore."],
    ["2 · HOP", "Press Space to make a small hop across the clockwork floor."],
    ["3 · INTERACT", "Walk to the gold exit lever and press E. It needs the waves cancelled."],
    ["4 · ALIGN THE WAVES", "Select A or B with Tab. Slide A right and B left, or drag them, to cancel."],
    ["5 · ESCAPE", "The waves are cancelled! Pull the exit lever with E, then reach the door."],
    ["THE FIRST ESCAPE", "Chamber complete. Continue when you're ready for the Rising Water Chamber."]
  ];
  const [title, message] = messages[Math.min(tutorialStep, messages.length - 1)];
  context.save();
  context.fillStyle = "rgba(19, 16, 29, 0.94)";
  context.strokeStyle = tutorialStep >= 4 ? "rgba(117, 232, 193, 0.82)" : "rgba(200, 162, 98, 0.72)";
  context.lineWidth = 1;
  context.fillRect(313, 184, 428, 55);
  context.strokeRect(313, 184, 428, 55);
  context.textAlign = "center";
  context.font = "bold 11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = tutorialStep >= 4 ? "#aaffdf" : "#e5c986";
  context.fillText(title, 527, 201);
  context.font = "11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#d1c8d8";
  context.fillText(message, 527, 222, 408);
  context.restore();
}

function drawWaveChannel(channel, time, drawnNodes) {
  const metrics = getWaveInterference(channel, time);
  const cancelled = waveChannelAwards.has(channel.id) || isWaveChannelCancelled(channel);
  drawWaterChannel({
    x: channel.sourceX,
    y: channel.y - 16,
    width: channel.nodeX - channel.sourceX,
    height: 32
  }, time);
  context.strokeStyle = "rgba(223, 182, 112, 0.78)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(channel.sourceX, channel.y - 21);
  context.lineTo(channel.nodeX, channel.y - 21);
  context.moveTo(channel.sourceX, channel.y + 21);
  context.lineTo(channel.nodeX, channel.y + 21);
  context.stroke();
  drawWaveInteractions(channel, time);

  context.textAlign = "center";
  context.font = "bold 9px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = cancelled ? "#9dffd8" : "#b9dce7";
  context.fillText(`ZONE ${channel.label}`, channel.zoneX, channel.y - 23);
  if (!drawnNodes.has(channel.sourceLabel)) {
    drawWaveNode(
      channel.sourceX,
      channel.y,
      channel.sourceLabel,
      true,
      time,
      channel.sourceLabel === "B" ? 0 : 1
    );
    drawnNodes.add(channel.sourceLabel);
  }
  if (!drawnNodes.has(channel.nodeLabel)) {
    drawWaveNode(
      channel.nodeX,
      channel.y,
      channel.nodeLabel,
      true,
      time,
      channel.nodeLabel === "B" ? 0 : -1
    );
    drawnNodes.add(channel.nodeLabel);
  }

  getSplittersForChannel(channel).forEach((splitter) => {
    drawWaveSplitter(splitter, channel, waveSplitters.indexOf(splitter), time);
  });
  context.save();
  context.fillStyle = cancelled ? "rgba(15, 75, 58, 0.9)" : "rgba(68, 34, 45, 0.9)";
  context.strokeStyle = cancelled ? "rgba(105, 255, 208, 0.8)" : "rgba(242, 139, 151, 0.7)";
  context.lineWidth = 1;
  context.fillRect(channel.zoneX - 100, channel.y + 57, 200, 19);
  context.strokeRect(channel.zoneX - 100, channel.y + 57, 200, 19);
  context.textAlign = "center";
  context.font = "bold 10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = cancelled ? "#aaffdf" : "#ffc0c9";
  context.fillText(
    cancelled ? `CANCELLED · ${metrics.amplitude.toFixed(2)}` : `RESULT ${metrics.amplitude.toFixed(2)} · TARGET ≤ 0.20`,
    channel.zoneX,
    channel.y + 70,
    194
  );
  context.restore();
}

function drawWavePuzzle(time) {
  if (waveChannels.length === 0) return;
  context.fillStyle = "rgba(17, 14, 29, 0.78)";
  context.strokeStyle = "rgba(200, 162, 98, 0.58)";
  context.lineWidth = 1;
  context.fillRect(313, 91, 428, 44);
  context.strokeRect(313, 91, 428, 44);
  context.textAlign = "center";
  context.font = currentLevel === 2
    ? "bold 11px 'Segoe UI', Arial, sans-serif"
    : "bold 12px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#e5c986";
  const readings = waveChannels.map((channel) => (
    `${channel.label} ${getWaveInterference(channel, time).amplitude.toFixed(2)}`
  )).join("  ·  ");
  const sequence = currentRoom().waveSequence;
  const nextChannelId = sequence ? sequence[waveChannelAwards.size] : null;
  const nextChannel = nextChannelId ? getWaveChannel(nextChannelId) : null;
  context.fillText(currentLevel === 0
    ? `THE CANCELLATION ZONE · RESULT ${readings} / ${waveModel.cancellationThreshold.toFixed(2)}`
    : currentLevel === 2
      ? `MASTER CLOCK · NEXT RIPPLE ${nextChannel ? nextChannel.label : "SEQUENCE COMPLETE"}`
      : `THREE-NODE WAVE RELAY · ${readings}`, 527, 108, 420);
  context.font = currentLevel === 2
    ? "9px 'Segoe UI', Arial, sans-serif"
    : "10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#c8bfd0";
  context.fillText(currentLevel === 0
    ? "TAB select · ←/→ slide · Q direction · E phase · or drag either splitter"
    : currentLevel === 2
      ? "ORDER CD → AB → DE → BC · TAB select · SHIFT+←/→ slide · Q direction · E phase"
      : "TAB select · SHIFT+←/→ slide · Q direction · E phase · or drag a splitter", 527, 125, 420);
  const drawnNodes = new Set();
  waveChannels.forEach((channel) => drawWaveChannel(channel, time, drawnNodes));

  if (wavePuzzleComplete && currentLevel === 0) {
    context.save();
    context.fillStyle = "rgba(14, 79, 58, 0.92)";
    context.strokeStyle = "#83ffd0";
    context.lineWidth = 1.5;
    context.fillRect(389, 149, 222, 25);
    context.strokeRect(389, 149, 222, 25);
    context.textAlign = "center";
    context.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = "#b5ffe1";
    context.fillText(`WAVES CANCELLED · +${waveScore} POINTS`, 500, 166);
    context.restore();
  }
  if (currentLevel === 0) drawTutorial();
}

function drawEnvironment(time) {
  drawWall(time);
  const room = currentRoom();

  drawPipe([[48, 74], [48, 55], [178, 55], [178, 96]], 10);
  drawPipe([[952, 74], [952, 55], [822, 55], [822, 96]], 10);
  if (currentLevel === 0) {
    drawPipe([[34, 285], [76, 285], [76, 330], [140, 330]], 9);
    drawPipe([[966, 280], [923, 280], [923, 321], [860, 321]], 9);
  } else if (currentLevel === 1) {
    drawPipe([[34, 276], [75, 276], [75, 249], [144, 249]], 10);
    drawPipe([[966, 276], [924, 276], [924, 249], [856, 249]], 10);
    drawPipe([[185, 215], [185, 195], [145, 195], [145, 175]], 8);
    drawPipe([[815, 215], [815, 195], [855, 195], [855, 175]], 8);
    drawPipe([[500, 217], [500, 248]], 8);
  } else if (currentLevel === 2) {
    drawPipe([[40, 205], [40, 178], [150, 178], [150, 205]], 9);
    drawPipe([[960, 205], [960, 178], [850, 178], [850, 205]], 9);
    drawPipe([[245, 204], [245, 230], [310, 230]], 7);
    drawPipe([[755, 204], [755, 230], [690, 230]], 7);
    drawPipe([[500, 222], [500, 260], [460, 260]], 8);
    drawPipe([[110, 475], [160, 475], [160, 520]], 8);
    drawPipe([[890, 475], [840, 475], [840, 520]], 8);
  } else {
    drawPipe([[34, 307], [90, 307], [90, 264], [150, 264]], 9);
    drawPipe([[966, 300], [909, 300], [909, 346], [850, 346]], 9);
    drawPipe([[330, 510], [330, 535], [385, 535]], 7);
    drawPipe([[670, 510], [670, 535], [615, 535]], 7);
  }

  room.cogs.forEach((cog, index) => {
    drawGearShape(cog.x, cog.y, cog.radius, time * cog.speed, index === 1 ? "#ae8047" : "#c3944f", 0.68);
  });

  room.channels.forEach((channel) => drawWaterChannel(channel, time));
  roomPlatforms.forEach(drawPlatform);

  context.save();
  context.globalAlpha = 0.7;
  context.strokeStyle = "#a9864e";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(0, HEIGHT - 25);
  context.lineTo(WIDTH, HEIGHT - 25);
  context.stroke();
  for (let x = 33; x < WIDTH; x += 44) {
    drawRivet(x, HEIGHT - 25, 2.5);
  }
  context.restore();

  const vignette = context.createRadialGradient(500, 300, 235, 500, 300, 625);
  vignette.addColorStop(0, "rgba(8, 7, 16, 0)");
  vignette.addColorStop(1, "rgba(5, 5, 12, 0.7)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawRisingWater(time) {
  if ((currentLevel !== 1 && currentLevel !== 2) || waterLevel <= 0) return;
  const surface = waterSurfaceY();
  context.save();
  context.beginPath();
  for (let x = 0; x <= WIDTH; x += 16) {
    const y = surface + Math.sin(x * 0.035 + time * 2.3) * 3;
    if (x === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.lineTo(WIDTH, HEIGHT);
  context.lineTo(0, HEIGHT);
  context.closePath();
  const water = context.createLinearGradient(0, surface, 0, HEIGHT);
  water.addColorStop(0, "rgba(54, 194, 224, 0.3)");
  water.addColorStop(0.35, "rgba(35, 115, 177, 0.48)");
  water.addColorStop(1, "rgba(22, 48, 96, 0.72)");
  context.fillStyle = water;
  context.fill();
  context.clip();

  context.globalAlpha = 0.28;
  context.strokeStyle = "#9af4ff";
  context.lineWidth = 1;
  for (let ripple = 0; ripple < 7; ripple += 1) {
    const y = surface + 24 + ripple * 31 + Math.sin(time * 1.8 + ripple) * 5;
    const drift = ((time * (22 + ripple * 4) + ripple * 107) % (WIDTH + 80)) - 40;
    context.beginPath();
    context.ellipse(drift, y, 18 + ripple * 2, 4, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.globalAlpha = 0.62;
  context.fillStyle = "#b5faff";
  for (let bubble = 0; bubble < 14; bubble += 1) {
    const x = 28 + ((bubble * 79 + Math.sin(time + bubble) * 22) % (WIDTH - 56));
    const depth = Math.max(12, HEIGHT - surface - 12);
    const y = HEIGHT - 28 - ((time * (24 + bubble % 4 * 5) + bubble * 41) % depth);
    context.beginPath();
    context.arc(x, y, 1.5 + bubble % 3, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.save();
  context.strokeStyle = "rgba(145, 246, 255, 0.86)";
  context.shadowColor = "#4fdfff";
  context.shadowBlur = 12;
  context.lineWidth = 2;
  context.beginPath();
  for (let x = 0; x <= WIDTH; x += 16) {
    const y = surface + Math.sin(x * 0.035 + time * 2.3) * 3;
    if (x === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
  for (let splash = 0; splash < 4; splash += 1) {
    const x = (time * (63 + splash * 19) + splash * 241) % WIDTH;
    const height = 3 + (Math.sin(time * 4 + splash * 2) + 1) * 4;
    context.beginPath();
    context.moveTo(x, surface);
    context.quadraticCurveTo(x + 2, surface - height, x + 5, surface);
    context.stroke();
  }
  context.restore();
}

function drawWaterStatusPanel(time) {
  if (currentLevel !== 1 && currentLevel !== 2) return;
  const submerged = isLowerLeverSubmerged();
  const controlLabel = currentLevel === 2 ? "COUNTERWEIGHTS" : "LOWER LEVER";
  const warning = submerged
    ? waterDraining
      ? `DRAINING · ${controlLabel} STILL WET`
      : `${controlLabel} SUBMERGED`
    : waterDraining && waterLevel > 12
      ? currentLevel === 2 ? "DRAINING · WAIT FOR THE COUNTERWEIGHTS" : "DRAINING · DOOR OPENS BELOW 12%"
      : waterDraining
        ? `DRAIN COMPLETE · ${controlLabel} DRY`
        : waterLevel >= 12
          ? `WARNING · ${controlLabel} AT RISK`
          : `${controlLabel} DRY`;
  const panelX = 742;
  context.save();
  context.fillStyle = "rgba(19, 16, 29, 0.94)";
  context.strokeStyle = submerged
    ? "rgba(255, 126, 117, 0.92)"
    : waterLevel >= 18
      ? "rgba(255, 199, 105, 0.9)"
      : "rgba(104, 214, 235, 0.75)";
  context.lineWidth = 1.5;
  context.fillRect(panelX, 20, 234, 58);
  context.strokeRect(panelX, 20, 234, 58);
  context.textAlign = "left";
  context.font = "bold 12px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#bcefff";
  context.fillText(`WATER LEVEL · ${Math.round(waterLevel)}%`, panelX + 13, 39);
  context.fillStyle = "rgba(54, 47, 63, 0.95)";
  context.fillRect(panelX + 13, 49, 208, 8);
  const meter = context.createLinearGradient(panelX + 13, 0, panelX + 221, 0);
  meter.addColorStop(0, "#43d7e8");
  meter.addColorStop(1, submerged ? "#ff8175" : "#6b9cff");
  context.fillStyle = meter;
  context.fillRect(panelX + 13, 49, 208 * waterLevel / 100, 8);
  context.font = "10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = waterDraining ? "#aaffdf" : waterLevel >= 84 ? "#ffe0a2" : "#c8bfd0";
  context.fillText(
    waterDraining
      ? "SURGE DRAIN ACTIVE"
      : waterLevel >= 84
        ? "HIGH TIDE · LEVEL STABLE"
        : `NEXT SURGE IN · ${Math.ceil(10 - waterRiseTimer)}s`,
    panelX + 13,
    70
  );
  context.restore();

  context.textAlign = "right";
  context.font = "bold 10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = submerged
    ? "#ffaaa0"
    : waterLevel >= 18
      ? "#ffe0a2"
      : "#b8dce2";
  context.fillText(warning, WIDTH - 24, 96 + Math.sin(time * 5) * (submerged ? 1 : 0));
}

function drawMechanicalObjects(time) {
  roomBarriers.forEach((barrier) => {
    context.save();
    if (barrier.open) {
      context.globalAlpha = 0.62;
      context.shadowColor = "#81f5ff";
      context.shadowBlur = 12;
      context.strokeStyle = "#83eddd";
      context.lineWidth = 3;
      context.strokeRect(barrier.x, barrier.y, barrier.width, barrier.height);
      context.fillStyle = "rgba(60, 222, 209, 0.16)";
      context.fillRect(barrier.x, barrier.y, barrier.width, barrier.height);
      context.restore();
      return;
    }

    const metal = context.createLinearGradient(barrier.x, barrier.y, barrier.x + barrier.width, barrier.y);
    metal.addColorStop(0, "#34293c");
    metal.addColorStop(0.45, "#9b6b46");
    metal.addColorStop(1, "#372a3e");
    context.fillStyle = metal;
    context.strokeStyle = "#dfb36a";
    context.lineWidth = 2;
    context.shadowColor = "rgba(0, 0, 0, 0.7)";
    context.shadowBlur = 9;
    context.fillRect(barrier.x, barrier.y, barrier.width, barrier.height);
    context.strokeRect(barrier.x, barrier.y, barrier.width, barrier.height);
    context.shadowBlur = 0;
    context.fillStyle = "rgba(232, 196, 132, 0.58)";
    for (let y = barrier.y + 10; y < barrier.y + barrier.height - 4; y += 22) {
      context.fillRect(barrier.x + 3, y, barrier.width - 6, 3);
    }
    drawRivet(barrier.x + barrier.width / 2, barrier.y + 7, 3);
    drawRivet(barrier.x + barrier.width / 2, barrier.y + barrier.height - 7, 3);
    context.restore();
  });

  roomBlocks.forEach((block) => {
    context.save();
    context.shadowColor = "rgba(0, 0, 0, 0.7)";
    context.shadowBlur = 10;
    context.shadowOffsetY = 5;
    const metal = context.createLinearGradient(block.x, block.y, block.x + block.width, block.y + block.height);
    metal.addColorStop(0, "#80664e");
    metal.addColorStop(0.45, "#534657");
    metal.addColorStop(1, "#252333");
    context.fillStyle = metal;
    context.strokeStyle = "#d8ad67";
    context.lineWidth = 2;
    context.fillRect(block.x, block.y, block.width, block.height);
    context.strokeRect(block.x, block.y, block.width, block.height);
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(238, 203, 140, 0.72)";
    context.lineWidth = 1;
    context.strokeRect(block.x + 8, block.y + 8, block.width - 16, block.height - 16);
    drawRivet(block.x + 7, block.y + 7, 2.5);
    drawRivet(block.x + block.width - 7, block.y + block.height - 7, 2.5);
    context.restore();
  });

  roomLevers.forEach((lever) => {
    const submerged = (currentLevel === 1 || currentLevel === 2)
      && lever.role === "lower-water"
      && isLowerLeverSubmerged(lever);
    context.save();
    context.translate(lever.x, lever.y);
    if (lever.sparkTimer > 0) {
      const pulse = lever.sparkTimer / 0.48;
      context.globalAlpha = pulse;
      context.strokeStyle = lever.activated ? "#8fffe1" : "#ffe39b";
      context.shadowColor = context.strokeStyle;
      context.shadowBlur = 12;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(0, 0, 15 + (1 - pulse) * 11, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }
    context.fillStyle = "#302538";
    context.strokeStyle = "#d5a862";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(-10, -8, 20, 16, 3);
    context.fill();
    context.stroke();
    context.rotate(lever.angle);
    context.strokeStyle = lever.activated ? "#98ffe1" : submerged ? "#7bdff3" : "#e4c47f";
    context.lineWidth = 4;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -21);
    context.stroke();
    context.fillStyle = lever.activated ? "#8dffdc" : submerged ? "#6ecce8" : "#ebc978";
    context.shadowColor = lever.activated ? "#67ffd5" : submerged ? "#4ddfff" : "#dcad57";
    context.shadowBlur = lever.activated || submerged ? 14 : 5;
    context.beginPath();
    context.arc(0, -22, 5, 0, Math.PI * 2);
    context.fill();
    context.restore();
    context.textAlign = "center";
    context.font = "9px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = lever.activated ? "#aaffdf" : submerged ? "#8de9fb" : "#d7c49c";
    context.fillText(submerged ? "SUBMERGED" : lever.label, lever.x, lever.y + 28);
  });

  roomSwitches.forEach((item) => {
    const hiddenFromView = item.hidden
      && !item.activated
      && Math.hypot(player.x - item.x, player.y - item.y) >= 82;
    if (hiddenFromView) {
      context.save();
      context.globalAlpha = 0.22 + (Math.sin(time * 3 + item.x) + 1) * 0.12;
      context.fillStyle = "#f3d37e";
      context.beginPath();
      context.arc(item.x, item.y, 3, 0, Math.PI * 2);
      context.fill();
      context.restore();
      return;
    }
    context.save();
    context.translate(item.x, item.y);
    if (item.sparkTimer > 0) {
      const pulse = item.sparkTimer / 0.48;
      context.strokeStyle = item.activated ? "#8fffe1" : "#ffe39b";
      context.shadowColor = context.strokeStyle;
      context.shadowBlur = 12;
      context.globalAlpha = pulse;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(0, 0, 18 + (1 - pulse) * 12, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }
    context.shadowColor = item.activated ? "#77ffd9" : "#e4b85e";
    context.shadowBlur = item.activated ? 15 : 5;
    context.fillStyle = item.activated ? "#287e69" : "#443747";
    context.strokeStyle = item.activated ? "#9dffe0" : "#d8b46f";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(-14, -8, 28, 16, 4);
    context.fill();
    context.stroke();
    context.fillStyle = item.activated ? "#b9ffe8" : "#e3c47d";
    context.beginPath();
    context.arc(item.activated ? 7 : -7, 0, 4, 0, Math.PI * 2);
    context.fill();
    context.restore();
    context.textAlign = "center";
    context.font = "9px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = item.activated ? "#aaffdf" : "#d7c49c";
    context.fillText(item.label, item.x, item.y + 20);
  });

  roomPressurePlates.forEach((plate) => {
    const glow = plate.pressed ? 0.8 + (Math.sin(time * 7) + 1) * 0.1 : 0.25;
    context.save();
    context.shadowColor = plate.pressed ? "#69ffe0" : "#69d8ed";
    context.shadowBlur = plate.pressed ? 15 : 5;
    context.fillStyle = plate.pressed ? "#347b70" : "#263448";
    context.strokeStyle = plate.pressed ? "#a7ffe5" : "#72bcd0";
    context.globalAlpha = glow;
    context.lineWidth = 2;
    context.fillRect(plate.x, plate.y, plate.width, plate.height);
    context.strokeRect(plate.x, plate.y, plate.width, plate.height);
    context.fillStyle = plate.pressed ? "#c7fff0" : "#91dcec";
    context.fillRect(plate.x + 5, plate.y + 3, plate.width - 10, 2);
    context.restore();
    context.textAlign = "center";
    context.font = "bold 9px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = plate.pressed ? "#aaffdf" : "#a8d7e3";
    context.fillText(plate.pressed ? "PRESSURE · ACTIVE" : "PRESSURE PLATE", plate.x + plate.width / 2, plate.y - 6);
  });
}

function drawInteractionPrompt() {
  const interactable = nearbyInteractable();
  let prompt = null;
  let x = player.x;
  let y = player.y - 32;
  if (interactable) {
    prompt = (currentLevel === 1 || currentLevel === 2)
      && interactable.kind === "lever"
      && interactable.role === "lower-water"
      && isLowerLeverSubmerged(interactable)
      ? waterDraining ? "DRAINING · WAIT FOR THE LOWER LEVER" : "SUBMERGED · RELEASE THE SURGE DRAIN"
      : `E · ${interactable.kind === "lever" ? "PULL" : "PRESS"} ${interactable.label}`;
    x = interactable.x;
    y = interactable.y - 34;
  } else {
    const nearbyPlate = roomPressurePlates.find((plate) => (
      Math.hypot(player.x - (plate.x + plate.width / 2), player.y - plate.y) < 70
    ));
    if (nearbyPlate && !nearbyPlate.pressed) {
      prompt = "PUSH A CRATE OR STAND ON THE PLATE";
      x = nearbyPlate.x + nearbyPlate.width / 2;
      y = nearbyPlate.y - 20;
    } else {
      const nearbyGear = levelGears.find((gear) => (
        !gear.collected && Math.hypot(player.x - gear.x, player.y - gear.y) < 62
      ));
      if (nearbyGear) prompt = "BRASS GEAR · MOVE CLOSER TO RECOVER";
      else {
        const door = currentRoom().door;
        const nearestX = clamp(player.x, door.x, door.x + door.width);
        const nearestY = clamp(player.y, door.y, door.y + door.height);
        if (Math.hypot(player.x - nearestX, player.y - nearestY) < player.radius + 45) {
          prompt = getDoorPrompt();
          x = door.x + door.width / 2;
          y = door.y - 20;
        }
      }
    }
  }
  if (!prompt) return;

  context.save();
  context.font = "bold 11px 'Segoe UI', Arial, sans-serif";
  const width = Math.min(290, context.measureText(prompt).width + 20);
  const left = clamp(x - width / 2, 28, WIDTH - width - 28);
  const top = clamp(y - 15, 82, HEIGHT - 52);
  context.fillStyle = "rgba(20, 16, 31, 0.94)";
  context.strokeStyle = "rgba(225, 190, 119, 0.9)";
  context.lineWidth = 1;
  context.fillRect(left, top, width, 25);
  context.strokeRect(left, top, width, 25);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#f3d996";
  context.fillText(prompt, left + width / 2, top + 13, width - 12);
  context.restore();
}

function getDoorPrompt() {
  if (doorUnlocked()) return "CLOCKWORK DOOR · MOVE THROUGH";
  if (currentLevel === 1) {
    if (!wavePuzzleComplete) return "SEALED · CANCEL BOTH WAVE CHANNELS";
    if (roomSwitches.some((item) => !item.activated)) return "SEALED · TUNE, STABILIZE NODE B, RELEASE DRAIN";
    if (waterLevel > 12) return "SEALED · WAIT FOR WATER BELOW 12%";
    if (roomLevers.some((lever) => !lever.activated)) return "SEALED · PULL BOTH LOWER LEVERS";
    if (levelGears.some((gear) => !gear.collected)) return "SEALED · RECOVER ALL THREE GEARS";
  }
  if (currentLevel === 2) {
    if (!wavePuzzleComplete) return "SEALED · CANCEL RIPPLE SEQUENCE";
    if (waterLevel > 12) return "SEALED · WAIT FOR THE COUNTERWEIGHTS TO DRY";
    if (roomLevers.some((lever) => !lever.activated)) return "SEALED · SET ALL THREE COUNTERWEIGHTS";
    if (roomSwitches.some((item) => item.role === "final-master" && !item.activated)) return "SEALED · IGNITE THE MASTER CLOCK";
    if (levelGears.some((gear) => !gear.collected)) return "SEALED · RECOVER ALL THREE GEARS";
  }
  if (roomBarriers.some((barrier) => !barrier.open)) return "SEALED · RELEASE THE MECHANICAL GATE";
  if (currentLevel === 0 && !wavePuzzleComplete) return "SEALED · CANCEL THE WAVE CHANNEL";
  return "SEALED · RECOVER ALL THREE GEARS";
}

function drawLevelGear(gear, time) {
  context.save();
  context.translate(gear.x, gear.y);
  const bob = Math.sin(time * 2.2 + gear.x) * 3;
  context.shadowColor = "#ffd976";
  context.shadowBlur = 20;
  context.strokeStyle = "rgba(255, 220, 130, 0.48)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, bob, 25 + Math.sin(time * 3 + gear.y) * 2, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  drawGearShape(gear.x, gear.y + bob, 17, -time * 0.8, "#edbd5b", 1);
}

function drawExplorer(time) {
  const underwater = (currentLevel === 1 || currentLevel === 2) && player.y > waterSurfaceY();
  const walkBob = playerMoving && player.jumpHeight === 0
    ? Math.sin(time * 16) * 1.8
    : Math.sin(time * 3.2) * 0.45;
  context.save();
  if (invulnerabilityTimer > 0 && Math.floor(invulnerabilityTimer * 12) % 2 === 0) {
    context.globalAlpha = 0.3;
  }
  context.translate(player.x, player.y);
  context.fillStyle = "rgba(0, 0, 0, 0.42)";
  context.beginPath();
  context.ellipse(0, 17, Math.max(7, 20 - player.jumpHeight * 0.035), 7, 0, 0, Math.PI * 2);
  context.fill();
  context.translate(0, walkBob - player.jumpHeight);
  context.scale(playerFacing, 1);
  context.shadowColor = underwater ? "rgba(73, 220, 255, 0.8)" : "rgba(111, 223, 255, 0.45)";
  context.shadowBlur = 12;
  const coat = context.createRadialGradient(-5, -8, 2, 0, 0, player.radius);
  coat.addColorStop(0, underwater ? "#397b91" : "#554a70");
  coat.addColorStop(1, underwater ? "#183950" : "#211d35");
  context.fillStyle = coat;
  context.strokeStyle = underwater ? "#83eaff" : "#ddb55e";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(0, 0, player.radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.strokeStyle = "#a87947";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-7, -9);
  context.lineTo(8, 8);
  context.stroke();
  context.fillStyle = underwater ? "#d6ffff" : "#9af4ff";
  context.beginPath();
  context.arc(5, -3 + Math.sin(time * 4) * 0.5, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawCoils(time) {
  roomCoils.forEach((coil) => {
    context.save();
    context.beginPath();
    context.setLineDash([6, 8]);
    context.lineDashOffset = -time * 22;
    context.strokeStyle = "rgba(156, 207, 220, 0.2)";
    context.lineWidth = 2;
    coil.path.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.stroke();
    context.restore();

    const warning = coil.warningTimer > 0;
    const pulse = (Math.sin(time * 16) + 1) / 2;
    context.save();
    context.translate(coil.x, coil.y);
    if (warning) context.scale(1 + pulse * 0.06, 1 + pulse * 0.06);
    if (warning) {
      context.strokeStyle = `rgba(255, 112, 91, ${0.5 + pulse * 0.5})`;
      context.lineWidth = 2 + pulse * 2;
      context.shadowColor = "#ff735f";
      context.shadowBlur = 12 + pulse * 8;
      context.beginPath();
      context.arc(0, 0, coil.radius + 10 + pulse * 7, 0, Math.PI * 2);
      context.stroke();
    }
    context.rotate(time * (coil.direction * 1.6));
    drawGearShape(0, 0, coil.radius, 0, warning ? "#e77b62" : "#b98b53", 1);
    context.shadowColor = warning ? "#ff8669" : "#dcb765";
    context.shadowBlur = 10;
    context.strokeStyle = warning ? "#ffe0c4" : "#f1d49a";
    context.lineWidth = 2;
    context.beginPath();
    for (let turn = 0; turn <= 12; turn += 1) {
      const x = -coil.radius * 0.72 + (coil.radius * 1.44 * turn) / 12;
      const y = Math.sin(turn * Math.PI) * coil.radius * 0.42;
      if (turn === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    context.fillStyle = "#34293c";
    context.strokeStyle = warning ? "#ffd0b5" : "#ead09a";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(0, 0, 5, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    for (let spark = 0; spark < 3; spark += 1) {
      const angle = time * (coil.direction * 1.8) + spark * (Math.PI * 2 / 3);
      const orbit = coil.radius + 5 + Math.sin(time * 5 + spark) * 2;
      context.fillStyle = warning ? "#ffb18e" : "#c2faff";
      context.shadowColor = warning ? "#ff775f" : "#72eaff";
      context.shadowBlur = 7;
      context.beginPath();
      context.arc(Math.cos(angle) * orbit, Math.sin(angle) * orbit, 1.8, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();

    context.textAlign = "center";
    context.font = "bold 9px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = warning ? "#ffc2ae" : "#dfcda9";
    context.fillText(
      warning ? `⚠ ${coil.label} · ${coil.warningTimer.toFixed(1)}s` : coil.label,
      coil.x,
      coil.y - coil.radius - (warning ? 22 : 8)
    );
  });
}

function drawUnderwaterEffects(time) {
  if ((currentLevel !== 1 && currentLevel !== 2) || waterLevel <= 0) return;
  const surface = waterSurfaceY();
  context.save();
  context.beginPath();
  context.rect(0, Math.max(0, surface), WIDTH, HEIGHT - Math.max(0, surface));
  context.clip();
  const tint = context.createLinearGradient(0, surface, 0, HEIGHT);
  tint.addColorStop(0, "rgba(80, 207, 231, 0.08)");
  tint.addColorStop(1, "rgba(16, 49, 104, 0.18)");
  context.fillStyle = tint;
  context.fillRect(0, surface, WIDTH, HEIGHT - surface);
  context.globalAlpha = 0.2;
  context.strokeStyle = "#b4f7ff";
  context.lineWidth = 1;
  for (let band = 0; band < 5; band += 1) {
    const y = surface + 34 + band * 47 + Math.sin(time * 1.7 + band) * 7;
    context.beginPath();
    for (let x = 0; x <= WIDTH; x += 24) {
      const rippleY = y + Math.sin(x * 0.018 + time * 1.2 + band) * 5;
      if (x === 0) context.moveTo(x, rippleY);
      else context.lineTo(x, rippleY);
    }
    context.stroke();
  }
  if (Math.abs(player.y - surface) < 22) {
    context.globalAlpha = 0.55;
    context.strokeStyle = "#c5fbff";
    for (let splash = 0; splash < 3; splash += 1) {
      const offset = (splash - 1) * 10;
      context.beginPath();
      context.arc(player.x + offset, surface, 5 + splash * 2, Math.PI, Math.PI * 2);
      context.stroke();
    }
  }
  context.restore();
}

function drawDamageFeedback() {
  if (damageFlash > 0) {
    context.save();
    context.globalAlpha = Math.min(0.35, damageFlash / 0.38 * 0.35);
    context.fillStyle = "#d93845";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.strokeStyle = "#ff7978";
    context.lineWidth = 10;
    context.strokeRect(5, 5, WIDTH - 10, HEIGHT - 10);
    context.restore();
  }
  if (respawnTimer > 0) {
    context.save();
    context.fillStyle = "rgba(17, 12, 24, 0.58)";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.textAlign = "center";
    context.font = "bold 19px Georgia";
    context.fillStyle = "#ffc2ae";
    context.fillText("MAINSPRING RUPTURE · REWINDING", WIDTH / 2, HEIGHT / 2 - 8);
    context.font = "13px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = "#e5d6cd";
    context.fillText("Your gears and mechanisms are safe.", WIDTH / 2, HEIGHT / 2 + 17);
    context.restore();
  }
}

function drawDoor() {
  const door = currentRoom().door;
  const isUnlocked = doorUnlocked();
  context.save();
  context.shadowColor = isUnlocked ? "#ffcf76" : "#000000";
  context.shadowBlur = isUnlocked ? 24 : 9;
  context.fillStyle = isUnlocked ? "rgba(230, 174, 87, 0.2)" : "rgba(10, 9, 17, 0.55)";
  context.fillRect(door.x - 12, door.y - 13, door.width + 24, door.height + 24);
  const doorMetal = context.createLinearGradient(door.x, door.y, door.x + door.width, door.y);
  doorMetal.addColorStop(0, "#34263c");
  doorMetal.addColorStop(0.5, isUnlocked ? "#9a713b" : "#564052");
  doorMetal.addColorStop(1, "#241e32");
  context.fillStyle = doorMetal;
  context.strokeStyle = isUnlocked ? "#f5d182" : "#b38c57";
  context.lineWidth = 3;
  context.fillRect(door.x, door.y, door.width, door.height);
  context.strokeRect(door.x, door.y, door.width, door.height);
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(235, 193, 123, 0.62)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(door.x + door.width / 2, door.y + 8);
  context.lineTo(door.x + door.width / 2, door.y + door.height - 8);
  context.stroke();
  context.fillStyle = isUnlocked ? "#ffe58f" : "#c89e5d";
  context.beginPath();
  context.arc(door.x + door.width - 12, door.y + door.height / 2, 4, 0, Math.PI * 2);
  context.fill();
  drawRivet(door.x + door.width / 2, door.y + 16, 2);
  drawRivet(door.x + door.width / 2, door.y + door.height - 16, 2);
  context.restore();
}

function drawHud() {
  const collectedCount = levelGears.filter((gear) => gear.collected).length;
  const panel = context.createLinearGradient(24, 20, 260, 74);
  panel.addColorStop(0, "rgba(23, 18, 35, 0.94)");
  panel.addColorStop(1, "rgba(40, 29, 48, 0.89)");
  context.fillStyle = panel;
  context.strokeStyle = "rgba(217, 171, 97, 0.83)";
  context.lineWidth = 1.5;
  context.fillRect(24, 20, 284, 58);
  context.strokeRect(24, 20, 284, 58);
  context.textAlign = "left";
  context.fillStyle = "#f0d39a";
  context.font = "bold 14px Georgia";
  context.fillText(`CHAMBER ${currentLevel + 1} / ${levels.length}   SCORE ${waveScore}`, 39, 43);
  context.font = "13px Georgia";
  context.fillStyle = "#c9b993";
  context.fillText(currentLevel === 0
    ? "TUTORIAL · NO GEAR HUNT"
    : currentLevel === 1
      ? `RISING WATER · GEARS ${collectedCount}/3`
      : currentLevel === 2
        ? `MASTER CLOCK · GEARS ${collectedCount}/3`
        : `SAPPHIRE RESERVOIR · GEARS ${collectedCount}/3`, 39, 64);
}

function drawHealthStatus() {
  context.save();
  context.fillStyle = "rgba(19, 16, 29, 0.94)";
  context.strokeStyle = "rgba(217, 171, 97, 0.72)";
  context.lineWidth = 1.5;
  context.fillRect(330, 20, 200, 58);
  context.strokeRect(330, 20, 200, 58);
  context.textAlign = "left";
  context.font = "bold 11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#e6d3ac";
  context.fillText("MAINSPRING INTEGRITY", 344, 39);
  for (let heart = 0; heart < MAX_HEALTH; heart += 1) {
    context.beginPath();
    context.arc(354 + heart * 24, 58, 7, 0, Math.PI * 2);
    context.fillStyle = heart < health ? "#ff7f79" : "rgba(112, 81, 89, 0.62)";
    context.fill();
    context.strokeStyle = heart < health ? "#ffd0ae" : "#987d88";
    context.lineWidth = 1;
    context.stroke();
  }
  context.font = "10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = invulnerabilityTimer > 0 ? "#aaffdf" : "#c8bfd0";
  context.fillText(
    invulnerabilityTimer > 0 ? "TEMPORARY GUARD" : roomCoils.length > 0 ? "HOP TO DODGE COILS" : "NO ACTIVE HAZARDS",
    426,
    61
  );
  context.restore();
}

function drawMasterSequenceStatus() {
  if (currentLevel !== 2) return;
  const urgent = masterSequenceTimerActive && masterSequenceTimer <= 15;
  context.save();
  context.fillStyle = "rgba(19, 16, 29, 0.94)";
  context.strokeStyle = urgent ? "rgba(255, 126, 117, 0.9)" : "rgba(217, 171, 97, 0.72)";
  context.lineWidth = 1.5;
  context.fillRect(545, 20, 180, 58);
  context.strokeRect(545, 20, 180, 58);
  context.textAlign = "left";
  context.font = "bold 11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = urgent ? "#ffaaa0" : "#e6d3ac";
  context.fillText("CONTROL WINDOW", 558, 39);
  context.font = "10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = urgent ? "#ffaaa0" : "#c8bfd0";
  context.fillText(
    masterSequenceTimerActive
      ? `${Math.ceil(masterSequenceTimer)}s · SET LEVERS IN ORDER`
      : "75s STARTS AT FIRST LEVER",
    558,
    61
  );
  context.restore();
}

function drawGame(time, includeParticles) {
  const shake = cameraShakeOffset();
  context.save();
  context.translate(shake.x, shake.y);
  drawEnvironment(time);
  drawRisingWater(time);
  drawWavePuzzle(time);
  drawMechanicalObjects(time);
  drawCoils(time);
  drawDoor();
  levelGears.forEach((gear) => {
    if (!gear.collected) drawLevelGear(gear, time);
  });
  drawExplorer(time);
  drawUnderwaterEffects(time);
  drawCompletionGlow();
  drawDamageFeedback();
  drawInteractionPrompt();
  if (includeParticles !== false) drawParticles();
  context.restore();
}

function drawCenteredText(text, y, font, color) {
  context.font = font;
  context.fillStyle = color;
  context.textAlign = "center";
  context.shadowColor = "rgba(8, 6, 16, 0.8)";
  context.shadowBlur = 12;
  context.fillText(text, WIDTH / 2, y);
  context.shadowBlur = 0;
}

function drawTitleScreen(time) {
  drawGame(time);
  const shade = context.createLinearGradient(0, 0, 0, HEIGHT);
  shade.addColorStop(0, "rgba(15, 11, 25, 0.58)");
  shade.addColorStop(0.5, "rgba(15, 11, 25, 0.68)");
  shade.addColorStop(1, "rgba(15, 11, 25, 0.76)");
  context.fillStyle = shade;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  drawCenteredText("A CLOCKWORK ADVENTURE", 211, "16px Georgia", "#d9b66f");
  drawCenteredText("POCKETWATCH", 278, "bold 62px Georgia", "#f0d39a");
  drawCenteredText("THE LOST TIME MECHANISM", 316, "18px Georgia", "#dfcda9");
  drawCenteredText("Three chambers. Six gears. One heart of the clock.", 377, "17px Georgia", "#c5b9d1");
  drawCenteredText("Learn to move, hop, and interact in The First Escape.", 406, "17px Georgia", "#c5b9d1");
  drawCenteredText("Align two waves in one channel to unlock the exit.", 435, "16px Georgia", "#b9dce1");
}

function drawVictory(time) {
  drawGame(time, false);
  const shake = cameraShakeOffset();
  context.save();
  context.translate(shake.x, shake.y);
  context.fillStyle = "rgba(12, 9, 20, 0.76)";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  drawCenteredText("THE MASTER CLOCK AWAKENS", 250, "bold 39px Georgia", "#f0d39a");
  drawCenteredText("Every gear and ripple falls into perfect time.", 296, "20px Georgia", "#d9c9ad");
  drawCenteredText("The pocketwatch beats again. Time is restored.", 333, "16px Georgia", "#bfb0c9");
  drawCenteredText(`FINAL SCORE · ${waveScore} POINTS`, 374, "bold 15px Georgia", "#aaffdf");
  drawParticles();
  context.restore();
}

function drawMasterClockAnimation(time) {
  drawGame(time, false);
  const shake = cameraShakeOffset();
  context.save();
  context.translate(shake.x, shake.y);
  const progress = clamp(finalActivationTimer / 5.2, 0, 1);
  context.fillStyle = `rgba(8, 7, 16, ${0.72 - progress * 0.12})`;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const pulse = (Math.sin(finalActivationTimer * 8) + 1) / 2;
  const radius = 72 + progress * 78;
  const glowRadius = radius + 86;
  const glow = context.createRadialGradient(500, 300, 12, 500, 300, glowRadius);
  glow.addColorStop(0, `rgba(255, 231, 153, ${0.42 + pulse * 0.22})`);
  glow.addColorStop(0.45, `rgba(101, 231, 221, ${0.19 + progress * 0.15})`);
  glow.addColorStop(1, "rgba(70, 180, 213, 0)");
  context.fillStyle = glow;
  context.fillRect(500 - glowRadius, 300 - glowRadius, glowRadius * 2, glowRadius * 2);

  context.save();
  context.translate(500, 300);
  context.rotate(finalActivationTimer * 0.12);
  context.strokeStyle = `rgba(231, 203, 133, ${0.65 + pulse * 0.3})`;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = `rgba(128, 244, 238, ${0.26 + pulse * 0.24})`;
  context.setLineDash([5, 9]);
  context.beginPath();
  context.arc(0, 0, radius + 18 + pulse * 5, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  for (let tick = 0; tick < 24; tick += 1) {
    const angle = (Math.PI * 2 * tick) / 24;
    const inner = radius - (tick % 2 === 0 ? 13 : 7);
    context.beginPath();
    context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    context.stroke();
  }
  drawGearShape(0, 0, 64, finalActivationTimer * 1.8, "#d4a654", 1);
  drawGearShape(0, 0, 32, -finalActivationTimer * 2.8, "#8bdad4", 1);
  for (let gear = 0; gear < 4; gear += 1) {
    const angle = finalActivationTimer * (gear % 2 === 0 ? 0.8 : -0.65) + gear * Math.PI / 2;
    const orbit = radius * 0.73;
    const gearX = Math.cos(angle) * orbit;
    const gearY = Math.sin(angle) * orbit;
    drawGearShape(gearX, gearY, 14 + pulse * 2, -angle * 2, gear % 2 ? "#87e8e2" : "#dfb66a", 0.92);
  }
  context.rotate(progress * Math.PI * 7);
  context.strokeStyle = "#fff1bd";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(0, -radius * 0.76);
  context.stroke();
  context.restore();

  const title = progress < 0.35
    ? "THE FIVE NODES RESONATE"
    : progress < 0.72
      ? "THE ESCAPEMENT CATCHES"
      : "THE MASTER CLOCK IS ALIVE";
  drawCenteredText(title, 178, "bold 18px Georgia", "#f2d89e");
  context.fillStyle = "rgba(239, 215, 164, 0.7)";
  context.fillRect(350, 468, 300, 5);
  context.fillStyle = "#8ff8e0";
  context.fillRect(350, 468, 300 * progress, 5);
  const flash = Math.max(0, 1 - Math.abs(finalActivationTimer - 4.55) / 0.24) * 0.24;
  if (flash > 0) {
    context.fillStyle = `rgba(232, 255, 226, ${flash})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }
  drawParticles();
  context.restore();
}

function drawLevelComplete(time) {
  drawGame(time);
  context.fillStyle = "rgba(12, 9, 20, 0.78)";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  drawCenteredText("THE FIRST ESCAPE", 240, "bold 46px Georgia", "#f0d39a");
  drawCenteredText("The waves are still. The exit is open.", 286, "19px Georgia", "#d9c9ad");
  drawCenteredText(`FINAL SCORE · ${completedLevelScore} POINTS`, 332, "bold 22px Georgia", "#aaffdf");
  drawCenteredText("Press Continue below when you're ready for Chamber 2.", 382, "17px Georgia", "#c5b9d1");
}

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function updateWaveMessage() {
  evaluateWavePuzzle();
  if (currentLevel === 1) {
    const splitter = waveSplitters[selectedSplitter];
    const channel = getSplitterChannel(splitter);
    const result = getWaveInterference(channel, elapsedTime).amplitude;
    gameMessage.textContent = wavePuzzleComplete
      ? `Both channels cancelled. Tune the west and east controls, stabilize Node B, then release the drain. Water: ${Math.round(waterLevel)}%.`
      : waveChannelAwards.has(channel.id)
        ? `${channel.label} secured. Tune the other channel, then activate both tuners and stabilize Node B. Water: ${Math.round(waterLevel)}%.`
        : `Splitter ${splitter.label} · ${splitter.direction === 1 ? "right" : "left"} · ${splitter.phase}° · ${channel.label} result ${result.toFixed(2)}. Water: ${Math.round(waterLevel)}%.`;
    return;
  }
  if (currentLevel === 2) {
    const splitter = waveSplitters[selectedSplitter];
    const channel = getSplitterChannel(splitter);
    const nextChannelId = currentRoom().waveSequence[waveChannelAwards.size];
    const nextChannel = getWaveChannel(nextChannelId);
    const result = getWaveInterference(channel, elapsedTime).amplitude;
    gameMessage.textContent = wavePuzzleComplete
      ? "All four ripples are cancelled. Find the hidden tide release, then tune the three lower levers in order."
      : waveChannelAwards.has(channel.id)
        ? `${channel.label} secured. The next required ripple is ${nextChannel ? nextChannel.label : "complete"}.`
        : channel.id !== nextChannelId
          ? `Sequence lock: cancel ${nextChannel ? nextChannel.label : "the next ripple"} before ${channel.label}.`
          : `Splitter ${splitter.label} · phase ${splitter.phase}° · ${channel.label} result ${result.toFixed(2)}. Cancel ripples in the displayed order.`;
    return;
  }
  if (wavePuzzleComplete) {
    gameMessage.textContent = roomLevers.some((lever) => lever.activated)
      ? "The exit is open. Walk through the glowing door."
      : `Cancellation achieved! ${waveScore} points earned. Pull the exit lever with E.`;
    return;
  }
  gameMessage.textContent = `Splitter ${waveSplitters[selectedSplitter].label} selected · direction ${
    waveSplitters[selectedSplitter].direction === 1 ? "right" : "left"
  } · phase ${waveSplitters[selectedSplitter].phase}°. Align opposite-phase waves.`;
}

function updatePlayer(deltaTime) {
  const wasUnderwater = playerIsUnderwater();
  playerMoving = false;
  updateWaterSystem(deltaTime);
  updateMasterSequenceTimer(deltaTime);
  updateMovingPlatforms();
  updateCoils(deltaTime);
  damageFlash = Math.max(0, damageFlash - deltaTime);
  invulnerabilityTimer = Math.max(0, invulnerabilityTimer - deltaTime);
  if (respawnTimer > 0) {
    respawnTimer = Math.max(0, respawnTimer - deltaTime);
    if (respawnTimer === 0) {
      gameState = "game-over";
      keysDown.clear();
      gameMessage.textContent = "The mainspring has unwound. Your chamber progress is safe; respawn when you are ready.";
    }
    updatePressurePlates();
    return;
  }
  updatePressurePlates();
  let moveX = 0;
  let moveY = 0;
  if (keysDown.has("ArrowLeft") || keysDown.has("a")) moveX -= 1;
  if (keysDown.has("ArrowRight") || keysDown.has("d")) moveX += 1;
  if (keysDown.has("ArrowUp") || keysDown.has("w")) moveY -= 1;
  if (keysDown.has("ArrowDown") || keysDown.has("s")) moveY += 1;
  playerMoving = moveX !== 0 || moveY !== 0;
  if (moveX !== 0) playerFacing = moveX > 0 ? 1 : -1;

  if (currentLevel === 0 && tutorialStep === 0 && (moveX !== 0 || moveY !== 0)) {
    tutorialStep = 1;
    gameMessage.textContent = "Nice! Now try a hop with Space.";
  }
  const wasInAir = player.jumpHeight > 0 || player.jumpVelocity > 0;
  if (wasInAir) {
    player.jumpHeight = Math.max(0, player.jumpHeight + player.jumpVelocity * deltaTime);
    player.jumpVelocity -= 680 * deltaTime;
    if (player.jumpHeight === 0) player.jumpVelocity = 0;
  }

  const magnitude = Math.hypot(moveX, moveY) || 1;
  movePlayerAxis("x", (moveX / magnitude) * player.speed * deltaTime);
  movePlayerAxis("y", (moveY / magnitude) * player.speed * deltaTime);
  updatePressurePlates();
  playerStepTimer -= deltaTime;
  if (playerMoving && player.jumpHeight === 0 && !playerIsUnderwater() && playerStepTimer <= 0) {
    spawnParticles(player.x - playerFacing * 8, player.y + 13, 2, {
      colors: ["#c59d64", "#b8a7ae"],
      speed: 24,
      lift: 12,
      life: 0.32,
      gravity: 75,
      size: 2,
      shape: "dust"
    });
    playerStepTimer = 0.15;
  }
  if (wasInAir && player.jumpHeight === 0) {
    spawnParticles(player.x, player.y + 12, 8, {
      colors: ["#e6c982", "#c5eaf0"],
      speed: 52,
      lift: 16,
      life: 0.36,
      gravity: 100,
      size: 2.4,
      shape: "dust"
    });
  }
  const isUnderwater = playerIsUnderwater();
  if (wasUnderwater !== isUnderwater) {
    spawnParticles(player.x, waterSurfaceY(), 13, {
      colors: ["#9af4ff", "#58c9ed", "#d4fbff"],
      angle: isUnderwater ? -Math.PI / 2 : Math.PI / 2,
      spread: 1.8,
      speed: 64,
      lift: isUnderwater ? 22 : 0,
      gravity: isUnderwater ? 145 : -60,
      life: 0.58,
      size: 3,
      shape: "drop"
    });
    spawnParticleRing(player.x, waterSurfaceY(), "#9af4ff", 0.42, 12);
  }

  if (player.jumpHeight < 28) {
    const collidingCoil = roomCoils.find((coil) => circleCircleCollision(player, {
      x: coil.x,
      y: coil.y,
      radius: coil.radius
    }));
    if (collidingCoil) {
      takeCoilDamage(collidingCoil);
      if (respawnTimer > 0) {
        updatePressurePlates();
        return;
      }
    }
  }

  levelGears.forEach((gear) => {
    if (!gear.collected && circleCircleCollision(player, { ...gear, radius: 19 })) {
      gear.collected = true;
      spawnSparkBurst(gear.x, gear.y, 14, "#ffd77d");
      triggerScreenShake(1.5, 0.18);
      audioSystem.play("gear-pickup");
      const count = levelGears.filter((item) => item.collected).length;
      gameMessage.textContent = count === levelGears.length
        ? currentLevel === 0
          ? wavePuzzleComplete
            ? "Gears recovered. The cancellation puzzle is solved—reach the door."
            : "Gears recovered. Cancel both marked zones, then reach the door."
          : "Chamber gears recovered! Find its glowing door."
        : `Gear recovered. ${levelGears.length - count} more to find in this chamber.`;
    }
  });

  const door = currentRoom().door;
  const reachedDoor = circleRectangleCollision(player, door);
  if (reachedDoor && doorUnlocked()) {
    if (currentLevel < levels.length - 1) {
      completedLevelScore = waveScore;
      gameState = "level-complete";
      audioSystem.play("chamber-complete");
      gameMessage.textContent = `${currentRoom().name} complete! Final score: ${completedLevelScore} points.`;
    }
  }
}

function renderFrame(timestamp) {
  const deltaTime = gameState === "paused"
    ? 0
    : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;
  if (gameState !== "paused") elapsedTime += deltaTime;

  if (gameState === "playing") {
    updatePlayer(deltaTime);
  }
  if (gameState === "final-activation") {
    finalActivationTimer += deltaTime;
    const stage = Math.floor(finalActivationTimer / 0.68);
    if (stage > finalParticleStage) {
      finalParticleStage = stage;
      const color = stage % 2 === 0 ? "#ffe39b" : "#8ff8e1";
      spawnParticles(WIDTH / 2, HEIGHT / 2, 18, {
        colors: [color, "#fff5d5", "#9af4ff"],
        speed: 105,
        lift: 30,
        life: 0.88,
        gravity: -26,
        size: 3
      });
      spawnParticleRing(WIDTH / 2, HEIGHT / 2, color, 0.8, 48 + stage * 10);
      if (stage === 0 || stage === 3 || stage === 6) {
        triggerScreenShake(stage === 6 ? 4.5 : 2.8, 0.34);
      }
    }
    if (finalActivationTimer >= 5.2) {
      gameState = "won";
      audioSystem.play("victory");
      gameMessage.textContent = "The Master Clock is restored. The pocketwatch beats again.";
    }
  }
  updateVisualEffects(deltaTime);

  if (gameState === "title") drawTitleScreen(elapsedTime);
  if (gameState === "playing" || gameState === "paused" || gameState === "level-complete" || gameState === "game-over") {
    if (gameState === "paused" && pausedGameState === "final-activation") {
      drawMasterClockAnimation(elapsedTime);
    } else {
      drawGame(elapsedTime);
    }
  } else if (gameState === "final-activation") {
    drawMasterClockAnimation(elapsedTime);
  } else if (gameState === "won") {
    drawVictory(elapsedTime);
  }
  drawTransitionVeil();
  updateInterface();
  window.requestAnimationFrame(renderFrame);
}

function startGame(levelIndex) {
  if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= levels.length) {
    throw new RangeError(`Invalid chamber selection: ${levelIndex}.`);
  }
  waveScore = 0;
  completedLevelScore = 0;
  elapsedTime = 0;
  setLevel(levelIndex);
  keysDown.clear();
  instructionsVisible = false;
  gameState = "playing";
  beginLevelTransition();
  audioSystem.unlock();
  gameMessage.textContent = `Move with WASD, hop with Space, and explore ${currentRoom().name}.`;
}

function finishLoading() {
  if (gameState !== "loading") return;
  setLevel(0);
  gameState = "title";
  startButton.disabled = false;
  startButton.textContent = "Start adventure";
  loadingScreen.classList.add("is-hidden");
  updateInterface();
}

startButton.addEventListener("click", () => {
  startGame(Number(levelSelect.value));
});

document.querySelector("#instructions-button").addEventListener("click", () => {
  instructionsVisible = true;
  updateInterface();
});

document.querySelector("#close-instructions-button").addEventListener("click", () => {
  instructionsVisible = false;
  updateInterface();
});

document.querySelector("#pause-button").addEventListener("click", () => {
  if (gameState === "playing" || gameState === "final-activation") {
    pausedGameState = gameState;
    gameState = "paused";
    audioSystem.pause();
  } else if (gameState === "paused") {
    gameState = pausedGameState;
    audioSystem.resume();
  }
  keysDown.clear();
  updateInterface();
});

document.querySelector("#resume-button").addEventListener("click", () => {
  gameState = pausedGameState;
  audioSystem.resume();
  keysDown.clear();
  updateInterface();
});

function restartCurrentChamber() {
  setLevel(currentLevel);
  keysDown.clear();
  gameState = "playing";
  beginLevelTransition();
  audioSystem.resume();
  gameMessage.textContent = `Chamber restarted: ${currentRoom().name}.`;
  updateInterface();
}

document.querySelector("#restart-button").addEventListener("click", restartCurrentChamber);
document.querySelector("#level-restart-button").addEventListener("click", restartCurrentChamber);
document.querySelector("#game-over-restart-button").addEventListener("click", restartCurrentChamber);

function returnToTitle() {
  gameState = "title";
  instructionsVisible = false;
  startButton.disabled = false;
  startButton.textContent = "Start adventure";
  keysDown.clear();
  draggingSplitter = -1;
  transitionFadeTimer = 0;
  screenShakeTimer = 0;
  screenShakeDuration = 0;
  screenShakeStrength = 0;
  puzzleGlowTimer = 0;
  visualParticles.length = 0;
  audioSystem.stop();
  gameMessage.textContent = "A quiet clockwork world waits in the dark.";
  updateInterface();
}

document.querySelector("#main-menu-button").addEventListener("click", returnToTitle);
document.querySelector("#level-menu-button").addEventListener("click", returnToTitle);
document.querySelector("#game-over-menu-button").addEventListener("click", returnToTitle);
document.querySelector("#victory-menu-button").addEventListener("click", returnToTitle);

document.querySelector("#continue-button").addEventListener("click", () => {
  if (currentLevel >= levels.length - 1) return;
  setLevel(currentLevel + 1);
  keysDown.clear();
  gameState = "playing";
  beginLevelTransition();
  gameMessage.textContent = currentLevel === 2
    ? "The Master Clock Challenge: cancel C-D, A-B, D-E, then B-C. Find the hidden tide release, set all three dry levers in order within 75 seconds, recover the gears, and ignite the master clock."
    : `Chamber ${currentLevel + 1}: ${currentRoom().name}. Find its three gears.`;
  updateInterface();
});

document.querySelector("#respawn-button").addEventListener("click", () => {
  respawnPlayer();
  gameState = "playing";
  audioSystem.resume();
  updateInterface();
});

document.querySelector("#play-again-button").addEventListener("click", () => {
  levelSelect.value = "0";
  startGame(0);
});

audioVolume.addEventListener("input", () => {
  const value = Number(audioVolume.value);
  audioSystem.setVolume(value / 100);
  audioVolumeValue.value = `${value}%`;
  audioVolumeValue.textContent = `${value}%`;
});

audioMuteButton.addEventListener("click", () => {
  const muted = audioSystem.toggleMute();
  audioMuteButton.textContent = muted ? "Unmute sound" : "Mute sound";
  audioMuteButton.setAttribute("aria-pressed", String(muted));
});

function updateInterface() {
  const activeGame = gameState !== "loading" && gameState !== "title";
  gameHud.hidden = !activeGame;
  titleScreen.hidden = gameState !== "title" || instructionsVisible;
  instructionsScreen.hidden = !instructionsVisible;
  pauseScreen.hidden = gameState !== "paused";
  levelCompleteScreen.hidden = gameState !== "level-complete";
  gameOverScreen.hidden = gameState !== "game-over";
  victoryScreen.hidden = gameState !== "won";
  document.querySelector("#pause-button").querySelector("span").textContent =
    gameState === "paused" ? "Resume" : "Pause";

  if (!activeGame) return;

  hudLevel.textContent = `${currentLevel + 1} · ${currentRoom().name}`;
  hudScore.textContent = String(waveScore);
  hudHealth.textContent = `${health} / ${MAX_HEALTH}`;
  hudHealth.setAttribute("aria-label", `Integrity ${health} of ${MAX_HEALTH}`);
  const waterLevelled = currentLevel === 1 || currentLevel === 2;
  const lowerLeverWet = waterLevelled && isLowerLeverSubmerged();
  hudWater.textContent = waterLevelled
    ? `${Math.round(waterLevel)}%${lowerLeverWet ? " · LEVERS WET" : waterLevel >= 12 ? " · AT RISK" : ""}`
    : "—";
  hudWaterCard.classList.toggle("is-warning", waterLevelled && (lowerLeverWet || waterLevel >= 12));
  hudWaterCard.classList.toggle("is-safe", waterLevelled && !lowerLeverWet && waterLevel < 12);

  if (currentLevel === 2 && masterSequenceTimerActive) {
    hudCountdown.textContent = `${Math.ceil(masterSequenceTimer)}s · LEVERS`;
  } else if (waterLevelled && !waterDraining && waterLevel < 84) {
    hudCountdown.textContent = `SURGE IN ${Math.ceil(10 - waterRiseTimer)}s`;
  } else if (waterLevelled && waterDraining && waterLevel > 0) {
    hudCountdown.textContent = "DRAINING";
  } else if (currentLevel === 2 && wavePuzzleComplete && !roomSwitches.some((item) => item.role === "final-master" && item.activated)) {
    hudCountdown.textContent = "IGNITE THE CLOCK";
  } else {
    hudCountdown.textContent = "—";
  }

  const collectedGears = levelGears.filter((gear) => gear.collected).length;
  const activatedSwitches = roomSwitches.filter((item) => item.activated).length;
  const activatedLevers = roomLevers.filter((lever) => lever.activated).length;
  const completedSteps = waveChannelAwards.size + collectedGears + activatedSwitches + activatedLevers;
  const totalSteps = waveChannels.length + levelGears.length + roomSwitches.length + roomLevers.length;
  hudProgressLabel.textContent = `${completedSteps} / ${totalSteps}`;
  hudProgress.style.width = `${totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0}%`;

  if (gameState === "level-complete") {
    document.querySelector("#level-complete-title").textContent = currentRoom().name;
    document.querySelector("#level-complete-description").textContent =
      currentLevel === 0 ? "The mechanism is aligned. The Rising Water Chamber awaits." : "The tide is tamed. The Master Clock Challenge awaits.";
    document.querySelector("#level-complete-score").textContent = `SCORE · ${completedLevelScore}`;
    document.querySelector("#continue-button").textContent =
      currentLevel === levels.length - 2 ? "Enter the final chamber" : "Continue";
  }
  if (gameState === "won") {
    document.querySelector("#victory-score").textContent = `FINAL SCORE · ${waveScore}`;
  }
}

function getSplitterBounds(splitter) {
  const channel = getSplitterChannel(splitter);
  if (!channel) throw new Error(`Missing wave channel for splitter ${splitter.label}.`);
  if (currentLevel === 0) return [255, 745];
  if (splitter.role === "single") return [channel.sourceX + 30, channel.nodeX - 30];
  return splitter.role === "start"
    ? [channel.sourceX + 30, channel.zoneX - 30]
    : [channel.zoneX + 30, channel.nodeX - 30];
}

function setSplitterPosition(splitter, x) {
  if (waveChannelAwards.has(splitter.channelId)) return;
  const [minimum, maximum] = getSplitterBounds(splitter);
  splitter.x = clamp(x, minimum, maximum);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === "Escape") {
    event.preventDefault();
    if (instructionsVisible) {
      instructionsVisible = false;
      updateInterface();
    } else if (gameState === "playing" || gameState === "final-activation") {
      pausedGameState = gameState;
      gameState = "paused";
      keysDown.clear();
      audioSystem.pause();
      updateInterface();
    } else if (gameState === "paused") {
      gameState = pausedGameState;
      keysDown.clear();
      audioSystem.resume();
      updateInterface();
    }
    return;
  }
  if (gameState !== "playing") return;

  if (key === "e" && !event.repeat) {
    event.preventDefault();
    if (activateNearbyInteractable()) return;
    if (waveSplitters.length > 0
      && !waveChannelAwards.has(waveSplitters[selectedSplitter].channelId)) {
      waveSplitters[selectedSplitter].phase = (waveSplitters[selectedSplitter].phase + 90) % 360;
      updateWaveMessage();
    }
    return;
  }

  if (waveSplitters.length > 0) {
    if (key === "Tab") {
      event.preventDefault();
      if (!event.repeat) {
        selectedSplitter = (selectedSplitter + 1) % waveSplitters.length;
        updateWaveMessage();
      }
      return;
    }

    const splitter = waveSplitters[selectedSplitter];
    if ((currentLevel === 0 || event.shiftKey) && (key === "ArrowLeft" || key === "ArrowRight")) {
      event.preventDefault();
      if (!waveChannelAwards.has(splitter.channelId)) {
        setSplitterPosition(splitter, splitter.x + (key === "ArrowRight" ? 5 : -5));
      }
      updateWaveMessage();
      return;
    }
    if (key === "q") {
      event.preventDefault();
      if (!event.repeat && !waveChannelAwards.has(splitter.channelId)) {
        splitter.direction *= -1;
        updateWaveMessage();
      }
      return;
    }
  }

  if (key === " " && !event.repeat) {
    if (player.jumpHeight === 0) player.jumpVelocity = 255;
    if (currentLevel === 0 && tutorialStep === 1) {
      tutorialStep = 2;
      gameMessage.textContent = "Hop learned! Find the gold lever and press E to try it.";
    }
  }

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) {
    event.preventDefault();
  }
  keysDown.add(key);
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keysDown.delete(key);
});

window.addEventListener("blur", () => keysDown.clear());

function pointerPosition(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * WIDTH,
    y: ((event.clientY - bounds.top) / bounds.height) * HEIGHT
  };
}

function splitterAt(point) {
  return waveSplitters.findIndex((splitter) => {
    const channel = getSplitterChannel(splitter);
    return channel && Math.hypot(point.x - splitter.x, point.y - channel.y) <= 27;
  });
}

canvas.addEventListener("pointerdown", (event) => {
  if (gameState !== "playing" || waveChannels.length === 0) return;
  const index = splitterAt(pointerPosition(event));
  if (index < 0 || waveChannelAwards.has(waveSplitters[index].channelId)) return;
  event.preventDefault();
  selectedSplitter = index;
  draggingSplitter = index;
  canvas.focus();
  canvas.setPointerCapture(event.pointerId);
  updateWaveMessage();
});

canvas.addEventListener("pointermove", (event) => {
  if (draggingSplitter >= 0) {
    const point = pointerPosition(event);
    setSplitterPosition(waveSplitters[draggingSplitter], point.x);
    canvas.style.cursor = "grabbing";
    updateWaveMessage();
    return;
  }
  const index = gameState === "playing" && waveChannels.length > 0
    ? splitterAt(pointerPosition(event))
    : -1;
  canvas.style.cursor = index >= 0 ? "grab" : "default";
});

function finishSplitterDrag(event) {
  if (draggingSplitter < 0) return;
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  draggingSplitter = -1;
  canvas.style.cursor = "default";
}

canvas.addEventListener("pointerup", finishSplitterDrag);
canvas.addEventListener("pointercancel", finishSplitterDrag);

window.requestAnimationFrame(renderFrame);
finishLoading();