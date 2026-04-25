import type { TrackDefinition } from '@/game/Track'

export const TRACK_DEFINITIONS: Record<string, TrackDefinition> = {
  circuit: {
    id: 'circuit',
    name: '城镇赛道',
    difficulty: 1,
    laps: 3,
    segments: [
      {
        type: 'straight',
        width: 80,
        points: [
          { x: 200, y: 400, checkpoint: -1, isStart: true },
          { x: 400, y: 400, checkpoint: -1 },
          { x: 600, y: 400, checkpoint: -1 },
          { x: 800, y: 400, checkpoint: 0 },
        ]
      },
      {
        type: 'curve',
        width: 80,
        points: [
          { x: 900, y: 350, checkpoint: -1 },
          { x: 1000, y: 280, checkpoint: -1 },
          { x: 1050, y: 200, checkpoint: 1 },
        ]
      },
      {
        type: 'straight',
        width: 80,
        points: [
          { x: 1050, y: 150, checkpoint: -1 },
          { x: 1050, y: 100, checkpoint: 2 },
        ]
      },
      {
        type: 'curve',
        width: 80,
        points: [
          { x: 1000, y: 80, checkpoint: -1 },
          { x: 900, y: 60, checkpoint: -1 },
          { x: 800, y: 50, checkpoint: 3 },
        ]
      },
      {
        type: 'straight',
        width: 80,
        points: [
          { x: 600, y: 50, checkpoint: -1 },
          { x: 400, y: 50, checkpoint: 4 },
        ]
      },
      {
        type: 'curve',
        width: 80,
        points: [
          { x: 250, y: 80, checkpoint: -1 },
          { x: 180, y: 150, checkpoint: -1 },
          { x: 150, y: 250, checkpoint: 5 },
        ]
      },
      {
        type: 'straight',
        width: 80,
        points: [
          { x: 150, y: 350, checkpoint: -1 },
          { x: 200, y: 400, checkpoint: -1, isFinish: true },
        ]
      }
    ],
    background: 0x228B22,
    trackColor: 0x8B7355,
    curbColor: 0xFF0000,
    itemSpawns: [
      { x: 500, y: 400 },
      { x: 1000, y: 280 },
      { x: 1050, y: 125 },
      { x: 700, y: 50 },
      { x: 250, y: 120 },
      { x: 150, y: 300 },
    ]
  },
  forest: {
    id: 'forest',
    name: '森林迷宫',
    difficulty: 2,
    laps: 3,
    segments: [
      {
        type: 'straight',
        width: 75,
        points: [
          { x: 300, y: 600, checkpoint: -1, isStart: true },
          { x: 500, y: 600, checkpoint: -1 },
          { x: 700, y: 600, checkpoint: 0 },
        ]
      },
      {
        type: 'chicane',
        width: 75,
        points: [
          { x: 850, y: 550, checkpoint: -1 },
          { x: 950, y: 450, checkpoint: -1 },
          { x: 950, y: 350, checkpoint: 1 },
        ]
      },
      {
        type: 'straight',
        width: 75,
        points: [
          { x: 950, y: 250, checkpoint: -1 },
          { x: 950, y: 150, checkpoint: 2 },
        ]
      },
      {
        type: 'curve',
        width: 75,
        points: [
          { x: 850, y: 100, checkpoint: -1 },
          { x: 700, y: 80, checkpoint: -1 },
          { x: 550, y: 100, checkpoint: 3 },
        ]
      },
      {
        type: 'chicane',
        width: 75,
        points: [
          { x: 400, y: 150, checkpoint: -1 },
          { x: 300, y: 250, checkpoint: -1 },
          { x: 250, y: 350, checkpoint: 4 },
        ]
      },
      {
        type: 'curve',
        width: 75,
        points: [
          { x: 280, y: 450, checkpoint: -1 },
          { x: 300, y: 550, checkpoint: -1 },
          { x: 300, y: 600, checkpoint: -1, isFinish: true },
        ]
      }
    ],
    background: 0x1B4D3E,
    trackColor: 0x654321,
    curbColor: 0xFFFFFF,
    itemSpawns: [
      { x: 500, y: 600 },
      { x: 950, y: 400 },
      { x: 950, y: 200 },
      { x: 625, y: 90 },
      { x: 275, y: 300 },
    ]
  },
  desert: {
    id: 'desert',
    name: '沙漠绿洲',
    difficulty: 3,
    laps: 3,
    segments: [
      {
        type: 'straight',
        width: 70,
        points: [
          { x: 200, y: 200, checkpoint: -1, isStart: true },
          { x: 400, y: 200, checkpoint: -1 },
          { x: 600, y: 200, checkpoint: -1 },
          { x: 800, y: 200, checkpoint: 0 },
        ]
      },
      {
        type: 'curve',
        width: 70,
        points: [
          { x: 950, y: 250, checkpoint: -1 },
          { x: 1050, y: 350, checkpoint: -1 },
          { x: 1100, y: 450, checkpoint: 1 },
        ]
      },
      {
        type: 'straight',
        width: 70,
        points: [
          { x: 1100, y: 550, checkpoint: -1 },
          { x: 1100, y: 650, checkpoint: 2 },
        ]
      },
      {
        type: 'curve',
        width: 70,
        points: [
          { x: 1000, y: 700, checkpoint: -1 },
          { x: 850, y: 720, checkpoint: -1 },
          { x: 700, y: 700, checkpoint: 3 },
        ]
      },
      {
        type: 'straight',
        width: 70,
        points: [
          { x: 500, y: 700, checkpoint: -1 },
          { x: 300, y: 700, checkpoint: 4 },
        ]
      },
      {
        type: 'curve',
        width: 70,
        points: [
          { x: 150, y: 650, checkpoint: -1 },
          { x: 100, y: 550, checkpoint: -1 },
          { x: 100, y: 450, checkpoint: 5 },
        ]
      },
      {
        type: 'straight',
        width: 70,
        points: [
          { x: 100, y: 350, checkpoint: -1 },
          { x: 120, y: 280, checkpoint: -1 },
        ]
      },
      {
        type: 'curve',
        width: 70,
        points: [
          { x: 150, y: 230, checkpoint: -1 },
          { x: 200, y: 200, checkpoint: -1, isFinish: true },
        ]
      }
    ],
    background: 0xDAA520,
    trackColor: 0xCD853F,
    curbColor: 0x8B0000,
    itemSpawns: [
      { x: 500, y: 200 },
      { x: 1075, y: 400 },
      { x: 1100, y: 600 },
      { x: 775, y: 710 },
      { x: 400, y: 700 },
      { x: 100, y: 400 },
    ]
  }
}
