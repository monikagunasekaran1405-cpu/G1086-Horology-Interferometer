"use strict";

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
  drawCenteredText(currentRoom().name.toUpperCase(), 240, "bold 46px Georgia", "#f0d39a");
  drawCenteredText("The waves are still. The exit is open.", 286, "19px Georgia", "#d9c9ad");
  drawCenteredText(`FINAL SCORE · ${completedLevelScore} POINTS`, 332, "bold 22px Georgia", "#aaffdf");
  drawCenteredText(
    currentLevel < levels.length - 1
      ? `Press Continue below when you're ready for Chamber ${currentLevel + 2}.`
      : "Press Continue below to complete your run.",
    382,
    "17px Georgia",
    "#c5b9d1"
  );
}
