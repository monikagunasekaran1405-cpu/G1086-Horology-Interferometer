"use strict";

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
