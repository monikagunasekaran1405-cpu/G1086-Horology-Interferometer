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

const MASTER_SEQUENCE_SECONDS = 75;
const MAX_PARTICLES = 180;
