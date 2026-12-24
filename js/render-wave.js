"use strict";

function waveDisplacements(channel, x, time) {
  const waveNumber = (Math.PI * 2) / waveModel.wavelength;
  const angularFrequency = Math.PI * 2 * waveModel.frequency;
  const [splitterA, splitterB] = getSplittersForChannel(channel);
  if (channel.singleSplitter) {
    const incoming = splitterA.direction === 1
      ? waveModel.amplitude * Math.sin(
        waveNumber * (x - channel.sourceX) - angularFrequency * time
        + (splitterA.phase * Math.PI) / 180
        + waveNumber * (splitterA.x - splitterA.phaseReferenceX)
      )
      : 0;
    const counterWave = waveModel.amplitude * Math.sin(
      waveNumber * (channel.nodeX - x) - angularFrequency * time
      + (channel.reflectedPhase || 0)
    );
    return { incoming, counterWave, combined: incoming + counterWave };
  }
  const incoming = splitterA.direction === 1
    ? waveModel.amplitude * Math.sin(
      waveNumber * (x - channel.sourceX) - angularFrequency * time
      + (splitterA.phase * Math.PI) / 180
      + waveNumber * (splitterA.x - splitterA.phaseReferenceX)
    )
    : 0;
  const counterWave = splitterB.direction === -1
    ? waveModel.amplitude * Math.sin(
      waveNumber * (channel.nodeX - x) - angularFrequency * time
      + (splitterB.phase * Math.PI) / 180
      + waveNumber * (splitterB.x - splitterB.phaseReferenceX)
    )
    : 0;
  return { incoming, counterWave, combined: incoming + counterWave };
}

