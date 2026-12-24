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
  },
  {
    channels: [
      { id: "ab", label: "A-B", sourceX: 90, nodeX: 295, zoneX: 192.5, y: 300, sourceLabel: "A", nodeLabel: "B", singleSplitter: true },
      { id: "bc", label: "B-C", sourceX: 295, nodeX: 500, zoneX: 397.5, y: 300, sourceLabel: "B", nodeLabel: "C", singleSplitter: true },
      { id: "cd", label: "C-D", sourceX: 500, nodeX: 705, zoneX: 602.5, y: 300, sourceLabel: "C", nodeLabel: "D", singleSplitter: true },
      { id: "de", label: "D-E", sourceX: 705, nodeX: 910, zoneX: 807.5, y: 300, sourceLabel: "D", nodeLabel: "E", singleSplitter: true }
    ],
    splitters: [
      { label: "AB", channelId: "ab", role: "single", x: 150, direction: 1, phase: 0, phaseReferenceX: 150 },
      { label: "BC", channelId: "bc", role: "single", x: 355, direction: 1, phase: 0, phaseReferenceX: 355 },
      { label: "CD", channelId: "cd", role: "single", x: 560, direction: 1, phase: 0, phaseReferenceX: 560 },
      { label: "DE", channelId: "de", role: "single", x: 765, direction: 1, phase: 0, phaseReferenceX: 765 }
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
  },
  {
    name: "The Master Clock Challenge",
    spawn: { x: 95, y: 490 },
    door: { x: 900, y: 432, width: 58, height: 104 },
    gears: [{ x: 180, y: 175 }, { x: 500, y: 480 }, { x: 820, y: 175 }],
    coils: [
      {
        label: "NORTH COIL",
        path: [{ x: 205, y: 350 }, { x: 500, y: 350 }, { x: 795, y: 350 }],
        speed: 112,
        speedVariants: [1, 1.18, 0.88],
        direction: 1,
        radius: 19,
        warningDuration: 0.7
      },
      {
        label: "CROSS COIL",
        path: [{ x: 560, y: 175 }, { x: 560, y: 325 }, { x: 560, y: 485 }],
        speed: 135,
        speedVariants: [1, 0.84, 1.22],
        direction: -1,
        radius: 19,
        warningDuration: 0.65
      },
      {
        label: "SOUTH COIL",
        path: [{ x: 235, y: 475 }, { x: 500, y: 405 }, { x: 765, y: 475 }],
        speed: 104,
        speedVariants: [1, 1.16, 0.86],
        direction: 1,
        radius: 19,
        warningDuration: 0.8
      }
    ],
    cogs: [
      { x: 115, y: 135, radius: 48, speed: 0.34 },
      { x: 315, y: 125, radius: 38, speed: -0.5 },
      { x: 500, y: 115, radius: 58, speed: 0.22 },
      { x: 685, y: 125, radius: 38, speed: -0.46 },
      { x: 885, y: 135, radius: 48, speed: 0.39 },
      { x: 500, y: 525, radius: 42, speed: -0.31 }
    ],
    platforms: [
      { x: 60, y: 245, width: 120 },
      { x: 820, y: 245, width: 120 },
      { x: 200, y: 390, width: 130, movement: { axis: "x", distance: 45, speed: 0.72, phase: 0 } },
      { x: 670, y: 390, width: 130, movement: { axis: "x", distance: 48, speed: 0.88, phase: 1.4 } },
      { x: 430, y: 420, width: 140, movement: { axis: "y", distance: 14, speed: 0.68, phase: 2 } }
    ],
    barriers: [
      { id: "tide-release-gate", x: 490, y: 220, width: 20, height: 42 },
      { id: "west-counterweight-gate", x: 205, y: 465, width: 50, height: 14 },
      { id: "central-escapement-gate", x: 475, y: 465, width: 50, height: 14 },
      { id: "east-counterweight-gate", x: 745, y: 465, width: 50, height: 14 },
      { id: "master-clock-gate", x: 920, y: 80, width: 20, height: 480 }
    ],
    blocks: [],
    levers: [
      { id: "west-counterweight", x: 230, y: 510, label: "WEST COUNTERWEIGHT", barrierId: "west-counterweight-gate", role: "lower-water", sequenceOrder: 1 },
      { id: "central-escapement", x: 500, y: 510, label: "CENTRAL ESCAPEMENT", barrierId: "central-escapement-gate", role: "lower-water", sequenceOrder: 2 },
      { id: "east-counterweight", x: 770, y: 510, label: "EAST COUNTERWEIGHT", barrierId: "east-counterweight-gate", role: "lower-water", sequenceOrder: 3 }
    ],
    switches: [
      { id: "tide-release", x: 500, y: 180, label: "TIDE RELEASE", barrierId: "tide-release-gate", role: "drain", hidden: true },
      { id: "master-ignition", x: 850, y: 180, label: "MASTER IGNITION", barrierId: "master-clock-gate", role: "final-master", hidden: true }
    ],
    pressurePlates: [],
    channels: [
      { x: 82, y: 286, width: 208, height: 14 },
      { x: 292, y: 286, width: 208, height: 14 },
      { x: 502, y: 286, width: 208, height: 14 },
      { x: 712, y: 286, width: 208, height: 14 },
      { x: 105, y: 402, width: 195, height: 14 },
      { x: 700, y: 402, width: 195, height: 14 },
      { x: 355, y: 458, width: 290, height: 12 },
      { x: 178, y: 420, width: 16, height: 125 },
      { x: 806, y: 420, width: 16, height: 125 }
    ],
    waveSequence: ["cd", "ab", "de", "bc"]
  }
];
