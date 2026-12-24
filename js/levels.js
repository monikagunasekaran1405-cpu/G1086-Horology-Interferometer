"use strict";

const wavePuzzleLayouts = [
  {
    channels: [{ ...waveChannel, id: "tutorial", label: "A-B", sourceLabel: "A", nodeLabel: "B" }],
    splitters: splitterDefaults
  }
];

const levels = [
  {
    name: "The First Escape",
    spawn: { x: 95, y: 490 },
    door: { x: 900, y: 432, width: 58, height: 104 },
    gears: [],
    coils: [],
    cogs: [{ x: 122, y: 176, radius: 70, speed: 0.18 }, { x: 885, y: 145, radius: 49, speed: -0.29 }, { x: 812, y: 520, radius: 37, speed: 0.42 }],
    platforms: [{ x: 420, y: 420, width: 160 }],
    barriers: [{ id: "escapement-gate", x: 920, y: 80, width: 20, height: 480 }],
    blocks: [],
    levers: [{ id: "gate-lever", x: 790, y: 520, label: "ESCAPEMENT GATE", barrierId: "escapement-gate" }],
    switches: [],
    pressurePlates: [],
    channels: []
  }
];
