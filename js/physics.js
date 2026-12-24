"use strict";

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
