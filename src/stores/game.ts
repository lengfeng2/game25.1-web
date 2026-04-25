import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Player {
  id: number
  name: string
  character: string
  kart: string
  color: string
  position: { x: number; y: number }
  angle: number
  speed: number
  maxSpeed: number
  acceleration: number
  lap: number
  checkpoint: number
  isDrifting: boolean
  driftAngle: number
  item: ItemType | null
  health: number
  rank: number
  lapTime: number
  bestLapTime: number
  totalTime: number
  controls: {
    accelerate: string
    brake: string
    left: string
    right: string
    drift: string
    item: string
  }
}

export type ItemType = 'banana' | 'mushroom' | 'shell' | 'star' | 'coin'

export interface Item {
  id: number
  type: ItemType
  position: { x: number; y: number }
  collected: boolean
}

export interface Kart {
  id: string
  name: string
  maxSpeed: number
  acceleration: number
  handling: number
  driftBonus: number
  color: string
}

export interface Character {
  id: string
  name: string
  color: string
  avatar: string
}

export interface Track {
  id: string
  name: string
  difficulty: number
  laps: number
  width: number
  color: string
}

export type GameState = 'menu' | 'select' | 'track' | 'countdown' | 'playing' | 'paused' | 'finished'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('menu')
  const countdown = ref(3)
  const selectedTrack = ref<Track | null>(null)
  
  const defaultKarts: Kart[] = [
    { id: 'speed', name: '疾风号', maxSpeed: 8, acceleration: 3, handling: 5, driftBonus: 0.8, color: '#FF6B6B' },
    { id: 'acceleration', name: '闪电兔', maxSpeed: 6, acceleration: 6, handling: 6, driftBonus: 1.0, color: '#4ECDC4' },
    { id: 'handling', name: '灵巧侠', maxSpeed: 7, acceleration: 4, handling: 8, driftBonus: 1.2, color: '#45B7D1' },
    { id: 'drift', name: '漂移王', maxSpeed: 7, acceleration: 4, handling: 7, driftBonus: 1.5, color: '#96CEB4' }
  ]

  const defaultCharacters: Character[] = [
    { id: 'bubbles', name: '泡泡', color: '#FFB6C1', avatar: '🧒' },
    { id: 'blackbeard', name: '黑妞', color: '#87CEEB', avatar: '👧' },
    { id: 'dizzy', name: '皮蛋', color: '#FFA07A', avatar: '👦' },
    { id: 'marid', name: '蓝蓝', color: '#98D8C8', avatar: '👶' }
  ]

  const defaultTracks: Track[] = [
    { id: 'circuit', name: '城镇赛道', difficulty: 1, laps: 3, width: 100, color: '#8B7355' },
    { id: 'forest', name: '森林迷宫', difficulty: 2, laps: 3, width: 90, color: '#228B22' },
    { id: 'desert', name: '沙漠绿洲', difficulty: 3, laps: 3, width: 85, color: '#DAA520' }
  ]

  const karts = ref<Kart[]>(defaultKarts)
  const characters = ref<Character[]>(defaultCharacters)
  const tracks = ref<Track[]>(defaultTracks)

  const player1 = ref<Player>({
    id: 1,
    name: '玩家1',
    character: 'bubbles',
    kart: 'speed',
    color: '#FF6B6B',
    position: { x: 0, y: 0 },
    angle: 0,
    speed: 0,
    maxSpeed: 8,
    acceleration: 3,
    lap: 0,
    checkpoint: 0,
    isDrifting: false,
    driftAngle: 0,
    item: null,
    health: 100,
    rank: 1,
    lapTime: 0,
    bestLapTime: 0,
    totalTime: 0,
    controls: {
      accelerate: 'KeyW',
      brake: 'KeyS',
      left: 'KeyA',
      right: 'KeyD',
      drift: 'ShiftLeft',
      item: 'Space'
    }
  })

  const player2 = ref<Player>({
    id: 2,
    name: '玩家2',
    character: 'blackbeard',
    kart: 'acceleration',
    color: '#4ECDC4',
    position: { x: 0, y: 0 },
    angle: 0,
    speed: 0,
    maxSpeed: 6,
    acceleration: 6,
    lap: 0,
    checkpoint: 0,
    isDrifting: false,
    driftAngle: 0,
    item: null,
    health: 100,
    rank: 2,
    lapTime: 0,
    bestLapTime: 0,
    totalTime: 0,
    controls: {
      accelerate: 'ArrowUp',
      brake: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
      drift: 'ShiftRight',
      item: 'KeyEnter'
    }
  })

  const winner = ref<number | null>(null)
  const items = ref<Item[]>([])

  const getPlayerByKart = (kartId: string) => {
    return karts.value.find(k => k.id === kartId)
  }

  const getPlayerByCharacter = (characterId: string) => {
    return characters.value.find(c => c.id === characterId)
  }

  const setPlayerKart = (playerId: number, kartId: string) => {
    const kart = getPlayerByKart(kartId)
    if (!kart) return

    if (playerId === 1) {
      player1.value.kart = kartId
      player1.value.maxSpeed = kart.maxSpeed
      player1.value.acceleration = kart.acceleration
      player1.value.color = kart.color
    } else {
      player2.value.kart = kartId
      player2.value.maxSpeed = kart.maxSpeed
      player2.value.acceleration = kart.acceleration
      player2.value.color = kart.color
    }
  }

  const setPlayerCharacter = (playerId: number, characterId: string) => {
    if (playerId === 1) {
      player1.value.character = characterId
    } else {
      player2.value.character = characterId
    }
  }

  const setSelectedTrack = (trackId: string) => {
    const track = tracks.value.find(t => t.id === trackId)
    if (track) {
      selectedTrack.value = track
    }
  }

  const resetGame = () => {
    gameState.value = 'menu'
    countdown.value = 3
    winner.value = null
    items.value = []
    
    ;[player1, player2].forEach(player => {
      player.value.position = { x: 0, y: 0 }
      player.value.angle = 0
      player.value.speed = 0
      player.value.lap = 0
      player.value.checkpoint = 0
      player.value.isDrifting = false
      player.value.driftAngle = 0
      player.value.item = null
      player.value.health = 100
      player.value.rank = 1
      player.value.lapTime = 0
      player.value.bestLapTime = 0
      player.value.totalTime = 0
    })
  }

  const startCountdown = () => {
    gameState.value = 'countdown'
    countdown.value = 3
  }

  const startGame = () => {
    gameState.value = 'playing'
  }

  const pauseGame = () => {
    if (gameState.value === 'playing') {
      gameState.value = 'paused'
    }
  }

  const resumeGame = () => {
    if (gameState.value === 'paused') {
      gameState.value = 'playing'
    }
  }

  const finishGame = (winnerId: number) => {
    gameState.value = 'finished'
    winner.value = winnerId
  }

  return {
    gameState,
    countdown,
    selectedTrack,
    karts,
    characters,
    tracks,
    player1,
    player2,
    winner,
    items,
    getPlayerByKart,
    getPlayerByCharacter,
    setPlayerKart,
    setPlayerCharacter,
    setSelectedTrack,
    resetGame,
    startCountdown,
    startGame,
    pauseGame,
    resumeGame,
    finishGame
  }
})
