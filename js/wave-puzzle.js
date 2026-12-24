"use strict";

function getWaveChannel(id) {
  return waveChannels.find((channel) => channel.id === id);
}

function getSplittersForChannel(channel) {
  return waveSplitters
    .filter((splitter) => splitter.channelId === channel.id)
    .sort((first, second) => first.x - second.x);
}

function getSplitterChannel(splitter) {
  return getWaveChannel(splitter.channelId);
}

function getWaveInterference(channel, time) {
  const waveNumber = (Math.PI * 2) / waveModel.wavelength;
  const angularFrequency = Math.PI * 2 * waveModel.frequency;
  const splitters = getSplittersForChannel(channel);
  const [splitterA, splitterB] = splitters;
  if (channel.singleSplitter) {
    if (!splitterA || splitterB) {
      throw new Error(`Wave channel ${channel.id} must have exactly one splitter.`);
    }
    const phaseA = waveNumber * (channel.zoneX - channel.sourceX) - angularFrequency * time
      + (splitterA.phase * Math.PI) / 180
      + waveNumber * (splitterA.x - splitterA.phaseReferenceX);
    const phaseB = waveNumber * (channel.nodeX - channel.zoneX) - angularFrequency * time
      + (channel.reflectedPhase || 0);
    const incomingAmplitude = splitterA.direction === 1 ? waveModel.amplitude : 0;
    const amplitude = Math.sqrt(
      incomingAmplitude ** 2
      + waveModel.amplitude ** 2
      + 2 * incomingAmplitude * waveModel.amplitude * Math.cos(phaseB - phaseA)
    );
    return { amplitude, phaseA, phaseB };
  }
  if (!splitterA || !splitterB) {
    throw new Error(`Wave channel ${channel.id} must have exactly two splitters.`);
  }
  const phaseA = waveNumber * (channel.zoneX - channel.sourceX) - angularFrequency * time
    + (splitterA.phase * Math.PI) / 180
    + waveNumber * (splitterA.x - splitterA.phaseReferenceX);
  const phaseB = waveNumber * (channel.nodeX - channel.zoneX) - angularFrequency * time
    + (splitterB.phase * Math.PI) / 180
    + waveNumber * (splitterB.x - splitterB.phaseReferenceX);
  const incomingAmplitude = splitterA.direction === 1 ? waveModel.amplitude : 0;
  const counterWaveAmplitude = splitterB.direction === -1 ? waveModel.amplitude : 0;
  const amplitude = Math.sqrt(
    incomingAmplitude ** 2
    + counterWaveAmplitude ** 2
    + 2 * incomingAmplitude * counterWaveAmplitude * Math.cos(phaseB - phaseA)
  );
  return { amplitude, phaseA, phaseB };
}

function isWaveChannelCancelled(channel) {
  const splitters = getSplittersForChannel(channel);
  if (channel.singleSplitter) {
    const [splitter] = splitters;
    return Boolean(
      splitter
      && splitters.length === 1
      && splitter.direction === 1
      && getWaveInterference(channel, elapsedTime).amplitude <= waveModel.cancellationThreshold
    );
  }
  const [splitterA, splitterB] = splitters;
  return Boolean(
    splitterA
    && splitterB
    && splitterA.direction === 1
    && splitterB.direction === -1
    && getWaveInterference(channel, elapsedTime).amplitude <= waveModel.cancellationThreshold
  );
}

function isWavePuzzleSolved() {
  return waveChannels.length > 0
    && waveChannels.every((channel) => waveChannelAwards.has(channel.id));
}

