<template>
  <div class="game-view" ref="gameContainer">
    <canvas id="game-canvas" class="game-canvas"></canvas>
    
    <div v-if="gameState === 'countdown'" class="countdown-overlay">
      <div class="countdown-number">{{ countdown }}</div>
      <div class="countdown-text" v-if="countdown === 0">GO!</div>
    </div>
    
    <div v-if="gameState === 'playing' || gameState === 'countdown'" class="game-ui">
      <div class="player-hud player1-hud">
        <div class="player-info">
          <span class="player-name">玩家1</span>
          <span class="player-rank">第 {{ player1Rank }} 名</span>
        </div>
        <div class="stats">
          <div class="stat-item">
            <span class="stat-label">圈数</span>
            <span class="stat-value">{{ player1Progress.lap }}/{{ totalLaps }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">速度</span>
            <span class="stat-value">{{ player1Speed.toFixed(1) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">圈时</span>
            <span class="stat-value">{{ formatTime(player1LapTime) }}</span>
          </div>
        </div>
        <div class="drift-meter">
          <div class="meter-label">漂移能量</div>
          <div class="meter-bar">
            <div 
              class="meter-fill" 
              :style="{ width: player1DriftMeter + '%' }"
              :class="{ ready: player1DriftMeter >= 50 }"
            ></div>
          </div>
        </div>
        <div class="item-slot">
          <span class="item-label">道具</span>
          <div class="item-display">
            {{ player1Item ? getItemIcon(player1Item) : '空' }}
          </div>
        </div>
      </div>
      
      <div class="player-hud player2-hud">
        <div class="player-info">
          <span class="player-name">玩家2</span>
          <span class="player-rank">第 {{ player2Rank }} 名</span>
        </div>
        <div class="stats">
          <div class="stat-item">
            <span class="stat-label">圈数</span>
            <span class="stat-value">{{ player2Progress.lap }}/{{ totalLaps }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">速度</span>
            <span class="stat-value">{{ player2Speed.toFixed(1) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">圈时</span>
            <span class="stat-value">{{ formatTime(player2LapTime) }}</span>
          </div>
        </div>
        <div class="drift-meter">
          <div class="meter-label">漂移能量</div>
          <div class="meter-bar">
            <div 
              class="meter-fill" 
              :style="{ width: player2DriftMeter + '%' }"
              :class="{ ready: player2DriftMeter >= 50 }"
            ></div>
          </div>
        </div>
        <div class="item-slot">
          <span class="item-label">道具</span>
          <div class="item-display">
            {{ player2Item ? getItemIcon(player2Item) : '空' }}
          </div>
        </div>
      </div>
      
      <div class="center-ui">
        <div class="best-lap" v-if="bestLapTime > 0">
          <span>最佳圈时: {{ formatTime(bestLapTime) }}</span>
        </div>
        <div class="pause-hint">按 P 暂停</div>
      </div>
    </div>
    
    <div v-if="gameState === 'paused'" class="pause-overlay">
      <div class="pause-menu">
        <h2>游戏暂停</h2>
        <button class="menu-button resume" @click="resumeGame">继续游戏</button>
        <button class="menu-button restart" @click="restartGame">重新开始</button>
        <button class="menu-button quit" @click="quitGame">返回菜单</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useGameStore } from '@/stores/game'
import { GameEngine } from '@/game/GameEngine'
import type { ItemType, PlayerProgress } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const { selectedTrack, player1: p1Config, player2: p2Config, gameState, countdown, winner } = storeToRefs(gameStore)

const gameContainer = ref<HTMLElement | null>(null)
let gameEngine: GameEngine | null = null
let gameLoopId: number | null = null
let lastTimestamp: number = 0

const player1Progress = ref<PlayerProgress>({ lap: 0, checkpoint: 0, totalProgress: 0 })
const player2Progress = ref<PlayerProgress>({ lap: 0, checkpoint: 0, totalProgress: 0 })
const player1Speed = ref(0)
const player2Speed = ref(0)
const player1DriftMeter = ref(0)
const player2DriftMeter = ref(0)
const player1Item = ref<ItemType | null>(null)
const player2Item = ref<ItemType | null>(null)
const player1LapTime = ref(0)
const player2LapTime = ref(0)
const bestLapTime = ref(0)
const totalLaps = ref(3)

const keysPressed = ref<Set<string>>(new Set())

const player1Rank = computed(() => {
  const p1Progress = player1Progress.value.totalProgress
  const p2Progress = player2Progress.value.totalProgress
  return p1Progress >= p2Progress ? 1 : 2
})

const player2Rank = computed(() => {
  return player1Rank.value === 1 ? 2 : 1
})

const formatTime = (ms: number): string => {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  const milliseconds = Math.floor((ms % 1000) / 10)
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
}

const getItemIcon = (itemType: ItemType): string => {
  const icons: Record<ItemType, string> = {
    banana: '🍌',
    mushroom: '🍄',
    shell: '🐚',
    star: '⭐',
    coin: '💰'
  }
  return icons[itemType] || '?'
}

const handleKeyDown = (e: KeyboardEvent) => {
  keysPressed.value.add(e.code)
  
  if (e.code === 'KeyP' && (gameState.value === 'playing' || gameState.value === 'paused')) {
    if (gameState.value === 'playing') {
      gameStore.pauseGame()
    } else {
      resumeGame()
    }
  }
}

const handleKeyUp = (e: KeyboardEvent) => {
  keysPressed.value.delete(e.code)
}

const updatePlayerInput = () => {
  if (!gameEngine) return
  
  const p1Input = {
    accelerate: keysPressed.value.has(p1Config.value.controls.accelerate),
    brake: keysPressed.value.has(p1Config.value.controls.brake),
    left: keysPressed.value.has(p1Config.value.controls.left),
    right: keysPressed.value.has(p1Config.value.controls.right),
    drift: keysPressed.value.has(p1Config.value.controls.drift),
    item: keysPressed.value.has(p1Config.value.controls.item)
  }
  
  const p2Input = {
    accelerate: keysPressed.value.has(p2Config.value.controls.accelerate),
    brake: keysPressed.value.has(p2Config.value.controls.brake),
    left: keysPressed.value.has(p2Config.value.controls.left),
    right: keysPressed.value.has(p2Config.value.controls.right),
    drift: keysPressed.value.has(p2Config.value.controls.drift),
    item: keysPressed.value.has(p2Config.value.controls.item)
  }
  
  if (p1Input.item && player1Item.value) {
    gameEngine.useItem(1, player1Item.value)
    player1Item.value = null
    keysPressed.value.delete(p1Config.value.controls.item)
  }
  
  if (p2Input.item && player2Item.value) {
    gameEngine.useItem(2, player2Item.value)
    player2Item.value = null
    keysPressed.value.delete(p2Config.value.controls.item)
  }
  
  gameEngine.setInput(1, p1Input)
  gameEngine.setInput(2, p2Input)
}

const gameLoop = (timestamp: number) => {
  if (gameState.value !== 'playing') {
    gameLoopId = requestAnimationFrame(gameLoop)
    return
  }
  
  const deltaTime = timestamp - lastTimestamp
  lastTimestamp = timestamp
  
  updatePlayerInput()
  
  if (gameEngine) {
    player1Progress.value = gameEngine.getProgress(1)
    player2Progress.value = gameEngine.getProgress(2)
    
    const p1State = gameEngine.getVehicleState(1)
    const p2State = gameEngine.getVehicleState(2)
    
    player1Speed.value = p1State.speed
    player2Speed.value = p2State.speed
    player1DriftMeter.value = p1State.driftMeter
    player2DriftMeter.value = p2State.driftMeter
    
    player1LapTime.value += deltaTime
    player2LapTime.value += deltaTime
  }
  
  if (player1Progress.value.lap >= totalLaps.value) {
    finishGame(1)
    return
  }
  
  if (player2Progress.value.lap >= totalLaps.value) {
    finishGame(2)
    return
  }
  
  gameLoopId = requestAnimationFrame(gameLoop)
}

const handleGameCallback = (type: string, data: any) => {
  if (type === 'item') {
    if (data.playerId === 1 && !player1Item.value) {
      player1Item.value = data.itemType
    } else if (data.playerId === 2 && !player2Item.value) {
      player2Item.value = data.itemType
    }
  } else if (type === 'lap') {
    if (data.playerId === 1) {
      if (player1LapTime.value < bestLapTime.value || bestLapTime.value === 0) {
        bestLapTime.value = player1LapTime.value
      }
      player1LapTime.value = 0
    } else if (data.playerId === 2) {
      if (player2LapTime.value < bestLapTime.value || bestLapTime.value === 0) {
        bestLapTime.value = player2LapTime.value
      }
      player2LapTime.value = 0
    }
  } else if (type === 'hit') {
    if (data.targetId === 1) {
      player1Item.value = null
    } else if (data.targetId === 2) {
      player2Item.value = null
    }
  }
}

const initGame = () => {
  if (!selectedTrack.value) return
  
  const kart1 = gameStore.getPlayerByKart(p1Config.value.kart)
  const kart2 = gameStore.getPlayerByKart(p2Config.value.kart)
  
  if (!kart1 || !kart2) return
  
  gameEngine = new GameEngine({
    canvasId: 'game-canvas',
    trackId: selectedTrack.value.id,
    player1Config: {
      maxSpeed: kart1.maxSpeed,
      acceleration: kart1.acceleration,
      handling: kart1.handling,
      driftBonus: kart1.driftBonus,
      color: kart1.color,
      kart: p1Config.value.kart,
      character: p1Config.value.character
    },
    player2Config: {
      maxSpeed: kart2.maxSpeed,
      acceleration: kart2.acceleration,
      handling: kart2.handling,
      driftBonus: kart2.driftBonus,
      color: kart2.color,
      kart: p2Config.value.kart,
      character: p2Config.value.character
    }
  })
  
  gameEngine.setCallback(handleGameCallback)
  totalLaps.value = gameEngine.getLaps()
}

const startCountdown = () => {
  gameStore.startCountdown()
  
  const countdownInterval = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      clearInterval(countdownInterval)
      gameStore.startGame()
      if (gameEngine) {
        gameEngine.start()
      }
      lastTimestamp = performance.now()
      gameLoopId = requestAnimationFrame(gameLoop)
    }
  }, 1000)
}

const resumeGame = () => {
  gameStore.resumeGame()
  lastTimestamp = performance.now()
}

const restartGame = () => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
  if (gameEngine) {
    gameEngine.stop()
    gameEngine.destroy()
    gameEngine = null
  }
  
  player1Progress.value = { lap: 0, checkpoint: 0, totalProgress: 0 }
  player2Progress.value = { lap: 0, checkpoint: 0, totalProgress: 0 }
  player1Speed.value = 0
  player2Speed.value = 0
  player1DriftMeter.value = 0
  player2DriftMeter.value = 0
  player1Item.value = null
  player2Item.value = null
  player1LapTime.value = 0
  player2LapTime.value = 0
  bestLapTime.value = 0
  
  gameStore.resetGame()
  
  initGame()
  startCountdown()
}

const quitGame = () => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
  if (gameEngine) {
    gameEngine.stop()
    gameEngine.destroy()
    gameEngine = null
  }
  
  gameStore.resetGame()
  router.push('/')
}

