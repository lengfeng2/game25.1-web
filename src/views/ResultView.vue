<template>
  <div class="result-view">
    <div class="background">
      <div class="confetti" v-for="i in 100" :key="i" :style="getConfettiStyle(i)"></div>
    </div>
    
    <div class="content">
      <h1 class="title">🏁 比赛结束 🏁</h1>
      
      <div class="podium">
        <div class="player-card second-place" v-if="secondPlace">
          <div class="medal">🥈</div>
          <div class="player-name">{{ secondPlace.name }}</div>
          <div class="player-stats">
            <div class="stat">
              <span class="stat-label">完成时间</span>
              <span class="stat-value">{{ formatTime(secondPlace.totalTime) }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">圈数</span>
              <span class="stat-value">{{ secondPlace.lap }}/{{ totalLaps }}</span>
            </div>
          </div>
        </div>
        
        <div class="player-card winner">
          <div class="winner-crown">👑</div>
          <div class="medal">🥇</div>
          <div class="player-name">{{ winnerPlayer?.name || '未知' }}</div>
          <div class="winner-badge">WINNER!</div>
          <div class="player-stats">
            <div class="stat">
              <span class="stat-label">完成时间</span>
              <span class="stat-value">{{ formatTime(winnerPlayer?.totalTime || 0) }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">最佳圈速</span>
              <span class="stat-value">{{ formatTime(winnerPlayer?.bestLapTime || 0) }}</span>
            </div>
            <div class="stat">
              <span class="stat-label">圈数</span>
              <span class="stat-value">{{ winnerPlayer?.lap || 0 }}/{{ totalLaps }}</span>
            </div>
          </div>
        </div>
        
        <div class="player-card third-place">
          <div class="medal">🥉</div>
          <div class="player-name">-</div>
        </div>
      </div>
      
      <div class="button-container">
        <button class="restart-button" @click="restartGame">
          <span>🔄 再来一局</span>
        </button>
        <button class="menu-button" @click="goToMenu">
          <span>🏠 返回菜单</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const { winner, player1, player2, selectedTrack } = storeToRefs(gameStore)

const totalLaps = computed(() => selectedTrack.value?.laps || 3)

const winnerPlayer = computed(() => {
  if (winner.value === 1) {
    return player1.value
  } else if (winner.value === 2) {
    return player2.value
  }
  return null
})

const secondPlace = computed(() => {
  if (winner.value === 1) {
    return player2.value
  } else if (winner.value === 2) {
    return player1.value
  }
  return null
})

const formatTime = (ms: number): string => {
  if (ms === 0) return '--:--.--'
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  const milliseconds = Math.floor((ms % 1000) / 10)
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
}

const getConfettiStyle = (index: number) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F']
  return {
    left: `${Math.random() * 100}%`,
    backgroundColor: colors[Math.floor(Math.random() * colors.length)],
    animationDelay: `${Math.random() * 3}s`,
    animationDuration: `${2 + Math.random() * 2}s`
  }
}

const restartGame = () => {
  gameStore.resetGame()
  router.push('/select')
}

const goToMenu = () => {
  gameStore.resetGame()
  router.push('/')
}
</script>

<style scoped>
.result-view {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.background {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.confetti {
  position: absolute;
  width: 10px;
  height: 10px;
  top: -10px;
  border-radius: 2px;
  animation: confettiFall linear infinite;
}

@keyframes confettiFall {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(720deg);
    opacity: 0;
  }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
}

.title {
  font-size: 3rem;
  color: white;
  text-shadow: 0 4px 20px rgba(255, 255, 255, 0.3);
  margin-bottom: 3rem;
  animation: titlePulse 1s infinite;
}

@keyframes titlePulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.podium {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 3rem;
}

.player-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 3px solid rgba(255, 255, 255, 0.2);
  min-width: 180px;
}

.second-place {
  transform: translateY(20px);
  border-color: #C0C0C0;
  background: linear-gradient(135deg, rgba(192, 192, 192, 0.2) 0%, rgba(169, 169, 169, 0.1) 100%);
}

.third-place {
  transform: translateY(40px);
  border-color: #CD7F32;
  background: linear-gradient(135deg, rgba(205, 127, 50, 0.2) 0%, rgba(160, 82, 45, 0.1) 100%);
}

.winner {
  transform: scale(1.1);
  border-color: #FFD700;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.3) 0%, rgba(255, 165, 0, 0.2) 100%);
  box-shadow: 0 0 50px rgba(255, 215, 0, 0.4);
  position: relative;
}

.winner-crown {
  position: absolute;
  top: -40px;
  font-size: 3rem;
  animation: crownBounce 1s infinite;
}

@keyframes crownBounce {
  0%, 100% { transform: translateY(0) rotate(-5deg); }
  50% { transform: translateY(-10px) rotate(5deg); }
}

.medal {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.player-name {
  color: white;
  font-size: 1.3rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.winner-badge {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  padding: 0.5rem 1.5rem;
  border-radius: 20px;
  font-size: 1rem;
  font-weight: bold;
  margin-bottom: 1rem;
  animation: badgePulse 1s infinite;
}

@keyframes badgePulse {
  0%, 100% { box-shadow: 0 0 10px rgba(240, 147, 251, 0.5); }
  50% { box-shadow: 0 0 20px rgba(240, 147, 251, 0.8); }
}

.player-stats {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
}

.stat-value {
  color: white;
  font-size: 0.95rem;
  font-weight: bold;
}

.button-container {
  display: flex;
  gap: 2rem;
}

.restart-button, .menu-button {
  padding: 1rem 2.5rem;
  font-size: 1.1rem;
  border-radius: 50px;
  cursor: pointer;
  border: none;
  font-weight: bold;
  transition: all 0.3s ease;
}

.restart-button {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  box-shadow: 0 10px 30px rgba(240, 147, 251, 0.4);
}

.restart-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(240, 147, 251, 0.5);
}

.menu-button {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.menu-button:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-3px);
}

@media (max-width: 768px) {
  .title {
    font-size: 2rem;
  }
  
  .podium {
    flex-direction: column;
    align-items: center;
  }
  
  .winner {
    order: -1;
    transform: scale(1);
  }
  
  .second-place, .third-place {
    transform: none;
  }
}
</style>
