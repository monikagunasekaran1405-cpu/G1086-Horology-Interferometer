"use strict";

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

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}
