"use strict";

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