function drawWaveInteractions(channel, time) {
  const left = channel.sourceX + 15;
  const right = channel.nodeX - 15;
  const steps = Math.ceil((right - left) / 4);

  context.save();
  context.beginPath();
  context.rect(left, channel.y - 15, right - left, 30);
  context.clip();

  const targetAmplitude = getWaveInterference(channel, time).amplitude;
  const zoneGlow = targetAmplitude <= waveModel.cancellationThreshold
    ? "rgba(91, 255, 206, 0.19)"
    : "rgba(79, 205, 255, 0.12)";
  const zoneX = channel.zoneX;
  const zone = context.createLinearGradient(zoneX - 23, 0, zoneX + 23, 0);
  zone.addColorStop(0, "rgba(30, 114, 143, 0)");
  zone.addColorStop(0.5, zoneGlow);
  zone.addColorStop(1, "rgba(30, 114, 143, 0)");
  context.fillStyle = zone;
  context.fillRect(zoneX - 23, channel.y - 15, 46, 30);

  const paths = [
    { key: "incoming", yOffset: -4, color: "#398aff", shadow: "#3d8cff", alpha: 0.86 },
    { key: "counterWave", yOffset: 4, color: "#61efff", shadow: "#32e3ff", alpha: 0.9 },
    { key: "combined", yOffset: 0, color: targetAmplitude <= waveModel.cancellationThreshold ? "#76ffd1" : "#c5f8ff", shadow: targetAmplitude <= waveModel.cancellationThreshold ? "#54ffd5" : "#6ae9ff", alpha: 1 }
  ];

  paths.forEach((path) => {
    context.globalAlpha = path.alpha;
    context.strokeStyle = path.color;
    context.shadowColor = path.shadow;
    context.shadowBlur = path.key === "combined" ? 11 : 6;
    context.lineWidth = path.key === "combined" ? 2.2 : 1.25;
    context.beginPath();
    for (let step = 0; step <= steps; step += 1) {
      const x = left + ((right - left) * step) / steps;
      const waves = waveDisplacements(channel, x, time);
      const value = waves[path.key];
      const y = channel.y + path.yOffset + value * waveModel.pixelsPerUnit;
      if (step === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  });

  const pulseTravel = (time * 118) % (right - left);
  const incomingPulseX = left + pulseTravel;
  const incomingPulse = waveDisplacements(channel, incomingPulseX, time);
  context.globalAlpha = 0.92;
  context.fillStyle = "#e5fbff";
  context.shadowColor = "#68eaff";
  context.shadowBlur = 14;
  context.beginPath();
  context.arc(incomingPulseX, channel.y + incomingPulse.incoming * waveModel.pixelsPerUnit, 2.8, 0, Math.PI * 2);
  context.fill();

  const counterPulseX = right - ((time * 118 + 83) % (right - left));
  const counterPulse = waveDisplacements(channel, counterPulseX, time);
  context.fillStyle = "#9effff";
  context.beginPath();
  context.arc(counterPulseX, channel.y + counterPulse.counterWave * waveModel.pixelsPerUnit, 2.8, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.save();
  context.setLineDash([4, 5]);
  context.strokeStyle = targetAmplitude <= waveModel.cancellationThreshold
    ? "rgba(105, 255, 208, 0.9)"
    : "rgba(133, 216, 241, 0.8)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(zoneX, channel.y - 18);
  context.lineTo(zoneX, channel.y + 18);
  context.stroke();
  context.restore();
}

function drawWaveNode(x, y, label, active, time, direction) {
  const pulse = (Math.sin(time * 3.5) + 1) / 2;
  const color = active ? "#8ff8ff" : "#4383a0";
  context.save();
  context.translate(x, y);
  context.shadowColor = color;
  context.shadowBlur = active ? 18 + pulse * 12 : 8;
  context.fillStyle = active ? "rgba(91, 231, 255, 0.25)" : "rgba(34, 78, 105, 0.3)";
  context.strokeStyle = active ? "#a4fcff" : "#7ba2a9";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, 17 + (active ? pulse * 2 : 0), 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.fillStyle = active ? "#e5ffff" : "#96b6bd";
  context.beginPath();
  context.arc(0, 0, 5, 0, Math.PI * 2);
  context.fill();
  if (direction !== 0) {
    context.strokeStyle = active ? "#a4fcff" : "#7ba2a9";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-26 * direction, 0);
    context.lineTo(26 * direction, 0);
    context.moveTo(20 * direction, -6);
    context.lineTo(26 * direction, 0);
    context.lineTo(20 * direction, 6);
    context.stroke();
  }
  context.restore();

  context.textAlign = "center";
  context.font = "bold 10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = active ? "#bafcff" : "#a8c0c5";
  context.fillText(`NODE ${label}`, x, y - 27);
}

function drawWaveSplitter(splitter, channel, index, time) {
  const selected = index === selectedSplitter;
  const railLength = channel.nodeX - channel.sourceX;
  const pulseTravel = (time * 118 + index * 83) % railLength;
  const splitterTravel = splitter.x - channel.sourceX;
  const signalPass = Math.abs(pulseTravel - splitterTravel) < 14
    || Math.abs(railLength - pulseTravel - splitterTravel) < 14;
  context.save();
  context.strokeStyle = selected ? "rgba(255, 218, 129, 0.68)" : "rgba(210, 178, 113, 0.34)";
  context.lineWidth = selected ? 3 : 2;
  context.beginPath();
  context.moveTo(splitter.x, channel.y - 23);
  context.lineTo(splitter.x, channel.y + 23);
  context.stroke();
  if (selected) {
    context.strokeStyle = "rgba(255, 229, 163, 0.6)";
    context.beginPath();
    context.moveTo(splitter.x - 7, channel.y - 26);
    context.lineTo(splitter.x + 7, channel.y - 26);
    context.moveTo(splitter.x - 7, channel.y + 26);
    context.lineTo(splitter.x + 7, channel.y + 26);
    context.stroke();
  }
  context.restore();

  drawGearShape(
    splitter.x,
    channel.y,
    20,
    time * (splitter.direction * 0.25),
    signalPass ? "#e7c16c" : "#b38c54",
    1
  );
  context.save();
  context.translate(splitter.x, channel.y);
  context.fillStyle = "#282039";
  context.strokeStyle = signalPass ? "#9ff9ff" : "#d7b56e";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, 9, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  const arrowDirection = splitter.direction;
  context.strokeStyle = signalPass ? "#b9fbff" : "#f1d594";
  context.fillStyle = context.strokeStyle;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-5 * arrowDirection, 0);
  context.lineTo(5 * arrowDirection, 0);
  context.stroke();
  context.beginPath();
  context.moveTo(5 * arrowDirection, 0);
  context.lineTo(1 * arrowDirection, -4);
  context.lineTo(1 * arrowDirection, 4);
  context.closePath();
  context.fill();
  context.restore();

  const position = Math.round(((splitter.x - channel.sourceX) / (channel.nodeX - channel.sourceX)) * 100);
  const labelX = clamp(splitter.x - 78, 24, WIDTH - 180);
  context.fillStyle = "rgba(19, 17, 31, 0.9)";
  context.strokeStyle = selected ? "rgba(226, 190, 113, 0.85)" : "rgba(158, 133, 95, 0.55)";
  context.lineWidth = 1;
  context.fillRect(labelX, channel.y + 27, 156, 23);
  context.strokeRect(labelX, channel.y + 27, 156, 23);
  context.textAlign = "center";
  context.font = "11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = selected ? "#f2d89e" : "#c8bdce";
  context.fillText(
    `${splitter.label} · ${position}% · ${splitter.direction === 1 ? "→" : "←"} · ${splitter.phase}°`,
    labelX + 78,
    channel.y + 43
  );
}

function drawTutorial() {
  if (gameState !== "playing" || currentLevel !== 0) return;
  const messages = [
    ["1 · MOVE", "Walk with W A S D. The open chamber is safe to explore."],
    ["2 · HOP", "Press Space to make a small hop across the clockwork floor."],
    ["3 · INTERACT", "Walk to the gold exit lever and press E. It needs the waves cancelled."],
    ["4 · ALIGN THE WAVES", "Select A or B with Tab. Slide A right and B left, or drag them, to cancel."],
    ["5 · ESCAPE", "The waves are cancelled! Pull the exit lever with E, then reach the door."],
    ["THE FIRST ESCAPE", "Chamber complete. Continue when you're ready for the Rising Water Chamber."]
  ];
  const [title, message] = messages[Math.min(tutorialStep, messages.length - 1)];
  context.save();
  context.fillStyle = "rgba(19, 16, 29, 0.94)";
  context.strokeStyle = tutorialStep >= 4 ? "rgba(117, 232, 193, 0.82)" : "rgba(200, 162, 98, 0.72)";
  context.lineWidth = 1;
  context.fillRect(313, 184, 428, 55);
  context.strokeRect(313, 184, 428, 55);
  context.textAlign = "center";
  context.font = "bold 11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = tutorialStep >= 4 ? "#aaffdf" : "#e5c986";
  context.fillText(title, 527, 201);
  context.font = "11px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#d1c8d8";
  context.fillText(message, 527, 222, 408);
  context.restore();
}

function drawWaveChannel(channel, time, drawnNodes) {
  const metrics = getWaveInterference(channel, time);
  const cancelled = waveChannelAwards.has(channel.id) || isWaveChannelCancelled(channel);
  drawWaterChannel({
    x: channel.sourceX,
    y: channel.y - 16,
    width: channel.nodeX - channel.sourceX,
    height: 32
  }, time);
  context.strokeStyle = "rgba(223, 182, 112, 0.78)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(channel.sourceX, channel.y - 21);
  context.lineTo(channel.nodeX, channel.y - 21);
  context.moveTo(channel.sourceX, channel.y + 21);
  context.lineTo(channel.nodeX, channel.y + 21);
  context.stroke();
  drawWaveInteractions(channel, time);

  context.textAlign = "center";
  context.font = "bold 9px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = cancelled ? "#9dffd8" : "#b9dce7";
  context.fillText(`ZONE ${channel.label}`, channel.zoneX, channel.y - 23);
  if (!drawnNodes.has(channel.sourceLabel)) {
    drawWaveNode(
      channel.sourceX,
      channel.y,
      channel.sourceLabel,
      true,
      time,
      channel.sourceLabel === "B" ? 0 : 1
    );
    drawnNodes.add(channel.sourceLabel);
  }
  if (!drawnNodes.has(channel.nodeLabel)) {
    drawWaveNode(
      channel.nodeX,
      channel.y,
      channel.nodeLabel,
      true,
      time,
      channel.nodeLabel === "B" ? 0 : -1
    );
    drawnNodes.add(channel.nodeLabel);
  }

  getSplittersForChannel(channel).forEach((splitter) => {
    drawWaveSplitter(splitter, channel, waveSplitters.indexOf(splitter), time);
  });
  context.save();
  context.fillStyle = cancelled ? "rgba(15, 75, 58, 0.9)" : "rgba(68, 34, 45, 0.9)";
  context.strokeStyle = cancelled ? "rgba(105, 255, 208, 0.8)" : "rgba(242, 139, 151, 0.7)";
  context.lineWidth = 1;
  context.fillRect(channel.zoneX - 100, channel.y + 57, 200, 19);
  context.strokeRect(channel.zoneX - 100, channel.y + 57, 200, 19);
  context.textAlign = "center";
  context.font = "bold 10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = cancelled ? "#aaffdf" : "#ffc0c9";
  context.fillText(
    cancelled ? `CANCELLED · ${metrics.amplitude.toFixed(2)}` : `RESULT ${metrics.amplitude.toFixed(2)} · TARGET ≤ 0.20`,
    channel.zoneX,
    channel.y + 70,
    194
  );
  context.restore();
}

function drawWavePuzzle(time) {
  if (waveChannels.length === 0) return;
  context.fillStyle = "rgba(17, 14, 29, 0.78)";
  context.strokeStyle = "rgba(200, 162, 98, 0.58)";
  context.lineWidth = 1;
  context.fillRect(313, 91, 428, 44);
  context.strokeRect(313, 91, 428, 44);
  context.textAlign = "center";
  context.font = currentLevel === 2
    ? "bold 11px 'Segoe UI', Arial, sans-serif"
    : "bold 12px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#e5c986";
  const readings = waveChannels.map((channel) => (
    `${channel.label} ${getWaveInterference(channel, time).amplitude.toFixed(2)}`
  )).join("  ·  ");
  const sequence = currentRoom().waveSequence;
  const nextChannelId = sequence ? sequence[waveChannelAwards.size] : null;
  const nextChannel = nextChannelId ? getWaveChannel(nextChannelId) : null;
  context.fillText(currentLevel === 0
    ? `THE CANCELLATION ZONE · RESULT ${readings} / ${waveModel.cancellationThreshold.toFixed(2)}`
    : currentLevel === 2
      ? `MASTER CLOCK · NEXT RIPPLE ${nextChannel ? nextChannel.label : "SEQUENCE COMPLETE"}`
      : `THREE-NODE WAVE RELAY · ${readings}`, 527, 108, 420);
  context.font = currentLevel === 2
    ? "9px 'Segoe UI', Arial, sans-serif"
    : "10px 'Segoe UI', Arial, sans-serif";
  context.fillStyle = "#c8bfd0";
  context.fillText(currentLevel === 0
    ? "TAB select · ←/→ slide · Q direction · E phase · or drag either splitter"
    : currentLevel === 2
      ? "ORDER CD → AB → DE → BC · TAB select · SHIFT+←/→ slide · Q direction · E phase"
      : "TAB select · SHIFT+←/→ slide · Q direction · E phase · or drag a splitter", 527, 125, 420);
  const drawnNodes = new Set();
  waveChannels.forEach((channel) => drawWaveChannel(channel, time, drawnNodes));

  if (wavePuzzleComplete && currentLevel === 0) {
    context.save();
    context.fillStyle = "rgba(14, 79, 58, 0.92)";
    context.strokeStyle = "#83ffd0";
    context.lineWidth = 1.5;
    context.fillRect(389, 149, 222, 25);
    context.strokeRect(389, 149, 222, 25);
    context.textAlign = "center";
    context.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    context.fillStyle = "#b5ffe1";
    context.fillText(`WAVES CANCELLED · +${waveScore} POINTS`, 500, 166);
    context.restore();
  }
  if (currentLevel === 0) drawTutorial();
}
