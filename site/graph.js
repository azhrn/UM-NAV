const navigationGraphData = {
  floors: {
    'a-ground': {
      nodes: [
        ['ag-passage', 425, 70], ['ag-north-west', 260, 190], ['ag-north-center', 425, 190],
        ['ag-north-east', 580, 190], ['ag-west', 225, 315], ['ag-foyer', 425, 315],
        ['ag-east', 580, 315], ['ag-south-west', 260, 440], ['ag-south', 425, 440],
        ['ag-south-east', 580, 440], ['ag-entrance', 425, 515]
      ],
      paths: [
        ['ag-passage', 'ag-north-center'],
        ['ag-north-west', 'ag-north-center', 'ag-north-east'],
        ['ag-north-west', 'ag-west', 'ag-foyer', 'ag-east', 'ag-north-east'],
        ['ag-west', 'ag-south-west', 'ag-south', 'ag-entrance'],
        ['ag-foyer', 'ag-south', 'ag-south-east', 'ag-east']
      ]
    },
    'a-floor1': {
      nodes: [
        ['a1-north-west', 260, 165], ['a1-north', 430, 165], ['a1-north-east', 530, 165],
        ['a1-east', 530, 280], ['a1-south-east', 530, 410], ['a1-south', 430, 420],
        ['a1-south-west', 260, 420], ['a1-west', 250, 280]
      ],
      paths: [
        ['a1-north-west', 'a1-north', 'a1-north-east', 'a1-east', 'a1-south-east',
          'a1-south', 'a1-south-west', 'a1-west', 'a1-north-west']
      ]
    },
    'a-floor2': {
      nodes: [
        ['a2-north-west', 150, 105], ['a2-north', 275, 100], ['a2-north-east', 430, 105],
        ['a2-east', 455, 235], ['a2-south-east', 430, 390], ['a2-south', 275, 410],
        ['a2-south-west', 140, 390], ['a2-west', 135, 235]
      ],
      paths: [
        ['a2-north-west', 'a2-north', 'a2-north-east', 'a2-east', 'a2-south-east',
          'a2-south', 'a2-south-west', 'a2-west', 'a2-north-west']
      ]
    },
    'b-ground': {
      nodes: [
        ['bg-north-west', 235, 95], ['bg-north', 350, 70], ['bg-north-east', 440, 100],
        ['bg-east-upper', 530, 160], ['bg-east', 550, 280], ['bg-lobby', 540, 350],
        ['bg-east-lower', 480, 440], ['bg-south', 340, 520], ['bg-south-west', 220, 450],
        ['bg-west', 130, 310], ['bg-west-upper', 150, 180], ['bg-core', 350, 310]
      ],
      paths: [
        ['bg-north', 'bg-north-east', 'bg-east-upper', 'bg-east', 'bg-lobby',
          'bg-east-lower', 'bg-south', 'bg-south-west', 'bg-west', 'bg-west-upper',
          'bg-north-west', 'bg-north'],
        ['bg-north', 'bg-core', 'bg-lobby'],
        ['bg-west', 'bg-core', 'bg-east']
      ]
    },
    b1: {
      nodes: [
        ['b1-north-west', 235, 95], ['b1-north', 350, 70], ['b1-north-east', 440, 100],
        ['b1-east-upper', 530, 160], ['b1-east', 550, 280], ['b1-lobby', 540, 350],
        ['b1-east-lower', 480, 440], ['b1-south', 340, 520], ['b1-south-west', 220, 450],
        ['b1-west', 130, 310], ['b1-west-upper', 150, 180], ['b1-core', 350, 310]
      ],
      paths: [
        ['b1-north', 'b1-north-east', 'b1-east-upper', 'b1-east', 'b1-lobby',
          'b1-east-lower', 'b1-south', 'b1-south-west', 'b1-west', 'b1-west-upper',
          'b1-north-west', 'b1-north'],
        ['b1-north', 'b1-core', 'b1-lobby'],
        ['b1-west', 'b1-core', 'b1-east']
      ]
    },
    'b-floor2': {
      nodes: [
        ['b2-north-west', 220, 90], ['b2-north', 315, 80], ['b2-north-east', 445, 105],
        ['b2-east-upper', 550, 160], ['b2-east', 570, 285], ['b2-lobby', 540, 360],
        ['b2-east-lower', 470, 450], ['b2-south', 315, 520], ['b2-south-west', 210, 450],
        ['b2-west', 125, 310], ['b2-west-upper', 145, 180], ['b2-core', 320, 310]
      ],
      paths: [
        ['b2-north', 'b2-north-east', 'b2-east-upper', 'b2-east', 'b2-lobby',
          'b2-east-lower', 'b2-south', 'b2-south-west', 'b2-west', 'b2-west-upper',
          'b2-north-west', 'b2-north'],
        ['b2-north', 'b2-core', 'b2-lobby'],
        ['b2-west', 'b2-core', 'b2-east']
      ]
    }
  },
  connectors: [
    { id: 'ag-stair-west', floor: 'a-ground', x: 160.548, y: 328.27, type: 'stairs', label: 'West stairs' },
    { id: 'ag-stair-center', floor: 'a-ground', x: 423.43, y: 444.03, type: 'stairs', label: 'Central stairs' },
    { id: 'ag-stair-east', floor: 'a-ground', x: 673.865, y: 329.964, type: 'stairs', label: 'East stairs' },
    { id: 'ag-exit-block-b', floor: 'a-ground', x: 173.5, y: 288.5, type: 'public exit', label: 'Block B public exit' },
    { id: 'ag-exit-east', floor: 'a-ground', x: 662, y: 289.5, type: 'public exit', label: 'East public exit' },
    { id: 'ag-exit-south', floor: 'a-ground', x: 425.128, y: 527.728, type: 'public exit', label: 'South public exit' },

    { id: 'a1-stair-west', floor: 'a-floor1', x: 190.525, y: 258.086, type: 'stairs', label: 'West stairs' },
    { id: 'a1-stair-center', floor: 'a-floor1', x: 440.973, y: 367.655, type: 'stairs', label: 'Central stairs' },
    { id: 'a1-stair-east', floor: 'a-floor1', x: 698.204, y: 256.99, type: 'stairs', label: 'East stairs' },
    { id: 'a1-bridge-exit', floor: 'a-floor1', x: 169.253, y: 214.945, type: 'public exit', label: 'Bridge to Block B' },

    { id: 'a2-stair-west', floor: 'a-floor2', x: 26.635, y: 231.5, type: 'stairs', label: 'West stairs' },
    { id: 'a2-stair-center', floor: 'a-floor2', x: 256.635, y: 342.5, type: 'stairs', label: 'Central stairs' },
    { id: 'a2-stair-east', floor: 'a-floor2', x: 486.017, y: 231.411, type: 'stairs', label: 'East stairs' },

    { id: 'bg-stair-west', floor: 'b-ground', x: 23.2, y: 312.2, type: 'stairs', label: 'West stairs' },
    { id: 'bg-stair-north', floor: 'b-ground', x: 351.7, y: 21.4, type: 'stairs', label: 'North stairs' },
    { id: 'bg-stair-east', floor: 'b-ground', x: 620.7, y: 204.4, type: 'stairs', label: 'East stairs' },
    { id: 'bg-stair-center', floor: 'b-ground', x: 432, y: 347, type: 'stairs', label: 'Central stairs' },
    { id: 'bg-lift', floor: 'b-ground', x: 380.7, y: 450.9, type: 'lift', label: 'Lift' },
    { id: 'bg-exit-north', floor: 'b-ground', x: 373.7, y: 6.4, type: 'public exit', label: 'North public exit' },
    { id: 'bg-exit-south', floor: 'b-ground', x: 354.7, y: 565.775, type: 'public exit', label: 'South public exit' },
    { id: 'bg-exit-main', floor: 'b-ground', x: 527.7, y: 362.4, type: 'public exit', label: 'Main Entrance' },
    { id: 'bg-exit-east', floor: 'b-ground', x: 637.7, y: 172.4, type: 'public exit', label: 'East public exit' },

    { id: 'b1-stair-west', floor: 'b1', x: 22.575, y: 312.329, type: 'stairs', label: 'West stairs' },
    { id: 'b1-stair-north', floor: 'b1', x: 351.7, y: 21.4, type: 'stairs', label: 'North stairs' },
    { id: 'b1-stair-east', floor: 'b1', x: 621.2, y: 204.4, type: 'stairs', label: 'East stairs' },
    { id: 'b1-stair-center', floor: 'b1', x: 432, y: 347, type: 'stairs', label: 'Central stairs' },
    { id: 'b1-stair-south', floor: 'b1', x: 354.242, y: 550.053, type: 'stairs', label: 'South stairs' },
    { id: 'b1-lift', floor: 'b1', x: 379.7, y: 452.9, type: 'lift', label: 'Lift' },

    { id: 'b2-stair-north', floor: 'b-floor2', x: 306.8, y: 23.912, type: 'stairs', label: 'North stairs' },
    { id: 'b2-stair-east', floor: 'b-floor2', x: 576.3, y: 206.912, type: 'stairs', label: 'East stairs' },
    { id: 'b2-stair-south', floor: 'b-floor2', x: 310.3, y: 553.912, type: 'stairs', label: 'South stairs' },
    { id: 'b2-lift', floor: 'b-floor2', x: 335.8, y: 453.912, type: 'lift', label: 'Lift' },
    { id: 'b2-bridge-a', floor: 'b-floor2', x: 592.8, y: 178.912, type: 'bridge', label: 'Bridge to Block A' }
  ],
  transitions: [
    { from: 'ag-stair-west', to: 'a1-stair-west', type: 'stairs', label: 'West stairs', weight: 40 },
    { from: 'a1-stair-west', to: 'a2-stair-west', type: 'stairs', label: 'West stairs', weight: 40 },
    { from: 'ag-stair-center', to: 'a1-stair-center', type: 'stairs', label: 'Central stairs', weight: 40 },
    { from: 'a1-stair-center', to: 'a2-stair-center', type: 'stairs', label: 'Central stairs', weight: 40 },
    { from: 'ag-stair-east', to: 'a1-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },
    { from: 'a1-stair-east', to: 'a2-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },

    { from: 'bg-stair-west', to: 'b1-stair-west', type: 'stairs', label: 'West stairs', weight: 40 },
    { from: 'bg-stair-north', to: 'b1-stair-north', type: 'stairs', label: 'North stairs', weight: 40 },
    { from: 'bg-stair-east', to: 'b1-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },
    { from: 'bg-stair-center', to: 'b1-stair-center', type: 'stairs', label: 'Central stairs', weight: 40 },
    { from: 'b1-stair-north', to: 'b2-stair-north', type: 'stairs', label: 'North stairs', weight: 40 },
    { from: 'b1-stair-east', to: 'b2-stair-east', type: 'stairs', label: 'East stairs', weight: 40 },
    { from: 'b1-stair-south', to: 'b2-stair-south', type: 'stairs', label: 'South stairs', weight: 40 },

    { from: 'bg-lift', to: 'b1-lift', type: 'lift', label: 'Lift', weight: 30 },
    { from: 'b1-lift', to: 'b2-lift', type: 'lift', label: 'Lift', weight: 30 },
    { from: 'ag-exit-block-b', to: 'b2-bridge-a', type: 'bridge', label: 'Block B bridge', weight: 25 }
  ]
};