const finishGame = (winnerId: number) => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
  if (gameEngine) {
    gameEngine.stop()
  }
  
  gameStore.finishGame(winnerId)
  router.push('/result')
}

onMounted(() => {
  if (!selectedTrack.value) {
    router.push('/track')
    return
  }
  
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  
  initGame()
  
  if (!gameEngine) {
    router.push('/track')
    return
  }
  
  setTimeout(() => {
    startCountdown()
  }, 500)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
  if (gameEngine) {
    gameEngine.stop()
    gameEngine.destroy()
  }
})
</script>

<style scoped>
.game-view {
  width: 100%;
  height: 100%;
  position: relative;
  background: #000;
  overflow: hidden;
}

.game-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.game-ui {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.player-hud {
  position: absolute;
  top: 20px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 15px;
  padding: 15px 20px;
  min-width: 200px;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.player1-hud {
  left: 20px;
  border-color: #FF6B6B;
}

.player2-hud {
  right: 20px;
  border-color: #4ECDC4;
}

.player-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.player-name {
  color: white;
  font-size: 1.1rem;
  font-weight: bold;
}

.player-rank {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  padding: 3px 10px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: bold;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 10px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.75rem;
  margin-bottom: 3px;
}

.stat-value {
  color: white;
  font-size: 1rem;
  font-weight: bold;
}

.drift-meter {
  margin-bottom: 10px;
}

.meter-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.75rem;
  margin-bottom: 5px;
}

.meter-bar {
  height: 10px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5px;
  overflow: hidden;
}

.meter-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ECDC4, #44A08D);
  border-radius: 5px;
  transition: width 0.1s ease;
}

