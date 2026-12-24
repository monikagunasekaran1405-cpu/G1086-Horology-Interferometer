"use strict";

const wavePuzzleLayouts = [
  {
    channels: [{ ...waveChannel, id: "tutorial", label: "A-B", sourceLabel: "A", nodeLabel: "B" }],
    splitters: splitterDefaults
  },
  {
    channels: [
      { id: "west", label: "A-B", sourceX: 115, nodeX: 500, zoneX: 307.5, y: 300, sourceLabel: "A", nodeLabel: "B" },
      { id: "east", label: "B-C", sourceX: 500, nodeX: 885, zoneX: 692.5, y: 300, sourceLabel: "B", nodeLabel: "C" }
    ],
    splitters: [
      { label: "A1", channelId: "west", role: "start", x: 190, direction: 1, phase: 90, phaseReferenceX: 190 },
      { label: "B1", channelId: "west", role: "end", x: 415, direction: -1, phase: 90, phaseReferenceX: 415 },
      { label: "A2", channelId: "east", role: "start", x: 590, direction: 1, phase: 90, phaseReferenceX: 590 },
      { label: "B2", channelId: "east", role: "end", x: 810, direction: -1, phase: 90, phaseReferenceX: 810 }
    ]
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
  },
  {
    name: "The Rising Water Chamber",
    spawn: { x: 90, y: 500 },
    door: { x: 900, y: 432, width: 58, height: 104 },
    gears: [{ x: 350, y: 175 }, { x: 500, y: 475 }, { x: 650, y: 175 }],
    coils: [
      {
        label: "WEST COIL",
        path: [{ x: 170, y: 385 }, { x: 350, y: 385 }, { x: 350, y: 450 }, { x: 170, y: 450 }],
        speed: 72,
        direction: 1,
        radius: 18,
        warningDuration: 0.9
      },
      {
        label: "EAST COIL",
        path: [{ x: 650, y: 455 }, { x: 650, y: 385 }, { x: 840, y: 385 }, { x: 840, y: 455 }],
        speed: 88,
        direction: -1,
        radius: 18,
        warningDuration: 0.85
      }
    ],
    cogs: [{ x: 115, y: 135, radius: 55, speed: 0.28 }, { x: 500, y: 118, radius: 67, speed: -0.17 }, { x: 885, y: 135, radius: 52, speed: 0.34 }, { x: 815, y: 485, radius: 34, speed: -0.42 }],
    platforms: [
      { x: 60, y: 235, width: 80 },
      { x: 245, y: 260, width: 116 },
      { x: 405, y: 430, width: 190 },
      { x: 639, y: 260, width: 116 },
      { x: 860, y: 235, width: 80 }
    ],
    barriers: [
      { id: "west-tuner-gate", x: 310, y: 115, width: 16, height: 138 },
      { id: "east-tuner-gate", x: 674, y: 115, width: 16, height: 138 },
      { id: "node-stabilizer-gate", x: 490, y: 215, width: 20, height: 18 },
      { id: "drain-gate", x: 480, y: 385, width: 40, height: 35 },
      { id: "reservoir-gate", x: 920, y: 80, width: 20, height: 480 }
    ],
    blocks: [],
    levers: [
      { id: "lower-counterweight", x: 665, y: 500, label: "COUNTERWEIGHT", barrierId: "reservoir-gate", role: "lower-water" },
      { id: "lower-reservoir-lever", x: 785, y: 500, label: "RESERVOIR LOCK", barrierId: "reservoir-gate", role: "lower-water" }
    ],
    switches: [
      { id: "west-tuner", x: 200, y: 175, label: "WEST TUNER", barrierId: "west-tuner-gate", role: "wave-control", channelId: "west" },
      { id: "east-tuner", x: 800, y: 175, label: "EAST TUNER", barrierId: "east-tuner-gate", role: "wave-control", channelId: "east" },
      { id: "node-stabilizer", x: 500, y: 175, label: "NODE B STABILIZER", barrierId: "node-stabilizer-gate", role: "node-control" },
      { id: "surge-drain", x: 500, y: 245, label: "SURGE DRAIN", barrierId: "drain-gate", role: "drain" }
    ],
    pressurePlates: [],
    channels: [
      { x: 90, y: 355, width: 225, height: 20 },
      { x: 685, y: 355, width: 225, height: 20 },
      { x: 486, y: 380, width: 28, height: 175 },
      { x: 156, y: 397, width: 174, height: 14 },
      { x: 670, y: 397, width: 174, height: 14 },
      { x: 350, y: 444, width: 18, height: 108 },
      { x: 632, y: 444, width: 18, height: 108 }
    ]
  }
];
