"use strict";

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