.meter-fill.ready {
  background: linear-gradient(90deg, #f093fb, #f5576c);
  animation: pulse 0.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.item-slot {
  display: flex;
  align-items: center;
  gap: 10px;
}

.item-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.75rem;
}

.item-display {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.center-ui {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.best-lap {
  background: rgba(255, 215, 0, 0.8);
  color: #333;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: bold;
}

.pause-hint {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.8rem;
}

.countdown-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.countdown-number {
  font-size: 12rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 0 50px rgba(255, 255, 255, 0.5);
  animation: countdownPulse 1s infinite;
}

.countdown-text {
  font-size: 6rem;
  font-weight: bold;
  color: #4ECDC4;
  text-shadow: 0 0 50px rgba(78, 205, 196, 0.5);
  animation: countdownPulse 0.5s infinite;
}

@keyframes countdownPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pause-menu {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.pause-menu h2 {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 20px;
}

.menu-button {
  width: 200px;
  padding: 15px 30px;
  font-size: 1.1rem;
  border-radius: 10px;
  cursor: pointer;
  border: none;
  font-weight: bold;
  transition: all 0.3s ease;
  pointer-events: auto;
}

.menu-button:hover {
  transform: translateY(-2px);
}

.menu-button.resume {
  background: linear-gradient(135deg, #56ab2f 0%, #a8e063 100%);
  color: white;
}

.menu-button.restart {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.menu-button.quit {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}
</style>
