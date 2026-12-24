"use strict";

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
