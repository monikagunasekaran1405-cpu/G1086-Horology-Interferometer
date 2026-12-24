"use strict";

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
