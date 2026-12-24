"use strict";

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