function evaluateWavePuzzle() {
  if (currentLevel > 2 || waveChannels.length === 0) return;
  if (currentLevel === 2) {
    const nextChannelId = currentRoom().waveSequence[waveChannelAwards.size];
    const nextChannel = getWaveChannel(nextChannelId);
    if (nextChannel && isWaveChannelCancelled(nextChannel)) {
      waveChannelAwards.add(nextChannel.id);
      waveScore += 400;
      spawnParticles(nextChannel.zoneX, nextChannel.y, 22, {
        colors: ["#92fff0", "#fff1bd", "#81dcff"],
        speed: 112,
        life: 0.72,
        lift: 20,
        gravity: 55,
        size: 3
      });
      spawnParticleRing(nextChannel.zoneX, nextChannel.y, "#90fff0", 0.55, 24);
      triggerScreenShake(2.2, 0.24);
      audioSystem.play("wave-lock");
    }
  } else {
    waveChannels.forEach((channel) => {
      if (isWaveChannelCancelled(channel) && !waveChannelAwards.has(channel.id)) {
        waveChannelAwards.add(channel.id);
        waveScore += currentLevel === 0 ? 500 : 250;
        spawnParticles(channel.zoneX, channel.y, 18, {
          colors: ["#92fff0", "#fff1bd", "#81dcff"],
          speed: 105,
          life: 0.65,
          lift: 16,
          gravity: 60,
          size: 3
        });
        spawnParticleRing(channel.zoneX, channel.y, "#90fff0", 0.52, 22);
        triggerScreenShake(2, 0.22);
        audioSystem.play("wave-lock");
      }
    });
  }
  if (!wavePuzzleComplete && isWavePuzzleSolved()) {
    wavePuzzleComplete = true;
    puzzleGlowTimer = 1.8;
    const nodes = new Set();
    waveChannels.forEach((channel) => {
      [channel.sourceX, channel.nodeX].forEach((x) => {
        if (nodes.has(x)) return;
        nodes.add(x);
        spawnParticles(x, channel.y, 8, {
          colors: ["#9affdf", "#e7ffcf", "#9af4ff"],
          speed: 78,
          life: 0.9,
          lift: 30,
          gravity: 45,
          size: 2.5
        });
      });
    });
    triggerScreenShake(3.2, 0.4);
    audioSystem.play("puzzle-complete");
    if (currentLevel === 0) tutorialStep = 4;
  }
}

function updateWaveMessage() {
  evaluateWavePuzzle();
  if (waveSplitters.length === 0 || !waveSplitters[selectedSplitter]) return;
  if (currentLevel === 1) {
    const splitter = waveSplitters[selectedSplitter];
    const channel = getSplitterChannel(splitter);
    const result = getWaveInterference(channel, elapsedTime).amplitude;
    gameMessage.textContent = wavePuzzleComplete
      ? `Both channels cancelled. Tune the west and east controls, stabilize Node B, then release the drain. Water: ${Math.round(waterLevel)}%.`
      : waveChannelAwards.has(channel.id)
        ? `${channel.label} secured. Tune the other channel, then activate both tuners and stabilize Node B. Water: ${Math.round(waterLevel)}%.`
        : `Splitter ${splitter.label} · ${splitter.direction === 1 ? "right" : "left"} · ${splitter.phase}° · ${channel.label} result ${result.toFixed(2)}. Water: ${Math.round(waterLevel)}%.`;
    return;
  }
  if (currentLevel === 2) {
    const splitter = waveSplitters[selectedSplitter];
    const channel = getSplitterChannel(splitter);
    const nextChannelId = currentRoom().waveSequence[waveChannelAwards.size];
    const nextChannel = getWaveChannel(nextChannelId);
    const result = getWaveInterference(channel, elapsedTime).amplitude;
    gameMessage.textContent = wavePuzzleComplete
      ? "All four ripples are cancelled. Find the hidden tide release, then tune the three lower levers in order."
      : waveChannelAwards.has(channel.id)
        ? `${channel.label} secured. The next required ripple is ${nextChannel ? nextChannel.label : "complete"}.`
        : channel.id !== nextChannelId
          ? `Sequence lock: cancel ${nextChannel ? nextChannel.label : "the next ripple"} before ${channel.label}.`
          : `Splitter ${splitter.label} · phase ${splitter.phase}° · ${channel.label} result ${result.toFixed(2)}. Cancel ripples in the displayed order.`;
    return;
  }
  if (wavePuzzleComplete) {
    gameMessage.textContent = roomLevers.some((lever) => lever.activated)
      ? "The exit is open. Walk through the glowing door."
      : `Cancellation achieved! ${waveScore} points earned. Pull the exit lever with E.`;
    return;
  }
  gameMessage.textContent = `Splitter ${waveSplitters[selectedSplitter].label} selected · direction ${
    waveSplitters[selectedSplitter].direction === 1 ? "right" : "left"
  } · phase ${waveSplitters[selectedSplitter].phase}°. Align opposite-phase waves.`;
}

function getSplitterBounds(splitter) {
  const channel = getSplitterChannel(splitter);
  if (!channel) throw new Error(`Missing wave channel for splitter ${splitter.label}.`);
  if (currentLevel === 0) return [255, 745];
  if (splitter.role === "single") return [channel.sourceX + 30, channel.nodeX - 30];
  return splitter.role === "start"
    ? [channel.sourceX + 30, channel.zoneX - 30]
    : [channel.zoneX + 30, channel.nodeX - 30];
}

function setSplitterPosition(splitter, x) {
  if (waveChannelAwards.has(splitter.channelId)) return;
  const [minimum, maximum] = getSplitterBounds(splitter);
  splitter.x = clamp(x, minimum, maximum);
}
