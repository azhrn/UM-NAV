const navigationGraphData = {
  floors: {
    "a-ground": {
      nodes: [
        ["entry", 425, 572],
        ["south", 425, 495],
        ["left-south", 344, 495],
        ["left-mid", 344, 390],
        ["foyer", 425, 345],
        ["right-mid", 501, 390],
        ["right-south", 501, 495],
        ["north", 425, 290],
        ["west", 173, 290],
        ["block-b-exit", 166, 288.5],
        ["east", 662, 290],
        ["central", 425, 478]
      ],
      paths: [
        ["entry", "south", "left-south", "left-mid", "foyer", "right-mid", "right-south", "south"],
        ["foyer", "north", "west", "block-b-exit"],
        ["north", "east"],
        ["south", "central"]
      ]
    },
    "a-floor1": {
      nodes: [
        ["bridge", 169, 215],
        ["west", 205, 215],
        ["nw", 332, 185],
        ["n", 440, 185],
        ["ne", 547, 185],
        ["e", 547, 300],
        ["se", 547, 420],
        ["s", 440, 420],
        ["sw", 332, 420],
        ["w", 332, 300],
        ["west-stair", 205, 260],
        ["east-stair", 680, 215],
        ["nw-turn", 332, 215],
        ["ne-turn", 547, 213]
      ],
      paths: [
        ["bridge", "west", "nw-turn", "nw", "n", "ne", "ne-turn", "e", "se", "s", "sw", "w", "nw-turn"],
        ["west", "west-stair"],
        ["ne-turn", "east-stair"]
      ]
    },
    "a-floor2": {
      nodes: [
        ["west-stair", 49, 233],
        ["w", 160, 232],
        ["nw", 160, 70],
        ["n", 270, 70],
        ["ne", 425, 70],
        ["e", 355, 195],
        ["se", 355, 391],
        ["s", 256, 391],
        ["sw", 160, 391],
        ["southwest", 165, 420],
        ["east-stair", 465, 231],
        ["west-turn", 55, 190],
        ["west-turn2", 160, 190]
      ],
      paths: [
        ["west-stair", "west-turn", "west-turn2", "w", "sw", "s", "se", "e"],
        ["west-turn2", "nw", "n", "ne"],
        ["sw", "southwest"]
      ]
    },
    "b-ground": {
      nodes: [
        ["main", 528, 350],
        ["south", 480, 350],
        ["foyer", 461, 300],
        ["central", 355, 300],
        ["nmid", 355, 145],
        ["north", 355, 52],
        ["top", 430, 52],
        ["top-right", 550, 52],
        ["east", 575, 195],
        ["east-exit-turn", 575, 172.4],
        ["block-a-exit", 642.7, 172.4],
        ["east-south", 575, 300],
        ["south-spine", 355, 440],
        ["south-exit", 355, 565],
        ["arc-0", 339.7, 19.4],
        ["arc-1", 250.7, 33.5],
        ["arc-2", 170.42, 74.4],
        ["arc-3", 106.7, 138.12],
        ["arc-4", 65.8, 218.4],
        ["arc-5", 51.7, 307.4],
        ["arc-6", 65.8, 396.4],
        ["arc-7", 106.7, 476.68],
        ["arc-8", 170.42, 540.4],
        ["arc-9", 250.7, 581.3],
        ["arc-10", 339.7, 595.4],
        ["arc-mid-1", 294.65, 22.95],
        ["arc-mid-2", 208.95, 50.79],
        ["arc-mid-3", 136.05, 103.75],
        ["arc-mid-4", 83.09, 176.65],
        ["arc-mid-5", 55.25, 262.35],
        ["arc-mid-6", 55.25, 352.45],
        ["arc-mid-7", 83.09, 438.15],
        ["arc-mid-8", 136.05, 511.05],
        ["arc-mid-9", 208.95, 564.01],
        ["arc-mid-10", 294.65, 591.85]
      ],
      paths: [
        ["main", "south", "foyer", "central", "nmid", "north", "top", "top-right"],
        ["central", "south-spine", "south-exit", "arc-10"],
        ["north", "arc-0", "arc-mid-1", "arc-1", "arc-mid-2", "arc-2", "arc-mid-3", "arc-3", "arc-mid-4", "arc-4", "arc-mid-5", "arc-5", "arc-mid-6", "arc-6", "arc-mid-7", "arc-7", "arc-mid-8", "arc-8", "arc-mid-9", "arc-9", "arc-mid-10", "arc-10"],
        ["main", "east-south", "east", "east-exit-turn", "block-a-exit"]
      ]
    },
    "b1": {
      nodes: [
        ["north", 355, 55],
        ["north-right", 575, 55],
        ["east", 575, 195],
        ["east-lower", 575, 300],
        ["south", 485, 300],
        ["south-west", 355, 300],
        ["west", 355, 145],
        ["south-spine", 355, 440],
        ["south-exit", 355, 553],
        ["arc-0", 339.7, 19.4],
        ["arc-1", 250.7, 33.5],
        ["arc-2", 170.42, 74.4],
        ["arc-3", 106.7, 138.12],
        ["arc-4", 65.8, 218.4],
        ["arc-5", 51.7, 307.4],
        ["arc-6", 65.8, 396.4],
        ["arc-7", 106.7, 476.68],
        ["arc-8", 170.42, 540.4],
        ["arc-9", 250.7, 581.3],
        ["arc-10", 339.7, 595.4],
        ["arc-mid-1", 294.65, 22.95],
        ["arc-mid-2", 208.95, 50.79],
        ["arc-mid-3", 136.05, 103.75],
        ["arc-mid-4", 83.09, 176.65],
        ["arc-mid-5", 55.25, 262.35],
        ["arc-mid-6", 55.25, 352.45],
        ["arc-mid-7", 83.09, 438.15],
        ["arc-mid-8", 136.05, 511.05],
        ["arc-mid-9", 208.95, 564.01],
        ["arc-mid-10", 294.65, 591.85]
      ],
      paths: [
        ["north", "north-right", "east", "east-lower", "south", "south-west", "west", "north"],
        ["south-west", "south-spine", "south-exit", "arc-10"],
        ["north", "arc-0", "arc-mid-1", "arc-1", "arc-mid-2", "arc-2", "arc-mid-3", "arc-3", "arc-mid-4", "arc-4", "arc-mid-5", "arc-5", "arc-mid-6", "arc-6", "arc-mid-7", "arc-7", "arc-mid-8", "arc-8", "arc-mid-9", "arc-9", "arc-mid-10", "arc-10"]
      ]
    },
    "b-floor2": {
      nodes: [
        ["north", 307, 57],
        ["north-right", 520, 57],
        ["east", 520, 178],
        ["east-lower", 520, 305],
        ["south", 355, 305],
        ["south-west-turn", 307, 305],
        ["west", 307, 220],
        ["west-upper", 307, 120],
        ["south-spine", 307, 440],
        ["south-exit", 307, 553],
        ["bridge", 593, 178]
      ],
      paths: [
        ["north", "north-right", "east", "east-lower", "south", "south-west-turn", "west", "west-upper", "north"],
        ["west", "south-spine", "south-exit"],
        ["east", "bridge"]
      ]
    }
  },
  connectors: [
    { id: 'ag-stair-west', approach: 'west', floor: 'a-ground', x: 160.548, y: 328.27, type: 'stairs', label: 'West stairs' },
    { id: 'ag-stair-center', approach: 'central', floor: 'a-ground', x: 423.43, y: 444.03, type: 'stairs', label: 'Central stairs' },
    { id: 'ag-stair-east', approach: 'east', floor: 'a-ground', x: 673.865, y: 329.964, type: 'stairs', label: 'East stairs' },
    { id: 'ag-exit-block-b', approach: 'block-b-exit', floor: 'a-ground', x: 166, y: 288.5, type: 'public exit', label: 'Block B public exit' },
    { id: 'ag-exit-east', approach: 'east', floor: 'a-ground', x: 662, y: 289.5, type: 'public exit', label: 'East public exit' },
    { id: 'ag-exit-south', approach: 'south', floor: 'a-ground', x: 425.128, y: 527.728, type: 'public exit', label: 'South public exit' },

    { id: 'a1-stair-west', approach: 'west-stair', floor: 'a-floor1', x: 190.525, y: 258.086, type: 'stairs', label: 'West stairs' },
    { id: 'a1-stair-center', approach: 's', floor: 'a-floor1', x: 440.973, y: 367.655, type: 'stairs', label: 'Central stairs' },
    { id: 'a1-stair-east', approach: 'east-stair', floor: 'a-floor1', x: 698.204, y: 256.99, type: 'stairs', label: 'East stairs' },
    { id: 'a1-bridge-exit', approach: 'bridge', floor: 'a-floor1', x: 169.253, y: 214.945, type: 'bridge', label: 'Bridge to Block B' },

    { id: 'a2-stair-west', approach: 'west-stair', floor: 'a-floor2', x: 26.635, y: 231.5, type: 'stairs', label: 'West stairs' },
    { id: 'a2-stair-center', approach: 's', floor: 'a-floor2', x: 256.635, y: 342.5, type: 'stairs', label: 'Central stairs' },
    { id: 'a2-stair-east', approach: 'east-stair', floor: 'a-floor2', x: 486.017, y: 231.411, type: 'stairs', label: 'East stairs' },

    { id: 'bg-stair-west', approach: 'arc-5', floor: 'b-ground', x: 23.2, y: 312.2, type: 'stairs', label: 'West stairs' },
    { id: 'bg-stair-north', approach: 'north', floor: 'b-ground', x: 351.7, y: 21.4, type: 'stairs', label: 'North stairs' },
    { id: 'bg-stair-east', approach: 'east', floor: 'b-ground', x: 620.7, y: 204.4, type: 'stairs', label: 'East stairs' },
    { id: 'bg-stair-center', approach: 'foyer', floor: 'b-ground', x: 432, y: 347, type: 'stairs', label: 'Central stairs' },
    { id: 'bg-lift', approach: 'south-spine', floor: 'b-ground', x: 380.7, y: 450.9, type: 'lift', label: 'Lift' },
    { id: 'bg-exit-north', approach: 'north', floor: 'b-ground', x: 373.7, y: 6.4, type: 'public exit', label: 'North public exit' },
    { id: 'bg-exit-south', approach: 'south-exit', floor: 'b-ground', x: 354.7, y: 565.775, type: 'public exit', label: 'South public exit' },
    { id: 'bg-exit-main', approach: 'main', floor: 'b-ground', x: 527.7, y: 362.4, type: 'public exit', label: 'Main Entrance' },
    { id: 'bg-exit-east', approach: 'block-a-exit', floor: 'b-ground', x: 642.7, y: 172.4, type: 'public exit', label: 'East public exit' },

    { id: 'b1-stair-west', approach: 'arc-5', floor: 'b1', x: 22.575, y: 312.329, type: 'stairs', label: 'West stairs' },
    { id: 'b1-stair-north', approach: 'north', floor: 'b1', x: 351.7, y: 21.4, type: 'stairs', label: 'North stairs' },
    { id: 'b1-stair-east', approach: 'east', floor: 'b1', x: 621.2, y: 204.4, type: 'stairs', label: 'East stairs' },
    { id: 'b1-stair-center', approach: 'south', floor: 'b1', x: 432, y: 347, type: 'stairs', label: 'Central stairs' },
    { id: 'b1-stair-south', approach: 'south-exit', floor: 'b1', x: 354.242, y: 550.053, type: 'stairs', label: 'South stairs' },
    { id: 'b1-lift', approach: 'south-spine', floor: 'b1', x: 379.7, y: 452.9, type: 'lift', label: 'Lift' },

    { id: 'b2-stair-north', approach: 'north', floor: 'b-floor2', x: 306.8, y: 23.912, type: 'stairs', label: 'North stairs' },
    { id: 'b2-stair-east', approach: 'east', floor: 'b-floor2', x: 576.3, y: 206.912, type: 'stairs', label: 'East stairs' },
    { id: 'b2-stair-south', approach: 'south-exit', floor: 'b-floor2', x: 310.3, y: 553.912, type: 'stairs', label: 'South stairs' },
    { id: 'b2-lift', approach: 'south-spine', floor: 'b-floor2', x: 335.8, y: 453.912, type: 'lift', label: 'Lift' },
    { id: 'b2-bridge-a', approach: 'bridge', floor: 'b-floor2', x: 592.8, y: 178.912, type: 'bridge', label: 'Bridge to Block A' }
  ],
  transitions: [
    { from: 'ag-stair-west', to: 'a1-stair-west', type: 'stairs', label: 'West stairs', weight: 40 },
    { from: 'a1-stair-west', to: 'a2-stair-west', type: 'stairs', label: 'West stairs', weight: 40 },
    { from: 'ag-stair-center', to: 'a1-stair-center', type: 'stairs', label: 'Central stairs', weight: 40 },
    { from: 'a1-stair-center', to: 'a2-stair-center', type: 'stairs', label: 'Central stairs', weight: 40 },
    { from: 'ag-stair-east', to: 'a1-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },

    { from: 'bg-stair-west', to: 'b1-stair-west', type: 'stairs', label: 'West stairs', weight: 40 },
    { from: 'bg-stair-north', to: 'b1-stair-north', type: 'stairs', label: 'North stairs', weight: 40 },
    { from: 'bg-stair-east', to: 'b1-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },
    { from: 'bg-stair-center', to: 'b1-stair-center', type: 'stairs', label: 'Central stairs', weight: 40 },
    { from: 'b1-stair-north', to: 'b2-stair-north', type: 'stairs', label: 'North stairs', weight: 40 },
    { from: 'b1-stair-east', to: 'b2-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },
    { from: 'b1-stair-south', to: 'b2-stair-south', type: 'stairs', label: 'South stairs', weight: 40 },

    { from: 'bg-lift', to: 'b1-lift', type: 'lift', label: 'Lift', weight: 30 },
    { from: 'b1-lift', to: 'b2-lift', type: 'lift', label: 'Lift', weight: 30 },
    // The plans show separate exits. The walk between the two map extents is a transfer.
    { from: 'ag-exit-block-b', to: 'bg-exit-east', type: 'passage', label: 'Ground-floor passage', weight: 30 },
    { from: 'a1-bridge-exit', to: 'b2-bridge-a', type: 'bridge', label: 'Block B bridge', weight: 25 }
  ]
};

// [Corridor waypoint, entrance x, entrance y]. Room edges come from the plans.
// Confirm exact door locations on site before treating the routes as verified.
const roomApproaches = {
  "a-ground-entrance-lby": ["south", 425, 527.7],
  "a-ground-bilik-kuliah-1": ["left-mid", 330.5, 388],
  "a-ground-the-cube": ["right-mid", 515.5, 386],
  "a-ground-kaunter": ["north", 393, 273.5],
  "a1-makmal-ccna": ["nw-turn", 307, 198.5],
  "a1-mm2": ["n", 393, 168.5],
  "a1-makmal-lanjutan": ["n", 485, 168.5],
  "a1-mm1": ["ne-turn", 570, 198.5],
  "a1-postgraduate-lounge": ["w", 314.5, 354],
  "a1-surau-perempuan": ["sw", 286.5, 446.5],
  "a2-makmal-robotik": ["w", 134.5, 240],
  "a2-surau-lelaki": ["southwest", 134.5, 430],
  "a2-bilik-kuliah-2": ["se", 342.5, 402],
  "b1-main": ["main", 528, 362.4],
  "b1-dk1": ["south-spine", 338.5, 432],
  "b1-dk2": ["central", 276.5, 342],
  "b1-mm3": ["arc-4", 88.8, 188.5],
  "b-ground-mm4": ["arc-1", 262.2, 37.5],
  "b1-mm5": ["top", 486, 61.5],
  "b1-mm6": ["east", 576.3, 152.5],
  "b-ground-bt1": ["arc-10", 314.9, 586.5],
  "b1-bt2": ["arc-9", 254.5, 574],
  "b1-bt3": ["arc-8", 180, 537.5],
  "b-ground-bt4": ["arc-7", 112.7, 472.2],
  "b1-bt5": ["arc-6", 74, 397.5],
  "b1-mm7": ["east", 581.5, 120],
  "b1-mm8": ["north-right", 565, 48.5],
  "b1-student-lounge": ["west", 364.5, 222],
  "b2-makmal-stroustrup-1": ["south", 380, 284.5],
  "b2-makmal-stroustrup-2": ["west-upper", 319.5, 143]
};
